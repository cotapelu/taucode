#!/usr/bin/env node
import { G as _Object_, q as Optional, y as String } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { a as gitSuccess, i as gitFailure, n as errorMessage, o as runGit, r as gitError, t as assertGitIdentifier } from "../../../../../git-command-G7xgbWr5.mjs";
// src/extensions/capability-system/plugins/git/capabilities/diff.ts
/**
* git.diff capability
*/
const schema = _Object_({ revision: Optional(String({ description: "Revision to diff against (default: HEAD)" })) }, { additionalProperties: false });
async function execute(params = {}, ctx) {
	const revision = params.revision ?? "HEAD";
	try {
		assertGitIdentifier("revision", revision);
		const result = await runGit(ctx, [
			"diff",
			revision,
			"--color=never"
		]);
		if (result.code !== 0) return gitFailure("diff", result.stderr, result.code);
		const output = result.stdout !== "" ? result.stdout : "(no changes)";
		return gitSuccess(output, {
			revision,
			lines: output.split("\n").length
		});
	} catch (error) {
		return gitError(errorMessage(error));
	}
}
var diff_default = {
	execute,
	schema
};
export { diff_default as default, execute, schema };
