#!/usr/bin/env node
import { G as _Object_, tt as _Array_, y as String$1 } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { t as validateContext } from "../../../../../validate-context-WxFJjwpD.mjs";
// src/extensions/capability-system/plugins/dev/capabilities/format.ts
/**
* dev.format capability
*/
const schema = _Object_({ files: _Array_(String$1(), { description: "File paths to format (required)" }) }, { additionalProperties: false });
async function execute(params, ctx) {
	validateContext(ctx);
	const cwd = ctx.cwd ?? process.cwd();
	if (!params.files.length) return buildFormatError("files array required");
	try {
		return buildFormatResult(await ctx.exec("npx", [
			"prettier",
			"--write",
			...params.files
		], { cwd }), params.files);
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
/** Xây dựng response lỗi khi files array không hợp lệ. */
function buildFormatError(message) {
	return {
		content: [{
			type: "text",
			text: `❌ ${message}`
		}],
		isError: true,
		details: { error: message }
	};
}
/** Xây dựng response thành công sau khi format. */
function buildFormatResult(result, files) {
	return {
		content: [{
			type: "text",
			text: result.stdout || result.stderr || "✅ Formatted"
		}],
		details: { files },
		isError: result.code !== 0
	};
}
var format_default = {
	execute,
	schema
};
export { format_default as default, execute, schema };
