import { join } from "path";
import { promises } from "fs";
// src/extensions/capability-system/plugins/codebase/capabilities/audit/audit-utils.ts
/**
* Shared utilities for the audit dimension layer.
*
* Extracted from dimensions.ts to break circular dependencies between
* dimensions.ts and the dimension-*.ts files.
*/
const SEVERITY_CRITICAL = 8;
const SEVERITY_HIGH = 6;
const SEVERITY_MEDIUM = 3;
function assessSeverity(impact, likelihood) {
	const score = ({
		"data loss": 3,
		financial: 3,
		security: 3,
		performance: 2,
		reliability: 2,
		maintainability: 1
	}[impact] ?? 1) * ({
		high: 3,
		medium: 2,
		low: 1
	}[likelihood] ?? 1);
	if (score >= SEVERITY_CRITICAL) return "CRITICAL";
	if (score >= SEVERITY_HIGH) return "HIGH";
	if (score >= SEVERITY_MEDIUM) return "MEDIUM";
	return "LOW";
}
function findingAt(finding, location) {
	return {
		...finding,
		location
	};
}
function containsAny(content, tokens) {
	return tokens.some((token) => content.includes(token));
}
/** Feed every readable file to `visit`, one file at a time. */
async function forEachFile(cwd, files, visit) {
	for (const relPath of files) try {
		await visit(await promises.readFile(join(cwd, relPath), "utf-8"), relPath);
	} catch {}
}
/** Run every check over every file and collect the findings. */
async function runChecks(cwd, files, checks) {
	const results = [];
	await forEachFile(cwd, files, async (content, relPath) => {
		for (const check of checks) {
			const result = await check(content, relPath);
			if (result !== null) results.push(result);
		}
	});
	return results;
}
export { runChecks as a, forEachFile as i, containsAny as n, findingAt as r, assessSeverity as t };
