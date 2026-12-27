import { r as parseInWorker } from "../../../../../parser-worker-CXXZqzDL.mjs";
import { a as formatOutput, n as complexityRating, o as loadAnalysisInput, s as miRating, t as analyzeComplexity } from "../../../../../complexity-metrics-28-u2ugE.mjs";
import { v as schema } from "../../../../../complexity-core-CYXPcTRz.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/complexity.ts
/**
* codebase.complexity capability
*
* Computes code complexity metrics: cyclomatic complexity, Halstead metrics,
* maintainability index, and other quality indicators for a file.
*
* Split from the original 335-line God Object into focused modules:
*   complexity-core.ts    - Types, schema, constants
*   complexity-walker.ts  - AST walker, decision counting
*   complexity-halstead.ts - Halstead metrics collection and computation
*   complexity-metrics.ts - Analysis orchestration, formatting, ratings
*/
async function parseAST(content) {
	return await parseInWorker(content);
}
async function execute(params, ctx) {
	const input = await loadAnalysisInput(ctx.cwd ?? process.cwd(), params.file);
	if ("error" in input) return input.error;
	let ast;
	try {
		ast = await parseAST(input.content);
	} catch (err) {
		return {
			content: [{
				type: "text",
				text: `Parse error: ${err.message}`
			}],
			isError: true,
			details: {
				file: params.file,
				error: err.message
			}
		};
	}
	const result = analyzeComplexity(params.file, input.language, input.lines, ast);
	return {
		content: [{
			type: "text",
			text: formatOutput(result)
		}],
		isError: false,
		details: result
	};
}
var complexity_default = {
	execute,
	schema
};
export { complexityRating, complexity_default as default, execute, miRating, schema };
