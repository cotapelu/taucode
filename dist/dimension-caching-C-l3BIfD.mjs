import { a as runChecks } from "./audit-utils-Cg2jOSWB.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/audit/dimension-caching.ts
/**
* Caching & Consistency dimension checks.
*
* Extracted from dimensions.ts to satisfy quality gate (max-lines: 300).
*/
function checkCacheTTL(content, relPath) {
	if (content.includes("cache") || content.includes("redis") || content.includes("memcached")) {
		if (!content.includes("EXPIRE") && !content.includes("ttl") && !content.includes("setTimeout") && !content.includes("maxAge")) return {
			dimension: "Caching & Consistency",
			severity: "HIGH",
			location: relPath,
			exploit: "Stale data persists indefinitely, outdated information served",
			impact: "Incorrect responses, user confusion, business rule violation",
			rootCause: "Cache entries without TTL or refresh mechanism",
			fix: "Set appropriate TTL for all cache entries; use cache-aside pattern with expiration",
			testCase: "Update underlying data; verify stale cache entry invalidated after TTL or update",
			priority: "P1"
		};
	}
	return null;
}
function checkCacheStampede(content, relPath) {
	if (content.includes("cache") || content.includes("redis") || content.includes("memcached")) {
		if (content.includes("get(") && content.includes("set(")) {
			if (!content.includes("lock") && !content.includes("mutex") && !content.includes("ADD") && !content.includes("NX")) return {
				dimension: "Caching & Consistency",
				severity: "MEDIUM",
				location: relPath,
				exploit: "Cache miss on hot key → thundering herd recomputes, DB overload",
				impact: "Performance degradation, resource exhaustion",
				rootCause: "Popular keys not protected from stampede",
				fix: "Implement cache lock (single flight) or randomly stagger TTLs",
				testCase: "Simulate 100 concurrent requests on cache miss; only one should recompute, others wait",
				priority: "P2"
			};
		}
	}
	return null;
}
function checkCacheInvalidation(content, relPath) {
	if (content.includes("cache") || content.includes("redis") || content.includes("memcached")) {
		if ((content.includes("UPDATE") || content.includes("DELETE")) && content.includes("cache")) {
			if (!content.includes("del(") && !content.includes("delete(") && !content.includes("invalidate")) return {
				dimension: "Caching & Consistency",
				severity: "HIGH",
				location: relPath,
				exploit: "Write to DB but cache remains stale, reads return outdated data",
				impact: "Inconsistent data, lost updates",
				rootCause: "Cache not invalidated after data modification",
				fix: "Invalidate or update cache immediately after DB write (write-through or write-invalidate)",
				testCase: "Update record in DB; verify subsequent reads do not return stale cached value",
				priority: "P1"
			};
		}
	}
	return null;
}
/** Dimension 5: Caching & Consistency */
async function auditCaching(cwd, files) {
	return await runChecks(cwd, files, [
		checkCacheTTL,
		checkCacheStampede,
		checkCacheInvalidation
	]);
}
export { auditCaching as t };
