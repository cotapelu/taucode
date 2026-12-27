// src/extensions/utils/mutex.ts
/**
* Async Mutex - Simple reentrancy-safe lock for async operations
*
* Provides a clean way to serialize async operations and prevent race conditions.
* Usage:
*   const mutex = new Mutex();
*   const release = await mutex.lock();
*   try {
*     // critical section
*   } finally {
*     release();
*   }
*/
/** Default safety timeout: a lock nobody releases cannot starve the queue forever. */
const LOCK_TIMEOUT_MS = 3e4;
var Mutex = class {
	locked = false;
	queue = [];
	lockTimeout = null;
	/**
	* Acquire the lock.
	* If available, returns release function immediately.
	* If locked, returns a promise that resolves when lock becomes available.
	* Includes a safety timeout to prevent permanent lock starvation.
	*/
	async lock(timeoutMs = LOCK_TIMEOUT_MS) {
		if (!this.locked) {
			this.locked = true;
			this.armTimeout(timeoutMs);
			return () => this.unlock();
		}
		return await new Promise((resolve, reject) => {
			const timer = setTimeout(() => {
				const idx = this.queue.indexOf(wrapped);
				if (idx >= 0) this.queue.splice(idx, 1);
				reject(/* @__PURE__ */ new Error("Mutex lock timeout"));
			}, timeoutMs);
			const wrapped = () => {
				clearTimeout(timer);
				resolve(() => this.unlock());
			};
			this.queue.push(wrapped);
		});
	}
	/**
	* Non-blocking attempt: takes the lock when free, reports `false` otherwise.
	*
	* Cycle 42: added when the two Mutex implementations were consolidated — this
	* was the only API the discarded copy had that this one did not, and two test
	* files exercise it. It keeps the original observable contract (a boolean, no
	* release handle) because that is what those callers assert.
	*
	* Unlike `lock()` it arms the safety timer too, so a caller that takes the
	* lock this way and never releases it is still recovered by the force-unlock
	* instead of starving the queue forever — the discarded implementation had no
	* such recovery at all.
	*/
	tryLock() {
		if (this.locked) return false;
		this.locked = true;
		this.armTimeout(LOCK_TIMEOUT_MS);
		return true;
	}
	armTimeout(ms) {
		if (this.lockTimeout) clearTimeout(this.lockTimeout);
		this.lockTimeout = setTimeout(() => {
			if (this.locked) {
				this.locked = false;
				if (this.queue.length > 0) {
					const next = this.queue.shift();
					if (next) next();
				}
			}
		}, ms);
	}
	unlock() {
		if (this.lockTimeout) {
			clearTimeout(this.lockTimeout);
			this.lockTimeout = null;
		}
		if (this.queue.length > 0) {
			const next = this.queue.shift();
			if (next) next();
			this.armTimeout(LOCK_TIMEOUT_MS);
		} else this.locked = false;
	}
};
export { Mutex as t };
