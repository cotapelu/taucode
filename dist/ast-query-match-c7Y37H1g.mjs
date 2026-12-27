import { i as walk, n as nameMatches } from "./ast-query-core-C3g1hzq6.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/ast-query-match.ts
/**
* codebase.ast_query match helpers.
*
* Extracted from ast_query.ts to satisfy quality gate (max-lines-per-function: 20).
*/
const DEFAULT_MAX_RESULTS = 100;
/** A name read off a node, for the matchers that key on one. */
function nodeName(node) {
	const value = node?.name;
	return typeof value === "string" ? value : void 0;
}
function matchFunction(node) {
	if (node.type === "FunctionDeclaration" || node.type === "FunctionExpression") return {
		name: nodeName(node.id) ?? "<anonymous>",
		kind: "function"
	};
	if (node.type === "ArrowFunctionExpression") return {
		name: "<arrow>",
		kind: "arrow"
	};
	return null;
}
function matchClass(node) {
	if (node.type === "ClassDeclaration" || node.type === "ClassExpression") return {
		name: nodeName(node.id) ?? "<anonymous>",
		kind: "class"
	};
	return null;
}
function matchMethod(node) {
	if (node.type === "MethodDefinition") {
		const key = node.key;
		const named = typeof key?.name === "string" ? key.name : key?.value;
		const matchInfo = { kind: "method" };
		if (typeof named === "string") matchInfo.name = named;
		return matchInfo;
	}
	return null;
}
function matchCall(node) {
	if (node.type !== "CallExpression") return null;
	const callee = node.callee;
	let name;
	if (callee?.type === "Identifier") name = nodeName(callee);
	else if (callee?.type === "MemberExpression") name = nodeName(callee.property);
	if (name) return {
		name,
		kind: "call"
	};
	return null;
}
function matchVariable(node) {
	if (node.type === "VariableDeclarator" && node.id?.type === "Identifier") {
		const matchInfo = { kind: "variable" };
		const name = nodeName(node.id);
		if (name !== void 0) matchInfo.name = name;
		return matchInfo;
	}
	return null;
}
function matchTypeAlias(node) {
	if (node.type === "TSTypeAliasDeclaration" && node.id) {
		const matchInfo = { kind: "type" };
		const name = nodeName(node.id);
		if (name !== void 0) matchInfo.name = name;
		return matchInfo;
	}
	return null;
}
function matchInterface(node) {
	if (node.type === "TSInterfaceDeclaration" && node.id) {
		const matchInfo = { kind: "interface" };
		const name = nodeName(node.id);
		if (name !== void 0) matchInfo.name = name;
		return matchInfo;
	}
	return null;
}
function matchEnum(node) {
	if (node.type === "TSEnumDeclaration" && node.id) {
		const matchInfo = { kind: "enum" };
		const name = nodeName(node.id);
		if (name !== void 0) matchInfo.name = name;
		return matchInfo;
	}
	return null;
}
function getMatchInfo(node) {
	return matchFunction(node) ?? matchClass(node) ?? matchMethod(node) ?? matchCall(node) ?? matchVariable(node) ?? matchTypeAlias(node) ?? matchInterface(node) ?? matchEnum(node) ?? null;
}
/** The name of the enclosing declaration, walking up the ancestor chain. */
function containerName(parent) {
	let node = parent;
	while (node) {
		const value = node.id?.name;
		if (typeof value === "string") return value;
		node = node._parent;
	}
}
function getParentContainer(_node, directParent) {
	return containerName(directParent);
}
function parentMatches(parent, parentName) {
	return containerName(parent) === parentName;
}
/** Map query kind to the match-info kinds it should match. */
function queryKindToMatchKinds(queryKind) {
	return {
		function: ["function", "method"],
		class: ["class"],
		call: ["call"],
		symbol: [
			"function",
			"class",
			"variable",
			"type",
			"interface",
			"enum"
		],
		import: ["import"],
		export: ["export"]
	}[queryKind] ?? [];
}
function recordMatch(node, query, directParent, matches) {
	if (isMethodBodyExpression(node, directParent)) return;
	if (node.type === "ImportDeclaration") {
		recordImportMatch(node, query, matches);
		return;
	}
	if (node.type === "ExportAllDeclaration") {
		recordExportAllMatch(node, query, matches);
		return;
	}
	if (node.type === "ExportNamedDeclaration") {
		recordExportNamedMatch(node, query, matches);
		return;
	}
	if (node.type === "ExportDefaultDeclaration") {
		recordExportDefaultMatch(node, query, matches);
		return;
	}
	recordGeneralMatch(node, query, directParent, matches);
}
/** Match an ImportDeclaration: query.kind === "import", name matched against module source. */
function recordImportMatch(node, query, matches) {
	if (query.kind !== "import") return;
	const source = node.source;
	if (!source) return;
	const src = typeof source.value === "string" ? source.value : "";
	if (query.name && !nameMatches(src, query.name)) return;
	matches.push(toMatch(node, "import", src, void 0));
}
/** Match an ExportAllDeclaration: export * from './m' — name is "*". */
function recordExportAllMatch(node, query, matches) {
	if (query.kind !== "export") return;
	if (query.name && !nameMatches("*", query.name)) return;
	matches.push(toMatch(node, "export", "*", void 0));
}
/** Match an ExportNamedDeclaration: dispatch to re-export / declaration / named specifiers. */
function recordExportNamedMatch(node, query, matches) {
	if (query.kind !== "export") return;
	if (node.source) {
		recordExportNamedReExport(node, query, matches);
		return;
	}
	const decl = node.declaration;
	if (decl) {
		recordExportNamedDeclaration(node, decl, query, matches);
		return;
	}
	recordExportNamedSpecifiers(node, query, matches);
}
/** Re-export case: export { x } from './m' — name is the module source. */
function recordExportNamedReExport(node, query, matches) {
	const source = node.source;
	if (!source) return;
	const src = typeof source.value === "string" ? source.value : "*";
	if (query.name && !nameMatches(src, query.name)) return;
	matches.push(toMatch(node, "export", src, void 0));
}
/** Declaration-export case: export function fn() {}, export class Cls {}, export const x = 1. */
function recordExportNamedDeclaration(node, decl, query, matches) {
	const name = exportDeclName(decl);
	if (name !== void 0 && query.name && !nameMatches(name, query.name)) return;
	if (name !== void 0) matches.push(toMatch(node, "export", name, void 0));
}
/** Named-specifiers case: export { local as aliased }. */
function recordExportNamedSpecifiers(node, query, matches) {
	for (const spec of node.specifiers ?? []) {
		const name = exportSpecifierName(spec);
		if (name !== void 0 && query.name && !nameMatches(name, query.name)) continue;
		matches.push(toMatch(node, "export", name, void 0));
	}
}
/** Match an ExportDefaultDeclaration: single export match. */
function recordExportDefaultMatch(node, query, matches) {
	if (query.kind !== "export") return;
	const decl = node.declaration;
	const name = typeof decl?.id?.name === "string" ? decl.id.name : "default";
	if (query.name && !nameMatches(name, query.name)) return;
	matches.push(toMatch(node, "export", name, void 0));
}
/** Match any remaining node kind via getMatchInfo + kind/name/parent filters. */
function recordGeneralMatch(node, query, directParent, matches) {
	const matchInfo = getMatchInfo(node);
	if (!matchInfo) return;
	if (!queryKindToMatchKinds(query.kind).includes(matchInfo.kind)) return;
	const container = getParentContainer(node, directParent);
	if (query.parent && !parentMatches(directParent, query.parent)) return;
	if (matchInfo.name && query.name && !nameMatches(matchInfo.name, query.name)) return;
	matches.push(toMatch(node, matchInfo.kind, matchInfo.name, container));
}
/** Extract the exported name from an ExportNamedDeclaration's declaration. */
function exportDeclName(decl) {
	if (decl.type === "VariableDeclaration") {
		const firstId = decl["declarations"]?.[0]?.id;
		return typeof firstId?.name === "string" ? firstId.name : void 0;
	}
	return typeof decl.id?.name === "string" ? decl.id.name : void 0;
}
/** Extract the exported name from an ExportSpecifier. */
function exportSpecifierName(spec) {
	if (spec.type !== "ExportSpecifier") return void 0;
	return typeof spec.exported?.name === "string" ? spec.exported.name : typeof spec.local?.name === "string" ? spec.local.name : void 0;
}
function isMethodBodyExpression(node, directParent) {
	return node.type === "FunctionExpression" && directParent?.type === "MethodDefinition";
}
function toMatch(node, nodeKind, nodeName, container) {
	const start = node.loc?.start;
	const match = {
		kind: nodeKind,
		line: start?.line ?? 0
	};
	if (nodeName !== void 0) match.name = nodeName;
	if (start?.column !== void 0) match.column = start.column;
	if (container !== void 0) match.parent = container;
	return match;
}
function createCollectMatchesVisitor(matches, kind, name, parentName, maxResults, abortRef) {
	return (node, directParent) => {
		if (abortRef.value) return;
		const record = { kind };
		if (name !== void 0) record.name = name;
		if (parentName !== void 0) record.parent = parentName;
		recordMatch(node, record, directParent, matches);
		if (matches.length >= maxResults) abortRef.value = true;
	};
}
function collectMatches(ast, query) {
	const { kind, name, parent: parentName, limit } = query;
	const maxResults = limit ?? DEFAULT_MAX_RESULTS;
	const matches = [];
	const visitor = createCollectMatchesVisitor(matches, kind, name, parentName, maxResults, { value: false });
	walk(ast, visitor);
	return matches;
}
export { matchCall as a, matchFunction as c, matchTypeAlias as d, matchVariable as f, getParentContainer as i, matchInterface as l, toMatch as m, createCollectMatchesVisitor as n, matchClass as o, recordMatch as p, getMatchInfo as r, matchEnum as s, collectMatches as t, matchMethod as u };
