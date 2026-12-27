import { o as importCandidates } from "./call-graph-core-D4pA4KCm.mjs";
import { dirname, resolve } from "path";
// src/extensions/capability-system/plugins/codebase/capabilities/call-graph-build.ts
/**
* Call graph resolution, edge building, and result assembly.
*
* Extracted from call_graph.ts to satisfy quality gate
* (max-lines: 300, max-lines-per-function: 20, max-depth: 3).
*/
function resolveCallee(call, callerPF, imports, absToFuncs) {
	const imp = imports.get(call.calleeLocal);
	if (imp) return resolveImportedCallee(imp, callerPF, absToFuncs);
	return resolveLocalCallee(call, callerPF);
}
function resolveImportedCallee(imp, callerPF, absToFuncs) {
	const callerDir = dirname(callerPF.fileAbs);
	const base = resolve(callerDir, imp.source);
	for (const cand of importCandidates(base)) {
		const funcs = absToFuncs.get(cand);
		if (!funcs) continue;
		for (const node of funcs.values()) if (node.name === imp.original) return node;
	}
	return null;
}
function resolveLocalCallee(call, callerPF) {
	const lk = `${callerPF.fileRel}:${call.calleeLocal}`;
	return callerPF.funcs.get(lk) ?? null;
}
/** The one edge a resolved call contributes, or null when filtered out. */
function edgeFor(pf, call, absToFuncs, nameFilter) {
	const toNode = resolveCallee(call, pf, pf.imports, absToFuncs);
	if (!toNode) return null;
	const fromNode = pf.funcs.get(call.callerKey);
	if (!fromNode) return null;
	if (nameFilter && !matchesName(toNode.name, nameFilter)) return null;
	return {
		from: fromNode,
		to: toNode
	};
}
function matchesName(name, pattern) {
	try {
		return new RegExp(pattern).test(name);
	} catch {
		return name === pattern;
	}
}
function buildAbsToFuncs(allFiles) {
	const map = /* @__PURE__ */ new Map();
	for (const pf of allFiles) map.set(pf.fileAbs, pf.funcs);
	return map;
}
function buildEdges(allFiles, absToFuncs, nameFilter, limit) {
	const edges = [];
	for (const pf of allFiles) for (const call of pf.calls) {
		const edge = edgeFor(pf, call, absToFuncs, nameFilter);
		if (edge) edges.push(edge);
	}
	if (limit && edges.length > limit) edges.length = limit;
	return edges;
}
function collectUniqueNodes(allFiles, edges) {
	const nodeSet = /* @__PURE__ */ new Map();
	for (const pf of allFiles) for (const node of pf.funcs.values()) {
		const nk = `${node.file}:${node.name}`;
		if (!nodeSet.has(nk)) nodeSet.set(nk, node);
	}
	for (const e of edges) {
		addNode(nodeSet, e.from);
		addNode(nodeSet, e.to);
	}
	return nodeSet;
}
function addNode(nodeSet, node) {
	const k = `${node.file}:${node.name}`;
	if (!nodeSet.has(k)) nodeSet.set(k, node);
}
function buildResult(nodeSet, edges) {
	return {
		nodes: Array.from(nodeSet.values()),
		edges,
		stats: {
			nodeCount: nodeSet.size,
			edgeCount: edges.length
		}
	};
}
export { edgeFor as a, collectUniqueNodes as i, buildEdges as n, buildResult as r, buildAbsToFuncs as t };
