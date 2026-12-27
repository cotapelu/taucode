#!/usr/bin/env node
import { t as getRegistry } from "../../../../master-tool-gZFicicq.mjs";
// src/extensions/master-tool/commands/master_tool/stats.ts
const MS_PER_SECOND = 1e3;
const DURATION_DECIMAL_PLACES = 6;
const metadata = {
	name: "master_tool.stats",
	category: "master",
	description: "Show CommandExecutor statistics (executions, success rate, command latency)",
	examples: [
		"master_tool({ command: \"master_tool.stats\", args: {} })",
		"master_tool({ command: \"master_tool.stats\", args: { format: \"json\" } })",
		"master_tool({ command: \"master_tool.stats\", args: { format: \"prometheus\" } })"
	],
	tags: ["observability", "metrics"]
};
const schema = {
	type: "object",
	properties: { format: {
		type: "string",
		enum: [
			"text",
			"json",
			"prometheus"
		],
		default: "text"
	} }
};
function formatPrometheus(stats) {
	const lines = [];
	lines.push(...formatExecutions(stats));
	lines.push(...formatErrors(stats));
	lines.push(...formatDurations(stats));
	lines.push(...formatCache(stats));
	lines.push(...formatRegistered(stats));
	return lines;
}
function formatExecutions(stats) {
	return [
		"# HELP jf_command_executions_total Total number of command executions",
		"# TYPE jf_command_executions_total counter",
		`jf_command_executions_total ${stats.totalExecutions}`,
		""
	];
}
function formatErrors(stats) {
	const lines = [];
	lines.push("# HELP jf_command_errors_total Total number of command errors");
	lines.push("# TYPE jf_command_errors_total counter");
	for (const e of stats.recentErrors) {
		const error = String(e.error).replace(/['"]/g, "").replace(/\\/g, "/");
		lines.push(`jf_command_errors_total{command="${e.command}",error="${error}"} ${e.count}`);
	}
	lines.push("");
	return lines;
}
function formatDurations(stats) {
	const lines = [];
	lines.push("# HELP jf_command_duration_seconds_total Total duration of command executions in seconds");
	lines.push("# TYPE jf_command_duration_seconds_total counter");
	for (const cs of stats.commandStats) {
		const seconds = cs.count * cs.avgDuration / MS_PER_SECOND;
		lines.push(`jf_command_duration_seconds_total{command="${cs.command}"} ${seconds.toFixed(DURATION_DECIMAL_PLACES)}`);
	}
	lines.push("");
	return lines;
}
function formatCache(stats) {
	return [
		"# HELP jf_command_cache_hits_total Number of cache hits",
		"# TYPE jf_command_cache_hits_total counter",
		`jf_command_cache_hits_total ${stats.cacheStats.hits}`,
		"",
		"# HELP jf_command_cache_misses_total Number of cache misses",
		"# TYPE jf_command_cache_misses_total counter",
		`jf_command_cache_misses_total ${stats.cacheStats.misses}`,
		""
	];
}
function formatRegistered(stats) {
	return [
		"# HELP jf_command_registered_total Number of registered commands",
		"# TYPE jf_command_registered_total gauge",
		`jf_command_registered_total ${stats.registeredCommands}`,
		""
	];
}
/** The per command statistics lines. */
function formatCommandStats(commandStats) {
	return commandStats.map((cs) => `  ${cs.command}: ${cs.count} execs, avg ${cs.avgDuration.toFixed(2)}ms`);
}
/** The recent errors of the report. */
function formatRecentErrors(recentErrors) {
	if (recentErrors.length === 0) return ["  (none)"];
	return recentErrors.map((e) => `  ${e.command}: ${e.count} errors – ${e.error}`);
}
/** The human readable statistics report. */
function formatStats(stats) {
	return [
		"📊 CommandExecutor Statistics",
		"",
		`Registered commands: ${stats.registeredCommands}`,
		`Total executions: ${stats.totalExecutions}`,
		`Success rate: ${stats.successRate}%`,
		"",
		"Command Stats (count, avg ms):",
		...formatCommandStats(stats.commandStats),
		"",
		`Cache: ${stats.cacheStats.size} entries, ${stats.cacheStats.hits} hits, ${stats.cacheStats.misses} misses`,
		"",
		"Recent Errors (top 10):",
		...formatRecentErrors(stats.recentErrors)
	].join("\n");
}
/** The statistics in the requested format. */
function formatStatsByFormat(stats, format) {
	if (format === "json") return JSON.stringify(stats, null, 2);
	if (format === "prometheus") return formatPrometheus(stats).join("\n");
	return formatStats(stats);
}
/** The result of a missing registry. */
function unavailableResult() {
	return {
		code: 1,
		stdout: "",
		stderr: "Command registry not initialized",
		data: { error: "registry_unavailable" }
	};
}
async function execute(args, _cwd, _signal, _ctx) {
	await Promise.resolve();
	try {
		const registry = getRegistry();
		if (registry === null) return unavailableResult();
		return {
			code: 0,
			stdout: formatStatsByFormat(registry.getStats(), args.format ?? "text"),
			stderr: ""
		};
	} catch (err) {
		return {
			code: 1,
			stdout: "",
			stderr: "Error retrieving stats: " + (err instanceof Error ? err.message : String(err)),
			data: { error: "stats_failed" }
		};
	}
}
var stats_default = {
	execute,
	schema,
	metadata
};
export { stats_default as default, execute, metadata, schema };
