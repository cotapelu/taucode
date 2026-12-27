import { a as checkInfoDisclosureErrorMessages, c as checkRateLimitingAbsence, d as checkTamperingSqlInjection, f as checkXssMissingEncoding, i as checkIdorMissingOwnership, l as checkRepudiationMissingAuditLog, n as checkDosUnboundedBody, o as checkJwtVerification, r as checkElevationMissingAuth, s as checkPathTraversal, t as checkCommandInjection, u as checkSpoofingWeakAuth } from "./security-checks-0aPJgp0F.mjs";
import { join } from "path";
import { promises } from "fs";
// src/extensions/capability-system/plugins/codebase/capabilities/audit/security-audit.ts
/** Security Audit orchestration: read files, run checks, collect issues. */
async function auditSecurity(cwd, files) {
	const results = [];
	for (const relPath of files) {
		const issues = await auditFile(cwd, relPath);
		results.push(...issues);
	}
	return results;
}
async function auditFile(cwd, relPath) {
	let content;
	try {
		content = await promises.readFile(join(cwd, relPath), "utf-8");
	} catch {
		return [];
	}
	return [...runSyncChecks(content, relPath), ...await runAsyncChecks(content, relPath)];
}
function runSyncChecks(content, relPath) {
	const checks = [
		checkSpoofingWeakAuth,
		checkRepudiationMissingAuditLog,
		checkInfoDisclosureErrorMessages,
		checkDosUnboundedBody,
		checkElevationMissingAuth,
		checkRateLimitingAbsence,
		checkPathTraversal
	];
	const results = [];
	for (const check of checks) {
		const result = check(content, relPath);
		if (result !== null) results.push(result);
	}
	return results;
}
async function runAsyncChecks(content, relPath) {
	const checks = [
		checkTamperingSqlInjection,
		checkXssMissingEncoding,
		checkIdorMissingOwnership,
		checkJwtVerification,
		checkCommandInjection
	];
	const results = [];
	for (const check of checks) {
		const result = await check(content, relPath);
		if (result !== null) results.push(result);
	}
	return results;
}
export { auditSecurity as t };
