import { n as resolveInAllFiles } from "./dependency-tree-resolve-D2JJyy-U.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/dependency-tree-graph.ts
const MAX_CYCLES = 100;
function createNodes(fileInfos) {
	const nodes = /* @__PURE__ */ new Map();
	for (const info of fileInfos) {
		const id = info.file;
		nodes.set(id, {
			id,
			file: info.file,
			exports: new Set(info.exports),
			imports: /* @__PURE__ */ new Map(),
			incoming: /* @__PURE__ */ new Set()
		});
	}
	return nodes;
}
function processFileImports(info, nodes, allFiles) {
	const fromId = info.file;
	const fromNode = nodes.get(fromId);
	if (!fromNode) return;
	for (const [srcSpecifier, symbols] of info.imports) {
		let targetId = null;
		if (srcSpecifier.startsWith(".") || srcSpecifier.startsWith("/")) {
			const resolved = resolveInAllFiles(srcSpecifier, info.file, allFiles);
			if (resolved) targetId = resolved;
		} else continue;
		if (targetId && nodes.has(targetId)) {
			fromNode.imports.set(targetId, symbols);
			const toNode = nodes.get(targetId);
			if (!toNode) continue;
			toNode.incoming.add(fromId);
		}
	}
}
function resolveImports(nodes, fileInfos, allFiles) {
	for (const info of fileInfos) processFileImports(info, nodes, allFiles);
}
function buildEdgesArray(nodes) {
	const edges = [];
	for (const [fromId, node] of nodes) for (const [toId, symbols] of node.imports) edges.push({
		from: fromId,
		to: toId,
		symbols
	});
	return edges;
}
function detectCycles(nodes) {
	const cycles = [];
	const visited = /* @__PURE__ */ new Set();
	const stack = [];
	const onStack = /* @__PURE__ */ new Set();
	for (const nodeId of nodes.keys()) {
		if (cycles.length >= MAX_CYCLES) break;
		if (!visited.has(nodeId)) dfsDetectCycle(nodeId, nodes, visited, stack, onStack, cycles);
	}
	return cycles;
}
/** Record one back-edge as a cycle, if the stack still holds its start. */
function recordCycle(toId, stack, cycles) {
	const start = stack.indexOf(toId);
	if (start === -1) return;
	cycles.push(stack.slice(start).concat(toId));
}
function dfsDetectCycle(nodeId, nodes, visited, stack, onStack, cycles) {
	if (cycles.length >= MAX_CYCLES) return;
	visited.add(nodeId);
	stack.push(nodeId);
	onStack.add(nodeId);
	const node = nodes.get(nodeId);
	if (!node) return;
	exploreImports(node, nodes, visited, stack, onStack, cycles);
	stack.pop();
	onStack.delete(nodeId);
}
function exploreImports(node, nodes, visited, stack, onStack, cycles) {
	for (const [toId] of node.imports) {
		if (cycles.length >= MAX_CYCLES) break;
		visitNode(toId, nodes, visited, stack, onStack, cycles);
	}
}
function visitNode(toId, nodes, visited, stack, onStack, cycles) {
	if (!visited.has(toId)) dfsDetectCycle(toId, nodes, visited, stack, onStack, cycles);
	else if (onStack.has(toId)) recordCycle(toId, stack, cycles);
}
function deduplicateCycles(cycles) {
	const uniqueCycles = [];
	const cycleKeys = /* @__PURE__ */ new Set();
	for (const cycle of cycles) {
		const key = cycle.slice(0, -1).sort().join("|");
		if (!cycleKeys.has(key)) {
			cycleKeys.add(key);
			uniqueCycles.push(cycle);
		}
	}
	return uniqueCycles;
}
function bfs(startNodes, nodes) {
	const reachable = /* @__PURE__ */ new Set();
	const queue = Array.from(startNodes);
	for (const node of startNodes) reachable.add(node);
	while (queue.length > 0) {
		const cur = queue.shift();
		if (!cur) continue;
		enqueueImports(cur, nodes, reachable, queue);
	}
	return reachable;
}
function enqueueImports(cur, nodes, reachable, queue) {
	const curNode = nodes.get(cur);
	if (!curNode) return;
	for (const [next] of curNode.imports) {
		if (reachable.has(next)) continue;
		reachable.add(next);
		queue.push(next);
	}
}
function computeReachable(nodes, entryPoints) {
	if (entryPoints && entryPoints.length > 0) return bfs(new Set(entryPoints.filter((p) => nodes.has(p))), nodes);
	return new Set(nodes.keys());
}
function filterNodes(nodes, reachable) {
	const filtered = /* @__PURE__ */ new Map();
	for (const [id, node] of nodes) if (reachable.has(id)) filtered.set(id, node);
	return filtered;
}
function filterEdges(edges, reachable) {
	return edges.filter((e) => reachable.has(e.from) && reachable.has(e.to));
}
function filterCycles(cycles, reachable) {
	return cycles.filter((cycle) => cycle.slice(0, -1).every((n) => reachable.has(n)));
}
function toReportNode(node) {
	return {
		id: node.id,
		file: node.file,
		exports: Array.from(node.exports),
		imports: Array.from(node.imports.keys())
	};
}
function buildGraph(fileInfos, allFiles, entryPoints) {
	const nodes = createNodes(fileInfos);
	resolveImports(nodes, fileInfos, allFiles);
	const edges = buildEdgesArray(nodes);
	const cycles = deduplicateCycles(detectCycles(nodes));
	const reachable = computeReachable(nodes, entryPoints);
	const filteredNodes = filterNodes(nodes, reachable);
	const filteredEdges = filterEdges(edges, reachable);
	const filteredCycles = filterCycles(cycles, reachable);
	return {
		nodes: Array.from(filteredNodes.values()).map(toReportNode),
		edges: filteredEdges,
		cycles: filteredCycles,
		summary: {
			totalFiles: filteredNodes.size,
			totalEdges: filteredEdges.length,
			cycleCount: filteredCycles.length
		}
	};
}
export { createNodes as a, filterCycles as c, resolveImports as d, toReportNode as f, computeReachable as i, filterEdges as l, buildEdgesArray as n, deduplicateCycles as o, buildGraph as r, detectCycles as s, bfs as t, filterNodes as u };
