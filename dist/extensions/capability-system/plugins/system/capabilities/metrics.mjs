#!/usr/bin/env node
import { G as _Object_ } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { join } from "path";
import { promises } from "fs";
// src/extensions/capability-system/plugins/system/capabilities/metrics.ts
/**
* system.metrics capability
*
* Collects codebase metrics: file counts, lines, functions, etc.
*/
const schema = _Object_({}, { additionalProperties: false });
async function collectFiles(dir) {
	const out = [];
	const entries = await promises.readdir(dir, { withFileTypes: true });
	for (const entry of entries) {
		if (entry.name === "node_modules" || entry.name === "dist" || entry.name === "coverage" || entry.name === ".git") continue;
		const full = join(dir, entry.name);
		if (entry.isDirectory()) out.push(...await collectFiles(full));
		else if (entry.isFile() && (entry.name.endsWith(".ts") || entry.name.endsWith(".js"))) out.push(full);
	}
	return out;
}
async function execute(_params, ctx) {
	const cwd = ctx.cwd ?? process.cwd();
	const srcDir = join(cwd, "src");
	try {
		return buildMetricsResponse(await collectMetrics(srcDir));
	} catch {
		return buildMetricsResponse({
			srcFiles: 0,
			totalLines: 0
		});
	}
}
/** Thu thập metrics từ thư mục src. */
async function collectMetrics(srcDir) {
	const files = await collectFiles(srcDir);
	let fileCount = 0;
	let totalLines = 0;
	for (const file of files) {
		fileCount++;
		const content = await promises.readFile(file, "utf-8");
		totalLines += content.split("\n").length;
	}
	return {
		srcFiles: fileCount,
		totalLines
	};
}
/** Xây dựng response metrics. */
function buildMetricsResponse(result) {
	const metrics = {
		srcFiles: result.srcFiles,
		totalLines: result.totalLines,
		memory: process.memoryUsage(),
		uptime: process.uptime()
	};
	return {
		content: [{
			type: "text",
			text: JSON.stringify(metrics, null, 2)
		}],
		details: metrics,
		isError: false
	};
}
var metrics_default = {
	execute,
	schema
};
export { metrics_default as default, execute, schema };
