import { l as MS_PER_SECOND, m as getScenarioSLO } from "./benchmark-core-CRjN-W7f.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/benchmark-timing.ts
/**
* benchmark.performance timing, statistics, and SLO check helpers.
*
* Extracted from benchmark.ts to satisfy quality gate (max-lines: 300).
*/
function computeStatistics(times, totalTime, iterations) {
	times.sort((a, b) => a - b);
	return {
		avg: times.reduce((a, b) => a + b, 0) / times.length,
		p50: times[Math.floor(times.length * .5)] ?? 0,
		p90: times[Math.floor(times.length * .9)] ?? 0,
		p99: times[Math.floor(times.length * .99)] ?? 0,
		min: times[0] ?? 0,
		max: times[times.length - 1] ?? 0,
		throughput: iterations / totalTime * MS_PER_SECOND
	};
}
function checkSLOs(p50, p99, scenario) {
	const sloLimits = getScenarioSLO(scenario);
	const sLOResults = [{
		metric: "p50 latency (ms)",
		target: sloLimits.p50,
		actual: p50,
		pass: p50 <= sloLimits.p50
	}, {
		metric: "p99 latency (ms)",
		target: sloLimits.p99,
		actual: p99,
		pass: p99 <= sloLimits.p99
	}];
	return {
		sLOResults,
		passSLO: sLOResults.every((r) => r.pass)
	};
}
/** The latency, throughput and memory block. */
function timingLines(r) {
	const num = (v) => v.toFixed(3);
	return [
		"Latency (ms):",
		`  Avg:  ${num(r.avgMs)}`,
		`  p50:  ${num(r.p50Ms)}`,
		`  p90:  ${num(r.p90Ms)}`,
		`  p99:  ${num(r.p99Ms)}`,
		`  Min:  ${num(r.minMs)}`,
		`  Max:  ${num(r.maxMs)}`,
		`Memory: ${r.memoryPeakMB.toFixed(2)} MB`
	];
}
/** One SLO row, with its pass marker. */
function sloLine(r) {
	return `  ${r.pass ? "✅" : "❌"} ${r.metric}: ${r.actual.toFixed(3)} (target ≤${r.target})`;
}
function formatOutput(result, iterations) {
	const lines = [
		`📈 Benchmark: ${result.scenario}`,
		`Iterations: ${iterations}`,
		`Total Time: ${result.totalTimeMs.toFixed(2)} ms`,
		`Throughput: ${result.throughputOpsPerSec.toFixed(2)} ops/sec`,
		"",
		...timingLines(result),
		"",
		"SLO Compliance:",
		...result.sLOResults.map(sloLine),
		""
	];
	lines.push(result.passSLO ? "🎉 All SLOs met!" : "⚠️ Some SLOs failed. Review performance.");
	return lines.join("\n");
}
/** The measured run's result, from the timings it collected. */
function benchmarkResultOf(scenario, iterations, times, total, peakMem) {
	const { avg, p50, p90, p99, min, max, throughput } = computeStatistics(times, total, iterations);
	const { sLOResults, passSLO } = checkSLOs(p50, p99, scenario);
	return {
		scenario,
		totalIterations: iterations,
		totalTimeMs: total,
		avgMs: avg,
		p50Ms: p50,
		p90Ms: p90,
		p99Ms: p99,
		minMs: min,
		maxMs: max,
		throughputOpsPerSec: throughput,
		memoryPeakMB: peakMem,
		passSLO,
		sLOResults
	};
}
export { sloLine as a, formatOutput as i, checkSLOs as n, timingLines as o, computeStatistics as r, benchmarkResultOf as t };
