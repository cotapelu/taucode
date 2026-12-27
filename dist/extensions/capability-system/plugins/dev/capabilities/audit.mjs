#!/usr/bin/env node
import { G as _Object_, M as Boolean, q as Optional } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { t as validateContext } from "../../../../../validate-context-WxFJjwpD.mjs";
// src/extensions/capability-system/plugins/dev/capabilities/audit.ts
/**
* dev.audit capability
*/
const schema = _Object_({ fix: Optional(Boolean({ description: "Attempt to fix vulnerabilities" })) }, { additionalProperties: false });
async function execute(params = {}, ctx) {
	validateContext(ctx);
	const cwd = ctx.cwd ?? process.cwd();
	try {
		return await runAudit(ctx, cwd, params.fix);
	} catch (error) {
		return buildAuditError(error);
	}
}
async function runAudit(ctx, cwd, fix) {
	const args = ["audit"];
	if (fix) args.push("--", "fix");
	return buildAuditResult(await ctx.exec?.("npm", args, { cwd }) ?? {
		code: 1,
		stdout: "",
		stderr: "exec not available"
	}, fix);
}
function buildAuditResult(result, fix) {
	return {
		content: [{
			type: "text",
			text: result.stdout || result.stderr || "✅ Audit complete"
		}],
		details: {
			fix,
			exitCode: result.code
		},
		isError: result.code !== 0
	};
}
function buildAuditError(error) {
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
var audit_default = {
	execute,
	schema
};
export { audit_default as default, execute, schema };
