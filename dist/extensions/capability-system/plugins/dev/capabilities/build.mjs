#!/usr/bin/env node
import { G as _Object_ } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { t as validateContext } from "../../../../../validate-context-WxFJjwpD.mjs";
// src/extensions/capability-system/plugins/dev/capabilities/build.ts
/**
* dev.build capability
*/
const schema = _Object_({}, { additionalProperties: false });
async function execute(_params, ctx) {
	validateContext(ctx);
	const cwd = ctx.cwd ?? process.cwd();
	try {
		const result = await ctx.exec("npm", ["run", "build"], { cwd });
		return {
			content: [{
				type: "text",
				text: result.stdout !== "" ? result.stdout : result.stderr !== "" ? result.stderr : "Build complete"
			}],
			details: { exitCode: result.code },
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
var build_default = {
	execute,
	schema
};
export { build_default as default, execute, schema };
