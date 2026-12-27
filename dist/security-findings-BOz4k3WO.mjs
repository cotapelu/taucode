// src/extensions/capability-system/plugins/codebase/capabilities/audit/security-findings.ts
/** Security Audit finding constants (STRIDE+DREAD dimensions). */
const MISSING_AUTH_FINDING = {
	dimension: "Security Audit (STRIDE)",
	severity: "CRITICAL",
	exploit: "Unauthenticated user can modify data or perform privileged action",
	impact: "Privilege escalation, data tampering",
	rootCause: "State-changing endpoint lacks authentication check",
	fix: "Apply authentication middleware to all POST/PUT/DELETE/PATCH routes",
	testCase: "Issue state-changing request without credentials; verify 401 Unauthorized",
	priority: "P0"
};
const PATH_TRAVERSAL_FINDING = {
	dimension: "Security Audit (STRIDE)",
	severity: "HIGH",
	exploit: "Attacker uses ../ sequences to read/write outside intended directory",
	impact: "Information disclosure, file overwrite, code execution",
	rootCause: "File paths from user not validated or canonicalized",
	fix: "Validate and canonicalize paths; prevent escaping base directory;",
	testCase: "Request file '../../../etc/passwd'; verify it is blocked or resolved within allowed directory",
	priority: "P1"
};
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
const MISSING_TRANSACTIONS_FINDING = {
	dimension: "Database & Data Integrity",
	severity: "HIGH",
	exploit: "Partial updates succeed, leaving data inconsistent after failure mid-operation",
	impact: "Orphaned records, broken references, data corruption",
	rootCause: "Write operations not wrapped in transactions",
	fix: "Wrap related writes in a transaction with proper isolation (READ COMMITTED or higher)",
	testCase: "Simulate DB failure during multi-step update; verify either all changes commit or none (atomicity)",
	priority: "P1"
};
const NESTED_LOOPS_FINDING = {
	dimension: "Scalability Analysis",
	severity: "HIGH",
	exploit: "Input size 10k → operations ~100M, CPU spike, request timeout",
	impact: "Performance degradation, timeouts, DoS",
	rootCause: "Nested loops over same data (O(n²) complexity)",
	fix: "Refactor to use hash maps or precomputed data to eliminate inner loop",
	testCase: "Benchmark with 10k records; verify response time scales linearly or better (<1s)",
	priority: "P1"
};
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
const STRUCTURED_LOGGING_ISSUE = {
	dimension: "Observability & Monitoring",
	severity: "MEDIUM",
	exploit: "Insufficient logging hampers debugging and incident response",
	impact: "Long MTTR, inability to trace requests",
	rootCause: "No structured logging (JSON) or inconsistent log format",
	fix: "Adopt structured JSON logging (e.g., Pino, Winston). Include request ID, user ID, timestamps in all logs",
	testCase: "Verify all logs are parseable by ELK/Loki and contain correlation IDs across services",
	priority: "P2"
};
const PROMETHEUS_METRICS_ISSUE = {
	dimension: "Observability & Monitoring",
	severity: "HIGH",
	exploit: "No visibility into system health, performance degradation goes undetected",
	impact: "SLO breaches unnoticed, slow to detect incidents",
	rootCause: "No application metrics exposed (Prometheus format)",
	fix: "Implement core metrics: http_requests_total (method, path, status), http_request_duration_seconds (histogram), errors_total",
	testCase: "Scrape /metrics endpoint; verify presence of key metrics with expected labels",
	priority: "P1"
};
const HEALTH_ENDPOINTS_ISSUE = {
	dimension: "Observability & Monitoring",
	severity: "MEDIUM",
	exploit: "Kubernetes/orchestrator cannot determine liveness/readiness",
	impact: "Uncontrolled restarts, traffic sent to down instances",
	rootCause: "Missing health check endpoints (/health/live, /health/ready)",
	fix: "Implement liveness (process alive) and readiness (dependencies ready) endpoints",
	testCase: "Call /health/live and /health/ready; verify correct status codes based on component state",
	priority: "P2"
};
export { MISSING_TRANSACTIONS_FINDING as a, PROMETHEUS_METRICS_ISSUE as c, MISSING_IDEMPOTENCY_FINDING as i, STRUCTURED_LOGGING_ISSUE as l, HEALTH_ENDPOINTS_ISSUE as n, NESTED_LOOPS_FINDING as o, MISSING_AUTH_FINDING as r, PATH_TRAVERSAL_FINDING as s, CHECK_THEN_ACT_FINDING as t, UNSIGNED_WEBHOOK_FINDING as u };
