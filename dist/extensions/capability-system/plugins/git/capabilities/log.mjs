#!/usr/bin/env node
import { G as _Object_, S as Number$1, q as Optional } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { a as gitSuccess, i as gitFailure, n as errorMessage, o as runGit, r as gitError } from "../../../../../git-command-G7xgbWr5.mjs";
// src/extensions/capability-system/plugins/git/capabilities/log.ts
/**
* git.log capability
*/
const schema = _Object_({ count: Optional(Number$1({
	minimum: 1,
	maximum: 100,
	default: 10
})) }, { additionalProperties: false });
const MIN_COMMIT_COUNT = 1;
const MAX_COMMIT_COUNT = 100;
/** The number of commits to show, clamped to the documented range. */
function resolveCount(count) {
	if (count === void 0 || count === 0 || !Number.isFinite(count)) return 10;
	return Math.min(Math.max(Math.trunc(count), MIN_COMMIT_COUNT), MAX_COMMIT_COUNT);
}
async function execute(params = {}, ctx) {
	try {
		const count = resolveCount(params.count);
		const result = await runGit(ctx, [
			"log",
			`-${count}`,
			"--oneline",
			"--graph",
			"--decorate"
		]);
		if (result.code !== 0) return gitFailure("log", result.stderr, result.code);
		const listed = result.stdout.split("\n").filter(Boolean).length;
		return gitSuccess(result.stdout, { count: listed });
	} catch (error) {
		return gitError(errorMessage(error));
	}
}
var log_default = {
	execute,
	schema
};
export { log_default as default, execute, schema };
