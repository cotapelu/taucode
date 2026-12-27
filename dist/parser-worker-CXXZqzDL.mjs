import path from "node:path";
import { fileURLToPath } from "node:url";
import * as fs from "fs/promises";
import { Worker } from "worker_threads";
// src/extensions/capability-system/plugins/codebase/capabilities/parser-worker.ts
/** Timeout of a single parser worker. */
const PARSER_TIMEOUT_MS = 1e4;
/** Worker script name. */
const WORKER_FILENAME = "parserWorker.js";
/**
* Where the bundler puts this module relative to it.
*
* `scripts/copy-runtime-assets.ts` mirrors the source tree into `dist/`, so the
* worker lands at
* `dist/extensions/capability-system/plugins/codebase/capabilities/parserWorker.js`.
* In the source tree it sits next to this file, plain and simple.
*
* The catch is that this module is both a build entry (the `plugins` glob that
* picks up every `.ts` file below `plugins/`) and an import target, so the
* bundler hoists its implementation into a shared chunk at the `dist/` root and
* turns the co-located entry into a one-line re-export stub. `import.meta.url`
* inside the chunk therefore resolves to `dist/`, not to the capabilities
* directory, and the sibling path the previous implementation relied on
* (`dist/parserWorker.js`) does not exist. Resolving against the dirname alone
* silently broke every capability that parses — and because the failure
* surfaces as a worker error, `analyze_file` in particular looked like it had
* merely parsed nothing.
*/
const CAPABILITY_WORKER_SUBPATH = "extensions/capability-system/plugins/codebase/capabilities";
/** First successful resolution per worker file. */
let resolvedWorkerPath;
function workerCandidates(baseDir, workerFile = WORKER_FILENAME) {
	const candidates = [path.join(baseDir, workerFile)];
	for (let dir = baseDir; dir !== path.dirname(dir); dir = path.dirname(dir)) candidates.push(path.join(dir, CAPABILITY_WORKER_SUBPATH, workerFile));
	return candidates;
}
async function candidateExists(candidate) {
	try {
		await fs.access(candidate);
		return true;
	} catch {
		return false;
	}
}
async function resolveWorkerPath(workerFile = WORKER_FILENAME) {
	if (resolvedWorkerPath?.has(workerFile) === true) {
		const cached = resolvedWorkerPath.get(workerFile);
		if (cached !== void 0) return cached;
	}
	const candidates = workerCandidates(path.dirname(fileURLToPath(import.meta.url)), workerFile);
	for (const candidate of candidates) if (await candidateExists(candidate)) {
		resolvedWorkerPath ??= /* @__PURE__ */ new Map();
		resolvedWorkerPath.set(workerFile, candidate);
		return candidate;
	}
	throw new Error(`Parser worker not found (looked for ${workerFile}): ${candidates.join(", ")}. The worker is copied to dist/ by scripts/copy-runtime-assets.ts; run it, or rebuild, before using the codebase capabilities.`);
}
/** Settle the worker promise exactly once and stop the worker. */
function settle(state, worker, action) {
	if (state.settled) return;
	state.settled = true;
	if (state.timeout !== void 0) clearTimeout(state.timeout);
	worker.terminate();
	action();
}
function setupWorker(workerPath, content, state, resolve, reject) {
	const worker = new Worker(workerPath, { workerData: { content } });
	state.timeout = setTimeout(() => {
		settle(state, worker, () => reject(/* @__PURE__ */ new Error(`Parser timeout after ${PARSER_TIMEOUT_MS}ms`)));
	}, PARSER_TIMEOUT_MS);
	worker.on("message", (msg) => {
		settle(state, worker, () => {
			const msgError = msg["error"];
			if (msgError !== void 0 && msgError !== null) {
				reject(/* @__PURE__ */ new Error(`${typeof msgError === "string" ? msgError : JSON.stringify(msgError)} (content length ${content.length})`));
				return;
			}
			resolve(msg["ast"]);
		});
	});
	worker.on("error", (err) => settle(state, worker, () => reject(new Error(String(err)))));
	worker.on("exit", (code) => settle(state, worker, () => reject(/* @__PURE__ */ new Error(`Parser worker exited with code ${code}`))));
	return worker;
}
async function parseInWorker(content, workerFile) {
	const workerPath = await resolveWorkerPath(workerFile);
	return await new Promise((resolve, reject) => {
		setupWorker(workerPath, content, { settled: false }, resolve, reject);
	});
}
export { workerCandidates as a, resolveWorkerPath as i, WORKER_FILENAME as n, parseInWorker as r, CAPABILITY_WORKER_SUBPATH as t };
