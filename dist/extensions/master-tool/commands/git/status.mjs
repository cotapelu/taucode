#!/usr/bin/env node
import { G as _Object_, M as Boolean$1, q as Optional } from "../../../../script-Dbj0kW9v.mjs";
import "../../../../build-DJtVkVyB.mjs";
import { Text } from "@earendil-works/pi-tui";
// src/extensions/master-tool/commands/git/status.ts
/**
* Git Status Command
*
* Shows git status in structured format.
* Category: git
*/
const metadata = {
	name: "git.status",
	category: "git",
	description: "Show git working tree status (staged, unstaged, untracked files)",
	longDescription: `
Shows the current git status with branch information and file changes.
The output is parsed and structured for easy consumption by AI agents.

This command is equivalent to 'git status --porcelain --branch' but formats the output.
  `.trim(),
	examples: ["master_tool({ command: 'git.status', args: {} })", "master_tool({ command: 'git.status', args: { porcelain: true } })"],
	tags: [
		"git",
		"vcs",
		"read-only"
	],
	permissions: ["exec:git"]
};
const schema = _Object_({ porcelain: Optional(Boolean$1({ description: "Use porcelain format (default: true)" })) }, { additionalProperties: false });
const STATUS_CODE_LENGTH = 2;
const FILE_PATH_OFFSET = 3;
function parseBranch(lines) {
	const branchLine = lines.find((l) => l.startsWith("## "));
	if (branchLine === void 0) return "(unknown)";
	const beforeEllipsis = branchLine.slice(FILE_PATH_OFFSET).split("...")[0];
	return beforeEllipsis !== void 0 ? beforeEllipsis.trim() : "(unknown)";
}
function processEntries(lines) {
	const staged = [];
	const unstaged = [];
	const untracked = [];
	for (const line of lines) {
		if (line.startsWith("##")) continue;
		const code = line.slice(0, STATUS_CODE_LENGTH);
		const file = line.slice(FILE_PATH_OFFSET);
		if (code === "??") untracked.push(file);
		else if (code.startsWith(" ")) unstaged.push(`${code} ${file}`);
		else staged.push(`${code} ${file}`);
	}
	return {
		staged,
		unstaged,
		untracked
	};
}
/** Run git status through the tool context. */
async function runGitStatus(cwd, signal, ctx) {
	const exec = ctx?.exec;
	return await exec?.("git", [
		"status",
		"--porcelain",
		"--branch"
	], {
		cwd,
		...signal !== void 0 ? { signal } : {}
	}) ?? {
		code: 0,
		stdout: "",
		stderr: ""
	};
}
/** The structured data of a working tree. */
function buildStatusData(lines) {
	const branch = parseBranch(lines);
	const { staged, unstaged, untracked } = processEntries(lines);
	return {
		branch,
		staged,
		unstaged,
		untracked,
		totalFiles: staged.length + unstaged.length + untracked.length
	};
}
/** The human readable output of a working tree. */
function buildOutput(data) {
	return [
		`Branch: ${data.branch}`,
		`Staged: ${data.staged.length}`,
		...data.staged.length > 0 ? data.staged.map((f) => `  ${f}`) : [],
		`Unstaged: ${data.unstaged.length}`,
		...data.unstaged.length > 0 ? data.unstaged.map((f) => `  ${f}`) : [],
		`Untracked: ${data.untracked.length}`,
		...data.untracked.length > 0 ? data.untracked.map((f) => `  ${f}`) : []
	].filter(Boolean).join("\n");
}
/** The result of a successful git call. */
function successResult(data) {
	return {
		code: 0,
		stdout: buildOutput(data),
		stderr: "",
		data
	};
}
/** The result of a failed git call. */
function failedResult(result) {
	return {
		code: result.code,
		stdout: result.stdout,
		stderr: result.stderr
	};
}
/** The result of a thrown error. */
function errorResult(message) {
	return {
		code: 1,
		stdout: "",
		stderr: `git status error: ${message}`
	};
}
async function execute(_args, cwd, signal, ctx) {
	try {
		const result = await runGitStatus(cwd, signal, ctx);
		if (result.code !== 0) return failedResult(result);
		return successResult(buildStatusData(result.stdout.trim().split("\n").filter(Boolean)));
	} catch (error) {
		return errorResult(error instanceof Error ? error.message : String(error));
	}
}
/** The maximum number of files listed per section. */
const MAX_LISTED_FILES = 5;
/** One section of the renderer (staged, unstaged or untracked). */
function renderFileSection(lines, theme, label, color, files) {
	if (files.length === 0) return;
	lines.push(theme.fg(color, `${label} (${files.length}):`));
	for (const f of files.slice(0, MAX_LISTED_FILES)) lines.push(`  ${theme.fg("text", f)}`);
	if (files.length > MAX_LISTED_FILES) lines.push(theme.fg("dim", `  ...and ${files.length - MAX_LISTED_FILES} more`));
}
function renderResult(result, _options, theme) {
	if (result.code !== 0) return renderResultError(result, theme);
	const data = result.data;
	if (data === void 0) return renderResultNoData(result, theme);
	return new Text(buildResultLines(theme, data).join("\n"));
}
function renderResultError(result, theme) {
	return new Text(theme.fg("error", `❌ ${result.stderr}`));
}
function renderResultNoData(result, theme) {
	return new Text(theme.fg("text", result.stdout));
}
function buildResultLines(theme, data) {
	const lines = [];
	lines.push(theme.fg("accent", `📊 Git Status: ${data.branch}`));
	lines.push("");
	renderFileSection(lines, theme, "Staged", "success", data.staged);
	renderFileSection(lines, theme, "Unstaged", "warning", data.unstaged);
	renderFileSection(lines, theme, "Untracked", "muted", data.untracked);
	if (data.totalFiles === 0) lines.push(theme.fg("success", "✓ Working tree clean"));
	return lines;
}
var status_default = {
	metadata,
	schema,
	execute,
	renderResult
};
export { status_default as default, execute, metadata, renderResult, schema };
