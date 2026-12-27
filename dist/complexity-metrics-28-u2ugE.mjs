import "./complexity-core-CYXPcTRz.mjs";
import { t as countDecisions } from "./complexity-walker-CUgaU5hu.mjs";
import { a as computeMaintainabilityIndex, i as computeHalstead, r as collectHalstead } from "./complexity-halstead-maudYU9X.mjs";
import { join } from "path";
import * as fs from "fs/promises";
// src/extensions/capability-system/plugins/codebase/capabilities/complexity-metrics.ts
/**
* codebase.complexity analysis orchestration and result assembly.
*
* Extracted from complexity.ts to satisfy quality gate
* (max-lines-per-function: 20, max-depth: 3).
*/
function countFunctionsAndCyclomatic(ast) {
	let functions = 0;
	let cyclomatic = 0;
	walkAst(ast, (node) => {
		const type = node.type;
		if (typeof type === "string" && isFunctionNode(type)) {
			functions++;
			cyclomatic++;
			if (node.body) cyclomatic += countDecisions(node.body);
		}
	});
	return {
		functions,
		cyclomatic
	};
}
function walkAst(n, visitor) {
	if (!n || typeof n !== "object") return;
	visitor(n);
	walkChildren(n, visitor);
}
function walkChildren(obj, visitor) {
	for (const key of Object.keys(obj)) {
		const child = obj[key];
		if (child && typeof child === "object") walkArrayOrObject(child, visitor);
	}
}
function walkArrayOrObject(child, visitor) {
	if (Array.isArray(child)) for (const entry of child) walkAst(entry, visitor);
	else walkAst(child, visitor);
}
function isFunctionNode(type) {
	return type === "FunctionDeclaration" || type === "FunctionExpression" || type === "ArrowFunctionExpression";
}
function reportHalstead(h) {
	return {
		volume: h.volume,
		difficulty: h.difficulty,
		effort: h.effort,
		bugs: h.bugs
	};
}
function analyzeComplexity(file, language, lines, ast) {
	const { functions, cyclomatic } = countFunctionsAndCyclomatic(ast);
	const halsteadCounts = {
		operators: /* @__PURE__ */ new Map(),
		operands: /* @__PURE__ */ new Map()
	};
	collectHalstead(ast, halsteadCounts);
	const halstead = computeHalstead(halsteadCounts);
	const maintainability = computeMaintainabilityIndex(halstead.volume, cyclomatic, lines);
	return {
		file,
		exists: true,
		language,
		lines,
		functions,
		cyclomatic,
		halstead: reportHalstead(halstead),
		maintainability: Math.round(maintainability * 10) / 10
	};
}
async function loadAnalysisInput(cwd, requested) {
	const filePath = join(cwd, requested);
	try {
		await fs.access(filePath);
	} catch {
		return { error: {
			content: [{
				type: "text",
				text: `File not found: ${requested}`
			}],
			isError: true,
			details: {
				file: requested,
				exists: false
			}
		} };
	}
	const content = await fs.readFile(filePath, "utf-8");
	return {
		content,
		lines: content.split("\n").length,
		language: detectLanguage(requested)
	};
}
function detectLanguage(filename) {
	if (filename.endsWith(".tsx")) return "tsx";
	if (filename.endsWith(".ts")) return "ts";
	if (filename.endsWith(".jsx")) return "jsx";
	if (filename.endsWith(".js")) return "js";
	return "unknown";
}
function complexityRating(cc) {
	if (cc <= 10) return "Low (simple)";
	if (cc <= 20) return "Moderate";
	if (cc <= 50) return "High (complex)";
	return "Very High (risky)";
}
function miRating(mi) {
	if (mi >= 85) return "Excellent";
	if (mi >= 65) return "Good";
	if (mi >= 40) return "Fair";
	return "Poor";
}
function formatOutput(r) {
	return [
		`📄 File: ${r.file}`,
		`📏 Lines: ${r.lines}`,
		`🔤 Language: ${r.language}`,
		`📦 Functions: ${r.functions}`,
		"",
		`🌀 Cyclomatic Complexity: ${r.cyclomatic} (${complexityRating(r.cyclomatic)})`,
		"",
		`📊 Halstead Metrics:`,
		`   Volume: ${r.halstead.volume.toFixed(0)}`,
		`   Difficulty: ${r.halstead.difficulty.toFixed(0)}`,
		`   Effort: ${r.halstead.effort.toFixed(0)}`,
		`   Estimated Bugs: ${r.halstead.bugs.toFixed(3)}`,
		"",
		`🛠️ Maintainability Index: ${r.maintainability} (${miRating(r.maintainability)})`
	].join("\n");
}
export { formatOutput as a, reportHalstead as c, detectLanguage as i, complexityRating as n, loadAnalysisInput as o, countFunctionsAndCyclomatic as r, miRating as s, analyzeComplexity as t };
