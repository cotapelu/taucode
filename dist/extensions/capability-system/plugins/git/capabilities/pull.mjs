#!/usr/bin/env node
import { G as _Object_, q as Optional, y as String } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { a as gitSuccess, i as gitFailure, n as errorMessage, o as runGit, r as gitError, t as assertGitIdentifier } from "../../../../../git-command-G7xgbWr5.mjs";
// src/extensions/capability-system/plugins/git/capabilities/pull.ts
/**
* git.pull capability
*/
const schema = _Object_({
	remote: Optional(String({ description: "Remote name (default: origin)" })),
	branch: Optional(String({ description: "Branch to pull (default: current)" }))
}, { additionalProperties: false });
/** The argument vector of a pull. */
function buildPullArgs(remote, branch) {
	assertGitIdentifier("remote", remote);
	if (branch) assertGitIdentifier("branch", branch);
	const args = ["pull", remote];
	if (branch) args.push(branch);
	return args;
}
async function execute(params, ctx) {
	const { remote = "origin", branch } = params;
	try {
		const result = await runGit(ctx, buildPullArgs(remote, branch));
		if (result.code !== 0) return gitFailure("pull", result.stderr, result.code);
		const target = `✅ Pulled from ${remote}${branch ? `/${branch}` : ""}`;
		return gitSuccess(result.stdout || target, {
			remote,
			branch
		});
	} catch (error) {
		return gitError(errorMessage(error));
	}
}
var pull_default = {
	execute,
	schema
};
export { pull_default as default, execute, schema };
