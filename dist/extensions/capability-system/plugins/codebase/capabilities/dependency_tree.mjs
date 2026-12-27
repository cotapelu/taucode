import { G as _Object_, tt as _Array_, y as String } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { i as readAndParseFiles, n as parseFailure } from "../../../../../dependency-tree-core-a8kKioSv.mjs";
import { r as buildGraph } from "../../../../../dependency-tree-graph-B-fd62It.mjs";
import { a as formatOutput, t as convertToRelative } from "../../../../../dependency-tree-report-CpHCPzVW.mjs";
import { join } from "path";
// src/extensions/capability-system/plugins/codebase/capabilities/dependency_tree.ts
/**
* codebase.dependency_tree capability
*
* Builds a module dependency graph for TypeScript/JavaScript files.
* Detects cycles, computes per-file exports/imports, and provides reachable analysis from entry points.
*
* Split from the original 535-line God Object into focused modules:
*   dependency-tree-core.ts    - Types, AST walker, parseModule, readAndParseFiles, parseFailure
*   dependency-tree-resolve.ts - resolveInAllFiles, resolveTypedCounterpart, TYPED_EXTENSIONS
*   dependency-tree-graph.ts   - Graph building, cycle detection, reachability, filtering
*   dependency-tree-report.ts  - Report formatting (summary, nodes, edges, cycles)
*/
const schema = _Object_({
	files: _Array_(String(), { description: "List of file paths to analyze (relative to cwd)" }),
	entryPoints: _Array_(String(), {
		description: "Optional subset of files to treat as entry points. If omitted, files with no incoming imports are considered entries.",
		optional: true
	})
});
async function execute(params, ctx) {
	const cwd = ctx.cwd ?? process.cwd();
	if (params.files === void 0 || params.files === null || params.files.length === 0) return {
		content: [{
			type: "text",
			text: "No files provided"
		}],
		isError: true,
		details: { error: "files required" }
	};
	let fileInfos;
	let allFiles;
	try {
		({fileInfos, allFiles} = await readAndParseFiles(cwd, params.files));
	} catch (err) {
		return parseFailure(err, params.files);
	}
	const absResult = buildGraph(fileInfos, allFiles, params.entryPoints?.map((p) => join(cwd, p)));
	const relResult = convertToRelative(cwd, absResult);
	return {
		content: [{
			type: "text",
			text: formatOutput(relResult, params.entryPoints ?? [])
		}],
		isError: false,
		details: relResult
	};
}
export { execute, schema };
