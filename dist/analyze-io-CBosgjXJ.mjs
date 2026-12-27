import { t as analyzeContent } from "./analyze-content-SmdiQLp1.mjs";
import { t as buildSummary } from "./analyze-summary-DcpMP8mt.mjs";
import { promises } from "fs";
// src/extensions/capability-system/plugins/codebase/capabilities/analyze-io.ts
/**
* codebase.analyze I/O layer.
*
* Extracted from analyze.ts to satisfy quality gate
* (max-lines-per-function: 20).
*/
function isCodeExtension(ext) {
	return [
		"ts",
		"tsx",
		"js",
		"jsx",
		"json"
	].includes(ext);
}
async function analyzeFile(filePath, file) {
	const content = await promises.readFile(filePath, "utf-8");
	const lines = content.split("\n").length;
	const ext = file.split(".").pop()?.toLowerCase() ?? "";
	const language = isCodeExtension(ext) ? ext : "unknown";
	const { imports, exports, symbols } = analyzeContent(content);
	return {
		result: {
			file,
			exists: true,
			language,
			lines,
			imports,
			exports,
			symbols
		},
		summary: buildSummary(file, lines, language, imports, exports, symbols)
	};
}
export { analyzeFile as t };
