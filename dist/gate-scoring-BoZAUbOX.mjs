import { t as parseAST } from "./gate-parse-CgZnCpHP.mjs";
import { a as collectImports, c as exportedFunctions, d as hasInputValidation, i as collectFunctionStats, u as hasErrorHandling } from "./gate-ast-BPvN2cgp.mjs";
import { n as computeTestableArchitectureScore, t as computeCoverageScore } from "./gate-coverage-Bl9LVSrP.mjs";
import { r as computeDuplicationScore } from "./gate-duplication-D1DIqTBR.mjs";
import { r as computeSecretsScore } from "./gate-secrets-GS6xSjEl.mjs";
import { join } from "path";
import { promises } from "fs";
// src/extensions/capability-system/plugins/codebase/capabilities/gate-scoring.ts
/**
* Quality Gate scoring logic.
*
* Extracted from quality_gate.ts to satisfy quality gate (max-lines: 300).
* Provides:
* - analyzeFiles: parse AST and collect function stats/imports
* - computeAllScores: compute all 8 category scores
* - measureExportCompliance: check async functions for error handling / input validation
* - complianceScore: compute 10-point category score from compliance count
*/
const FUNCTION_SIZE_LIMIT = 20;
const COMPLEXITY_LIMIT = 10;
const COMPLEXITY_SCORE_THRESHOLD = 2;
const SIZE_SCORE_THRESHOLD = 5;
const MAX_FAIL_DETAILS = 3;
/** Parse one file and collect its analysis. */
async function analyzeFile(cwd, relPath) {
	const content = await promises.readFile(join(cwd, relPath), "utf-8");
	const ast = await parseAST(content, relPath);
	return {
		path: relPath,
		functions: collectFunctionStats(ast),
		imports: collectImports(ast)
	};
}
/** Parse and analyze multiple files. */
async function analyzeFiles(cwd, files) {
	const results = [];
	for (const relPath of files) try {
		results.push(await analyzeFile(cwd, relPath));
	} catch {}
	return results;
}
/** Compute function size score (≤20 lines = 10 pts). */
function functionSizeScore(functions) {
	if (functions.length === 0) return {
		score: 10,
		max: 10,
		details: "No functions found"
	};
	const oversized = functions.filter((f) => f.endLine - f.startLine + 1 > FUNCTION_SIZE_LIMIT);
	return {
		score: Math.max(0, 10 - oversized.length * SIZE_SCORE_THRESHOLD),
		max: 10,
		details: oversized.length === 0 ? "All functions ≤20 lines" : `${oversized.length} function(s) exceed 20 lines`
	};
}
/** Compute complexity score (≤10 = 10 pts). */
function complexityScore(functions) {
	if (functions.length === 0) return {
		score: 10,
		max: 10,
		details: "No functions found"
	};
	const overComplex = functions.filter((f) => f.complexity > COMPLEXITY_LIMIT);
	return {
		score: Math.max(0, 10 - overComplex.length * COMPLEXITY_SCORE_THRESHOLD),
		max: 10,
		details: overComplex.length === 0 ? "All functions ≤10 complexity" : `${overComplex.length} function(s) exceed complexity 10`
	};
}
/** Collect compliance stats from one file's exported functions. */
function checkFileExports(relPath, ast, asyncOnly, checkFn) {
	const failDetails = [];
	let total = 0;
	let compliant = 0;
	const exported = exportedFunctions(ast, asyncOnly);
	for (const fn of exported) {
		total++;
		if (checkFn(fn)) compliant++;
		else failDetails.push(`${relPath} - exported function missing ${checkFn.name.replace(/^has/, "").toLowerCase()}`);
	}
	return {
		total,
		compliant,
		failDetails
	};
}
/** Read one file, parse AST, and collect export compliance stats. */
async function readAndCheckFile(cwd, relPath, asyncOnly, checkFn) {
	try {
		const content = await promises.readFile(join(cwd, relPath), "utf-8");
		return checkFileExports(relPath, await parseAST(content, relPath), asyncOnly, checkFn);
	} catch {
		return {
			total: 0,
			compliant: 0,
			failDetails: []
		};
	}
}
/** Check compliance of exported async functions for error handling / input validation. */
async function measureExportCompliance(cwd, files, asyncOnly, checkFn) {
	const results = await Promise.all(files.map((relPath) => readAndCheckFile(cwd, relPath, asyncOnly, checkFn)));
	const total = results.reduce((sum, r) => sum + r.total, 0);
	return {
		compliant: results.reduce((sum, r) => sum + r.compliant, 0),
		total,
		failDetails: results.flatMap((r) => r.failDetails)
	};
}
/** Compute 10-point category score from compliance count. */
function complianceScore(result, totalLabel, failLabel) {
	if (result.total === 0) return {
		score: 10,
		max: 10,
		details: `No ${totalLabel} to check`
	};
	const pct = result.compliant / result.total;
	const score = Math.round(pct * 10);
	return {
		score,
		max: 10,
		details: score === 10 ? `All ${result.total} ${totalLabel} compliant` : `${result.total - result.compliant} ${failLabel}: ${result.failDetails.slice(0, MAX_FAIL_DETAILS).join("; ")}`
	};
}
/** Build the async Promise.all entries for measureExportCompliance calls. */
function buildCompliancePromises(cwd, files) {
	return [measureExportCompliance(cwd, files, true, hasErrorHandling).then((r) => complianceScore(r, "public async functions", "public async functions missing error handling")), measureExportCompliance(cwd, files, false, hasInputValidation).then((r) => complianceScore(r, "public functions with parameters", "public functions missing input validation"))];
}
/** Build the basic (non-compliance) Promise.all entries for score computation. */
function buildBasicPromises(cwd, analysis, files) {
	const allFunctions = analysis.flatMap((a) => a.functions);
	return [
		Promise.resolve(functionSizeScore(allFunctions)),
		Promise.resolve(complexityScore(allFunctions)),
		computeDuplicationScore(cwd, files),
		computeSecretsScore(cwd, files),
		computeCoverageScore(cwd),
		computeTestableArchitectureScore(analysis)
	];
}
/** Compute all 8 category scores. */
async function computeAllScores(cwd, analysis, files) {
	const [size, complexity, duplication, secrets, coverage, testableArch, errorHandling, inputValidation] = await Promise.all([...buildBasicPromises(cwd, analysis, files), ...buildCompliancePromises(cwd, files)]);
	return {
		functionSize: size,
		complexity,
		duplication,
		secrets,
		coverage,
		testableArchitecture: testableArch,
		errorHandling,
		inputValidation
	};
}
export { measureExportCompliance as a, computeAllScores as i, analyzeFiles as n, complianceScore as r, analyzeFile as t };
