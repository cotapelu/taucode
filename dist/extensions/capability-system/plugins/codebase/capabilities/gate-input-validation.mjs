#!/usr/bin/env node
import { a as measureExportCompliance, r as complianceScore } from "../../../../../gate-scoring-BoZAUbOX.mjs";
import { d as hasInputValidation } from "../../../../../gate-ast-BPvN2cgp.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/gate-input-validation.ts
/**
* Quality Gate input validation scoring.
*
* Extracted from quality_gate.ts to satisfy quality gate (max-lines: 300).
*/
/** Input validation scoring: check that external inputs are validated */
async function computeInputValidationScore(cwd, files) {
	return complianceScore(await measureExportCompliance(cwd, files, false, hasInputValidation), "public functions with parameters", "public functions missing input validation");
}
export { computeInputValidationScore };
