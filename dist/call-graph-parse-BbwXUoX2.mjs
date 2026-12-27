import { r as parseInWorker } from "./parser-worker-CXXZqzDL.mjs";
import { n as collectFuncs, o as importCandidates, r as collectImports, t as collectCalls } from "./call-graph-core-D4pA4KCm.mjs";
import { dirname, resolve } from "path";
import { promises } from "fs";
// src/extensions/capability-system/plugins/codebase/capabilities/call-graph-parse.ts
/**
* Call graph file reading and parsing.
*
* Extracted from call_graph.ts to satisfy quality gate
* (max-lines: 300, max-lines-per-function: 20, max-depth: 3).
*/
/** Read and parse one file, or null when it cannot be read or parsed. */
async function parseSource(fileAbs) {
	let content;
	try {
		content = await promises.readFile(fileAbs, "utf-8");
	} catch {
		return null;
	}
	try {
		return await parseInWorker(content);
	} catch {
		return null;
	}
}
async function parseFile(cwd, fileRel) {
	const fileAbs = resolve(cwd, fileRel);
	try {
		await promises.access(fileAbs);
	} catch {
		return null;
	}
	const ast = await parseSource(fileAbs);
	if (!ast) return null;
	return {
		fileAbs,
		fileRel,
		funcs: collectFuncs(ast, fileRel),
		imports: collectImports(ast),
		calls: collectCalls(ast, fileRel)
	};
}
/** Follow every import of one parsed file, depth-bounded. */
async function followImports(pf, cwd, nextDepth, visit) {
	if (nextDepth < 0) return;
	const callerDir = dirname(pf.fileAbs);
	for (const imp of pf.imports.values()) {
		const found = await firstExisting(importCandidates(resolve(callerDir, imp.source)));
		if (!found) continue;
		await visit(relativeToCwd(cwd, found), nextDepth);
	}
}
/** The first candidate path that exists on disk, or undefined. */
async function firstExisting(candidates) {
	for (const cand of candidates) try {
		await promises.access(cand);
		return cand;
	} catch {}
}
/** A path under `cwd` expressed relative to it; unchanged when outside. */
function relativeToCwd(cwd, absPath) {
	return absPath.startsWith(cwd) ? absPath.slice(cwd.length + 1) : absPath;
}
async function collectAllFiles(cwd, roots, depth, includeCrossFile) {
	const visited = /* @__PURE__ */ new Set();
	const allFiles = [];
	async function visitFile(fileRel, currentDepth) {
		const pf = await parseFile(cwd, fileRel);
		if (!pf) return;
		if (visited.has(pf.fileAbs)) return;
		visited.add(pf.fileAbs);
		allFiles.push(pf);
		if (!includeCrossFile) return;
		await followImports(pf, cwd, currentDepth - 1, visitFile);
	}
	for (const root of roots) await visitFile(root, depth);
	return allFiles;
}
export { relativeToCwd as a, parseFile as i, firstExisting as n, followImports as r, collectAllFiles as t };
