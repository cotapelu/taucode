#!/usr/bin/env node
import { G as _Object_, tt as _Array_, y as String$1 } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { r as parseInWorker } from "../../../../../parser-worker-CXXZqzDL.mjs";
import { join } from "path";
import { promises } from "fs";
// src/extensions/capability-system/plugins/codebase/capabilities/metrics.ts
/**
* codebase.metrics capability
*
* Computes basic code metrics (lines, functions, classes, imports, exports) for TypeScript/JavaScript files.
*/
const schema = _Object_({ files: _Array_(String$1(), { description: "List of file paths (relative to cwd)" }) }, {
	required: ["files"],
	additionalProperties: false
});
const REPORT_DIVIDER_LENGTH = 40;
function walk(node, visitor, parent) {
	if (!node || typeof node !== "object") return;
	visitor(node, parent);
	for (const key in node) {
		const value = node[key];
		if (value && typeof value === "object") walkChildValue(value, visitor, node);
	}
}
function walkChildValue(value, visitor, parent) {
	if (Array.isArray(value)) for (const child of value) walk(child, visitor, parent);
	else walk(value, visitor, parent);
}
async function parseFile(cwd, fileRel) {
	const fileAbs = join(cwd, fileRel);
	try {
		const source = await promises.readFile(fileAbs, "utf8");
		return {
			source,
			ast: await parseInWorker(source)
		};
	} catch (e) {
		return { error: e instanceof Error ? e.message : String(e) };
	}
}
async function analyzeFile(cwd, fileRel) {
	const parsed = await parseFile(cwd, fileRel);
	if ("error" in parsed) return {
		file: fileRel,
		lines: 0,
		functions: 0,
		classes: 0,
		imports: 0,
		exports: 0,
		error: parsed.error
	};
	const { source, ast } = parsed;
	const lines = source.split("\n").length;
	let functions = 0, classes = 0, imports = 0, exports = 0;
	walk(ast, (node) => {
		switch (node.type) {
			case "FunctionDeclaration":
				functions++;
				break;
			case "ClassDeclaration":
				classes++;
				break;
			case "ImportDeclaration":
				imports++;
				break;
			case "ExportNamedDeclaration":
			case "ExportDefaultDeclaration":
			case "ExportAllDeclaration":
				exports++;
				break;
			case void 0:
		}
	});
	return {
		file: fileRel,
		lines,
		functions,
		classes,
		imports,
		exports
	};
}
function initStats() {
	return {
		totalLines: 0,
		totalFunctions: 0,
		totalClasses: 0,
		totalImports: 0,
		totalExports: 0
	};
}
function accumulateStats(stats, res) {
	if (!res.error) {
		stats.totalLines += res.lines;
		stats.totalFunctions += res.functions;
		stats.totalClasses += res.classes;
		stats.totalImports += res.imports;
		stats.totalExports += res.exports;
	}
}
function buildStats(results, stats) {
	return {
		totalFiles: results.length,
		totalLines: stats.totalLines,
		totalFunctions: stats.totalFunctions,
		totalClasses: stats.totalClasses,
		totalImports: stats.totalImports,
		totalExports: stats.totalExports
	};
}
async function computeMetrics(cwd, files) {
	const results = [];
	const stats = initStats();
	for (const fileRel of files) {
		const res = await analyzeFile(cwd, fileRel);
		results.push(res);
		accumulateStats(stats, res);
	}
	return {
		results,
		stats: buildStats(results, stats)
	};
}
function formatResultsAsText(results, stats) {
	const lines = [];
	lines.push("📊 Code Metrics");
	lines.push("=".repeat(REPORT_DIVIDER_LENGTH));
	lines.push(`Total Files: ${stats.totalFiles}`);
	lines.push(`Total Lines: ${stats.totalLines}`);
	lines.push(`Total Functions: ${stats.totalFunctions}`);
	lines.push(`Total Classes: ${stats.totalClasses}`);
	lines.push(`Total Imports: ${stats.totalImports}`);
	lines.push(`Total Exports: ${stats.totalExports}`);
	lines.push("\nPer File:");
	lines.push("-".repeat(REPORT_DIVIDER_LENGTH));
	lines.push(...results.map(formatMetricResult).flat());
	return lines.join("\n");
}
function formatMetricResult(r) {
	if (r.error) return [`❌ ${r.file}: ${r.error}`];
	return [
		`${r.file}:`,
		`  Lines: ${r.lines}, Functions: ${r.functions}, Classes: ${r.classes}`,
		`  Imports: ${r.imports}, Exports: ${r.exports}`
	];
}
async function execute(params, ctx) {
	const { results, stats } = await computeMetrics(ctx.cwd ?? process.cwd(), params.files);
	return {
		content: [{
			type: "text",
			text: formatResultsAsText(results, stats)
		}],
		results,
		stats,
		isError: false
	};
}
export { execute, schema };
