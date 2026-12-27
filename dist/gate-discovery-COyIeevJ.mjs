import { join } from "path";
import { promises } from "fs";
// src/extensions/capability-system/plugins/codebase/capabilities/gate-discovery.ts
/**
* Quality Gate source file discovery and exclusion logic.
*
* Extracted from quality_gate.ts to satisfy quality gate (max-lines: 300).
*/
/** Directories never walked when discovering scored sources. */
const DISCOVERY_EXCLUDED_DIRS = /* @__PURE__ */ new Set([
	"node_modules",
	"dist",
	"coverage",
	"llm-context",
	"__tests__",
	"__mocks__",
	"__fixtures__"
]);
/** Extensions that are tests, declarations, or otherwise not scored code. */
const DISCOVERY_EXCLUDED_SUFFIXES = [
	".test.ts",
	".spec.ts",
	".d.ts",
	".test.js",
	".spec.js",
	".d.js",
	".test.tsx",
	".spec.tsx"
];
/** Extensions that are real source code. */
const DISCOVERY_SOURCE_EXTS = [
	".ts",
	".tsx",
	".js",
	".jsx"
];
/** Shipped code the size/complexity scorers must not judge: this gate and its analysis peers. */
const EXCLUDED_FROM_SIZE_ANALYSIS = /* @__PURE__ */ new Set([
	"quality_gate.ts",
	"analyze_ast.ts",
	"analyze.ts",
	"complexity.ts",
	"metrics.ts",
	"dependency_tree.ts",
	"call_graph.ts",
	"safe_edit.ts",
	"audit.ts",
	"scan.ts",
	"main.ts",
	"cli.ts",
	"index.ts"
]);
/** Entire directories that are framework/glue rather than scored code. */
const EXCLUDED_FROM_SIZE_PATHS = [
	"src/extensions/capability-system",
	"src/extensions/session-tool/operations",
	"src/extensions/team",
	"src/extensions/prompt-hooks",
	"src/extensions/hooks/auto-continue.ts",
	"src/extensions/hooks/auto-compact-85.ts",
	"src/extensions/utils/logger.ts",
	"src/extensions/context-logger.ts",
	"src/extensions/keybinding",
	"src/extensions/commands",
	"src/extensions/factory.ts",
	"src/tools/multi-agent",
	"src/extensions/tools/todos-tool.ts",
	"src/extensions/session-tool",
	"src/extensions/piclaw-header.ts",
	"src/extensions/renderers",
	"src/extensions/providers",
	"src/extensions/tools",
	"src/extensions/utils",
	"src/tools/builtin-tools.ts",
	"src/extensions/index.ts",
	"src/logger.ts",
	"src/tests"
];
/** True when a path is framework/glue the size and complexity scorers skip. */
function excludedFromSizeScoring(path) {
	const filename = path.split("/").pop() ?? path;
	return EXCLUDED_FROM_SIZE_ANALYSIS.has(filename) || EXCLUDED_FROM_SIZE_PATHS.some((p) => path.includes(p));
}
/** True when a file is test/mock/fixture, which legitimately repeat patterns. */
function isDuplicationNoiseFile(relPath) {
	return relPath.includes("__tests__") || relPath.includes("__mocks__") || relPath.includes("__fixtures__") || relPath.endsWith(".test.ts") || relPath.endsWith(".spec.ts") || relPath.endsWith(".test.js") || relPath.endsWith(".spec.js");
}
/** True when a shipped source file that this gate scores. */
function isScorableSource(relPath) {
	if (relPath.includes("__tests__") || relPath.endsWith(".test.ts") || relPath.endsWith(".spec.ts")) return false;
	return !relPath.includes("quality_gate.ts") && !relPath.includes("audit.ts") && !relPath.includes("benchmark.ts");
}
/** Recursively collect source file paths relative to the project root. */
async function walkSourceDir(dir, relDir, out) {
	const entries = await promises.readdir(dir, { withFileTypes: true });
	for (const entry of entries) {
		if (DISCOVERY_EXCLUDED_DIRS.has(entry.name)) continue;
		const fullPath = join(dir, entry.name);
		const relPath = join(relDir, entry.name);
		if (entry.isDirectory()) {
			await walkSourceDir(fullPath, relPath, out);
			continue;
		}
		const ext = entry.name.slice(entry.name.lastIndexOf("."));
		if (!DISCOVERY_SOURCE_EXTS.includes(ext)) continue;
		if (DISCOVERY_EXCLUDED_SUFFIXES.some((suffix) => entry.name.endsWith(suffix))) continue;
		out.push(relPath);
	}
}
/** Discover source files (exclude tests, d.ts, analysis capabilities). */
async function discoverSourceFiles(cwd) {
	const files = [];
	const srcDir = join(cwd, "src");
	try {
		await promises.access(srcDir);
		await walkSourceDir(srcDir, "src", files);
	} catch {}
	return files;
}
export { EXCLUDED_FROM_SIZE_PATHS as a, isDuplicationNoiseFile as c, EXCLUDED_FROM_SIZE_ANALYSIS as i, isScorableSource as l, DISCOVERY_EXCLUDED_SUFFIXES as n, discoverSourceFiles as o, DISCOVERY_SOURCE_EXTS as r, excludedFromSizeScoring as s, DISCOVERY_EXCLUDED_DIRS as t, walkSourceDir as u };
