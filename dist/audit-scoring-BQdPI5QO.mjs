import { o as FIX_TIME_MAP } from "./audit-core-DdmiJqc5.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/audit-scoring.ts
/** How many issues an audit found at each severity. */
function countBySeverity(allIssues) {
	const count = (severity) => allIssues.filter((i) => i.severity === severity).length;
	return {
		CRITICAL: count("CRITICAL"),
		HIGH: count("HIGH"),
		MEDIUM: count("MEDIUM"),
		LOW: count("LOW")
	};
}
const HIGH_RISK_THRESHOLD = 3;
function overallRiskFrom(counts) {
	if (counts.CRITICAL > 0) return "CRITICAL";
	if (counts.HIGH >= HIGH_RISK_THRESHOLD) return "HIGH";
	return counts.HIGH > 0 ? "MEDIUM" : "LOW";
}
function computeSummary(allIssues, checklist, dimensionCount) {
	const severityCounts = countBySeverity(allIssues);
	const checklistScore = Object.values(checklist).filter((v) => v).length / dimensionCount * 100;
	const estimatedFixTimeDays = allIssues.reduce((sum, i) => sum + (FIX_TIME_MAP[i.priority] ?? 1), 0);
	return {
		overallRisk: overallRiskFrom(severityCounts),
		criticalCount: severityCounts.CRITICAL,
		highCount: severityCounts.HIGH,
		mediumCount: severityCounts.MEDIUM,
		lowCount: severityCounts.LOW,
		estimatedFixTimeDays: Math.ceil(estimatedFixTimeDays),
		passChecklist: checklistScore >= 90,
		checklistScore: Math.round(checklistScore)
	};
}
function generateRecommendations(severityCounts) {
	const recommendations = [];
	if (severityCounts.CRITICAL > 0) recommendations.push({
		priority: "P0",
		action: `Fix ${severityCounts.CRITICAL} critical issues immediately`
	});
	if (severityCounts.HIGH > 0) recommendations.push({
		priority: "P1",
		action: `Address ${severityCounts.HIGH} high issues this sprint`
	});
	if (severityCounts.MEDIUM > 0) recommendations.push({
		priority: "P2",
		action: `Schedule ${severityCounts.MEDIUM} medium issues next quarter`
	});
	recommendations.push({
		priority: "P3",
		action: "Monitor low issues; document risk acceptance"
	});
	return recommendations;
}
export { overallRiskFrom as i, countBySeverity as n, generateRecommendations as r, computeSummary as t };
