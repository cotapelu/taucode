#!/usr/bin/env node
import { G as _Object_, M as Boolean, q as Optional } from "../../../../script-Dbj0kW9v.mjs";
import "../../../../build-DJtVkVyB.mjs";
import * as os$1 from "node:os";
import { Text } from "@earendil-works/pi-tui";
// src/extensions/master-tool/commands/system/info.ts
/**
* System Info Command - Simple version
*
* Collects basic system information.
* Category: system
*/
const KB_BYTES = 1024;
const MB_BYTES = KB_BYTES * KB_BYTES;
const SECONDS_PER_DAY = 86400;
const SECONDS_PER_HOUR = 3600;
const SECONDS_PER_MINUTE = 60;
const PERCENT_BASE = 100;
const BAR_LENGTH = 20;
const LINE_WIDTH = 40;
const metadata = {
	name: "system.info",
	category: "system",
	description: "Display basic system information (OS, CPU, memory, Node.js)",
	longDescription: `
Collects system information:
- OS: platform, arch, hostname
- CPU: model, cores
- Memory: total, free, used, usage %
- Node.js: version, uptime
  `.trim(),
	examples: ["master_tool({ command: 'system.info', args: {} })", "master_tool({ command: 'system.info', args: { detailed: true } })"],
	tags: ["system", "monitoring"],
	permissions: []
};
const schema = _Object_({ detailed: Optional(Boolean({ description: "Include more details" })) }, { additionalProperties: false });
async function execute(args, _cwd, _signal, _ctx) {
	await Promise.resolve();
	try {
		const info = collectSystemInfo();
		return {
			code: 0,
			stdout: formatOutput(info, args.detailed),
			stderr: "",
			data: info
		};
	} catch (error) {
		return {
			code: 1,
			stdout: "",
			stderr: `system.info error: ${error instanceof Error ? error.message : String(error)}`
		};
	}
}
/** Thu thập thông tin hệ thống. */
function collectSystemInfo() {
	const cpus = os$1.cpus();
	const totalmem = os$1.totalmem();
	const freemem = os$1.freemem();
	const usedmem = totalmem - freemem;
	return {
		platform: os$1.platform(),
		arch: os$1.arch(),
		hostname: os$1.hostname(),
		cpu: buildCpuInfo(cpus),
		memory: buildMemoryInfo(totalmem, freemem, usedmem),
		node: {
			version: process.version,
			uptime: os$1.uptime()
		}
	};
}
function buildCpuInfo(cpus) {
	return {
		model: cpus[0]?.model ?? "Unknown",
		cores: cpus.length
	};
}
function buildMemoryInfo(totalmem, freemem, usedmem) {
	return {
		totalMB: Math.round(totalmem / MB_BYTES),
		freeMB: Math.round(freemem / MB_BYTES),
		usedMB: Math.round(usedmem / MB_BYTES),
		usagePercent: Number((usedmem / totalmem * PERCENT_BASE).toFixed(1))
	};
}
function formatOutput(info, detailed) {
	const lines = buildSystemInfoLines(info);
	if (detailed !== void 0 && detailed) lines.push("", "📊 Detailed:", ...buildDetailedInfoLines(info));
	return lines.join("\n");
}
function buildSystemInfoLines(info) {
	return [
		"🖥️  System Information",
		"─".repeat(LINE_WIDTH),
		"",
		`OS:     ${info.platform} (${info.arch})`,
		`Host:   ${info.hostname}`,
		`CPU:    ${info.cpu.model}`,
		`        ${info.cpu.cores} cores`,
		`Memory: ${info.memory.usedMB}MB / ${info.memory.totalMB}MB (${info.memory.usagePercent}%)`,
		`Node:   ${info.node.version}`,
		`Uptime: ${formatUptime(info.node.uptime)}`
	];
}
function buildDetailedInfoLines(info) {
	return [
		`  Total memory: ${info.memory.totalMB} MB`,
		`  Free memory:  ${info.memory.freeMB} MB`,
		`  Used memory:  ${info.memory.usedMB} MB`
	];
}
function formatUptime(seconds) {
	const days = Math.floor(seconds / SECONDS_PER_DAY);
	const hours = Math.floor(seconds % SECONDS_PER_DAY / SECONDS_PER_HOUR);
	const mins = Math.floor(seconds % SECONDS_PER_HOUR / SECONDS_PER_MINUTE);
	if (days > 0) return `${days}d ${hours}h ${mins}m`;
	if (hours > 0) return `${hours}h ${mins}m`;
	return `${mins}m`;
}
function renderResult(result, _options, theme) {
	if (result.code !== 0) return new Text(theme.fg("error", `❌ ${result.stderr}`));
	const data = result.data;
	if (data === void 0) return new Text(theme.fg("text", result.stdout));
	return new Text(buildSystemInfoLinesTheme(data, theme).join("\n"));
}
/** Xây dựng các dòng hiển thị system info (themed). */
function buildSystemInfoLinesTheme(data, theme) {
	const lines = [];
	lines.push(theme.bold(theme.fg("accent", "🖥️  System Info")));
	lines.push("");
	lines.push(`CPU: ${theme.bold(theme.fg("accent", data.cpu.model))} (${data.cpu.cores} cores)`);
	const memPct = data.memory.usagePercent;
	const memBar = createBar(memPct / PERCENT_BASE, BAR_LENGTH);
	lines.push(`RAM: ${memBar} ${memPct}%`);
	lines.push(`     ${theme.fg("muted", `${data.memory.usedMB}MB / ${data.memory.totalMB}MB`)}`);
	lines.push(`OS:  ${theme.fg("text", `${data.platform} ${data.arch}`)}`);
	lines.push(`Node: ${theme.fg("text", data.node.version)}`);
	lines.push(`Up:   ${formatUptime(data.node.uptime)}`);
	return lines;
}
function createBar(percent, length) {
	const filled = Math.round(length * percent);
	const empty = length - filled;
	return "█".repeat(filled) + "░".repeat(empty);
}
var info_default = {
	metadata,
	schema,
	execute,
	renderResult
};
export { info_default as default, execute, metadata, renderResult, schema };
