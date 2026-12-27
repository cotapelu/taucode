#!/usr/bin/env node
import { a as measureExportCompliance, r as complianceScore } from "../../../../../gate-scoring-BoZAUbOX.mjs";
import { u as hasErrorHandling } from "../../../../../gate-ast-BPvN2cgp.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/gate-error-handling.ts
/**
* Quality Gate error handling scoring.
*
* Extracted from quality_gate.ts to satisfy quality gate (max-lines: 300).
*/
/** Error handling scoring: ensure exported async functions have try/catch or error boundaries */
async function computeErrorHandlingScore(cwd, files) {
	return complianceScore(await measureExportCompliance(cwd, files, true, hasErrorHandling), "public async functions", "public async functions missing error handling");
}
export { computeErrorHandlingScore };
