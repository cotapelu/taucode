// src/extensions/capability-system/plugins/codebase/capabilities/analyze-ast-handlers.ts
/** A node that only ever carries a `name`, for the places that narrow to it. */
function importSpecifierName(sp) {
	const result = {};
	if (sp.type === "ImportSpecifier") {
		const named = asName(sp.local?.name);
		if (named !== void 0) result.named = named;
	} else if (sp.type === "ImportDefaultSpecifier") {
		const defaultImport = asName(sp.local?.name);
		if (defaultImport !== void 0) result.defaultImport = defaultImport;
	} else if (sp.type === "ImportNamespaceSpecifier") {
		const namespace = asName(sp.local?.name);
		if (namespace !== void 0) result.namespace = namespace;
	}
	return result;
}
/** Read a field that must be a name, else 'undefined' for the union fields above. */
function asName(value) {
	return typeof value === "string" ? value : void 0;
}
function handleImport(node, result) {
	const importInfo = { moduleSpecifier: asName(node.source?.value) ?? "" };
	const named = [];
	for (const sp of node.specifiers ?? []) {
		const bound = importSpecifierName(sp);
		if (bound.named) named.push(bound.named);
		if (bound.defaultImport) importInfo.importClause = bound.defaultImport;
		if (bound.namespace) importInfo.importClause = `* as ${String(bound.namespace)}`;
	}
	if (named.length) importInfo.namedImports = named;
	if (node.importKind === "type") importInfo.typeOnly = true;
	result.imports.push(importInfo);
}
function extractVariableDeclarations(decl, result) {
	for (const d of decl.declarations ?? []) result.exports.push({
		type: "named",
		name: asName(d.id?.name) ?? ""
	});
}
function declName(decl) {
	return asName(decl.id?.name) ?? "<anonymous>";
}
function declLine(decl) {
	return decl.loc?.start?.line ?? 0;
}
function extractFunctionDeclaration(decl, result) {
	const name = declName(decl);
	result.exports.push({
		type: "named",
		name
	});
	addSymbolLocal(result, {
		name,
		kind: "function",
		line: declLine(decl)
	});
}
function extractClassDeclaration(decl, result) {
	const name = declName(decl);
	result.exports.push({
		type: "named",
		name
	});
	addSymbolLocal(result, {
		name,
		kind: "class",
		line: declLine(decl)
	});
}
function extractTypeAlias(decl, result) {
	const name = asName(decl.id?.name) ?? "";
	result.exports.push({
		type: "named",
		name
	});
	addSymbolLocal(result, {
		name,
		kind: "type",
		line: declLine(decl)
	});
}
function extractInterface(decl, result) {
	const name = asName(decl.id?.name) ?? "";
	result.exports.push({
		type: "named",
		name
	});
	addSymbolLocal(result, {
		name,
		kind: "interface",
		line: declLine(decl)
	});
}
function extractSpecifiers(specifiers, result) {
	for (const sp of specifiers) {
		const spec = sp;
		if (spec.type !== "ExportSpecifier") continue;
		const local = asName(spec.local?.name);
		const exportedName = asName(spec.exported?.name) ?? "";
		const aliases = local !== exportedName && local !== void 0 ? [local] : void 0;
		const exportInfo = {
			type: "named",
			name: exportedName
		};
		if (aliases !== void 0) exportInfo.aliases = aliases;
		result.exports.push(exportInfo);
	}
}
function handleExportNamed(node, result) {
	const declaration = node.declaration;
	if (declaration) {
		if (declaration.type === "VariableDeclaration") return extractVariableDeclarations(declaration, result);
		if (declaration.type === "FunctionDeclaration") return extractFunctionDeclaration(declaration, result);
		if (declaration.type === "ClassDeclaration") return extractClassDeclaration(declaration, result);
		if (declaration.type === "TSTypeAliasDeclaration") return extractTypeAlias(declaration, result);
		if (declaration.type === "TSInterfaceDeclaration") return extractInterface(declaration, result);
	} else if (node.specifiers) extractSpecifiers(node.specifiers, result);
}
function extractDefaultFunction(decl, result) {
	const name = declName(decl);
	result.exports.push({
		type: "default",
		name
	});
	addSymbolLocal(result, {
		name,
		kind: "function",
		line: declLine(decl)
	});
}
function extractDefaultClass(decl, result) {
	const name = declName(decl);
	result.exports.push({
		type: "default",
		name
	});
	addSymbolLocal(result, {
		name,
		kind: "class",
		line: declLine(decl)
	});
}
function extractDefaultIdentifier(decl, result) {
	result.exports.push({
		type: "default",
		name: asName(decl.name) ?? ""
	});
}
function extractDefaultArrowOrCall(decl, result) {
	const name = "<default function>";
	result.exports.push({
		type: "default",
		name
	});
	addSymbolLocal(result, {
		name,
		kind: "function",
		line: declLine(decl)
	});
}
function handleExportDefault(node, result) {
	const dec = node.declaration;
	if (!dec) {
		result.exports.push({
			type: "default",
			name: "<<unknown>>"
		});
		return;
	}
	if (dec.type === "FunctionDeclaration") return extractDefaultFunction(dec, result);
	if (dec.type === "ClassDeclaration") return extractDefaultClass(dec, result);
	if (dec.type === "Identifier") return extractDefaultIdentifier(dec, result);
	if (dec.type === "CallExpression" || dec.type === "ArrowFunctionExpression") return extractDefaultArrowOrCall(dec, result);
	result.exports.push({
		type: "default",
		name: asName(dec.name) ?? "<<unknown>>"
	});
}
function handleExportAll(_node, result) {
	result.exports.push({ type: "all" });
}
function addSymbolLocal(result, symbol) {
	if (!result.symbols.some((s) => s.name === symbol.name && s.kind === symbol.kind && s.line === symbol.line)) result.symbols.push(symbol);
}
export { extractDefaultIdentifier as a, extractSpecifiers as c, handleExportAll as d, handleExportDefault as f, importSpecifierName as h, extractDefaultFunction as i, extractTypeAlias as l, handleImport as m, extractDefaultArrowOrCall as n, extractFunctionDeclaration as o, handleExportNamed as p, extractDefaultClass as r, extractInterface as s, extractClassDeclaration as t, extractVariableDeclarations as u };
