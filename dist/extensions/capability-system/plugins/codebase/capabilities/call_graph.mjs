import { a as functionName, c as schema, i as functionLike, l as walk, n as collectFuncs, o as importCandidates, r as collectImports, s as nameMatches, t as collectCalls } from "../../../../../call-graph-core-D4pA4KCm.mjs";
import { t as collectAllFiles } from "../../../../../call-graph-parse-BbwXUoX2.mjs";
import { i as collectUniqueNodes, n as buildEdges, r as buildResult, t as buildAbsToFuncs } from "../../../../../call-graph-build-BNpxaqEo.mjs";
import { i as formatSummary, r as determineRoots } from "../../../../../call-graph-report-CjJoPKRt.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/call_graph.ts
/**
* codebase.call_graph capability
*
* Build call graph from one or more entry files, optionally following imports.
* Supports filtering by callee name, depth limit, and result limit.
*
* Split from the original 408-line God Object into focused modules:
*   call-graph-core.ts   - Types, schema, walker, function/import/call collection
*   call-graph-parse.ts  - File reading/parsing, collectAllFiles, followImports
*   call-graph-build.ts  - Resolution, edge building, node collection, result assembly
*   call-graph-report.ts - formatSummary, determineRoots, defaults
*/
async function execute(params, ctx) {
	const cwd = ctx.cwd ?? process.cwd();
	const query = params.query;
	const depth = query.depth ?? 1;
	const includeCrossFile = query.includeCrossFile ?? false;
	const limit = query.limit ?? 50;
	const nameFilter = query.name;
	const roots = determineRoots(params.file, params.entryPoints);
	const allFiles = await collectAllFiles(cwd, roots, depth, includeCrossFile);
	const absToFuncs = buildAbsToFuncs(allFiles);
	const edges = buildEdges(allFiles, absToFuncs, nameFilter, limit);
	const nodeSet = collectUniqueNodes(allFiles, edges);
	const result = buildResult(nodeSet, edges);
	return {
		content: [{
			type: "text",
			text: formatSummary(params, result, edges)
		}],
		details: {
			file: params.file,
			entryPoints: params.entryPoints,
			query,
			result
		},
		isError: false
	};
}
var call_graph_default = {
	execute,
	schema
};
export { collectCalls, collectFuncs, collectImports, call_graph_default as default, execute, functionLike, functionName, importCandidates, nameMatches, schema, walk };
