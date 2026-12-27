import { t as resolveSecurePath } from "./path-security-ATu3OI6s.mjs";
import { t as BYTES_PER_MB } from "./benchmark-core-CRjN-W7f.mjs";
import { performance } from "perf_hooks";
// src/extensions/capability-system/plugins/codebase/capabilities/benchmark-measure.ts
/**
* benchmark.performance measurement helpers (warmup, iterations, timing).
*
* Extracted from benchmark.ts to satisfy quality gate
* (max-lines: 300).
*/
/** Resolve a project-relative `customFile` to an absolute path inside `cwd`. */
function resolveCustomFile(cwd, customFile) {
	if (!customFile) return Promise.resolve(void 0);
	return Promise.resolve(resolveSecurePath(cwd, customFile));
}
/** Refuse the removed eval path with an actionable message. */
function assertNoCustomCode(customCode) {
	if (customCode) throw new Error("Parameter 'customCode' is no longer supported: it executed arbitrary code. Use 'customFile' (a project-relative path to parse) with scenario='custom'.");
}
async function runWarmup(warmup, runOne, scenario, cwd, customFile, ctx) {
	for (let i = 0; i < warmup; i++) await runOne(scenario, cwd, customFile, ctx);
	if (global.gc) global.gc();
}
async function runMeasuredLoop(iterations, runOne, scenario, cwd, customFile, ctx) {
	const times = [];
	let peakMem = process.memoryUsage().heapUsed / BYTES_PER_MB;
	for (let i = 0; i < iterations; i++) {
		const t0 = performance.now();
		await runOne(scenario, cwd, customFile, ctx);
		const t1 = performance.now();
		times.push(t1 - t0);
		const mem = process.memoryUsage().heapUsed / BYTES_PER_MB;
		peakMem = Math.max(peakMem, mem);
	}
	return {
		times,
		peakMem
	};
}
function computeMeasurementResult(times, total, peakMem) {
	return {
		times,
		total,
		peakMem
	};
}
/** Warm up, force GC if possible, then run the measured iterations. */
async function measureScenario(scenario, iterations, warmup, runOne, cwd, customFile, ctx) {
	await runWarmup(warmup, runOne, scenario, cwd, customFile, ctx);
	const start = performance.now();
	const { times, peakMem } = await runMeasuredLoop(iterations, runOne, scenario, cwd, customFile, ctx);
	return computeMeasurementResult(times, performance.now() - start, peakMem);
}
export { runMeasuredLoop as a, resolveCustomFile as i, computeMeasurementResult as n, runWarmup as o, measureScenario as r, assertNoCustomCode as t };
