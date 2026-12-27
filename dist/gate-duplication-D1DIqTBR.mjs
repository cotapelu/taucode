import { c as isDuplicationNoiseFile } from "./gate-discovery-COyIeevJ.mjs";
import { join } from "path";
import { promises } from "fs";
// src/extensions/capability-system/plugins/codebase/capabilities/gate-duplication.ts
/**
* Quality Gate duplication detection logic.
*
* Extracted from quality_gate.ts to satisfy quality gate (max-lines: 300).
*/
const BOILERPLATE_MEANINGFUL_THRESHOLD = 30;
const DUPLICABLE_LOGIC_THRESHOLD = 3;
const DEFAULT_DUPLICATION_WINDOW_SIZE = 8;
/** Infrastructure paths excluded from duplication scoring. */
const DUPLICATION_EXCLUDED_PATHS = [
	"src/extensions/capability-system",
	"src/extensions/session-tool",
	"src/extensions/team",
	"src/extensions/prompt-hooks",
	"src/extensions/commands",
	"src/extensions/keybinding",
	"src/extensions/hooks/auto-continue.ts",
	"src/extensions/hooks/auto-compact-85.ts",
	"src/extensions/context-logger.ts",
	"src/extensions/factory.ts",
	"src/tools/multi-agent",
	"src/extensions/piclaw-header.ts",
	"src/extensions/renderers",
	"src/extensions/providers",
	"src/extensions/tools",
	"src/extensions/utils",
	"src/tools/builtin-tools.ts",
	"src/extensions/index.ts",
	"src/tests",
	"src/logger.ts",
	"main.ts",
	"cli.ts"
];
/** Repetition that is structural, not copy-paste. */
const BOILERPLATE_PATTERNS = [
	/^#!/,
	/^import .* from '/,
	/^import \{.*\} from '/,
	/^export \{.*\};?$/,
	/^export (?:default|const|function|class|interface|type) /,
	/^\s*\}\s*$/,
	/^\s*\{\s*$/,
	/^\/\*\*?[\s\S]*?\*\//,
	/^\/\/.*$/,
	/^\s*$/,
	/^const require = createRequire/,
	/^export const schema = Type\.Object/,
	/^interface \w+ \{/,
	/^type \w+ = /
];
/** True when a file is too boilerplate-heavy for duplication to mean anything. */
function isBoilerplateHeavy(lines) {
	return lines.filter((l) => !/^import |^export |^\/\/|^\/\*|^\s*$/.test(l)).length < BOILERPLATE_MEANINGFUL_THRESHOLD;
}
/** True when a sliding window carries real duplicated logic (not boilerplate). */
function hasDuplicableLogic(window) {
	return window.filter((l) => !BOILERPLATE_PATTERNS.some((r) => r.test(l))).length >= DUPLICABLE_LOGIC_THRESHOLD;
}
/** Index one line window; true when it duplicates a block seen elsewhere. */
function recordBlock(relPath, window, startLine, blockMap) {
	if (!hasDuplicableLogic(window)) return false;
	const block = window.join("\n");
	const locs = blockMap.get(block) ?? [];
	if (locs.some((loc) => loc.file === relPath && loc.startLine === startLine)) return false;
	const isDuplicate = locs.length > 0;
	locs.push({
		file: relPath,
		startLine
	});
	blockMap.set(block, locs);
	return isDuplicate;
}
/** Count duplicated blocks inside one file's sliding windows. */
function countFileDuplicates(relPath, lines, windowSize, blockMap) {
	let duplicated = 0;
	for (let i = 0; i <= lines.length - windowSize; i++) if (recordBlock(relPath, lines.slice(i, i + windowSize), i + 1, blockMap)) duplicated++;
	return duplicated;
}
/** Feed one analysable file into the shared duplicate-block index. */
async function indexFileDuplicates(cwd, relPath, windowSize, blockMap) {
	try {
		const lines = (await promises.readFile(join(cwd, relPath), "utf-8")).split("\n").map((l) => l.trimEnd());
		if (lines.length < windowSize) return 0;
		if (isBoilerplateHeavy(lines)) return 0;
		return countFileDuplicates(relPath, lines, windowSize, blockMap);
	} catch {
		return 0;
	}
}
/** Compute duplication score across files. */
async function computeDuplicationScore(cwd, files, windowSize = DEFAULT_DUPLICATION_WINDOW_SIZE) {
	const duplicatedBlockCount = await countAllDuplicates(cwd, files, windowSize, /* @__PURE__ */ new Map());
	if (duplicatedBlockCount > 0) return {
		score: 0,
		max: 10,
		details: `Found ${duplicatedBlockCount} duplicated ${windowSize}-line block(s)`
	};
	return {
		score: 10,
		max: 10,
		details: "No significant duplication detected"
	};
}
async function countAllDuplicates(cwd, files, windowSize, blockMap) {
	let duplicatedBlockCount = 0;
	for (const relPath of files) {
		if (isDuplicationNoiseFile(relPath)) continue;
		if (DUPLICATION_EXCLUDED_PATHS.some((p) => relPath.includes(p))) continue;
		duplicatedBlockCount += await indexFileDuplicates(cwd, relPath, windowSize, blockMap);
	}
	return duplicatedBlockCount;
}
export { isBoilerplateHeavy as a, hasDuplicableLogic as i, DUPLICATION_EXCLUDED_PATHS as n, computeDuplicationScore as r, BOILERPLATE_PATTERNS as t };
