// src/extensions/capability-system/plugins/codebase/capabilities/analyze-summary.ts
function buildSummary(file, lines, language, imports, exports, symbols) {
	return [
		`📄 File: ${file}`,
		`📏 Lines: ${lines}`,
		`🔤 Language: ${language}`,
		``,
		`📥 Imports (${imports.length}):`,
		...imports.map((imp, i) => `  ${i + 1}. ${(imp.importClause ?? "") !== "" ? (imp.importClause ?? "") + " " : ""}from "${imp.moduleSpecifier}"`),
		``,
		`📤 Exports (${exports.length}):`,
		...exports.map((exp, i) => `  ${i + 1}. ${exp.type} ${exp.name}${exp.aliases !== void 0 ? " as " + exp.aliases.join(", ") : ""}`),
		``,
		`🔧 Symbols (${symbols.length}):`,
		...symbols.map((sym, i) => `  ${i + 1}. ${sym.kind} ${sym.name} (line ${sym.line})`)
	].join("\n");
}
export { buildSummary as t };
