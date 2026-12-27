#!/usr/bin/env node
import { A as Integer, G as _Object_, M as Boolean, q as Optional, tt as _Array_, y as String$1 } from "../../../../script-Dbj0kW9v.mjs";
import "../../../../build-DJtVkVyB.mjs";
import { Text } from "@earendil-works/pi-tui";
// src/extensions/master-tool/commands/dev/test.ts
const STDERR_PREVIEW_LENGTH = 500;
const metadata = {
	name: "dev.test",
	category: "dev",
	description: "Run project tests (Vitest/Jest) with optional coverage and filtering",
	longDescription: `
Run the project's test suite using the configured test runner (Vitest/Jest).

Supports:
- File/pattern filtering
- Coverage collection
- Watch mode (continuous)
- Specific test name matching
- Concurrent execution control
  `.trim(),
	examples: [
		"master_tool({ command: 'dev.test', args: {} })",
		"master_tool({ command: 'dev.test', args: { files: ['src/utils/'], coverage: true } })",
		"master_tool({ command: 'dev.test', args: { name: 'should handle errors' } })"
	],
	tags: [
		"dev",
		"testing",
		"ci"
	],
	permissions: ["exec:npm", "fs:read"],
	dependsOn: []
};
const schema = _Object_({
	files: Optional(_Array_(String$1(), { description: "Files or directories to test (relative to cwd)" })),
	pattern: Optional(String$1({ description: "Test file pattern (e.g., '**/*.test.ts')" })),
	name: Optional(String$1({ description: "Run only tests matching this name" })),
	coverage: Optional(Boolean({ description: "Generate coverage report (default false)" })),
	watch: Optional(Boolean({ description: "Run in watch mode (default false)" })),
	threads: Optional(Integer({ description: "Number of worker threads (default auto)" })),
	silent: Optional(Boolean({ description: "Silent output (default false)" }))
}, { additionalProperties: false });
async function execute(args, cwd, signal, ctx) {
	try {
		return await runExecute(args, cwd, signal, ctx);
	} catch (error) {
		return buildTestExecutionError(error instanceof Error ? error.message : String(error));
	}
}
async function runExecute(args, cwd, signal, ctx) {
	const cmdArgs = buildTestCmdArgs(args);
	if (!ctx.exec) return {
		code: 0,
		stdout: "",
		stderr: ""
	};
	const result = await runTestCommand(ctx, cwd, signal, cmdArgs);
	return buildTestResult(result, parseTestOutput(result.stdout));
}
function buildTestResult(result, stats) {
	return {
		code: result.code,
		stdout: result.stdout,
		stderr: result.stderr,
		data: stats
	};
}
function buildTestExecutionError(message) {
	return {
		code: 1,
		stdout: "",
		stderr: `Test execution error: ${message}`
	};
}
/** Xây dựng danh sách arguments cho lệnh test. */
function buildTestCmdArgs(args) {
	const cmdArgs = ["test"];
	if (args.coverage) cmdArgs.push("--coverage");
	if (args.watch) cmdArgs.push("--watch");
	if (args.silent) cmdArgs.push("--silent");
	if (args.threads) cmdArgs.push(`--threads=${args.threads}`);
	if (args.name) cmdArgs.push("--testNamePattern", args.name);
	if (args.files?.length) cmdArgs.push(...args.files);
	return cmdArgs;
}
/** Chạy lệnh test qua npm exec. */
async function runTestCommand(ctx, cwd, signal, cmdArgs) {
	return await ctx.exec("npm", cmdArgs, {
		cwd,
		...signal !== void 0 ? { signal } : {}
	});
}
function parseTestOutput(stdout) {
	return {
		passed: countTestMatches(stdout, /✓|PASS|passed/gi),
		failed: countTestMatches(stdout, /✗|FAIL|failed/gi),
		skipped: countTestMatches(stdout, /⊘|pending|skipped/gi),
		duration: extractDuration(stdout)
	};
}
/** Đếm số lần pattern xuất hiện trong stdout. */
function countTestMatches(stdout, pattern) {
	return stdout.match(pattern)?.length ?? 0;
}
/** Trích xuất thời gian chạy từ stdout. */
function extractDuration(stdout) {
	const durationMatch = stdout.match(/\(\s*(\d+)\s*(ms|s)\s*\)/);
	if (!durationMatch) return 0;
	const value = parseInt(durationMatch[1] ?? "0", 10);
	return durationMatch[2] === "s" ? value * 1e3 : value;
}
function buildTestResultLines(data, theme) {
	const lines = [];
	lines.push(theme.fg("accent", "🧪 Test Results").bold());
	lines.push("");
	lines.push(...formatTestCounts(data, theme));
	if (data.duration > 0) lines.push(`Duration: ${theme.fg("text", `${(data.duration / 1e3).toFixed(2)}s`)}`);
	if (data.coverage) {
		lines.push("", theme.fg("accent", "Coverage:"));
		lines.push(`  Lines: ${data.coverage.lines}%`);
		lines.push(`  Functions: ${data.coverage.functions}%`);
	}
	if (data.passed + data.failed + data.skipped > 0) lines.push("", ...formatSummaryLines(data, theme));
	return lines;
}
function formatSummaryLines(data, theme) {
	return [theme.fg("accent", "Summary:"), `  Pass rate: ${theme.fg("text", `${(data.passed / total(data) * 100).toFixed(1)}%`)}`];
}
function total(data) {
	return data.passed + data.failed + data.skipped;
}
function formatTestCounts(data, theme) {
	return [
		`Passed: ${theme.fg("success", data.passed.toString())}`,
		`Failed: ${theme.fg(data.failed > 0 ? "error" : "text", data.failed.toString())}`,
		`Skipped: ${theme.fg("muted", data.skipped.toString())}`
	];
}
function renderResult(result, _options, theme) {
	if (result.code !== 0) return new Text(theme.fg("error", `❌ Tests failed\n\n${result.stderr.slice(0, STDERR_PREVIEW_LENGTH)}`));
	const data = result.data;
	if (!data) return new Text(theme.fg("text", result.stdout));
	return new Text(buildTestResultLines(data, theme).join("\n"));
}
var test_default = {
	metadata,
	schema,
	execute,
	renderResult
};
export { test_default as default, execute, metadata, parseTestOutput, renderResult, schema };
