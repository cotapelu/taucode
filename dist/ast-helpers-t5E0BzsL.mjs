// src/extensions/capability-system/plugins/codebase/capabilities/audit/ast-helpers.ts
/** Parse TypeScript/JavaScript content into an AST. */
async function parseAST(content) {
	const mod = await import("@typescript-eslint/parser");
	const parse = mod.parse ?? mod.default?.parse;
	if (typeof parse !== "function") return null;
	return parse(content, {
		sourceType: "module",
		ecmaVersion: "latest",
		ts: true,
		jsx: true,
		errorOnUnknownVersion: false
	});
}
/** Recursively walk an AST node tree, calling `visitor` on each node. */
function walk(node, visitor, parent) {
	if (!node || typeof node !== "object") return;
	const current = node;
	visitor(current, parent);
	const obj = node;
	for (const key of Object.keys(obj)) {
		const child = obj[key];
		if (child && typeof child === "object") walkAstOrArray(child, visitor, current);
	}
}
function walkAstOrArray(node, visitor, parent) {
	if (Array.isArray(node)) for (const entry of node) walk(entry, visitor, parent);
	else walk(node, visitor, parent);
}
/** Method name of a CallExpression callee, whichever spelling arrived. */
function calleeMethodName(node) {
	const callee = node.callee;
	if (callee?.type === "MemberExpression" && callee.property?.type === "Identifier") return typeof callee.property.name === "string" ? callee.property.name : null;
	if (callee?.type === "Identifier" && typeof callee.name === "string") return callee.name;
	return null;
}
/** True when the node is a static string literal. */
function isStringLiteral(node) {
	return node.type === "Literal" && typeof node.value === "string";
}
/**
* True when the node interpolates or concatenates a string — the shape every
* detector below treats as dynamic (user-controlled) input.
*/
function isDynamicString(node) {
	if (node.type === "TemplateLiteral") return node["expressions"].length > 0;
	if (node.type !== "BinaryExpression" || node["operator"] !== "+") return false;
	const left = node["left"];
	const right = node["right"];
	if (isStringLiteral(left)) return true;
	if (left.type === "TemplateLiteral") return true;
	if (isStringLiteral(right)) return true;
	return right.type === "TemplateLiteral";
}
/** One-based location of an AST node. */
function locationOf(node) {
	const start = node.loc?.start;
	return {
		line: start?.line ?? 0,
		column: start?.column ?? 0
	};
}
/**
* Parse, then report the FIRST node for which `isFinding` returns true.
*
* A parse failure is not a finding: every detector swallows it (the caller
* asked about a file that does not parse, which the type gate reports).
*/
async function detectFirst(content, isFinding) {
	try {
		let found = null;
		walk(await parseAST(content), (node) => {
			if (found) return;
			if (isFinding(node)) found = node;
		});
		return found ? locationOf(found) : null;
	} catch {}
	return null;
}
export { locationOf as a, isStringLiteral as i, detectFirst as n, parseAST as o, isDynamicString as r, walk as s, calleeMethodName as t };
