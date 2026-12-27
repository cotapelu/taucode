#!/usr/bin/env node
import { G as _Object_, M as Boolean, q as Optional, y as String } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { a as gitSuccess, i as gitFailure, n as errorMessage, o as runGit, r as gitError, t as assertGitIdentifier } from "../../../../../git-command-G7xgbWr5.mjs";
// src/extensions/capability-system/plugins/git/capabilities/checkout.ts
/**
* git.checkout capability
*/
const schema = _Object_({
	branch: String({ description: "Branch name to checkout" }),
	create: Optional(Boolean({ description: "Create new branch if not exists" }))
}, { additionalProperties: false });
/** The argument vector of a checkout. */
function buildCheckoutArgs(params) {
	assertGitIdentifier("branch", params.branch);
	const args = ["checkout"];
	if (params.create === true) args.push("-b");
	args.push(params.branch);
	return args;
}
async function execute(params, ctx) {
	const { branch, create } = params;
	try {
		const result = await runGit(ctx, buildCheckoutArgs(params));
		if (result.code !== 0) return gitFailure("checkout", result.stderr, result.code);
		return gitSuccess(result.stdout ?? `Switched to ${branch}`, {
			branch,
			created: create ?? false
		});
	} catch (error) {
		return gitError(errorMessage(error));
	}
}
var checkout_default = {
	execute,
	schema
};
export { checkout_default as default, execute, schema };
