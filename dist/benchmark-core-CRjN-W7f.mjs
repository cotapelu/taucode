import { G as _Object_, S as Number, _ as Union, k as Literal, y as String } from "./script-Dbj0kW9v.mjs";
import "./build-DJtVkVyB.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/benchmark-core.ts
/**
* benchmark.performance core types, constants, and SLO definitions.
*
* Extracted from benchmark.ts to satisfy quality gate (max-lines: 300).
*/
const KIB = 1024;
const BYTES_PER_MB = KIB * KIB;
const P50_PERCENTILE = .5;
const P90_PERCENTILE = .9;
const P99_PERCENTILE = .99;
const MS_PER_SECOND = 1e3;
const DECIMAL_PLACES = 3;
const METRIC_DECIMAL_PLACES = 2;
const DEFAULT_ITERATIONS = 100;
const DEFAULT_WARMUP = 10;
const CALL_GRAPH_SMALL_DEPTH = 20;
const CALL_GRAPH_LARGE_DEPTH = 50;
const schema = _Object_({
	scenario: Union([
		Literal("analyze_file"),
		Literal("safe_edit"),
		Literal("call_graph_small"),
		Literal("call_graph_large"),
		Literal("dependency_tree_deep"),
		Literal("custom")
	], { description: "Benchmark scenario to run" }),
	iterations: Number({
		minimum: 1,
		maximum: 1e4,
		description: "Number of measured iterations (default 100)"
	}),
	warmup: Number({
		minimum: 0,
		description: "Warm-up iterations (not measured, default 10)"
	}),
	customFile: String({ description: "If scenario=custom, project-relative path of the file to parse (replaces the removed eval-based customCode)" }),
	customCode: String({ description: "DEPRECATED — no longer executed. Use customFile instead." })
}, { additionalProperties: false });
const SLOs = {
	p50: 100,
	p99: 200,
	memoryOp: 50
};
const scenarioSLOs = { dependency_tree_deep: {
	p50: 500,
	p99: 1e3
} };
function getScenarioSLO(scenario) {
	return scenarioSLOs[scenario] ?? {
		p50: SLOs.p50,
		p99: SLOs.p99
	};
}
export { DEFAULT_ITERATIONS as a, METRIC_DECIMAL_PLACES as c, P90_PERCENTILE as d, P99_PERCENTILE as f, schema as g, scenarioSLOs as h, DECIMAL_PLACES as i, MS_PER_SECOND as l, getScenarioSLO as m, CALL_GRAPH_LARGE_DEPTH as n, DEFAULT_WARMUP as o, SLOs as p, CALL_GRAPH_SMALL_DEPTH as r, KIB as s, BYTES_PER_MB as t, P50_PERCENTILE as u };
