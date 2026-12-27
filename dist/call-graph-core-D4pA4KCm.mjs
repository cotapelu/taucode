import { A as Integer, G as _Object_, M as Boolean, _ as Union, q as Optional, tt as _Array_, y as String$1 } from "./script-Dbj0kW9v.mjs";
import "./build-DJtVkVyB.mjs";
import path from "node:path";
// src/extensions/capability-system/plugins/codebase/capabilities/call-graph-core.ts
const schema = _Object_({
	file: String$1({ description: "Primary entry file path (relative to cwd)" }),
	entryPoints: Optional(_Array_(String$1(), { description: "Additional entry file paths for combined call graph" })),
	query: _Object_({
		kind: Optional(Union(["call"], { description: "Node kind; currently only 'call' supported" })),
		name: Optional(String$1({ description: "Filter calls by callee name (exact or regex)" })),
		depth: Optional(Integer({ description: "Max traversal depth (0 = unlimited, default 1)" })),
		includeCrossFile: Optional(Boolean({ description: "Follow imports to include cross-file calls (default false)" })),
		limit: Optional(Integer({ description: "Max edges to return (default 50)" }))
	}, { additionalProperties: false })
}, {
	required: ["file"],
	additionalProperties: false
});
/** Simple AST walker that sets `_parent` on each node. */
function walk(node, visitor, parent) {
	if (!node || typeof node !== "object") return;
	const current = node;
	current["_parent"] = parent;
	visitor(current, parent);
	for (const key in node) {
		if (key === "_parent") continue;
		const child = node[key];
		if (child && typeof child === "object") walkAstOrArray(child, visitor, current);
	}
}
function walkAstOrArray(child, visitor, current) {
	if (Array.isArray(child)) for (const entry of child) walk(entry, visitor, current);
	else walk(child, visitor, current);
}
/** Name matches filter pattern (exact or regex). */
function nameMatches(name, pattern) {
	if (!pattern) return true;
	try {
		return new RegExp(pattern).test(name);
	} catch {
		return name === pattern;
	}
}
/** Every path an import specifier may resolve to, extension-first. */
function importCandidates(base) {
	return [
		base,
		base + ".ts",
		base + ".tsx",
		base + ".js",
		base + ".jsx",
		path.resolve(base, "index.ts"),
		path.resolve(base, "index.js")
	];
}
/** The named-function node kinds, whichever spelling arrived. */
function functionLike(node) {
	return node.type === "FunctionDeclaration" || node.type === "FunctionExpression" || node.type === "ArrowFunctionExpression" || node.type === "MethodDefinition";
}
/** A function-like node's own name, or undefined when it has none. */
function functionName(node) {
	if (node.type === "MethodDefinition") {
		const key = node.key;
		const named = key?.name ?? key?.value;
		return typeof named === "string" ? named : void 0;
	}
	const idName = node.id?.name;
	return typeof idName === "string" ? idName : void 0;
}
/** Every named function in one file, keyed by `fileRel:name`. */
function collectFuncs(ast, fileRel) {
	const funcs = /* @__PURE__ */ new Map();
	walk(ast, (node) => {
		if (!functionLike(node)) return;
		const name = functionName(node);
		if (!name) return;
		funcs.set(`${fileRel}:${name}`, {
			kind: "function",
			name,
			file: fileRel,
			line: node.loc?.start?.line ?? 0
		});
	});
	return funcs;
}
/** Every import in one file: local name -> { source, original }. */
function collectImports(ast) {
	const imports = /* @__PURE__ */ new Map();
	walk(ast, (node) => {
		if (node.type !== "ImportDeclaration") return;
		const source = typeof node.source?.value === "string" ? node.source.value : "";
		for (const entry of node.specifiers ?? []) {
			const sp = entry;
			const local = sp.local?.name;
			if (typeof local !== "string") continue;
			const imported = sp.imported?.name;
			imports.set(local, {
				source,
				original: typeof imported === "string" ? imported : local
			});
		}
	});
	return imports;
}
/** Every call in one file, with the function that made it. */
function collectCalls(ast, fileRel) {
	const calls = [];
	const funcStack = [];
	walk(ast, (node) => {
		if (functionLike(node)) {
			const name = functionName(node);
			if (name) funcStack.push(`${fileRel}:${name}`);
		}
		if (node.type === "CallExpression" && funcStack.length > 0) {
			const callee = node.callee;
			if (callee?.type === "Identifier") {
				const calleeName = callee["name"];
				if (calleeName) {
					const callerKey = funcStack[funcStack.length - 1];
					if (callerKey) calls.push({
						callerKey,
						calleeLocal: String(typeof calleeName === "string" ? calleeName : JSON.stringify(calleeName))
					});
				}
			}
		}
	});
	return calls;
}
export { functionName as a, schema as c, functionLike as i, walk as l, collectFuncs as n, importCandidates as o, collectImports as r, nameMatches as s, collectCalls as t };
