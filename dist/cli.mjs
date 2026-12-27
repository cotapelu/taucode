#!/usr/bin/env node
import { t as bootMark } from "./boot-mark-CXtYVsR5.mjs";
import { a as formatMetrics } from "./metrics-DCaAdlx4.mjs";
import "./utils-hZCc--3t.mjs";
import { r as logger } from "./logger-BIr0eozD.mjs";
import { closeSync, existsSync, openSync, promises, readFileSync, readSync, readdirSync, rmSync, statSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
// src/utils/package-root.ts
/**
* Resolve a module's own location robustly across layouts.
*
* A bundler (vp pack / rolldown) inlines every module into one output file, so
* `import.meta.url`-relative paths computed for the source tree
* (`src/cli/dependencies.ts` -> `../../package.json`) point somewhere else
* entirely once bundled (`dist/cli.mjs` -> above the repo root). Walking up to
* the nearest `package.json` is layout-independent.
*/
/** Walk up from `startDir` to the nearest ancestor that contains package.json. */
function findPackageRoot(startDir) {
	let dir = startDir;
	while (dir !== dirname(dir)) {
		if (existsSync(join(dir, "package.json"))) return dir;
		dir = dirname(dir);
	}
	return startDir;
}
// src/utils/program-name.ts
/**
* The command name this package is invoked as.
*
* A fork of this SDK ships under its own bin name (this repo: `taucode`), but
* the help text and the error hints used to hardcode the upstream name, so a
* user typing `taucode --help` was told to re-run with `jf --help` — a command
* that does not exist on their machine. Deriving the name from the package's
* own `bin` map keeps every message correct for any fork.
*
* Deliberately dependency-free (only `findPackageRoot`): `cli/help.ts` and
* `cli/run.ts` both need it, and importing a module that pulls in `cli/run`
* from `cli/help` would create a cycle.
*/
/**
* Fallback kept so a manifest that cannot be read still renders help.
* This package's brand is `taucode` (Cycle 32 branding decision). The upstream
* `jf` spelling survives ONLY in the three compat surfaces below — each one is
* a contract an existing user (or an existing session file, or an existing
* dashboard) already depends on, so none of them may be renamed silently:
*
*   1. `jf_tags` — the persisted session entry type (`TAG_ENTRY_TYPE` in
*      cli/session-mutations.ts, matched by cli/session-store.ts). Renaming it
*      would orphan every tag in every existing session file.
*   2. `jf_command_*` — the Prometheus metric names emitted by
*      master-tool/commands/master_tool/stats.ts (6 series). Renaming them
*      breaks every scraper, alert rule and dashboard that queries them.
*   3. `jf` — the built-in prompt's `name` (`src/prompts/default-assistant
*      .prompt.ts`). `/prompt <name>` resolves templates by that name, so it is
*      the literal token a user types. Renaming is a breaking change; adding an
*      alias would be the non-breaking evolution (§8 add-optional-field).
*
* Everything else that used to spell the fork's name (help text, error hints,
* code comments, the curl temp-dir prefix) now derives from the package's own
* `bin` map or says `taucode` outright. This list is the single source of truth:
* when a new `jf` appears in the tree, it either belongs here or it is a bug.
*/
const FALLBACK_PROGRAM_NAME = "taucode";
let cachedProgramName;
/** Read the package's own `package.json`, or `undefined` when unreachable. */
function readPackageJson() {
	try {
		const packagePath = join(findPackageRoot(dirname(fileURLToPath(import.meta.url))), "package.json");
		return JSON.parse(readFileSync(packagePath, "utf8"));
	} catch {
		return;
	}
}
/** Resolve the command name once, then cache it for the process lifetime. */
function readProgramName() {
	if (cachedProgramName !== void 0 && cachedProgramName !== "") return cachedProgramName;
	const pkg = readPackageJson();
	const bin = typeof pkg?.bin === "string" ? { cli: pkg.bin } : pkg?.bin;
	cachedProgramName = (bin !== void 0 ? Object.keys(bin)[0] : void 0) ?? pkg?.name ?? FALLBACK_PROGRAM_NAME;
	return cachedProgramName;
}
// src/cli/args.ts
const SESSION_ACTIONS = [
	"list",
	"info",
	"delete",
	"create",
	"switch",
	"rename",
	"tag",
	"help"
];
const DEFAULT_OPTIONS = {
	resume: false,
	json: false,
	print: false,
	metrics: false
};
async function parseCliArgs(argv) {
	bootMark("parseCliArgs-start");
	const sessionCommand = parseSessionCommand(argv);
	bootMark("parseCliArgs-after-parseSessionCommand");
	if (sessionCommand) return sessionCommand;
	const fastCommand = parseFastCommand(argv);
	bootMark("parseCliArgs-after-parseFastCommand");
	if (fastCommand) return fastCommand;
	return await parseAgentCommand(argv);
}
/** The commands that are answered without loading the SDK. */
const FAST_COMMANDS = {
	"--help": { kind: "help" },
	"-h": { kind: "help" },
	"--version": { kind: "version" },
	"-v": { kind: "version" },
	"--metrics": { kind: "metrics" }
};
/**
* The command of an argument vector that only asks for the help or the
* version. The SDK is not loaded for those, which keeps the startup fast.
*/
function parseFastCommand(argv) {
	if (argv.length !== 1) return void 0;
	const cmd = FAST_COMMANDS[argv[0] ?? ""];
	if (!cmd) return void 0;
	return cmd;
}
function parseSessionCommand(argv) {
	if (argv[0] !== "session") return;
	const action = argv[1];
	if (!action) return {
		kind: "session",
		action: "help",
		args: []
	};
	if (!SESSION_ACTIONS.includes(action)) return {
		kind: "error",
		message: `Unknown session command '${action}'. Supported: ${SESSION_ACTIONS.join(", ")}.`
	};
	return {
		kind: "session",
		action,
		args: argv.slice(2)
	};
}
async function parseAgentCommand(argv) {
	bootMark("parseAgentCommand-start");
	const parsed = await importSdkParseArgs(argv);
	bootMark("parseAgentCommand-after-import-sdk");
	const unknownError = checkUnknownFlags(parsed);
	if (unknownError) return unknownError;
	const diagnosticError = checkDiagnostics(parsed);
	if (diagnosticError) return diagnosticError;
	if (parsed.help === true) return { kind: "help" };
	if (parsed.version === true) return { kind: "version" };
	return buildAgentCommand(parsed);
}
/** Import the SDK and parse agent-mode flags (loaded on demand due to ~2s import cost). */
async function importSdkParseArgs(argv) {
	bootMark("parseAgentCommand-before-import-sdk");
	const { parseArgs } = await import("@earendil-works/pi-coding-agent");
	return parseArgs(argv);
}
/** Trả về lỗi nếu có cờ không được nhận biết. */
function checkUnknownFlags(parsed) {
	const unknown = [...parsed.unknownFlags.keys()];
	if (unknown.length > 0) return {
		kind: "error",
		message: `Unknown option(s): ${unknown.map((flag) => `--${flag}`).join(", ")}.`
	};
}
/** Trả về lỗi nếu có diagnostic từ SDK. */
function checkDiagnostics(parsed) {
	const errors = parsed.diagnostics.filter((diagnostic) => diagnostic.type === "error");
	if (errors.length > 0) return {
		kind: "error",
		message: errors.map((diagnostic) => diagnostic.message).join("; ")
	};
}
/** Xây dựng CliCommand loại agent từ kết quả parse của SDK. */
function buildAgentCommand(parsed) {
	const options = {
		...DEFAULT_OPTIONS,
		resume: parsed.continue === true,
		session: parsed.session,
		model: parsed.model,
		provider: parsed.provider,
		json: parsed.mode === "json",
		print: parsed.print === true
	};
	const message = parsed.messages.join(" ").trim();
	if (message.length > 0) return {
		kind: "agent",
		message,
		options
	};
	if (options.print) return {
		kind: "error",
		message: "--print requires a prompt message."
	};
	return {
		kind: "agent",
		options
	};
}
// src/cli/agent-dir.ts
/**
* The agent directory of the Pi SDK, mirrored so the CLI does not have to
* import the SDK (which costs about two seconds) for the commands that only
* read the session files.
*
* The behaviour is pinned against the SDK itself in
* `src/tests/cli-startup.test.ts`: every configuration must produce the same
* directory as `getAgentDir()` of the SDK.
*/
/** The environment variable that overrides the agent directory. */
const AGENT_DIR_ENV = "PI_CODING_AGENT_DIR";
/** Expand a leading tilde and a file URL, exactly like the SDK. */
function expandTildePath(path) {
	if (path === "~") return homedir();
	if (path.startsWith("~/") || path.startsWith("~\\")) return join(homedir(), path.slice(2));
	if (path.startsWith("file://")) return fileURLToPath(path);
	return path;
}
/** The agent directory of the SDK. */
function agentDir() {
	const envDir = process.env[AGENT_DIR_ENV];
	if (envDir !== void 0 && envDir !== "") return expandTildePath(envDir);
	return join(homedir(), ".pi", "agent");
}
// src/cli/help.ts
function renderUsage(program) {
	return [
		`${program} - Pi coding agent`,
		"",
		"Usage:",
		`  ${program}                          Start the interactive agent`,
		`  ${program} "<prompt>"              Run a prompt (interactive on a TTY, print mode otherwise)`,
		`  ${program} --print "<prompt>"      Run a prompt non-interactively and exit`,
		`  ${program} --continue               Resume the most recent session of this directory`,
		`  ${program} --session <id|path>      Resume a specific session`,
		`  ${program} --mode json "<prompt>"  Stream JSON events instead of text`
	];
}
function renderSessionCommands(program) {
	return [
		"",
		"Session commands:",
		`  ${program} session list             List stored sessions`,
		`  ${program} session info <id>        Show details of a session`,
		`  ${program} session create           Create a new session in this directory`,
		`  ${program} session switch <id>      Make a session the most recent one`,
		`  ${program} session rename <id> <name>  Set the display name of a session`,
		`  ${program} session tag <id> <tag>   Attach a tag to a session`,
		`  ${program} session delete <id>      Delete a session (requires --yes)`
	];
}
function renderOtherOptions(program) {
	return [
		"",
		"Other options:",
		`  ${program} --help                   Show this help`,
		`  ${program} --version                Show the installed version`
	];
}
function renderHelp(program = readProgramName()) {
	return [
		...renderUsage(program),
		...renderSessionCommands(program),
		...renderOtherOptions(program)
	].join("\n");
}
function renderSessionHelp(program = readProgramName()) {
	return [
		`Usage: ${program} session <command> [arguments]`,
		"",
		"  list                      List stored sessions",
		"  info <id>                 Show details of a session",
		"  create [--name <name>]    Create a new session in this directory",
		"  switch <id>               Make a session the most recent one",
		"  rename <id> <name>        Set the display name of a session",
		"  tag <id> <tag> [--remove] Attach or remove a session tag",
		"  delete <id> --yes         Delete a session permanently",
		"  help                      Show this help"
	].join("\n");
}
// src/cli/session-store.ts
const KB = 1024;
const HEAD_TAIL_BYTES_MULTIPLIER = 32;
const HEADER_BYTES_MULTIPLIER = 4;
/** Bytes read from the beginning of a transcript (header and early metadata). */
const HEAD_BYTES = HEAD_TAIL_BYTES_MULTIPLIER * KB;
/** Bytes read from the end of a transcript (latest name and tags). */
const TAIL_BYTES = HEAD_TAIL_BYTES_MULTIPLIER * KB;
/** Bytes read when only the session header is required. */
const HEADER_BYTES = HEADER_BYTES_MULTIPLIER * KB;
function collectSessionFiles(current, files) {
	let entries;
	try {
		entries = readdirSync(current, { withFileTypes: true });
	} catch {
		return files;
	}
	for (const entry of entries) {
		const absolutePath = join(current, entry.name);
		if (entry.isDirectory()) collectSessionFiles(absolutePath, files);
		else if (entry.isFile() && entry.name.endsWith(".jsonl")) files.push(absolutePath);
	}
	return files;
}
/** Read the first `maxBytes` bytes of a file as text. */
function readHeadText(filePath, maxBytes) {
	let fd;
	try {
		fd = openSync(filePath, "r");
		const buffer = Buffer.alloc(maxBytes);
		const bytesRead = readSync(fd, buffer, 0, maxBytes, 0);
		return buffer.subarray(0, bytesRead).toString("utf8");
	} catch {
		return "";
	} finally {
		if (fd !== void 0) closeSync(fd);
	}
}
/**
* Read the last `maxBytes` bytes of a file as text.
* Transcripts grow without bound, so the newest metadata (display name and
* tags) is looked up at the end of the file instead of scanning it entirely.
*/
function readTailText(filePath, maxBytes) {
	let fd;
	try {
		const size = statSync(filePath).size;
		if (size <= maxBytes) return readHeadText(filePath, maxBytes);
		fd = openSync(filePath, "r");
		const buffer = Buffer.alloc(maxBytes);
		const bytesRead = readSync(fd, buffer, 0, maxBytes, size - maxBytes);
		return buffer.subarray(0, bytesRead).toString("utf8");
	} catch {
		return "";
	} finally {
		if (fd !== void 0) closeSync(fd);
	}
}
function parseHeader(line) {
	if (!line) return;
	try {
		const parsed = JSON.parse(line);
		return parsed.type === "session" ? parsed : void 0;
	} catch {
		return;
	}
}
/** The header is always the first line of a transcript. */
function readHeader(filePath) {
	return parseHeader(readHeadText(filePath, HEADER_BYTES).split("\n")[0]);
}
/** The latest display name inside a chunk of the transcript. */
function findNameIn(text) {
	let name;
	for (const line of text.split("\n")) try {
		const entry = JSON.parse(line);
		if (entry.type === "session_info" && entry.name) name = entry.name;
	} catch {
		continue;
	}
	return name;
}
/** The tags inside a chunk of the transcript. */
function findTagsIn(text) {
	const tags = [];
	for (const line of text.split("\n")) {
		if (!line.includes("jf_tags")) continue;
		try {
			const entry = JSON.parse(line);
			if (entry.type !== "custom" || entry.customType !== "jf_tags") continue;
			tags.push(...entry.data?.tags ?? []);
		} catch {
			continue;
		}
	}
	return tags;
}
function readSessionSummary(filePath) {
	const header = readHeader(filePath);
	if (!header?.id) return;
	const head = readHeadText(filePath, HEAD_BYTES);
	const tail = readTailText(filePath, TAIL_BYTES);
	const name = findNameIn(tail) ?? findNameIn(head);
	const tags = [.../* @__PURE__ */ new Set([...findTagsIn(head), ...findTagsIn(tail)])];
	return {
		id: header.id,
		name: name ?? "",
		tags,
		timestamp: header.timestamp ?? "",
		cwd: header.cwd ?? "",
		filePath
	};
}
function listSessions(roots) {
	return roots.flatMap((root) => collectSessionFiles(root, [])).map(readSessionSummary).filter((summary) => summary !== void 0).sort((left, right) => right.timestamp.localeCompare(left.timestamp));
}
/** Pick the session matching the id exactly, or the only one sharing a prefix. */
function pickSession(sessions, id) {
	const exact = sessions.find((session) => session.id === id);
	if (exact) return exact;
	const prefixed = sessions.filter((session) => session.id.startsWith(id));
	return prefixed.length === 1 ? prefixed[0] : void 0;
}
/**
* Narrow the candidate transcripts before reading them.
* Session files are named `<timestamp>_<id>.jsonl`, so the file name already
* carries the id and only the matching files need to be parsed.
*/
function candidatesForId(files, id) {
	const named = files.filter((file) => basename(file).includes(id));
	return named.length > 0 ? named : files;
}
/** Read only the headers of every transcript (cheap fallback lookup). */
function headerSummaries(files) {
	const summaries = [];
	for (const filePath of files) {
		const header = readHeader(filePath);
		if (!header?.id) continue;
		summaries.push({
			id: header.id,
			tags: [],
			timestamp: header.timestamp ?? "",
			cwd: header.cwd ?? "",
			filePath
		});
	}
	return summaries;
}
function findSession(roots, id) {
	const files = roots.flatMap((root) => collectSessionFiles(root, []));
	const named = candidatesForId(files, id);
	if (named.length < files.length) {
		const matched = pickSession(named.map(readSessionSummary).filter((summary) => summary !== void 0), id);
		if (matched) return matched;
	}
	const matched = pickSession(headerSummaries(files), id);
	if (!matched) return;
	return readSessionSummary(matched.filePath) ?? matched;
}
function deleteSession(roots, id) {
	const session = findSession(roots, id);
	if (!session) return false;
	rmSync(session.filePath, { force: true });
	return true;
}
/** Mirrors the SDK layout: sessions are grouped per encoded working directory. */
function projectSessionRoot(agentDir, cwd) {
	const safePath = `--${resolve(cwd).replace(/^[/\\]/, "").replace(/[/\\:]/g, "-")}--`;
	return join(agentDir, "sessions", safePath);
}
// src/cli/run.ts
function handleCliCommand(command, deps) {
	switch (command.kind) {
		case "help":
			deps.write(renderHelp(programName(deps)));
			return 0;
		case "version":
			deps.write(deps.version);
			return 0;
		case "metrics": return 0;
		case "error": return reportError(command.message, deps);
		case "session": return runSessionCommand(command.action, command.args, deps);
		case "agent": return deps.runAgent(command.options, command.message);
		default: return 0;
	}
}
async function runCli(argv, deps) {
	bootMark("runCli-start");
	const command = await parseCliArgs(argv);
	bootMark("runCli-after-parseCliArgs");
	return await handleCliCommand(command, deps);
}
/** The command name to show in messages, resolved once per process. */
function programName(deps) {
	return deps.programName ?? readProgramName();
}
function reportError(message, deps) {
	deps.writeError(`❌ ${message}`);
	deps.writeError(`Run '${programName(deps)} --help' to see the supported commands.`);
	return 1;
}
function handleSessionInfoOrHelp(action, args, deps) {
	if (action === "help") {
		deps.write(renderSessionHelp(programName(deps)));
		return 0;
	}
	if (action === "info") return sessionInfoCommand(args, deps);
	return null;
}
async function handleSessionAction(action, args, deps) {
	if (action === "list") return listSessionsCommand(args, deps);
	if (action === "delete") return sessionDeleteCommand(args, deps);
	if (action === "create") return await sessionCreateCommand(args, deps);
	if (action === "switch") return await sessionSwitchCommand(args, deps);
	if (action === "rename") return await sessionRenameCommand(args, deps);
	if (action === "tag") return await sessionTagCommand(args, deps);
	return 0;
}
async function runSessionCommand(action, args, deps) {
	return handleSessionInfoOrHelp(action, args, deps) ?? await handleSessionAction(action, args, deps) ?? 0;
}
function listSessionsCommand(args, deps) {
	const all = args.includes("--all");
	const sessions = listSessions(all ? [deps.globalSessionRoot] : [deps.projectSessionRoot]);
	const scope = all ? deps.globalSessionRoot : deps.projectSessionRoot;
	if (sessions.length === 0) {
		deps.write(`No sessions found in ${scope}`);
		return 0;
	}
	deps.write(`Sessions in ${scope}:`);
	for (const session of sessions) {
		const name = session.name ? ` ${session.name}` : "";
		const tags = session.tags.length > 0 ? ` [${session.tags.join(", ")}]` : "";
		deps.write(`  ${session.id}${name}${tags}  ${session.timestamp}  ${session.cwd}`);
	}
	return 0;
}
function validateSessionId(args, deps) {
	const id = args[0];
	if (!id) {
		reportError(`'${programName(deps)} session info' requires a session id.`, deps);
		return null;
	}
	return id;
}
function findSessionById(args, deps) {
	const id = validateSessionId(args, deps);
	if (!id) return null;
	const session = findSession([deps.projectSessionRoot, deps.globalSessionRoot], id);
	if (!session) {
		reportError(`No session matching '${id}'.`, deps);
		return null;
	}
	return {
		id,
		session
	};
}
function writeSessionInfo(deps, session) {
	deps.write(`id:       ${session.id}`);
	if (session.name !== void 0 && session.name !== "") deps.write(`name:     ${session.name}`);
	if (session.tags.length > 0) deps.write(`tags:     ${session.tags.join(", ")}`);
	deps.write(`created:  ${session.timestamp}`);
	deps.write(`cwd:      ${session.cwd}`);
	deps.write(`file:     ${session.filePath}`);
}
function sessionInfoCommand(args, deps) {
	const found = findSessionById(args, deps);
	if (!found) return 1;
	writeSessionInfo(deps, found.session);
	return 0;
}
function sessionDeleteCommand(args, deps) {
	const id = args.find((argument) => argument !== "--yes");
	if (!id) return reportError(`'${programName(deps)} session delete' requires a session id.`, deps);
	if (!args.includes("--yes")) return reportError("Deleting a session is irreversible; re-run with --yes to confirm.", deps);
	if (!deleteSession([deps.projectSessionRoot, deps.globalSessionRoot], id)) return reportError(`No session matching '${id}'.`, deps);
	deps.write(`Deleted session ${id}`);
	return 0;
}
function createSessionResultMessage(created) {
	const lines = [`Created session ${created.id}`, `file:      ${created.filePath}`];
	if (created.tags.length > 0) lines.push(`tags:      ${created.tags.join(", ")}`);
	return lines;
}
async function createSessionViaOperations(operations, args, deps) {
	const name = readFlagValue(args, "--name");
	const tags = readFlagValues(args, "--tag");
	try {
		const createOptions = {
			cwd: process.cwd(),
			sessionDir: deps.projectSessionRoot,
			tags
		};
		if (name !== void 0) createOptions.name = name;
		const created = await operations.create(createOptions);
		for (const line of createSessionResultMessage(created)) deps.write(line);
		return 0;
	} catch (error) {
		return reportError(`Could not create the session: ${errorMessage(error)}`, deps);
	}
}
async function sessionCreateCommand(args, deps) {
	const operations = await loadSessionOperations$1(deps);
	if (!operations) return reportError("Session creation is unavailable in this build.", deps);
	return await createSessionViaOperations(operations, args, deps);
}
/** True when the resolution is an exit code rather than the resolved pair. */
function isExitCode(resolution) {
	return typeof resolution === "number";
}
/**
* Resolve the session a mutating command targets, and the operations it needs.
*
* Returns the exit code to report instead when either is missing. The three
* commands that share this shape switch, rename and tag; create and delete
* deliberately do not go through it, because one has no session to find and the
* other needs no operations loader.
*/
async function resolveSessionAndOperations(deps, id, action) {
	const session = findSession([deps.projectSessionRoot, deps.globalSessionRoot], id);
	if (!session) return reportError(`No session matching '${id}'.`, deps);
	const operations = await loadSessionOperations$1(deps);
	if (!operations) return reportError(`Session ${action} is unavailable in this build.`, deps);
	return {
		session,
		operations
	};
}
async function sessionSwitchCommand(args, deps) {
	const id = args.find((argument) => !argument.startsWith("--"));
	if (!id) return reportError(`'${programName(deps)} session switch' requires a session id.`, deps);
	const resolved = await resolveSessionAndOperations(deps, id, "switching");
	if (isExitCode(resolved)) return resolved;
	try {
		const switched = await resolved.operations.switch(resolved.session.filePath);
		deps.write(`Switched to session ${switched.id}`);
		deps.write(`file:      ${switched.filePath}`);
		return 0;
	} catch (error) {
		return reportError(`Could not switch session: ${errorMessage(error)}`, deps);
	}
}
async function sessionRenameCommand(args, deps) {
	const [id, name] = args.filter((argument) => !argument.startsWith("--"));
	if (!id || !name) return reportError(`'${programName(deps)} session rename' requires a session id and a new name.`, deps);
	const resolved = await resolveSessionAndOperations(deps, id, "renaming");
	if (isExitCode(resolved)) return resolved;
	try {
		const renamed = await resolved.operations.rename(resolved.session.filePath, name);
		deps.write(`Renamed session ${renamed.id} to '${name}'`);
		return 0;
	} catch (error) {
		return reportError(`Could not rename the session: ${errorMessage(error)}`, deps);
	}
}
async function sessionTagCommand(args, deps) {
	const [id, ...tags] = args.filter((argument) => !argument.startsWith("--"));
	if (!id || tags.length === 0) return reportError(`'${programName(deps)} session tag' requires a session id and at least one tag.`, deps);
	const resolved = await resolveSessionAndOperations(deps, id, "tagging");
	if (isExitCode(resolved)) return resolved;
	try {
		const tagged = await resolved.operations.tag({
			filePath: resolved.session.filePath,
			tags,
			remove: args.includes("--remove")
		});
		deps.write(`Tags for session ${tagged.id}: ${tagged.tags.join(", ") || "(none)"}`);
		return 0;
	} catch (error) {
		return reportError(`Could not tag the session: ${errorMessage(error)}`, deps);
	}
}
async function loadSessionOperations$1(deps) {
	if (!deps.sessionOperations) return;
	try {
		return await deps.sessionOperations();
	} catch {
		return;
	}
}
function readFlagValue(args, flag) {
	const index = args.indexOf(flag);
	if (index === -1) return;
	return args[index + 1];
}
function readFlagValues(args, flag) {
	const values = [];
	for (let index = 0; index < args.length; index += 1) if (args[index] === flag) {
		const next = args[index + 1];
		if (next !== void 0) {
			values.push(next);
			index += 1;
		}
	}
	return values;
}
function errorMessage(error) {
	return error instanceof Error ? error.message : String(error);
}
// src/cli/dependencies.ts
function defaultSessionRoot() {
	return join(agentDir(), "sessions");
}
/** Session directory of the current working directory (SDK-compatible encoding). */
function currentProjectSessionRoot() {
	return projectSessionRoot(agentDir(), process.cwd());
}
function readPackageVersion() {
	try {
		const packagePath = join(findPackageRoot(dirname(fileURLToPath(import.meta.url))), "package.json");
		const content = readFileSync(packagePath, "utf8");
		return JSON.parse(content).version ?? "unknown";
	} catch {
		return "unknown";
	}
}
async function resolveSessionFile(session, sessionRoot) {
	if (session.includes("/") || session.endsWith(".jsonl")) try {
		await promises.access(session);
		return session;
	} catch {
		return;
	}
	return findSession([currentProjectSessionRoot(), sessionRoot], session)?.filePath;
}
function markRunAgent(stage) {
	bootMark(`runAgent-${stage}`);
	return 0;
}
async function selectMode(runtime, options, message) {
	if (message && (options.print || !process.stdout.isTTY)) {
		const { runPrintMode } = await import("@earendil-works/pi-coding-agent");
		return await runPrintMode(runtime, {
			mode: options.json ? "json" : "text",
			initialMessage: message
		});
	}
	const { InteractiveMode } = await import("@earendil-works/pi-coding-agent");
	await new InteractiveMode(runtime, { initialMessage: message ?? "" }).run();
	return 0;
}
async function runAgent(options, message) {
	markRunAgent("start");
	const { createRuntime } = await import("./main.mjs");
	markRunAgent("after-import-main");
	markRunAgent("after-import-sdk");
	const sessionRoot = defaultSessionRoot();
	const sessionFile = options.session ? await resolveSessionFile(options.session, sessionRoot) : void 0;
	markRunAgent("after-resolveSession");
	const runtime = await createRuntime({
		sessionFile: sessionFile ?? "",
		resume: options.resume
	});
	markRunAgent("after-createRuntime");
	markRunAgent("before-interactiveMode");
	const result = await selectMode(runtime, options, message);
	markRunAgent("after-interactiveMode");
	return result;
}
/**
* Session mutations are loaded on demand: the SDK session manager is only
* needed for create/switch/rename/tag, never for list/info/delete.
*/
async function loadSessionOperations() {
	const operations = await import("./session-operations-Cgqb6C0C.mjs");
	return {
		create: operations.createSession,
		rename: operations.renameSession,
		tag: operations.tagSession,
		switch: operations.switchSession
	};
}
function createDefaultDependencies() {
	return {
		write: (text) => process.stdout.write(`${text}\n`),
		writeError: (text) => process.stderr.write(`${text}\n`),
		version: readPackageVersion(),
		programName: readProgramName(),
		projectSessionRoot: currentProjectSessionRoot(),
		globalSessionRoot: defaultSessionRoot(),
		runAgent,
		sessionOperations: loadSessionOperations
	};
}
// src/cli/output-guard.ts
/** True when the error is the standard "consumer closed the pipe" condition. */
function isBrokenPipeError(error) {
	if (typeof error !== "object" || error === null) return false;
	return error.code === "EPIPE";
}
/**
* Protect the process from an unhandled `error` event when the consumer closes
* the pipe early (`taucode session list | head`). A broken pipe is a normal end of
* output, not a crash; any other stream error is reported as a failure.
*/
function guardOutputStreams(streams = [process.stdout, process.stderr], exit = (code) => process.exit(code)) {
	for (const stream of streams) stream.on("error", (error) => {
		exit(isBrokenPipeError(error) ? 0 : 1);
	});
}
// src/cli.ts
bootMark("cli-start");
bootMark("cli-after-import-dependencies");
bootMark("cli-after-import-runCli");
bootMark("cli-after-import-output-guard");
guardOutputStreams();
bootMark("cli-after-guardOutputStreams");
bootMark("cli-before-runCli");
const argv = process.argv.slice(2);
if (argv.includes("--metrics")) {
	process.stdout.write(formatMetrics());
	process.exitCode = 0;
	process.exit(0);
}
runCli(argv, createDefaultDependencies()).then((exitCode) => {
	bootMark("cli-after-runCli-resolve");
	process.exitCode = exitCode;
}).catch((err) => {
	logger.error("Fatal:", err);
	process.exitCode = 1;
});
export {};
