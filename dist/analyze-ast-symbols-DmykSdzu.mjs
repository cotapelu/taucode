// src/extensions/capability-system/plugins/codebase/capabilities/analyze-ast-symbols.ts
function handleVariableDeclarator(node, parent, result) {
	if (node.id === null || node.id === void 0 || node.id.type !== "Identifier") return;
	const parentKind = parent?.kind;
	const kind = symbolKind(parentKind);
	addSymbolLocal(result, {
		name: node.id.name,
		kind,
		line: node.loc.start.line,
		column: node.loc.start.column
	});
}
function symbolKind(parentKind) {
	if (parentKind === "const") return "const";
	if (parentKind === "let") return "let";
	return "variable";
}
function handleFunctionDeclaration(node, result) {
	if (node.id) addSymbolLocal(result, {
		name: node.id.name,
		kind: "function",
		line: node.loc.start.line
	});
}
function handleClassDeclaration(node, result) {
	if (node.id) addSymbolLocal(result, {
		name: node.id.name,
		kind: "class",
		line: node.loc.start.line
	});
}
function handleTSTypeAlias(node, result) {
	if (node.id) addSymbolLocal(result, {
		name: node.id.name,
		kind: "type",
		line: node.loc.start.line
	});
}
function handleTSInterface(node, result) {
	if (node.id) addSymbolLocal(result, {
		name: node.id.name,
		kind: "interface",
		line: node.loc.start.line
	});
}
function handleTSEnum(node, result) {
	if (node.id) addSymbolLocal(result, {
		name: node.id.name,
		kind: "enum",
		line: node.loc.start.line
	});
}
function addSymbolLocal(result, symbol) {
	if (!result.symbols.some((s) => s.name === symbol.name && s.kind === symbol.kind && s.line === symbol.line)) result.symbols.push(symbol);
}
export { handleTSTypeAlias as a, handleTSInterface as i, handleFunctionDeclaration as n, handleVariableDeclarator as o, handleTSEnum as r, handleClassDeclaration as t };
