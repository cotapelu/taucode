// src/extensions/capability-system/plugins/codebase/capabilities/call-graph-report.ts
const DEFAULT_CALL_GRAPH_DEPTH = 1;
const DEFAULT_CALL_GRAPH_LIMIT = 50;
function determineRoots(file, entryPoints) {
	const roots = [file];
	if (entryPoints && Array.isArray(entryPoints)) {
		for (const ep of entryPoints) if (!roots.includes(ep)) roots.push(ep);
	}
	return roots;
}
function formatSummary(params, result, edges) {
	const { file, entryPoints, query } = params;
	const { depth = 1, includeCrossFile = false } = query;
	const name = query.name;
	return `
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- entryPoints nullish guard intentional
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- entryPoints nullish guard intentional
📊 Call Graph: ${file}${entryPoints?.length ? ` + ${entryPoints?.length} entryPoints` : ""}
🔍 Query: ${name ? `name="${name}"` : ""} depth=${depth} ${includeCrossFile ? "+cross-file" : ""}
📈 Stats: ${result.stats.nodeCount} nodes, ${result.stats.edgeCount} edges

Edges (${edges.length}):
${edges.map((e, i) => `  ${i + 1}. ${e.from.name} (${e.from.file}) → ${e.to.name} (${e.to.file})`).join("\n")}
`.trim();
}
export { formatSummary as i, DEFAULT_CALL_GRAPH_LIMIT as n, determineRoots as r, DEFAULT_CALL_GRAPH_DEPTH as t };
