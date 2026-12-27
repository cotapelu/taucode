import { t as auditE2EFlow } from "./dimensions-CCAl-HrF.mjs";
import { t as auditSecurity } from "./security-audit-BdtH4xrZ.mjs";
import { t as auditBusinessLogicIntegrity } from "./dimension-business-logic-BoyjUwHH.mjs";
import { n as auditConcurrency } from "./dimension-concurrency-Cpm27vWb.mjs";
import { n as auditDatabaseIntegrity } from "./dimension-database-mdxkmVSt.mjs";
import { t as auditCaching } from "./dimension-caching-C-l3BIfD.mjs";
import { r as auditIdempotency } from "./dimension-idempotency-D2KGzLCE.mjs";
import { t as auditFailureScenarios } from "./dimension-failure-D8m2sy3S.mjs";
import { n as auditScalability } from "./dimension-scalability-COfBfQob.mjs";
import { i as auditObservability } from "./dimension-observability-WhSlz2JW.mjs";
import { n as AUDIT_TIMEOUT_MS } from "./audit-core-DdmiJqc5.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/audit-dimensions.ts
/**
* system.audit dimension runner.
*
* Extracted from audit.ts to satisfy quality gate
* (max-lines-per-function: 20).
*/
function createDimensionAudits() {
	return [
		{
			name: "Business Logic Integrity",
			fn: auditBusinessLogicIntegrity
		},
		{
			name: "End-to-End Flow Audit",
			fn: (_cwd, files) => auditE2EFlow(files)
		},
		{
			name: "Concurrency & Race Condition",
			fn: auditConcurrency
		},
		{
			name: "Database & Data Integrity",
			fn: auditDatabaseIntegrity
		},
		{
			name: "Caching & Consistency",
			fn: auditCaching
		},
		{
			name: "Idempotency",
			fn: auditIdempotency
		},
		{
			name: "Failure Scenarios",
			fn: auditFailureScenarios
		},
		{
			name: "Security Audit (STRIDE)",
			fn: auditSecurity
		},
		{
			name: "Scalability Analysis",
			fn: auditScalability
		},
		{
			name: "Observability & Monitoring",
			fn: (cwd, files) => auditObservability(cwd, files)
		}
	];
}
const DIMENSION_COUNT = createDimensionAudits().length;
/** Run one dimension, recording its issues into the aggregates. */
async function recordDimension(dim, cwd, files, dimensions, allIssues, checklist) {
	let issues = [];
	try {
		issues = await dim.fn(cwd, files);
	} catch (e) {
		process.stderr.write(`Audit error in ${dim.name}: ${String(e)}\n`);
	}
	allIssues.push(...issues);
	dimensions.push({
		name: dim.name,
		issues,
		passed: issues.length === 0
	});
	checklist[dim.name] = issues.length === 0;
}
/** Run all dimension audits within the time budget. */
async function runDimensionAudits(cwd, files, startTime) {
	const dimensions = [];
	const allIssues = [];
	const checklist = {};
	for (const dim of createDimensionAudits()) {
		if (Date.now() - startTime > 3e4) {
			process.stderr.write(`Audit timed out after ${AUDIT_TIMEOUT_MS}ms
`);
			break;
		}
		await recordDimension(dim, cwd, files, dimensions, allIssues, checklist);
	}
	return {
		dimensions,
		allIssues,
		checklist
	};
}
export { runDimensionAudits as i, createDimensionAudits as n, recordDimension as r, DIMENSION_COUNT as t };
