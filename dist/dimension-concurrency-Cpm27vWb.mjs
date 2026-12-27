import { a as runChecks } from "./audit-utils-Cg2jOSWB.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/audit/dimension-concurrency.ts
/**
* Concurrency & Race Condition dimension checks.
*
* Extracted from dimensions.ts to satisfy quality gate (max-lines: 300).
*/
const CHECK_THEN_ACT_FINDING = {
	dimension: "Concurrency & Race Condition",
	severity: "HIGH",
	exploit: "Two requests both see resource missing, both create → duplicate",
	impact: "Data duplication, constraint violation",
	rootCause: "Check-then-act without transaction/lock (time-of-check-to-time-of-use)",
	fix: "Use atomic upsert (INSERT ... ON CONFLICT) or database unique constraint with retry logic",
	testCase: "Concurrently attempt to create same resource; ensure only one succeeds or both handled gracefully",
	priority: "P1"
};
function checkSharedMutableState(content, relPath) {
	if (content.match(/^(?:let|var|const)\s+\w+\s*=\s*(?!function|class|arrow)/m)) {
		if (content.includes("module.exports") || content.includes("export ")) return {
			...CHECK_THEN_ACT_FINDING,
			dimension: "Concurrency & Race Condition",
			severity: "HIGH",
			location: relPath,
			exploit: "Two concurrent requests modify the global state leading to lost updates or corruption",
			impact: "Data corruption, inconsistent state, race conditions",
			rootCause: "Module-level mutable state accessed without synchronization",
			fix: "Move state into request-scoped objects or use synchronization (mutex, atomic ops, queues)",
			testCase: "Simulate 100 concurrent requests performing read-modify-write; verify no lost updates or corruption",
			priority: "P1"
		};
	}
	return null;
}
function checkNonAtomicIncrements(content, relPath) {
	if (content.includes("++") || content.includes("--")) {
		if (!content.includes("lock") && !content.includes("Mutex") && !content.includes("atomic")) return {
			dimension: "Concurrency & Race Condition",
			severity: "MEDIUM",
			location: relPath,
			exploit: "Multiple threads/processes incrementing a shared counter without atomic operation",
			impact: "Incorrect counts, potential business rule violation",
			rootCause: "Non-atomic increment/decrement on shared resource",
			fix: "Use atomic operations (e.g., Redis INCR, database sequences) or mutex/transaction",
			testCase: "Stress test with 1000 concurrent increments; verify final count equals initial + 1000",
			priority: "P2"
		};
	}
	return null;
}
function findCheckThenActLine(lines) {
	for (let i = 0; i < lines.length - 1; i++) if (lines[i]?.includes("if (") && lines[i]?.match(/find|exists/) && lines[i + 1]?.includes("create")) return i + 1;
	return 0;
}
function checkCheckThenAct(content, relPath) {
	if (!content.includes("if (")) return null;
	if (!content.includes("find") && !content.includes("findOne") && !content.includes("exists")) return null;
	const line = findCheckThenActLine(content.split("\n"));
	return line > 0 ? {
		...CHECK_THEN_ACT_FINDING,
		location: `${relPath}:${line}`
	} : null;
}
/** Dimension 3: Concurrency & Race Condition */
async function auditConcurrency(cwd, files) {
	return await runChecks(cwd, files, [
		checkSharedMutableState,
		checkNonAtomicIncrements,
		checkCheckThenAct
	]);
}
export { auditConcurrency as n, CHECK_THEN_ACT_FINDING as t };
