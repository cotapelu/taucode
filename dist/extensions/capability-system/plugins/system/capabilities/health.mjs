#!/usr/bin/env node
import { G as _Object_ } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { i as getGlobalLoader, t as getSessionManager } from "../../../../../session-tool-BXj8uBMX.mjs";
// src/extensions/capability-system/plugins/system/capabilities/health.ts
/**
* system.health capability
*/
const schema = _Object_({}, { additionalProperties: false });
const KIB = 1024;
const BYTES_PER_MB = KIB * KIB;
const MEMORY_WARNING_THRESHOLD = .9;
function nodeHealthCheck() {
	try {
		return {
			status: "ok",
			detail: process.version
		};
	} catch (e) {
		return {
			status: "error",
			detail: String(e)
		};
	}
}
function memoryHealthCheck() {
	try {
		const mem = process.memoryUsage();
		const heapUsedMB = Math.round(mem.heapUsed / BYTES_PER_MB);
		const heapTotalMB = Math.round(mem.heapTotal / BYTES_PER_MB);
		return {
			status: heapUsedMB < heapTotalMB * MEMORY_WARNING_THRESHOLD ? "ok" : "warning",
			detail: `${heapUsedMB}MB / ${heapTotalMB}MB`
		};
	} catch (e) {
		return {
			status: "error",
			detail: String(e)
		};
	}
}
function uptimeHealthCheck() {
	try {
		return {
			status: "ok",
			detail: `${Math.round(process.uptime())}s`
		};
	} catch (e) {
		return {
			status: "error",
			detail: String(e)
		};
	}
}
function sessionManagerHealthCheck() {
	try {
		const sm = getSessionManager();
		if (typeof sm === "object" && sm !== null) return {
			status: "ok",
			detail: "active sessions available"
		};
		return {
			status: "warning",
			detail: "not initialized"
		};
	} catch (e) {
		return {
			status: "error",
			detail: String(e)
		};
	}
}
function pluginLoaderHealthCheck() {
	try {
		const loader = getGlobalLoader();
		if (typeof loader === "object" && loader !== null) {
			const stats = loader.getStats();
			return {
				status: "ok",
				detail: `${stats.totalPlugins} plugins, ${stats.totalCapabilities} capabilities`
			};
		}
		return {
			status: "warning",
			detail: "not initialized"
		};
	} catch (e) {
		return {
			status: "error",
			detail: String(e)
		};
	}
}
function providerConnectivityHealthCheck() {
	try {
		const hasProviderKey = Boolean(process.env["OPENAI_API_KEY"] ?? process.env["ANTHROPIC_API_KEY"] ?? process.env["KILO_API_KEY"]);
		return {
			status: hasProviderKey ? "ok" : "warning",
			detail: hasProviderKey ? "provider credentials present" : "no provider credentials detected"
		};
	} catch (e) {
		return {
			status: "error",
			detail: String(e)
		};
	}
}
function computeOverallStatus(checks) {
	let overall = "healthy";
	for (const check of Object.values(checks)) if (check.status === "error") overall = "unhealthy";
	else if (check.status === "warning" && overall === "healthy") overall = "degraded";
	return overall;
}
function execute(_params, _ctx) {
	const checks = {
		node: nodeHealthCheck(),
		memory: memoryHealthCheck(),
		uptime: uptimeHealthCheck(),
		sessionManager: sessionManagerHealthCheck(),
		pluginLoader: pluginLoaderHealthCheck(),
		providerConnectivity: providerConnectivityHealthCheck()
	};
	const overall = computeOverallStatus(checks);
	return Promise.resolve({
		content: [{
			type: "text",
			text: JSON.stringify({
				status: overall,
				timestamp: (/* @__PURE__ */ new Date()).toISOString(),
				checks
			}, null, 2)
		}],
		details: {
			status: overall,
			timestamp: (/* @__PURE__ */ new Date()).toISOString(),
			checks
		},
		isError: overall === "unhealthy"
	});
}
var health_default = {
	execute,
	schema
};
export { health_default as default, execute, schema };
