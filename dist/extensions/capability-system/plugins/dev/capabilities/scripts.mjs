#!/usr/bin/env node
import { G as _Object_, _ as Union, k as Literal, q as Optional, y as String$1 } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { t as validateContext } from "../../../../../validate-context-WxFJjwpD.mjs";
// src/extensions/capability-system/plugins/dev/capabilities/scripts.ts
/**
* dev.scripts capability
*/
const schema = _Object_({
	action: Union([Literal("list"), Literal("run")], { description: "Action: list or run" }),
	script: Optional(String$1({ description: "Script name to run (required for 'run')" }))
}, { additionalProperties: false });
async function listScripts(ctx, cwd) {
	const result = await ctx.exec?.("npm", ["run"], { cwd });
	if (!result) return {
		content: [{
			type: "text",
			text: "exec not available"
		}],
		details: { action: "list" },
		isError: true
	};
	return {
		content: [{
			type: "text",
			text: result.stdout || "No scripts"
		}],
		details: { action: "list" },
		isError: result.code !== 0
	};
}
async function runScript(ctx, cwd, script) {
	const result = await ctx.exec?.("npm", ["run", script], { cwd });
	if (!result) return {
		content: [{
			type: "text",
			text: "exec not available"
		}],
		details: {
			action: "run",
			script
		},
		isError: true
	};
	return {
		content: [{
			type: "text",
			text: result.stdout || result.stderr || `Ran ${script}`
		}],
		details: {
			action: "run",
			script,
			exitCode: result.code
		},
		isError: result.code !== 0
	};
}
function scriptRequiredError() {
	return {
		content: [{
			type: "text",
			text: "❌ script required when action='run'"
		}],
		isError: true,
		details: { error: "script required when action='run'" }
	};
}
function unexpectedError(error) {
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
async function execute(params, ctx) {
	validateContext(ctx);
	const cwd = ctx.cwd ?? process.cwd();
	try {
		if (params.action === "list") return await listScripts(ctx, cwd);
		if (!params.script) return scriptRequiredError();
		return await runScript(ctx, cwd, params.script);
	} catch (error) {
		return unexpectedError(error);
	}
}
var scripts_default = {
	execute,
	schema
};
export { scripts_default as default, execute, schema };
