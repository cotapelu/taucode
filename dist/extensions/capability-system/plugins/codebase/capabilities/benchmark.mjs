import { g as schema } from "../../../../../benchmark-core-CRjN-W7f.mjs";
import { i as formatOutput, t as benchmarkResultOf } from "../../../../../benchmark-timing-1V2CzPKW.mjs";
import { i as resolveCustomFile, r as measureScenario, t as assertNoCustomCode } from "../../../../../benchmark-measure-BiyileEW.mjs";
import { l as runIteration } from "../../../../../benchmark-scenarios-Cyn9e0bh.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/benchmark.ts
/**
* benchmark.performance capability
*
* Measures performance of operations and tracks against SLOs.
*
* Split from the original 398-line God Object into focused modules:
*   benchmark-core.ts     - Types, constants, SLO definitions, schema
*   benchmark-timing.ts   - Statistics, SLO checks, output formatting
*   benchmark-measure.ts  - Warmup, iteration timing, measurement loop
*   benchmark-scenarios.ts - Scenario implementations (analyze_file, safe_edit, call_graph, dependency_tree, custom)
*/
async function execute(params, ctx) {
	const cwd = ctx.cwd ?? process.cwd();
	const iterations = params.iterations ?? 100;
	const scenario = params.scenario;
	assertNoCustomCode(params.customCode);
	const customFile = await resolveCustomFile(cwd, params.customFile);
	const { times, total, peakMem } = await measureScenario(scenario, iterations, params.warmup ?? 10, runIteration, cwd, customFile, ctx);
	const result = benchmarkResultOf(scenario, iterations, times, total, peakMem);
	return {
		content: [{
			type: "text",
			text: formatOutput(result, iterations)
		}],
		details: result,
		isError: false,
		result
	};
}
var benchmark_default = {
	execute,
	schema
};
export { benchmark_default as default, execute, schema };
