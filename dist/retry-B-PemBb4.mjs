// src/extensions/tools/utils/retry.ts
const DEFAULT_MAX_ATTEMPTS = 5;
const DEFAULT_BASE_DELAY_MS = 100;
const DEFAULT_MAX_DELAY_MS = 5e3;
const DEFAULT_RETRYABLE_ERRORS = [
	"ECONNREFUSED",
	"ETIMEDOUT",
	"ENETUNREACH",
	"EAI_AGAIN",
	"503",
	"429"
];
/**
* Checks if an error is retryable based on its code or message.
*/
function isRetryableError(error, retryableErrors) {
	const errorStr = error instanceof Error ? error.message : String(error);
	const errorCode = error["code"] ?? "";
	return retryableErrors.some((pattern) => errorStr.includes(pattern) || errorCode === pattern || errorCode !== "" && errorCode.includes(pattern));
}
/**
* Calculates exponential backoff delay with jitter.
*
* Formula: delay = min(baseDelayMs * 2^attempt, maxDelayMs) + jitter(0, baseDelayMs)
*/
function calculateBackoffDelay(attempt, baseDelayMs, maxDelayMs) {
	const exponentialDelay = baseDelayMs * Math.pow(2, attempt);
	return Math.min(exponentialDelay, maxDelayMs) + Math.floor(Math.random() * baseDelayMs);
}
async function waitAsyncMs(delay) {
	await new Promise((resolve) => setTimeout(resolve, delay));
}
/**
* Blocking wait for sync retry (delay between attempts).
*
* SYNC-ONLY: This is a bounded spin-wait. It must NEVER be called from an
* async context (inside an async function or atop a Promise chain) because it
* blocks the Node.js event loop for the entire delay duration. Use
* `waitAsyncMs` (async, timer-based) whenever the caller is async.
*/
function waitSyncMs(delay) {
	const start = Date.now();
	while (Date.now() - start < delay);
}
function isRetryable(error, options) {
	return isRetryableError(error, options.retryableErrors ?? DEFAULT_RETRYABLE_ERRORS);
}
/**
* Decides whether to retry based on attempt count and retryability.
*/
function shouldRetryOn(attempt, maxAttempts, error, options) {
	return !(attempt === maxAttempts - 1) && isRetryable(error, options);
}
/**
* A failed attempt's outcome: the delay to wait before the next try, or null
* when the loop must stop (callbacks already fired). One decision point, so
* both loops stay identical.
*/
function attemptOutcome(attempt, maxAttempts, error, options) {
	if (!shouldRetryOn(attempt, maxAttempts, error, options)) {
		options.onExhausted?.(error);
		return null;
	}
	options.onRetry?.(attempt + 1, error);
	return { delayMs: calculateBackoffDelay(attempt, options.baseDelayMs ?? DEFAULT_BASE_DELAY_MS, options.maxDelayMs ?? DEFAULT_MAX_DELAY_MS) };
}
/**
* Retry an async function with exponential backoff + jitter.
*
* @param fn - The async function to retry
* @param options - Retry options
* @returns The result of the function
* @throws The last error if all attempts are exhausted
*/
/** Normalise whatever was thrown into an Error. */
function toError(error) {
	return error instanceof Error ? error : new Error(String(error));
}
async function runRetryLoop(loop, options) {
	let lastError = null;
	const maxAttempts = options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
	for (let attempt = 0; attempt < maxAttempts; attempt++) try {
		return await loop.attempt();
	} catch (error) {
		lastError = loop.onError(error);
		const next = attemptOutcome(attempt, maxAttempts, lastError, options);
		if (next === null) throw lastError;
		await loop.delay(next.delayMs);
	}
	throw lastError ?? /* @__PURE__ */ new Error("Retry exhausted without error");
}
async function retryWithBackoff(fn, options = {}) {
	return await runRetryLoop({
		attempt: fn,
		delay: waitAsyncMs,
		onError: toError
	}, options);
}
function runSyncRetryLoop(fn, options) {
	let lastError = null;
	const maxAttempts = options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
	for (let attempt = 0; attempt < maxAttempts; attempt++) try {
		return fn();
	} catch (error) {
		lastError = toError(error);
		const next = attemptOutcome(attempt, maxAttempts, lastError, options);
		if (next === null) throw lastError;
		waitSyncMs(next.delayMs);
	}
	throw lastError ?? /* @__PURE__ */ new Error("Retry exhausted without error");
}
function retrySyncWithBackoff(fn, options = {}) {
	return runSyncRetryLoop(fn, options);
}
export { retryWithBackoff as i, isRetryableError as n, retrySyncWithBackoff as r, calculateBackoffDelay as t };
