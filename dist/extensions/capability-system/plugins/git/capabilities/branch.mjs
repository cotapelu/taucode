#!/usr/bin/env node
import { G as _Object_, _ as Union, k as Literal, q as Optional, y as String } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { a as gitSuccess, i as gitFailure, n as errorMessage, o as runGit, r as gitError, t as assertGitIdentifier } from "../../../../../git-command-G7xgbWr5.mjs";
// src/extensions/capability-system/plugins/git/capabilities/branch.ts
/**
* git.branch capability
*/
const schema = _Object_({
	action: Union([
		Literal("list"),
		Literal("create"),
		Literal("delete")
	], { description: "Branch action" }),
	name: Optional(String({ description: "Branch name (required for create/delete)" }))
}, { additionalProperties: false });
/** The argument vector of a branch action. */
function buildBranchArgs(action, name) {
	if (action === "create") {
		if (name === void 0 || name === "") throw new Error("name required for create");
		assertGitIdentifier("branch name", name);
		return ["branch", name];
	}
	if (action === "delete") {
		if (name === void 0 || name === "") throw new Error("name required for delete");
		assertGitIdentifier("branch name", name);
		return [
			"branch",
			"-d",
			name
		];
	}
	return ["branch", "-a"];
}
async function execute(params, ctx) {
	const { action, name } = params;
	try {
		const result = await runGit(ctx, buildBranchArgs(action, name));
		if (result.code !== 0) return gitFailure("branch", result.stderr, result.code);
		return gitSuccess(result.stdout.trim(), {
			action,
			branch: name
		});
	} catch (error) {
		return gitError(errorMessage(error));
	}
}
var branch_default = {
	execute,
	schema
};
export { branch_default as default, execute, schema };
