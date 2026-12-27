#!/usr/bin/env node
import { t as analyzeFile } from "../../../../../analyze-io-CBosgjXJ.mjs";
import { h as schema } from "../../../../../analyze-core-BTEM5yeb.mjs";
import { join } from "path";
import { promises } from "fs";
// src/extensions/capability-system/plugins/codebase/capabilities/analyze.ts
/**
* codebase.analyze capability
*
* Analyzes a TypeScript/JavaScript file to extract:
* - Imports (external and internal)
* - Exports (named, default, type)
* - Defined symbols (functions, classes, interfaces, types, variables)
* - File statistics (lines, language)
*
* Returns structured data for LLM consumption.
*
* Split from the original 359-line God Object into focused modules:
*   analyze-core.ts     - Types, schema, constants
*   analyze-parsing.ts  - Import/export/symbol parsing helpers
*   analyze-content.ts  - analyzeContent function
*   analyze-summary.ts  - buildSummary function
*/
async function execute(params, ctx) {
	const cwd = ctx.cwd ?? process.cwd();
	const filePath = join(cwd, params.file);
	try {
		await promises.access(filePath);
	} catch {
		return {
			content: [{
				type: "text",
				text: `File not found: ${params.file}`
			}],
			isError: true,
			details: {
				file: params.file,
				exists: false
			}
		};
	}
	try {
		const { result, summary } = await analyzeFile(filePath, params.file);
		return {
			content: [{
				type: "text",
				text: summary
			}],
			details: result,
			isError: false
		};
	} catch (err) {
		const msg = err instanceof Error ? err.message : String(err);
		return {
			content: [{
				type: "text",
				text: `❌ Error: ${msg}`
			}],
			isError: true,
			details: {
				file: params.file,
				error: msg
			}
		};
	}
}
var analyze_default = {
	execute,
	schema
};
export { analyze_default as default, execute, schema };
