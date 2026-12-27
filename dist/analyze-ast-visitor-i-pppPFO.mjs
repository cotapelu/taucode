import { a as handleTSTypeAlias, i as handleTSInterface, n as handleFunctionDeclaration, o as handleVariableDeclarator, r as handleTSEnum, t as handleClassDeclaration } from "./analyze-ast-symbols-DmykSdzu.mjs";
import { d as handleExportAll, f as handleExportDefault, m as handleImport, p as handleExportNamed } from "./analyze-ast-handlers-F-0KRM10.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/analyze-ast-visitor.ts
/** Every node type this analyser reacts to, and the handler it dispatches to. */
function astHandlers(result) {
	return /* @__PURE__ */ new Map([
		["ImportDeclaration", (node) => handleImport(node, result)],
		["ExportNamedDeclaration", (node) => handleExportNamed(node, result)],
		["ExportDefaultDeclaration", (node) => handleExportDefault(node, result)],
		["ExportAllDeclaration", (node) => handleExportAll(node, result)],
		["FunctionDeclaration", (node) => handleFunctionDeclaration(node, result)],
		["ClassDeclaration", (node) => handleClassDeclaration(node, result)],
		["VariableDeclarator", (node, parent) => handleVariableDeclarator(node, parent, result)],
		["TSTypeAliasDeclaration", (node) => handleTSTypeAlias(node, result)],
		["TSInterfaceDeclaration", (node) => handleTSInterface(node, result)],
		["TSEnumDeclaration", (node) => handleTSEnum(node, result)]
	]);
}
function createVisitor(result) {
	const handlers = astHandlers(result);
	return (node, parent) => {
		handlers.get(node.type)?.(node, parent);
	};
}
export { createVisitor as n, astHandlers as t };
