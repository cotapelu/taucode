#!/usr/bin/env node
import { G as _Object_, q as Optional, y as String$1 } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { t as validateContext } from "../../../../../validate-context-WxFJjwpD.mjs";
// src/extensions/capability-system/plugins/security/capabilities/scan.ts
/**
* security.scan capability
*/
const schema = _Object_({ path: Optional(String$1({ description: "Path to scan (default: cwd)" })) }, { additionalProperties: false });
async function execute(params, ctx) {
	validateContext(ctx);
	const cwd = ctx.cwd ?? process.cwd();
	try {
		const scanPath = params.path ?? cwd;
		const result = await ctx.exec("npx", [
			"secret-scanner",
			"--path",
			scanPath
		], { cwd });
		return {
			content: [{
				type: "text",
				text: result.stdout !== "" ? result.stdout : result.stderr !== "" ? result.stderr : "Scan complete"
			}],
			details: {
				path: scanPath,
				exitCode: result.code
			},
			isError: result.code !== 0
		};
	} catch (error) {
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
}
var scan_default = {
	execute,
	schema
};
export { scan_default as default, execute, schema };
