import { promises } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { SessionManager } from "@earendil-works/pi-coding-agent";
// src/cli/session-mutations.ts
/** Custom session entry type used to persist jf tags. */
const TAG_ENTRY_TYPE = "jf_tags";
const HEADER_SCAN_MAX_LINES = 200;
/** Normalise a tag list: trimmed, de-duplicated, order preserved. */
function normalizeTags(tags) {
	const seen = /* @__PURE__ */ new Set();
	const normalized = [];
	for (const tag of tags) {
		const value = tag.trim();
		if (!value || seen.has(value)) continue;
		seen.add(value);
		normalized.push(value);
	}
	return normalized;
}
/** Merge tags according to the requested operation. */
function mergeTags(current, incoming, remove) {
	const normalizedIncoming = normalizeTags(incoming);
	if (!remove) return normalizeTags([...current, ...normalizedIncoming]);
	const removals = new Set(normalizedIncoming);
	return normalizeTags(current).filter((tag) => !removals.has(tag));
}
/** Read the persisted tag list from a session file (bounded to the header scan window). */
async function readSessionTags(filePath, maxLines = HEADER_SCAN_MAX_LINES) {
	try {
		await promises.access(filePath);
	} catch {
		return [];
	}
	const content = await promises.readFile(filePath, "utf8");
	const tags = [];
	for (const line of content.split("\n", maxLines)) {
		if (!line.includes("jf_tags")) continue;
		try {
			const entry = JSON.parse(line);
			if (entry.type !== "custom" || entry.customType !== "jf_tags") continue;
			tags.push(...entry.data?.tags ?? []);
		} catch {
			continue;
		}
	}
	return normalizeTags(tags);
}
/**
* Make a session the most recent one for its project so that
* `taucode --continue` resumes it. The SDK selects the session with the newest mtime.
*/
async function markSessionAsRecent(filePath) {
	const now = /* @__PURE__ */ new Date();
	await promises.utimes(filePath, now, now);
}
// src/cli/session-operations.ts
/**
* Create a new session file for the given project. The SDK only persists a
* session once an entry is appended, so a session-info entry is written to
* materialise the file.
*/
async function createSession(options) {
	await ensureSessionDir(options.sessionDir);
	const draftPath = createDraftPath(options.sessionDir);
	await writeDraftFile(draftPath);
	const opened = openSession(draftPath, options.cwd);
	const id = opened.getSessionId();
	const header = await readSessionHeader(draftPath);
	const filePath = finalFilePath(options.sessionDir, header, id);
	await renameDraft(draftPath, filePath);
	opened.setSessionFile(filePath);
	applyMetadata(opened, options.name, options.tags ?? []);
	return {
		id,
		filePath,
		tags: normalizeTags(options.tags ?? [])
	};
}
/** Ensure the session directory exists (fresh installs). */
async function ensureSessionDir(sessionDir) {
	await promises.mkdir(sessionDir, { recursive: true });
}
/** Build the temporary draft path for a new session file. */
function createDraftPath(sessionDir) {
	return join(sessionDir, `.pending-${randomUUID()}.jsonl`);
}
/** Write an empty draft file so the SDK can fill in the session header. */
async function writeDraftFile(draftPath) {
	await promises.writeFile(draftPath, "", { flag: "wx" });
}
/** Open a session draft and return the SessionManager instance. */
function openSession(draftPath, cwd) {
	return SessionManager.open(draftPath, void 0, cwd);
}
/** Read the session header written by the SDK. */
async function readSessionHeader(filePath) {
	const firstLine = (await promises.readFile(filePath, "utf8")).split("\n", 1)[0] ?? "";
	const header = JSON.parse(firstLine);
	return {
		id: header.id ?? "unknown",
		timestamp: header.timestamp ?? (/* @__PURE__ */ new Date()).toISOString()
	};
}
/** Compute the final SDK-conventional path: <timestamp>_<id>.jsonl. */
function finalFilePath(sessionDir, header, id) {
	const safeTs = header.timestamp.replace(/[:.]/g, "-");
	return join(sessionDir, `${safeTs}_${id}.jsonl`);
}
/** Rename the draft to its final path. */
async function renameDraft(draftPath, filePath) {
	await promises.rename(draftPath, filePath);
	await promises.rm(draftPath, { force: true });
}
/** Apply name and tags metadata to the opened session. */
function applyMetadata(opened, name, tags) {
	const trimmed = name?.trim();
	if (trimmed) opened.appendSessionInfo(trimmed);
	const normalized = normalizeTags(tags);
	if (normalized.length > 0) opened.appendCustomEntry(TAG_ENTRY_TYPE, { tags: normalized });
}
/** Rename a session by appending a session-info entry (the SDK keeps the latest). */
async function renameSession(filePath, name) {
	const trimmed = name.trim();
	if (!trimmed) throw new Error("Session name must not be empty");
	const manager = SessionManager.open(filePath);
	manager.appendSessionInfo(trimmed);
	return {
		id: manager.getSessionId(),
		filePath,
		tags: await readSessionTags(filePath)
	};
}
/** Add or remove persistent tags on a session. */
async function tagSession(options) {
	try {
		await promises.access(options.filePath);
	} catch {
		throw new Error(`Session file not found: ${options.filePath}`);
	}
	const next = mergeTags(await readSessionTags(options.filePath), options.tags, options.remove === true);
	const manager = SessionManager.open(options.filePath);
	manager.appendCustomEntry(TAG_ENTRY_TYPE, { tags: next });
	return {
		id: manager.getSessionId(),
		filePath: options.filePath,
		tags: next
	};
}
/** Make a session the most recent one of its project. */
async function switchSession(filePath) {
	try {
		await promises.access(filePath);
	} catch {
		throw new Error(`Session file not found: ${filePath}`);
	}
	const manager = SessionManager.open(filePath);
	await markSessionAsRecent(filePath);
	return {
		id: manager.getSessionId(),
		filePath,
		tags: await readSessionTags(filePath)
	};
}
export { createSession, renameSession, switchSession, tagSession };
