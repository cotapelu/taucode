import { G as _Object_, y as String } from "./script-Dbj0kW9v.mjs";
import "./build-DJtVkVyB.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/analyze-ast-core.ts
/**
* codebase.analyze_ast core types, schema, and AST walker.
*
* Extracted from analyze_ast.ts (364 lines) to satisfy quality gate
* (max-lines: 300, max-lines-per-function: 20).
*/
const schema = _Object_({ file: String({ description: "File path to analyze (relative to cwd)" }) }, {
	required: ["file"],
	additionalProperties: false
});
/** Simple AST walker. */
function walk(node, visitor, parent) {
	if (node === null || typeof node !== "object") return;
	visitor(node, parent);
	walkChildren(node, visitor);
}
function walkChildren(obj, visitor) {
	for (const key of Object.keys(obj)) {
		const child = obj[key];
		if (child !== null && typeof child === "object") {
			const entries = Array.isArray(child) ? child : [child];
			for (const entry of entries) walk(entry, visitor, obj);
		}
	}
}
/** Helper: add symbol if not duplicate. */
function addSymbol(result, symbol) {
	if (!result.symbols.some((s) => s.name === symbol.name && s.kind === symbol.kind && s.line === symbol.line)) result.symbols.push(symbol);
}
export { schema as n, walk as r, addSymbol as t };
