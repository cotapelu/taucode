#!/usr/bin/env node
import { G as _Object_ } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { a as gitSuccess, i as gitFailure, n as errorMessage, o as runGit, r as gitError } from "../../../../../git-command-G7xgbWr5.mjs";
// src/extensions/capability-system/plugins/git/capabilities/status.ts
/**
* git.status capability
*/
const schema = _Object_({}, { additionalProperties: false });
/** The prefix of the branch header in the porcelain output. */
const BRANCH_PREFIX = "## ";
/** Porcelain status code length (two chars: XY in "XY path"). */
const STATUS_CODE_LENGTH = 2;
/** Offset where the file path starts in a porcelain line (after "XY "). */
const FILE_PATH_OFFSET = 3;
/** The file lines of the porcelain output, without the branch header. */
function fileLines(stdout) {
	return stdout.trim().split("\n").filter(Boolean).filter((line) => !line.startsWith(BRANCH_PREFIX));
}
/** The branch of the porcelain output. */
function parseBranch(lines) {
	const branchLine = lines.find((line) => line.startsWith(BRANCH_PREFIX));
	if (branchLine === void 0) return "(unknown)";
	return branchLine.slice(3).split("...")[0] ?? "(unknown)";
}
/** The staged, unstaged and untracked files of the porcelain output. */
function classifyFiles(lines) {
	const staged = [];
	const unstaged = [];
	const untracked = [];
	for (const line of lines) {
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
/** The human readable summary of the working tree. */
function buildSummary(files, branch) {
	return [
		`Branch: ${branch}`,
		`Staged: ${files.staged.length}`,
		files.staged.length > 0 ? `  ${files.staged.join("\n  ")}` : "",
		`Unstaged: ${files.unstaged.length}`,
		files.unstaged.length > 0 ? `  ${files.unstaged.join("\n  ")}` : "",
		`Untracked: ${files.untracked.length}`,
		files.untracked.length > 0 ? `  ${files.untracked.join("\n  ")}` : ""
	].filter(Boolean).join("\n");
}
async function execute(_params, ctx) {
	try {
		return await runGitStatus(ctx);
	} catch (error) {
		return gitError(errorMessage(error));
	}
}
async function runGitStatus(ctx) {
	const result = await runGit(ctx, [
		"status",
		"--porcelain",
		"--branch"
	]);
	if (result.code !== 0) return gitFailure("status", result.stderr, result.code);
	const lines = result.stdout.trim().split("\n").filter(Boolean);
	const files = classifyFiles(fileLines(result.stdout));
	const branch = parseBranch(lines);
	return gitSuccess(buildSummary(files, branch), {
		branch,
		staged: files.staged,
		unstaged: files.unstaged,
		untracked: files.untracked,
		totalFiles: fileLines(result.stdout).length
	});
}
var status_default = {
	execute,
	schema
};
export { status_default as default, execute, schema };
