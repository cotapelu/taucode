// src/extensions/tools/utils/circuit-breaker.ts
/**
* Circuit Breaker Pattern
*
* Prevents cascade failures by stopping calls to an external service
* after a threshold of failures is reached.
*
* States:
* - CLOSED: Normal operation, requests pass through
* - OPEN: Fail fast, no requests allowed (for timeout period)
* - HALF-OPEN: Allow limited requests to test if service recovered
*/
var CircuitBreaker = class CircuitBreaker {
	failures = 0;
	lastFailureTime = 0;
	state = "closed";
	failureThreshold;
	timeoutMs;
	halfOpenMax;
	static DEFAULT_FAILURE_THRESHOLD = 5;
	static MS_PER_SECOND = 1e3;
	static SECONDS_PER_MINUTE = 60;
	static DEFAULT_TIMEOUT_MS = CircuitBreaker.SECONDS_PER_MINUTE * CircuitBreaker.MS_PER_SECOND;
	static DEFAULT_HALF_OPEN_MAX = 1;
	constructor(options = {}) {
		this.failureThreshold = options.failureThreshold ?? CircuitBreaker.DEFAULT_FAILURE_THRESHOLD;
		this.timeoutMs = options.timeoutMs ?? CircuitBreaker.DEFAULT_TIMEOUT_MS;
		this.halfOpenMax = options.halfOpenMax ?? CircuitBreaker.DEFAULT_HALF_OPEN_MAX;
	}
	async execute(fn) {
		this.checkState();
		try {
			return await this.executeWithTracking(fn);
		} catch (err) {
			this.onFailure();
			throw err;
		}
	}
	async executeWithTracking(fn) {
		const result = await fn();
		this.onSuccess();
		return result;
	}
	checkState() {
		if (this.state === "open") {
			if (Date.now() - this.lastFailureTime >= this.timeoutMs) {
				this.state = "half-open";
				this.failures = 0;
			} else throw new Error("Circuit breaker is OPEN - service unavailable");
		}
		if (this.state === "half-open" && this.failures >= this.halfOpenMax) throw new Error("Circuit breaker is HALF-OPEN - too many failures");
	}
	onSuccess() {
		this.failures = 0;
		this.state = "closed";
	}
	onFailure() {
		this.failures++;
		this.lastFailureTime = Date.now();
		if (this.state === "closed" && this.failures >= this.failureThreshold) this.state = "open";
		else if (this.state === "half-open") this.state = "open";
	}
	getState() {
		return this.state;
	}
	getFailureCount() {
		return this.failures;
	}
	isAvailable() {
		return this.state === "closed";
	}
	reset() {
		this.failures = 0;
		this.state = "closed";
		this.lastFailureTime = 0;
	}
};
function createCircuitBreaker(options) {
	return new CircuitBreaker(options);
}
let globalCircuitBreaker = null;
function getGlobalCircuitBreaker(options) {
	globalCircuitBreaker ??= new CircuitBreaker(options);
	return globalCircuitBreaker;
}
function resetGlobalCircuitBreaker() {
	globalCircuitBreaker = null;
}
export { resetGlobalCircuitBreaker as i, createCircuitBreaker as n, getGlobalCircuitBreaker as r, CircuitBreaker as t };
