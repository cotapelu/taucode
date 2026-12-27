import { n as computeObservabilityGaps, t as computeCompliance } from "./audit-compliance-Dy8uiUxi.mjs";
import { n as countBySeverity, r as generateRecommendations, t as computeSummary } from "./audit-scoring-BQdPI5QO.mjs";
import { t as DIMENSION_COUNT } from "./audit-dimensions-M0obo9_X.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/audit-assembly.ts
/** The full AuditReport from findings already counted against each category. */
function reportOf(compliance, observability, dimensions, allIssues, checklist) {
	return {
		summary: computeSummary(allIssues, checklist, DIMENSION_COUNT),
		dimensions,
		compliance,
		observabilityGaps: observability,
		recommendations: generateRecommendations(countBySeverity(allIssues)),
		rawChecklist: checklist
	};
}
/** Assemble the report and the two sections rendered beside it. */
function buildAuditReport(files, dimensions, allIssues, checklist) {
	const compliance = computeCompliance(files);
	const observability = computeObservabilityGaps(dimensions);
	return {
		compliance,
		observability,
		report: reportOf(compliance, observability, dimensions, allIssues, checklist)
	};
}
export { reportOf as n, buildAuditReport as t };
