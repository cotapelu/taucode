import { randomUUID } from "node:crypto";
import { format } from "node:util";
// src/logger.ts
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
/**
* Render one logged value for the JSON channel.
*
* `JSON.stringify` cannot serialise an `Error`: `message` and `stack` live on
* the prototype and are non-enumerable, so an Error becomes `{}` and the
* structured log — the one an operator greps at 3am — carries no diagnostic
* information at all. Errors are flattened into their fields instead, and any
* other value that JSON cannot represent falls back to its string form rather
* than silently disappearing.
*/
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
let cachedRunId = null;
/**
* The correlation id of this process invocation.
*
* A CLI has no inbound request to inherit a request id from, so one is minted
* lazily (keeps `--help`/`--version` allocation-free) and then stable for the
* whole process. A host embedding this package can override it with
* `PI_RUN_ID` so its own trace and these logs share one id.
*/
function getRunId() {
	if (cachedRunId === null) {
		const injected = (process.env["PI_RUN_ID"] ?? "").trim();
		cachedRunId = injected.length > 0 ? injected : randomUUID();
	}
	return cachedRunId;
}
function buildJsonEntry(level, tag, args) {
	const [first, ...rest] = args;
	const message = typeof first === "string" || first === void 0 ? first : format(first);
	const entry = {
		timestamp: (/* @__PURE__ */ new Date()).toISOString(),
		level,
		message,
		runId: getRunId()
	};
	if (tag) entry["tag"] = tag;
	if (rest.length > 0) entry["meta"] = rest.map(toJsonValue);
	return JSON.stringify(entry);
}
function buildPrettyLine(level, tag, args) {
	return `${tag ? `[${tag}] ` : ""}[${level.toUpperCase()}] ${format(...args)}\n`;
}
function write(level, tag, args) {
	if (!isEnabled(level)) return;
	const line = isJsonFormat() ? `${buildJsonEntry(level, tag, args)}\n` : buildPrettyLine(level, tag, args);
	process.stderr.write(line);
}
/** Create a logger, optionally tagged with the component that emits the message. */
function createLogger(tag) {
	return {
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
export { getRunId as n, logger as r, createLogger as t };
