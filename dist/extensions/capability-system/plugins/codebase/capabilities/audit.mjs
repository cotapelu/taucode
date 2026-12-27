#!/usr/bin/env node
import { t as auditSources } from "../../../../../audit-discovery-Dbyx7ezj.mjs";
import { t as assessSeverity } from "../../../../../audit-utils-Cg2jOSWB.mjs";
import { o as parseAST, s as walk } from "../../../../../ast-helpers-t5E0BzsL.mjs";
import { t as detectSqlInjection } from "../../../../../ast-sql-CKsAey0A.mjs";
import { t as detectCommandInjection } from "../../../../../ast-command-CdTvdwTu.mjs";
import { t as detectXSS } from "../../../../../ast-xss-DLG4_OJ5.mjs";
import { r as detectJwtVerification } from "../../../../../ast-jwt-BKdg8nZc.mjs";
import { r as detectIDOR } from "../../../../../ast-idor-DQ5Jjzus.mjs";
import { i as runDimensionAudits } from "../../../../../audit-dimensions-M0obo9_X.mjs";
import { t as auditSecurity } from "../../../../../security-audit-BdtH4xrZ.mjs";
import { t as auditBusinessLogicIntegrity } from "../../../../../dimension-business-logic-BoyjUwHH.mjs";
import { n as auditConcurrency } from "../../../../../dimension-concurrency-Cpm27vWb.mjs";
import { n as auditDatabaseIntegrity } from "../../../../../dimension-database-mdxkmVSt.mjs";
import { t as auditCaching } from "../../../../../dimension-caching-C-l3BIfD.mjs";
import { r as auditIdempotency } from "../../../../../dimension-idempotency-D2KGzLCE.mjs";
import { t as auditFailureScenarios } from "../../../../../dimension-failure-D8m2sy3S.mjs";
import { n as auditScalability } from "../../../../../dimension-scalability-COfBfQob.mjs";
import { i as auditObservability } from "../../../../../dimension-observability-WhSlz2JW.mjs";
import { t as buildAuditReport } from "../../../../../audit-assembly-BXCXOU7R.mjs";
import { i as formatAuditReport } from "../../../../../audit-report-H5ifYb0M.mjs";
import { d as schema } from "../../../../../audit-core-DdmiJqc5.mjs";
import { n as isWebServerFile, t as auditE2EFlow } from "../../../../../dimensions-CCAl-HrF.mjs";
import "../../../../../ast-detectors-Crr6RWX0.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/audit.ts
/**
* system.audit capability
*
* Comprehensive System Audit Framework - 10 dimensions.
* Analyzes codebase for production readiness across:
* 1. Business Logic Integrity
* 2. End-to-End Flow Audit
* 3. Concurrency & Race Condition
* 4. Database & Data Integrity
* 5. Caching & Consistency
* 6. Idempotency
* 7. Failure Scenarios
* 8. Security Audit (STRIDE+DREAD)
* 9. Scalability Analysis
* 10. Observability & Monitoring
*
* Generates detailed report with severity, impact, and fix recommendations.
* Also produces mandatory test cases for each finding.
*
* Usage: { capability: 'system.audit', params: { includeTests: true } }
*
* Split from the original 403-line God Object into focused modules:
*   audit-core.ts       - Types, schema, constants
*   audit-discovery.ts  - File discovery (walkDir, discoverSourceFiles, auditSources)
*   audit-dimensions.ts - Dimension runner (createDimensionAudits, recordDimension, runDimensionAudits)
*   audit-scoring.ts    - Scoring (countBySeverity, overallRiskFrom, computeSummary, generateRecommendations)
*   audit-compliance.ts - Compliance & observability gaps
*   audit-report.ts     - Report formatting (reportHeaderLines, dimensionLines, formatAuditReport, etc.)
*   audit-assembly.ts   - Report assembly (reportOf, buildAuditReport)
*/
async function execute(_params, ctx) {
	const cwd = ctx.cwd ?? process.cwd();
	const startTime = Date.now();
	const files = await auditSources(cwd);
	if (files === null) return {
		content: [{
			type: "text",
			text: "❌ Audit: No source files found."
		}],
		isError: true
	};
	const { dimensions, allIssues, checklist } = await runDimensionAudits(cwd, files, startTime);
	const { report, compliance, observability } = buildAuditReport(files, dimensions, allIssues, checklist);
	return {
		content: [{
			type: "text",
			text: formatAuditReport(report, compliance, observability)
		}],
		report,
		isError: false
	};
}
export { assessSeverity, auditBusinessLogicIntegrity, auditCaching, auditConcurrency, auditDatabaseIntegrity, auditE2EFlow, auditFailureScenarios, auditIdempotency, auditObservability, auditScalability, auditSecurity, detectCommandInjection, detectIDOR, detectJwtVerification, detectSqlInjection, detectXSS, execute, isWebServerFile, parseAST, schema, walk };
