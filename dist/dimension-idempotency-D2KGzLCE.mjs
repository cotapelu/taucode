import { a as runChecks } from "./audit-utils-Cg2jOSWB.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/audit/dimension-idempotency.ts
/**
* Idempotency dimension checks.
*
* Extracted from dimensions.ts to satisfy quality gate (max-lines: 300).
*/
const IDEMPOTENCY_MARKERS = [
	"idempotency",
	"Idempotency-Key",
	"unique constraint"
];
const WEBHOOK_PROTECTION_MARKERS = [
	"signature",
	"verify",
	"timestamp",
	"nonce"
];
const MISSING_IDEMPOTENCY_FINDING = {
	dimension: "Idempotency",
	severity: "HIGH",
	exploit: "Retry due to network error → duplicate resource created, double charge",
	impact: "Financial loss, data duplication, inconsistent state",
	rootCause: "Endpoint not idempotent, no mechanism to deduplicate retries",
	fix: "Require Idempotency-Key header; store operation result keyed by it; use unique DB constraint",
	testCase: "Send same POST twice with same Idempotency-Key; second returns first response without side effect",
	priority: "P1"
};
const UNSIGNED_WEBHOOK_FINDING = {
	dimension: "Idempotency",
	severity: "CRITICAL",
	exploit: "Attacker replays intercepted webhook to cause unauthorized actions",
	impact: "Security breach, data manipulation, fraud",
	rootCause: "No webhook signature verification or replay protection",
	fix: "Require signature header (HMAC) and timestamp/nonce to prevent replay",
	testCase: "Replay same webhook payload twice; second should be rejected as duplicate or expired",
	priority: "P0"
};
function checkMutationIdempotency(content, relPath) {
	const hasMutation = content.includes("POST") || content.includes("app.post") || content.includes("router.post");
	const deduplicates = IDEMPOTENCY_MARKERS.some((m) => content.includes(m));
	return hasMutation && !deduplicates ? {
		...MISSING_IDEMPOTENCY_FINDING,
		location: relPath
	} : null;
}
function checkWebhookSignature(content, relPath) {
	const hasWebhook = content.includes("webhook");
	const inbound = content.includes("POST") || content.includes("external");
	const protected_ = WEBHOOK_PROTECTION_MARKERS.some((m) => content.includes(m));
	return hasWebhook && inbound && !protected_ ? {
		...UNSIGNED_WEBHOOK_FINDING,
		location: relPath
	} : null;
}
/** Dimension 6: Idempotency */
async function auditIdempotency(cwd, files) {
	return await runChecks(cwd, files, [checkMutationIdempotency, checkWebhookSignature]);
}
export { UNSIGNED_WEBHOOK_FINDING as n, auditIdempotency as r, MISSING_IDEMPOTENCY_FINDING as t };
