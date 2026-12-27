#!/usr/bin/env node
import { G as _Object_, S as Number } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { o as discoverSourceFiles } from "../../../../../gate-discovery-COyIeevJ.mjs";
import { i as computeAllScores, n as analyzeFiles } from "../../../../../gate-scoring-BoZAUbOX.mjs";
import { n as buildReportLines } from "../../../../../gate-report-Ca_KyZIJ.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/quality_gate.ts
/**
* quality.gate capability
*
* Evaluates codebase against production-ready quality standards.
* Computes a self-score based on 8 categories (max 100).
*
* Usage: { capability: 'quality.gate', params: { threshold: 90 } }
*
* Refactored from 846-line God Object into focused modules:
*   gate-types.ts        - Types and interfaces
*   gate-parse.ts        - AST parsing abstraction
*   gate-ast.ts          - AST walker, complexity, validation detection
*   gate-discovery.ts    - Source file discovery and exclusion
*   gate-duplication.ts  - Duplication detection
*   gate-secrets.ts      - Secrets scanning
*   gate-scoring.ts      - Function size, complexity, compliance scoring
*   gate-coverage.ts     - Coverage scoring
*   gate-report.ts       - Report generation
*/
const schema = _Object_({ threshold: Number({
	minimum: 0,
	maximum: 100,
	description: "Passing threshold (default 90)"
}) }, { additionalProperties: false });
const DEFAULT_QUALITY_THRESHOLD = 90;
/** Discover and analyse the scored file set, or null when there is nothing to score. */
async function loadAnalysis(cwd) {
	const files = await discoverSourceFiles(cwd);
	if (files.length === 0) return null;
	return {
		files,
		analysis: await analyzeFiles(cwd, files)
	};
}
async function execute(params, ctx) {
	const cwd = ctx.cwd ?? process.cwd();
	const threshold = params.threshold ?? DEFAULT_QUALITY_THRESHOLD;
	const loaded = await loadAnalysis(cwd);
	if (loaded === null) return {
		content: [{
			type: "text",
			text: "❌ Quality Gate: No source files found to analyze."
		}],
		isError: true
	};
	const scores = await computeAllScores(cwd, loaded.analysis, loaded.files);
	const total = Object.values(scores).reduce((sum, s) => sum + s.score, 0);
	const pass = total >= threshold;
	const summary = `Quality Gate: ${total}/100 (${pass ? "PASS" : "FAIL"}) - Threshold: ${threshold}`;
	return {
		content: [{
			type: "text",
			text: buildReportLines(scores, total, pass, threshold).join("\n")
		}],
		details: {
			scores,
			total,
			maxTotal: 100,
			pass,
			summary
		},
		isError: false
	};
}
export { execute, schema };
