import { r as parseInWorker } from "./parser-worker-CXXZqzDL.mjs";
import { dirname, join, relative } from "path";
import { promises } from "fs";
import { fileURLToPath } from "url";
// src/extensions/capability-system/plugins/codebase/capabilities/benchmark-scenarios.ts
/**
* benchmark.performance scenario implementations.
*
* Extracted from benchmark.ts to satisfy quality gate (max-lines: 300).
*/
/**
* Every directory this module's capabilities can live in, across layouts.
*
* `vp pack` flattens this module into a chunk at the root of `dist/`, so
* `import.meta.url` resolves to `dist/` and the sibling `.ts` sources the
* benchmark parses sit one segment deeper. The source layout is tried first so a
* checked-out tree (and its tests) behave exactly as before.
*/
function capabilitiesDirCandidates() {
	const selfDir = dirname(fileURLToPath(import.meta.url));
	return [selfDir, join(selfDir, "extensions", "capability-system", "plugins", "codebase", "capabilities")];
}
/** The first capabilities directory that actually holds `.ts` sources. */
async function capabilitiesDir() {
	for (const dir of capabilitiesDirCandidates()) try {
		if ((await promises.readdir(dir)).some((f) => f.endsWith(".ts"))) return dir;
	} catch {}
	return capabilitiesDirCandidates()[0] ?? "";
}
/** Benchmark the parser on one of this module's own capability sources. */
async function benchAnalyzeFile() {
	const dir = await capabilitiesDir();
	const targetFile = (await promises.readdir(dir)).find((f) => f.endsWith(".ts") && !f.includes("test"));
	if (!targetFile) return;
	await parseInWorker(await promises.readFile(join(dir, targetFile), "utf-8"));
}
async function benchSafeEdit(cwd, ctx) {
	const tmpDir = await promises.mkdtemp(join(cwd, "benchmark-safe-edit-"));
	try {
		const tmpFileAbs = join(tmpDir, "test.ts");
		await promises.writeFile(tmpFileAbs, `function add(a: number, b: number): number {\n  return a + b;\n}\n`, "utf-8");
		const operations = [{
			file: relative(cwd, tmpFileAbs),
			editType: "replace",
			range: {
				start: 0,
				end: 3
			},
			newCode: `function add(a: number, b: number): number {\n  // optimized\n  return a + b;\n}`
		}];
		const { execute } = await import("./extensions/capability-system/plugins/codebase/capabilities/safe_edit.mjs");
		const exec = ctx?.exec ?? (async (_cmd, _args, _opts) => {
			await Promise.resolve();
			return {
				code: 0,
				stdout: "",
				stderr: ""
			};
		});
		await execute({ operations }, {
			cwd,
			exec
		});
	} finally {
		await promises.rm(tmpDir, {
			recursive: true,
			force: true
		});
	}
}
/** Benchmark the call-graph capability on one file, at a given result limit. */
async function benchCallGraph(cwd, ctx, fileRel) {
	const { execute } = await import("./extensions/capability-system/plugins/codebase/capabilities/call_graph.mjs");
	const exec = ctx?.exec ?? (async (_cmd, _args, _opts) => {
		await Promise.resolve();
		return {
			code: 0,
			stdout: "",
			stderr: ""
		};
	});
	await execute({
		file: fileRel,
		query: {
			depth: 0,
			includeCrossFile: false
		}
	}, {
		cwd,
		exec
	});
}
/** Benchmark the dependency-tree capability across the capability files. */
async function benchDependencyTree(cwd, ctx) {
	const files = [
		"extensions/capability-system/plugins/codebase/capabilities/safe_edit.ts",
		"extensions/capability-system/plugins/codebase/capabilities/call_graph.ts",
		"extensions/capability-system/plugins/codebase/capabilities/benchmark.ts"
	];
	const { execute } = await import("./extensions/capability-system/plugins/codebase/capabilities/dependency_tree.mjs");
	const exec = ctx?.exec ?? (async (_cmd, _args, _opts) => {
		await Promise.resolve();
		return {
			code: 0,
			stdout: "",
			stderr: ""
		};
	});
	await execute({ files }, {
		cwd,
		exec
	});
}
/** Benchmark the parser on a caller-named project file. */
async function benchCustom(customFile) {
	if (!customFile) throw new Error("Scenario 'custom' requires 'customFile' (a project-relative path to parse).");
	await parseInWorker(await promises.readFile(customFile, "utf-8"));
}
/** Every benchmark scenario, keyed by its declared name. */
function benchmarkScenarios(cwd, customFile, ctx) {
	return {
		analyze_file: () => benchAnalyzeFile(),
		safe_edit: () => benchSafeEdit(cwd, ctx),
		call_graph_small: () => benchCallGraph(cwd, ctx, "extensions/capability-system/plugins/codebase/capabilities/safe_edit.ts"),
		call_graph_large: () => benchCallGraph(cwd, ctx, "extensions/capability-system/plugins/codebase/capabilities/benchmark.ts"),
		dependency_tree_deep: () => benchDependencyTree(cwd, ctx),
		custom: () => {
			if (!customFile) throw new Error("Scenario 'custom' requires 'customFile'");
			return benchCustom(customFile);
		}
	};
}
async function runIteration(scenario, cwd, customFile, ctx = {}) {
	const run = benchmarkScenarios(cwd, customFile, ctx)[scenario];
	if (!run) throw new Error(`Unknown scenario: ${scenario}`);
	await run();
}
export { benchSafeEdit as a, capabilitiesDirCandidates as c, benchDependencyTree as i, runIteration as l, benchCallGraph as n, benchmarkScenarios as o, benchCustom as r, capabilitiesDir as s, benchAnalyzeFile as t };
