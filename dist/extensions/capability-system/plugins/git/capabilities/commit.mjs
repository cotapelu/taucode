#!/usr/bin/env node
import { G as _Object_, M as Boolean, q as Optional, y as String } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { a as gitSuccess, i as gitFailure, n as errorMessage, o as runGit, r as gitError } from "../../../../../git-command-G7xgbWr5.mjs";
// src/extensions/capability-system/plugins/git/capabilities/commit.ts
/**
* git.commit capability
*/
const schema = _Object_({
	message: String({ description: "Commit message" }),
	all: Optional(Boolean({ description: "Stage all changes (git commit -a)" })),
	amend: Optional(Boolean({ description: "Amend previous commit" }))
}, { additionalProperties: false });
/** The argument vector of a commit. */
function buildCommitArgs(params) {
	const args = ["commit"];
	if (params.all) args.push("-a");
	if (params.amend) args.push("--amend");
	args.push("-m", params.message);
	return args;
}
async function execute(params, ctx) {
	try {
		const result = await runGit(ctx, buildCommitArgs(params));
		if (result.code !== 0) return gitFailure("commit", result.stderr, result.code);
		return gitSuccess(result.stdout || "✅ Committed", {
			message: params.message,
			all: params.all,
			amend: params.amend
		});
	} catch (error) {
		return gitError(errorMessage(error));
	}
}
var commit_default = {
	execute,
	schema
};
export { commit_default as default, execute, schema };
