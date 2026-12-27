#!/usr/bin/env node
import { G as _Object_, M as Boolean, q as Optional, tt as _Array_, y as String } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { a as gitSuccess, i as gitFailure, n as errorMessage, o as runGit, r as gitError, t as assertGitIdentifier } from "../../../../../git-command-G7xgbWr5.mjs";
// src/extensions/capability-system/plugins/git/capabilities/add.ts
/**
* git.add capability
*/
const schema = _Object_({
	files: Optional(_Array_(String(), { description: "File paths to stage" })),
	all: Optional(Boolean({ description: "Stage all changes (git add -A)" }))
}, { additionalProperties: false });
/** The argument vector of an add. */
function buildGitAddArgs(params) {
	if (params.all) return ["add", "-A"];
	if (params.files && params.files.length > 0) {
		for (const file of params.files) assertGitIdentifier("file", file);
		return ["add", ...params.files];
	}
	throw new Error("Must specify either 'files' array or 'all: true'");
}
async function execute(params, ctx) {
	try {
		const result = await runGit(ctx, buildGitAddArgs(params));
		if (result.code !== 0) return gitFailure("add", result.stderr, result.code);
		const target = params.all ? "all changes" : params.files?.join(", ") ?? "";
		return gitSuccess(`✅ Staged ${target}`, {
			files: params.files,
			all: params.all
		});
	} catch (error) {
		return gitError(errorMessage(error));
	}
}
var add_default = {
	execute,
	schema
};
export { add_default as default, execute, schema };
