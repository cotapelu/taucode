import "./audit-core-DdmiJqc5.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/audit-report.ts
/** The report heading, carrying the executive summary. */
function reportHeaderLines(report) {
	const s = report.summary;
	return [
		"# SYSTEM AUDIT REPORT",
		"=".repeat(50),
		"",
		"## Executive Summary",
		`- Overall Risk: ${s.overallRisk}`,
		`- Critical Issues: ${s.criticalCount}`,
		`- High Issues: ${s.highCount}`,
		`- Medium Issues: ${s.mediumCount}`,
		`- Low Issues: ${s.lowCount}`,
		`- Estimated Fix Time: ${s.estimatedFixTimeDays} days`,
		`- Checklist Pass: ${s.passChecklist ? "✅" : "❌"} (${s.checklistScore}%)`,
		"",
		"## Detailed Findings",
		"-".repeat(50)
	];
}
/** One finding, in the severity / location / exploit / fix shape. */
function issueLines(issue) {
	const lines = [
		`\n[${issue.severity}] **${issue.severity}** ${issue.location}`,
		`   - Exploit: ${issue.exploit}`,
		`   - Impact: ${issue.impact}`,
		`   - Root Cause: ${issue.rootCause}`,
		`   - Fix: ${issue.fix}`
	];
	if (issue.testCase) lines.push(`   - Test Case: ${issue.testCase}`);
	lines.push(`   - Priority: ${issue.priority}`);
	return lines;
}
/** The detailed findings section: one block per dimension. */
function dimensionLines(dimensions) {
	const lines = [];
	for (const dim of dimensions) {
		if (dim.issues.length === 0) {
			lines.push(`[OK] **${dim.name}**: No issues found.`);
			continue;
		}
		lines.push(`\n### ${dim.name} (${dim.issues.length} issues)`);
		for (const issue of dim.issues) lines.push(...issueLines(issue));
	}
	return lines;
}
/** The compliance checklist section. */
function complianceLines(compliance) {
	return [
		"\n## Compliance Check",
		`- [${compliance.gdpr === "compliant" ? "x" : " "}] GDPR: ${compliance.gdpr}`,
		`- [${compliance.pciDss === "compliant" ? "x" : " "}] PCI-DSS: ${compliance.pciDss}`,
		`- [${compliance.soc2 === "compliant" ? "x" : " "}] SOC2: ${compliance.soc2}`
	];
}
/** The observability gaps section, or nothing when there are no gaps. */
function observabilityLines(gaps) {
	const lines = [];
	if (gaps.missingLogs.length === 0 && gaps.missingMetrics.length === 0 && gaps.missingAlerts.length === 0) return lines;
	lines.push("\n## Observability Gaps");
	if (gaps.missingLogs.length) lines.push(`- Missing logs: ${gaps.missingLogs.join(", ")}`);
	if (gaps.missingMetrics.length) lines.push(`- Missing metrics: ${gaps.missingMetrics.join(", ")}`);
	if (gaps.missingAlerts.length) lines.push(`- Missing alerts: ${gaps.missingAlerts.join(", ")}`);
	return lines;
}
/** The prioritized recommendations and the sign-off block. */
function closingLines(report) {
	const lines = ["\n## Recommendations (Prioritized)"];
	for (const rec of report.recommendations) lines.push(`- **[${rec.priority}]** ${rec.action}`);
	lines.push("\n## Sign-off", "- [ ] Security Team", "- [ ] SRE Team", "- [ ] Tech Lead");
	return lines;
}
function formatAuditReport(report, compliance, observability) {
	return [
		...reportHeaderLines(report),
		...dimensionLines(report.dimensions),
		...complianceLines(compliance),
		...observabilityLines(observability),
		...closingLines(report)
	].join("\n");
}
export { issueLines as a, formatAuditReport as i, complianceLines as n, observabilityLines as o, dimensionLines as r, reportHeaderLines as s, closingLines as t };
