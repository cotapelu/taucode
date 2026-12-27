import { r as schema } from "../../../../../ast-query-core-C3g1hzq6.mjs";
import { r as parseQueryTarget, t as buildQuerySummary } from "../../../../../ast-query-report-DGNWaBFv.mjs";
import { t as collectMatches } from "../../../../../ast-query-match-c7Y37H1g.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/ast_query.ts
/**
* codebase.ast_query capability
*
* Query AST for specific nodes (functions, classes, calls, symbols) with filtering.
*
* Split from the original 398-line God Object into focused modules:
*   ast-query-core.ts   - Types, schema, walk function, nameMatches
*   ast-query-match.ts  - Match collection helpers (recordMatch, createCollectMatchesVisitor, collectMatches, isMethodBodyExpression)
*   ast-query-report.ts - Report builders (buildQuerySummary, targetMissing, parseFailed, parseQueryTarget)
*/
async function execute(params, ctx) {
	const parsed = await parseQueryTarget(ctx.cwd ?? process.cwd(), params.file);
	if ("error" in parsed) return parsed.error;
	const matches = collectMatches(parsed.ast, params.query);
	return {
		content: [{
			type: "text",
			text: buildQuerySummary(params.query, params.file, matches)
		}],
		details: {
			file: params.file,
			query: params.query,
			matches
		},
		isError: false
	};
}
var ast_query_default = {
	execute,
	schema
};
export { ast_query_default as default, execute };
