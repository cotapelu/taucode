#!/usr/bin/env node
import { G as _Object_, M as Boolean, q as Optional, y as String } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { a as gitSuccess, i as gitFailure, n as errorMessage, o as runGit, r as gitError, t as assertGitIdentifier } from "../../../../../git-command-G7xgbWr5.mjs";
// src/extensions/capability-system/plugins/git/capabilities/push.ts
/**
* git.push capability
*/
const schema = _Object_({
	remote: Optional(String({ description: "Remote name (default: origin)" })),
	branch: Optional(String({ description: "Branch to push (default: current)" })),
	setUpstream: Optional(Boolean({ description: "Set upstream tracking" }))
}, { additionalProperties: false });
/** The argument vector of a push. */
function buildPushArgs(remote, branch, setUpstream) {
	assertGitIdentifier("remote", remote);
	if (branch) assertGitIdentifier("branch", branch);
	const args = ["push"];
	if (setUpstream) args.push("-u");
	args.push(remote);
	if (branch) args.push(branch);
	return args;
}
async function execute(params, ctx) {
	const { remote = "origin", branch, setUpstream = false } = params;
	try {
		const result = await runGit(ctx, buildPushArgs(remote, branch, setUpstream));
		if (result.code !== 0) return gitFailure("push", result.stderr, result.code);
		const target = `✅ Pushed to ${remote}${branch ? `/${branch}` : ""}`;
		return gitSuccess(result.stdout || target, {
			remote,
			branch,
			setUpstream
		});
	} catch (error) {
		return gitError(errorMessage(error));
	}
}
var push_default = {
	execute,
	schema
};
export { push_default as default, execute, schema };
