// src/extensions/tools/utils/bulkhead.ts
const DEFAULT_MAX_CONCURRENCY = 10;
const DEFAULT_MAX_QUEUE_SIZE = 100;
const DEFAULT_QUEUE_TIMEOUT_MS = 5e3;
const DEFAULT_BULKHEAD_NAME = "bulkhead";
/**
* Bulkhead pattern - isolates resource pools to prevent cascading failures.
*/
var Bulkhead = class {
	options;
	semaphore;
	queue;
	stats;
	constructor(options = {}) {
		this.options = {
			maxConcurrency: options.maxConcurrency ?? DEFAULT_MAX_CONCURRENCY,
			maxQueueSize: options.maxQueueSize ?? DEFAULT_MAX_QUEUE_SIZE,
			queueTimeoutMs: options.queueTimeoutMs ?? DEFAULT_QUEUE_TIMEOUT_MS,
			name: options.name ?? DEFAULT_BULKHEAD_NAME
		};
		this.semaphore = 0;
		this.queue = [];
		this.stats = {
			name: this.options.name,
			maxConcurrency: this.options.maxConcurrency,
			maxQueueSize: this.options.maxQueueSize,
			currentConcurrency: 0,
			currentQueueSize: 0,
			totalExecutions: 0,
			totalRejections: 0,
			totalTimeouts: 0
		};
	}
	/**
	* Execute a function within the bulkhead. If at capacity, either queue or reject.
	*/
	async execute(fn) {
		if (this.semaphore < this.options.maxConcurrency) return await this.runWithSlot(fn);
		if (this.options.maxQueueSize === 0 || this.queue.length >= this.options.maxQueueSize) {
			this.stats.totalRejections++;
			this.stats.currentQueueSize = this.queue.length;
			throw new Error(`Bulkhead '${this.options.name}' at capacity: ${this.semaphore}/${this.options.maxConcurrency} concurrent, queue full`);
		}
		return await this.enqueue(fn);
	}
	/** Run under a slot, releasing it on both the success and failure paths. */
	async runWithSlot(fn) {
		this.acquireSlot();
		try {
			const result = await fn();
			this.releaseSlot();
			return result;
		} catch (err) {
			this.releaseSlot();
			throw err;
		}
	}
	/** Queue the request with a timeout that unqueues and rejects on expiry. */
	enqueue(fn) {
		return new Promise((resolve, reject) => {
			const queueItem = {
				fn,
				resolve,
				reject,
				timeoutId: setTimeout(() => {
					const idx = this.queue.indexOf(queueItem);
					if (idx !== -1) {
						this.queue.splice(idx, 1);
						this.stats.currentQueueSize = this.queue.length;
						this.stats.totalTimeouts++;
						reject(/* @__PURE__ */ new Error(`Bulkhead '${this.options.name}' queue timeout after ${this.options.queueTimeoutMs}ms`));
					}
				}, this.options.queueTimeoutMs)
			};
			this.queue.push(queueItem);
			this.stats.currentQueueSize = this.queue.length;
		});
	}
	/**
	* Acquire a slot synchronously (fast path - no queueing).
	*/
	acquireSlot() {
		this.semaphore++;
		this.stats.currentConcurrency = this.semaphore;
		this.stats.totalExecutions++;
	}
	/**
	* Release a slot in the semaphore.
	*/
	releaseSlot() {
		if (this.semaphore > 0) {
			this.semaphore--;
			this.stats.currentConcurrency = this.semaphore;
		}
		this.processQueue();
	}
	/**
	* Process the next item in the queue.
	*/
	processQueue() {
		if (this.queue.length === 0 || this.semaphore >= this.options.maxConcurrency) return;
		const next = this.queue.shift();
		if (next === void 0) return;
		this.stats.currentQueueSize = this.queue.length;
		this.semaphore++;
		this.stats.currentConcurrency = this.semaphore;
		this.stats.totalExecutions++;
		this.runQueued(next);
	}
	/** Run a dequeued task, releasing its slot whichever way it settles. */
	runQueued(task) {
		task.fn().then((value) => {
			this.releaseSlot();
			task.resolve(value);
		}, (err) => {
			this.releaseSlot();
			task.reject(err);
		});
	}
	/**
	* Get current stats.
	*/
	getStats() {
		return { ...this.stats };
	}
	/**
	* Reset stats.
	*/
	resetStats() {
		this.stats = {
			name: this.options.name,
			maxConcurrency: this.options.maxConcurrency,
			maxQueueSize: this.options.maxQueueSize,
			currentConcurrency: this.semaphore,
			currentQueueSize: this.queue.length,
			totalExecutions: 0,
			totalRejections: 0,
			totalTimeouts: 0
		};
	}
};
/**
* Convenience function to create a bulkhead.
*/
function createBulkhead(options = {}) {
	return new Bulkhead(options);
}
var bulkhead_default = {
	Bulkhead,
	createBulkhead
};
export { bulkhead_default as n, createBulkhead as r, Bulkhead as t };
