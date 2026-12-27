import { r as executeInternal } from "../../../../../analyze-ast-io-DGxBtewE.mjs";
import { n as targetExists, t as resolveAnalysisTarget } from "../../../../../analyze-ast-security-Db0GESgf.mjs";
import { n as schema } from "../../../../../analyze-ast-core-CiONY0ne.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/analyze_ast.ts
/**
* codebase.analyze_ast capability
*
* Deep analysis using @typescript-eslint/parser to extract accurate symbols,
* imports, exports, and type information from TypeScript/JavaScript.
*
* More accurate than regex-based analyze but slower.
*
* Split from the original 364-line God Object into focused modules:
*   analyze-ast-core.ts   - Types, schema, walker, addSymbol
*   analyze-ast-handlers.ts - Import/export/symbol handlers
*   analyze-ast-symbols.ts - Symbol collectors
*   analyze-ast-visitor.ts - Visitor factory
*   analyze-ast-io.ts     - Language detection, parseAST, executeInternal, buildSummary
*   analyze-ast-security.ts - resolveAnalysisTarget, targetExists
*/
async function execute(params, ctx) {
	const cwd = ctx.cwd ?? process.cwd();
	const target = resolveAnalysisTarget(cwd, params.file);
	if ("error" in target) return target.error;
	if (!await targetExists(target.filePath)) return {
		content: [{
			type: "text",
			text: `File not found: ${params.file}`
		}],
		isError: true,
		details: {
			file: params.file,
			exists: false
		}
	};
	const { detectLanguage } = await import("./analyze-ast-io.mjs");
	const language = detectLanguage(params.file);
	try {
		const { result, summary } = await executeInternal(target.filePath, params.file, language);
		return {
			content: [{
				type: "text",
				text: summary
			}],
			details: result,
			isError: false
		};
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
}
var analyze_ast_default = {
	execute,
	schema
};
export { analyze_ast_default as default, execute, schema };
