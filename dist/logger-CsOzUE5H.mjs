import { basename, dirname, extname, join } from "node:path";
import { format } from "node:util";
import { access } from "node:fs/promises";
// src/extensions/runtime-module.ts
/**
* Resolve a module path for runtime import.
*
* Plugin manifests reference the TypeScript sources (`capabilities/foo.ts`).
* Two build outputs have to keep working:
*
* - development: the `.ts` file is present and is imported as-is (tsx / Node
*   type stripping);
* - `vp pack`: the file is emitted as `<name>.mjs` next to where the source
*   was, so the sibling `.mjs` has to win when the `.ts` is gone;
* - a plain `tsc` emit (`<name>.js`) is still honoured for parity with the upstream
*   build pipeline.
*
* The compiled sibling is only chosen when the source is absent, so a checked
* out source tree always runs the TypeScript the developer is editing.
*/
async function resolveRuntimeModulePath(modulePath) {
	if (extname(modulePath) !== ".ts") return modulePath;
	if (await access(modulePath).then(() => true).catch(() => false)) return modulePath;
	const dir = dirname(modulePath);
	const stem = basename(modulePath, ".ts");
	const mjsPath = join(dir, `${stem}.mjs`);
	if (await access(mjsPath).then(() => true).catch(() => false)) return mjsPath;
	const jsPath = join(dir, `${stem}.js`);
	return await access(jsPath).then(() => true).catch(() => false) ? jsPath : modulePath;
}
// src/extensions/utils/logger.ts
/**
* Logger for extensions (merged tau + taucode).
*
* tau's `src/addon/extensions/utils/logger.ts` exported `createLogger(tag)`
* with `log/error/warn/info/debug` and a `logger` default; the upstream fork (and taucode's
* `src/logger.ts`) export the same `createLogger(tag)` plus a default
* `logger`, with the level-gated, stderr-only diagnostic contract. This module
* keeps tau's API surface and adopts the shared diagnostic contract, so code
* written against either logger works unchanged.
*
* Contract:
* - `log` writes to stdout and is reserved for intentional user-facing output.
* - `info`, `debug`, `warn`, `error`, `fatal` and `stderr` write to stderr, so
*   machine-readable stdout (for example `--mode json`) is never polluted.
*   Cycle 38: this was violated by an ungated `console.*` echo inside the
*   pretty path (`console.info`/`console.debug` write to STDOUT in Node); the
*   echo is gone and the CLI contract gate plus `logger.test.ts` pin the
*   channel split. Vitest cannot catch that class of bug alone: it replaces the
*   global console, so the stdout spy never fires where plain Node would.
* - `PI_LOG_LEVEL` selects the minimum severity that is emitted (default
*   `warn`, so failures are always visible). `PI_LOG_LEVEL=off` silences it.
* - `PI_LOG_FORMAT=json` switches the output to one JSON object per line.
*/
const SEVERITY = {
	trace: 10,
	debug: 20,
	info: 30,
	warn: 40,
	error: 50,
	fatal: 60
};
const DEFAULT_LEVEL = "warn";
const SILENT_LEVELS = /* @__PURE__ */ new Set([
	"off",
	"none",
	"silent",
	"disabled"
]);
/** Resolve the configured minimum severity, or `null` when logging is disabled. */
function configuredLevel() {
	const raw = (process.env["PI_LOG_LEVEL"] ?? "").trim().toLowerCase();
	if (!raw) return DEFAULT_LEVEL;
	if (SILENT_LEVELS.has(raw)) return null;
	return raw in SEVERITY ? raw : DEFAULT_LEVEL;
}
function isEnabled(level) {
	const configured = configuredLevel();
	if (!configured) return false;
	return SEVERITY[level] >= SEVERITY[configured];
}
function isJsonFormat() {
	return (process.env["PI_LOG_FORMAT"] ?? "").trim().toLowerCase() === "json";
}
/** Render one logged value for the JSON channel (Errors are flattened). */
function renderErrorValue(value) {
	const rendered = {
		name: value.name,
		message: value.message
	};
	if (value.stack) rendered["stack"] = value.stack;
	const code = value["code"];
	if (code !== void 0) rendered["code"] = code;
	const cause = value["cause"];
	if (cause !== void 0) rendered["cause"] = toJsonValue(cause);
	return rendered;
}
function renderPrimitiveValue(value) {
	if (typeof value === "function") return `[function ${value.name || "anonymous"}]`;
	if (typeof value === "symbol") return value.toString();
	if (typeof value === "bigint") return value.toString();
	return value;
}
function stringifyJsonValue(value) {
	try {
		return JSON.parse(JSON.stringify(value)) ?? value;
	} catch {
		return format(value);
	}
}
function toJsonValue(value) {
	if (value instanceof Error) return renderErrorValue(value);
	const rendered = renderPrimitiveValue(value);
	if (rendered !== value) return rendered;
	return stringifyJsonValue(value);
}
function buildJsonEntry(level, tag, args) {
	const [first, ...rest] = args;
	const entry = {
		timestamp: (/* @__PURE__ */ new Date()).toISOString(),
		level,
		message: first === void 0 ? "" : format(first)
	};
	if (tag) entry["tag"] = tag;
	if (rest.length > 0) entry["meta"] = rest.map(toJsonValue);
	return JSON.stringify(entry);
}
function formatLogMarker(tag, level) {
	return tag ? `[${tag}] [${level.toUpperCase()}]` : `[${level.toUpperCase()}]`;
}
function formatPrettyLogLine(marker, rendered) {
	return `${marker}${marker && rendered ? " " : ""}${rendered}\n`;
}
function writeJsonLogLine(level, tag, args) {
	process.stderr.write(`${buildJsonEntry(level, tag, args)}\n`);
}
function writePrettyLogLine(level, tag, args, gated) {
	const rendered = args.length === 0 ? "" : format(...args);
	const marker = formatLogMarker(tag, level);
	if (gated) process.stderr.write(formatPrettyLogLine(marker, rendered));
}
function write(level, tag, args) {
	const gated = isEnabled(level);
	if (!gated) return;
	if (isJsonFormat()) {
		writeJsonLogLine(level, tag, args);
		return;
	}
	writePrettyLogLine(level, tag, args, gated);
}
/** Create a logger, optionally tagged with the component that emits the message. */
function createLogger(tag) {
	return {
		log: (...args) => {
			const prefix = tag ? `[${tag}] ` : "";
			const body = args.length === 0 ? "" : format(...args);
			process.stdout.write(`${prefix}${body}\n`);
		},
		stderr: (...args) => {
			process.stderr.write(`${args.length === 0 ? "" : format(...args)}\n`);
		},
		trace: (...args) => write("trace", tag, args),
		debug: (...args) => write("debug", tag, args),
		info: (...args) => write("info", tag, args),
		warn: (...args) => write("warn", tag, args),
		error: (...args) => write("error", tag, args),
		fatal: (...args) => write("fatal", tag, args)
	};
}
/** Default, untagged logger instance. */
const logger = createLogger();
export { logger as n, resolveRuntimeModulePath as r, createLogger as t };
