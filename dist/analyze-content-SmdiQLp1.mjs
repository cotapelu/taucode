import { _ as tryParseImport, g as tryParseExport, v as tryParseSymbol } from "./analyze-parsing-_P8LOsjw.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/analyze-content.ts
function analyzeContent(content) {
	const lines = content.split("\n");
	const imports = [];
	const exports = [];
	const symbols = [];
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		if (line === void 0) continue;
		const lineNum = i + 1;
		if (tryParseImport(lineNum, line, imports)) continue;
		if (tryParseExport(lineNum, line, exports, symbols)) continue;
		if (tryParseSymbol(lineNum, line, symbols)) continue;
	}
	return {
		imports,
		exports,
		symbols
	};
}
export { analyzeContent as t };
