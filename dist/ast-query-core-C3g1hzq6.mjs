import { G as _Object_, S as Number, _ as Union, q as Optional, y as String } from "./script-Dbj0kW9v.mjs";
import "./build-DJtVkVyB.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/ast-query-core.ts
/**
* codebase.ast_query core types, schema, and AST walking utility.
*
* Extracted from ast_query.ts to satisfy quality gate (max-lines: 300).
*/
const DEFAULT_MAX_RESULTS = 50;
const schema = _Object_({
	file: String({ description: "File path to query (relative to cwd)" }),
	query: _Object_({
		kind: Union([
			"function",
			"class",
			"call",
			"symbol",
			"import",
			"export"
		], { description: "Node kind to find" }),
		name: Optional(String({ description: "Name filter (exact or regex pattern)" })),
		parent: Optional(String({ description: "Parent container name (e.g., class name)" })),
		limit: Optional(Number({ description: "Max results (default 50)" }))
	}, {
		required: ["file", "query"],
		additionalProperties: false
	})
});
function walk(node, visitor, parent) {
	if (!node || typeof node !== "object") return;
	node["_parent"] = parent;
	visitor(node, parent);
	for (const key in node) {
		if (key === "_parent") continue;
		const child = node[key];
		if (child && typeof child === "object") walkAstOrArray(child, visitor, node);
	}
}
function walkAstOrArray(child, visitor, current) {
	if (Array.isArray(child)) for (const c of child) walk(c, visitor, current);
	else walk(child, visitor, current);
}
function nameMatches(name, pattern) {
	if (!pattern) return true;
	try {
		return new RegExp(pattern).test(name);
	} catch {
		return name === pattern;
	}
}
export { walk as i, nameMatches as n, schema as r, DEFAULT_MAX_RESULTS as t };
