// src/extensions/capability-system/plugins/codebase/capabilities/gate-report.ts
const REPORT_DIVIDER_LENGTH = 40;
const CATEGORY_LABELS = {
	functionSize: "Function Size (≤20 lines)",
	complexity: "Complexity (≤10)",
	duplication: "Duplication (<5 lines)",
	secrets: "No Hardcoded Secrets",
	testableArchitecture: "Testable Architecture",
	coverage: "Coverage (≥80%)",
	errorHandling: "Error Handling (100%)",
	inputValidation: "Input Validation (100%)"
};
/** Heading block for the assessment report. */
function reportHeader(threshold, total, pass) {
	return [
		"🏛️ QUALITY GATE ASSESSMENT",
		"=".repeat(REPORT_DIVIDER_LENGTH),
		`Threshold: ${threshold}`,
		`Overall: ${total}/100 — ${pass ? "✅ PASS" : "❌ FAIL"}`,
		"",
		"Category Scores:",
		"-".repeat(REPORT_DIVIDER_LENGTH)
	];
}
/** One line per category, with an icon reflecting its result. */
function reportCategoryLines(scores) {
	const lines = [];
	for (const key of Object.keys(scores)) {
		const score = scores[key];
		if (!score) continue;
		const s = score.score;
		const m = score.max;
		const status = s === m ? "✅" : s > 0 ? "⚠️" : "❌";
		lines.push(`${status} ${CATEGORY_LABELS[key]}: ${s}/${m} — ${score.details}`);
	}
	return lines;
}
/** Closing block: either a success line or a per-category gap breakdown. */
function reportRecommendations(scores, total, threshold) {
	const lines = [""];
	if (total >= threshold) {
		lines.push("🎉 All quality gates met! Code is production-ready.");
		return lines;
	}
	lines.push("🔧 Recommendations to reach threshold:");
	lines.push(`   Need additional ${threshold - total} point(s) to pass.`);
	lines.push(...gapLines(scores));
	return lines;
}
function gapLines(scores) {
	const lines = [];
	for (const [key, score] of Object.entries(scores)) {
		const s = score.score;
		const m = score.max;
		if (s < m) lines.push(`   - Improve ${CATEGORY_LABELS[key]}: current ${s}/${m} (gap ${m - s}). ${score.details}`);
	}
	return lines;
}
/** Human-readable assessment text for one scored run. */
function buildReportLines(scores, total, pass, threshold) {
	return [
		...reportHeader(threshold, total, pass),
		...reportCategoryLines(scores),
		...reportRecommendations(scores, total, threshold)
	];
}
export { reportRecommendations as a, reportHeader as i, buildReportLines as n, reportCategoryLines as r, CATEGORY_LABELS as t };
