#!/usr/bin/env node
import { G as _Object_, M as Boolean, q as Optional, tt as _Array_, y as String$1 } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { t as validateContext } from "../../../../../validate-context-WxFJjwpD.mjs";
// src/extensions/capability-system/plugins/dev/capabilities/test.ts
/**
* dev.test capability
*/
const schema = _Object_({
	files: Optional(_Array_(String$1(), { description: "Test file paths" })),
	watch: Optional(Boolean({ description: "Watch mode" }))
}, { additionalProperties: false });
async function execute(params = {}, ctx) {
	validateContext(ctx);
	const cwd = ctx.cwd ?? process.cwd();
	try {
		return await runTest(ctx, cwd, params);
	} catch (error) {
		return buildTestError(error);
	}
}
async function runTest(ctx, cwd, params) {
	const args = ["test"];
	if (params.files?.length) args.push("--", ...params.files);
	if (params.watch) args.push("--", "--watch");
	return buildTestResult(await ctx.exec?.("npm", args, { cwd }) ?? {
		code: 1,
		stdout: "",
		stderr: "exec not available"
	}, params);
}
function buildTestResult(result, params) {
	return {
		content: [{
			type: "text",
			text: result.stdout || result.stderr || "No output"
		}],
		details: {
			files: params.files,
			watch: params.watch,
			exitCode: result.code
		},
		isError: result.code !== 0
	};
}
function buildTestError(error) {
	const msg = error instanceof Error ? error.message : String(error);
	return {
		content: [{
			type: "text",
			text: `❌ Error: ${msg}`
		}],
		isError: true,
		details: { error: msg }
	};
}
var test_default = {
	execute,
	schema
};
export { test_default as default, execute, schema };
