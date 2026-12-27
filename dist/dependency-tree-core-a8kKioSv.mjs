import { r as parseInWorker } from "./parser-worker-CXXZqzDL.mjs";
import path from "node:path";
import { promises } from "fs";
// src/extensions/capability-system/plugins/codebase/capabilities/dependency-tree-core.ts
/**
* Dependency tree core types, AST walker, and module parsing.
*
* Extracted from dependency_tree.ts (535 lines) to satisfy quality gate
* (max-lines: 300, max-lines-per-function: 20, max-depth: 3).
*/
/**
* Simple AST walker.
*
* Keys are walked generically because the walker serves both dependency parsing
* and call-graph extraction, whose node shapes differ; `AnyNode` is the read
* view the visitor gets.
*/
function walk(node, visitor) {
	if (!node || typeof node !== "object") return;
	visitor(node);
	walkChildren(node, visitor);
}
function walkChildren(obj, visitor) {
	for (const key of Object.keys(obj)) {
		const child = obj[key];
		if (child && typeof child === "object") walkArrayOrObject(child, visitor);
	}
}
function walkArrayOrObject(child, visitor) {
	if (Array.isArray(child)) for (const entry of child) walk(entry, visitor);
	else walk(child, visitor);
}
/** The name a specifier exports or imports, whether Identifier or Literal. */
function specifierName(node) {
	if (!node) return void 0;
	if (node.type === "Identifier" && typeof node.name === "string") return node.name;
	const literal = node.value;
	return typeof literal === "string" ? literal : void 0;
}
function processVariableDeclaration(declaration, exports) {
	for (const d of declaration.declarations ?? []) {
		const id = d.id;
		if (id && id.type === "Identifier" && typeof id.name === "string") exports.push(id.name);
	}
}
function processFunctionDeclaration(node, exports) {
	if (typeof node.id?.name === "string") exports.push(node.id.name);
}
function processDeclaration(node, exports) {
	const declaration = node.declaration;
	if (!declaration) return;
	if (declaration.type === "VariableDeclaration") {
		processVariableDeclaration(declaration, exports);
		return;
	}
	if (declaration.type === "FunctionDeclaration" || declaration.type === "ClassDeclaration") processFunctionDeclaration(declaration, exports);
}
function processExportSpecifiers(node, exports) {
	for (const spec of node.specifiers ?? []) {
		const exported = spec.exported;
		const name = specifierName(exported);
		if (name !== void 0) exports.push(name);
	}
}
function processReimport(node, imports) {
	if (!node.source) return;
	const src = typeof node.source.value === "string" ? node.source.value : "";
	const importedSymbols = [];
	if (node.specifiers) for (const spec of node.specifiers) {
		const local = spec.local;
		const name = typeof local?.name === "string" ? local.name : void 0;
		if (name !== void 0) importedSymbols.push(name);
	}
	else importedSymbols.push("*");
	imports.set(src, (imports.get(src) ?? []).concat(importedSymbols));
}
function handleExportNamedDeclaration(node, exports, imports) {
	processDeclaration(node, exports);
	processExportSpecifiers(node, exports);
	if (node.source) processReimport(node, imports);
}
function handleExportDefaultDeclaration(_node, exports) {
	exports.push("default");
}
function handleExportAllDeclaration(node, imports) {
	const source = node.source;
	if (!source) return;
	const src = typeof source.value === "string" ? source.value : "";
	imports.set(src, (imports.get(src) ?? []).concat(["*"]));
}
function isImportSpecifierType(type) {
	return type === "ImportSpecifier" || type === "ImportDefaultSpecifier" || type === "ImportNamespaceSpecifier";
}
function handleImportDeclaration(node, imports) {
	const source = node.source;
	if (!source) return;
	const src = typeof source.value === "string" ? source.value : "";
	const imported = [];
	for (const spec of node.specifiers ?? []) {
		const s = spec;
		if (!s.type || !isImportSpecifierType(s.type)) continue;
		if (s.imported) {
			const name = specifierName(s.imported);
			if (name !== void 0) imported.push(name);
		} else addImportName(s, imported);
	}
	imports.set(src, (imports.get(src) ?? []).concat(imported));
}
function addImportName(spec, imported) {
	if (spec.type === "ImportDefaultSpecifier") imported.push("default");
	else if (spec.type === "ImportNamespaceSpecifier") imported.push("*");
}
/** The export/import handlers, keyed by the node type that triggers them. */
function moduleNodeHandlers(exports, imports) {
	return {
		ExportNamedDeclaration: (node) => handleExportNamedDeclaration(node, exports, imports),
		ExportDefaultDeclaration: (node) => handleExportDefaultDeclaration(node, exports),
		ExportAllDeclaration: (node) => handleExportAllDeclaration(node, imports),
		ImportDeclaration: (node) => handleImportDeclaration(node, imports)
	};
}
async function parseModule(filePath, source) {
	let ast;
	try {
		ast = await parseInWorker(source);
	} catch (err) {
		throw new Error(`Parse error in ${filePath}: ${err instanceof Error ? err.message : String(err)}`);
	}
	const exports = [];
	const imports = /* @__PURE__ */ new Map();
	const handlers = moduleNodeHandlers(exports, imports);
	walk(ast, (node) => {
		if (!node.type) return;
		handlers[node.type]?.(node);
	});
	return {
		file: filePath,
		exports,
		imports
	};
}
/** Read and parse all files into module info. */
async function readAndParseFiles(cwd, files) {
	const fileInfos = [];
	const allFiles = /* @__PURE__ */ new Set();
	for (const relPath of files) {
		const absPath = path.join(cwd, relPath);
		allFiles.add(absPath);
		try {
			const info = await parseModule(absPath, await promises.readFile(absPath, "utf-8"));
			fileInfos.push(info);
		} catch (err) {
			throw new Error(`Error processing file ${relPath}: ${err instanceof Error ? err.message : String(err)}`);
		}
	}
	return {
		fileInfos,
		allFiles
	};
}
/** The envelope for a read/parse failure, naming the file that broke. */
function parseFailure(error, files) {
	const message = error instanceof Error ? error.message : String(error);
	const fileMatch = message.match(/processing file ([^\s:]+)/);
	const firstFile = files[0] ?? "";
	const file = fileMatch ? fileMatch[1] ?? "" : firstFile;
	return {
		content: [{
			type: "text",
			text: message
		}],
		isError: true,
		details: {
			file,
			error: message
		}
	};
}
export { walk as a, readAndParseFiles as i, parseFailure as n, parseModule as r, moduleNodeHandlers as t };
