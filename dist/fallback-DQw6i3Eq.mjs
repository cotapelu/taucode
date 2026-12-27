// src/extensions/tools/utils/fallback.ts
/**
* Fallback pattern implementation.
* When a primary operation fails, returns a fallback value instead of throwing.
*/
var Fallback = class {
	options;
	cache;
	constructor(options) {
		this.options = options;
		this.cache = options.cache ?? /* @__PURE__ */ new Map();
	}
	/**
	* Execute a function with fallback. If the function throws, return a fallback value.
	*/
	async execute(fn, fallbackValue) {
		try {
			return {
				value: await fn(),
				source: "primary",
				strategy: "primary"
			};
		} catch {
			return {
				value: this.getFallbackValue(fallbackValue),
				source: "fallback",
				strategy: this.options.strategy
			};
		}
	}
	/**
	* Execute synchronously with fallback.
	*/
	executeSync(fn, fallbackValue) {
		try {
			return {
				value: fn(),
				source: "primary",
				strategy: "primary"
			};
		} catch {
			return {
				value: this.getFallbackValue(fallbackValue),
				source: "fallback",
				strategy: this.options.strategy
			};
		}
	}
	getFallbackValue(fallbackValue) {
		switch (this.options.strategy) {
			case "static": return this.options.staticValue;
			case "defaultValue": return this.options.defaultValue;
			case "emptyList": return [];
			case "degradedMode": return this.options.degradedMessage;
			case "cached":
				if (this.options.cacheKey !== void 0 && this.options.cacheKey !== "" && this.cache.has(this.options.cacheKey)) return this.cache.get(this.options.cacheKey) ?? fallbackValue;
				return fallbackValue;
			default: return fallbackValue;
		}
	}
	/**
	* Store a value in the cache for future fallback use.
	*/
	setCache(key, value) {
		this.cache.set(key, value);
	}
	/**
	* Get a value from the cache.
	*/
	getFromCache(key) {
		return this.cache.get(key);
	}
};
/**
* Convenience function to create a fallback wrapper.
*/
function createFallback(options) {
	return new Fallback(options);
}
var fallback_default = {
	Fallback,
	createFallback
};
export { createFallback as n, fallback_default as r, Fallback as t };
