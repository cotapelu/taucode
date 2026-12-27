import { r as parseInWorker } from "./parser-worker-CXXZqzDL.mjs";
import { r as walk } from "./analyze-ast-core-CiONY0ne.mjs";
import { n as createVisitor } from "./analyze-ast-visitor-i-pppPFO.mjs";
import { promises } from "fs";
// src/extensions/capability-system/plugins/codebase/capabilities/analyze-ast-io.ts
/**
* codebase.analyze_ast language detection, parsing, and internal execution.
*
* Extracted from analyze_ast.ts to satisfy quality gate
* (max-lines-per-function: 20, max-depth: 3).
*/
function detectLanguage(fileName) {
	const ext = fileName.split(".").pop()?.toLowerCase();
	if (ext === "ts") return "ts";
	if (ext === "tsx") return "tsx";
	if (ext === "js") return "js";
	if (ext === "jsx") return "jsx";
	return "unknown";
}
function buildSummary(params, lines, language, result) {
	return [
		`📄 File: ${params.file}`,
		`📏 Lines: ${lines}`,
		`🔤 Language: ${language}`,
		"",
		`📥 Imports (${result.imports.length}):`,
		...result.imports.map((imp, i) => `  ${i + 1}. ${imp.importClause ? imp.importClause + " " : ""}from "${imp.moduleSpecifier}"`),
		"",
		`📤 Exports (${result.exports.length}):`,
		...result.exports.map((exp, i) => `  ${i + 1}. ${exp.type} ${exp.name ?? ""}${exp.aliases !== void 0 ? " as " + exp.aliases.join(", ") : ""}`),
		"",
		`🔧 Symbols (${result.symbols.length}):`,
		...result.symbols.map((sym, i) => `  ${i + 1}. ${sym.kind} ${sym.name} (line ${sym.line})`)
	].join("\n");
}
async function parseAST(content) {
	return await parseInWorker(content);
}
async function executeInternal(filePath, file, language) {
	const content = await promises.readFile(filePath, "utf-8");
	const lines = content.split("\n").length;
	const result = {
		file,
		exists: true,
		language,
		lines,
		imports: [],
		exports: [],
		symbols: []
	};
	const ast = await parseAST(content);
	walk(ast, createVisitor(result));
	return {
		result,
		summary: buildSummary({ file }, lines, language, result)
	};
}
export { parseAST as i, detectLanguage as n, executeInternal as r, buildSummary as t };
