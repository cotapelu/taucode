import { relative } from "path";
// src/extensions/capability-system/plugins/codebase/capabilities/dependency-tree-report.ts
/**
* Dependency tree report formatting.
*
* Extracted from dependency_tree.ts to satisfy quality gate
* (max-lines: 300, max-lines-per-function: 20, max-depth: 3).
*/
function convertToRelative(cwd, absResult) {
	return {
		nodes: absResult.nodes.map((n) => ({
			id: relative(cwd, n.id),
			file: relative(cwd, n.file),
			exports: n.exports,
			imports: n.imports.map((imp) => relative(cwd, imp))
		})),
		edges: absResult.edges.map((e) => ({
			from: relative(cwd, e.from),
			to: relative(cwd, e.to),
			symbols: e.symbols
		})),
		cycles: absResult.cycles.map((cycle) => cycle.map((p) => relative(cwd, p))),
		summary: absResult.summary
	};
}
/** The summary block every report opens with. */
function summarySection(summary) {
	return [
		`📊 Summary:`,
		`   Files: ${summary.totalFiles}`,
		`   Import edges: ${summary.totalEdges}`,
		`   Cycles detected: ${summary.cycleCount}`,
		""
	].join("\n");
}
/** The entry-point block, or '' when the whole file set was analysed. */
function entryPointsSection(entryPoints) {
	if (entryPoints.length === 0) return "";
	return [
		`🚪 Entry Points: ${entryPoints.length}`,
		...entryPoints.map((ep) => `   - ${ep}`),
		""
	].join("\n");
}
/** The detected-cycles block, or '' when the graph is acyclic. */
function cyclesSection(cycles) {
	if (cycles.length === 0) return "";
	return [
		"⚠️  Cycles:",
		...cycles.map((cycle, i) => `   Cycle ${i + 1}: ${cycle.join(" → ")}`),
		""
	].join("\n");
}
/** One node's exports and imports, as two indented lines. */
function nodeLines(node) {
	const exports = node.exports.join(", ") !== "" ? node.exports.join(", ") : "(none)";
	const imports = node.imports.join(", ") !== "" ? node.imports.join(", ") : "(none)";
	return [
		`   ${node.file}`,
		`     Exports: ${exports}`,
		`     Imports from: ${imports}`
	];
}
/** The node block. */
function nodesSection(nodes) {
	return [`📋 Nodes (${nodes.length}):`, ...nodes.flatMap(nodeLines)].join("\n");
}
/** The edge block. */
function edgesSection(edges) {
	const lines = [`\n🔗 Edges (${edges.length}):`];
	for (const edge of edges) lines.push(`   ${edge.from} → ${edge.to} [${edge.symbols.join(", ")}]`);
	return lines.join("\n");
}
function formatOutput(g, entryPoints) {
	return [
		"📦 Dependency Tree Analysis",
		"",
		summarySection(g.summary),
		entryPointsSection(entryPoints),
		cyclesSection(g.cycles),
		nodesSection(g.nodes),
		edgesSection(g.edges)
	].join("\n");
}
export { formatOutput as a, entryPointsSection as i, cyclesSection as n, nodesSection as o, edgesSection as r, summarySection as s, convertToRelative as t };
