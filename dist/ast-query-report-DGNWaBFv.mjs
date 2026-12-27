import { r as parseInWorker } from "./parser-worker-CXXZqzDL.mjs";
import { join } from "path";
import { promises } from "fs";
// src/extensions/capability-system/plugins/codebase/capabilities/ast-query-report.ts
/**
* codebase.ast_query report builders.
*
* Extracted from ast_query.ts to satisfy quality gate (max-lines-per-function: 20).
*/
function buildQuerySummary(query, file, matches) {
	return `
🔍 Query: ${query.kind} ${query.name ? `name="${query.name}"` : ""} ${query.parent ? `in "${query.parent}"` : ""}
📄 File: ${file}
✅ Matches: ${matches.length}

${matches.map((m, i) => `  ${i + 1}. ${m.kind} ${m.name ?? ""} (line ${m.line}${m.column !== void 0 ? `, col ${m.column}` : ""}${m.parent ? ` in ${m.parent}` : ""})`).join("\n")}
`.trim();
}
function targetMissing(requested) {
	return {
		content: [{
			type: "text",
			text: `File not found: ${requested}`
		}],
		isError: true,
		details: {
			file: requested,
			exists: false
		}
	};
}
function parseFailed(requested, err) {
	return {
		content: [{
			type: "text",
			text: `Parse error: ${err.message}`
		}],
		isError: true,
		details: {
			file: requested,
			error: err.message
		}
	};
}
async function parseQueryTarget(cwd, requested) {
	const filePath = join(cwd, requested);
	try {
		await promises.access(filePath);
	} catch {
		return { error: targetMissing(requested) };
	}
	const content = await promises.readFile(filePath, "utf-8");
	try {
		return { ast: await parseAST(content) };
	} catch (err) {
		return { error: parseFailed(requested, err) };
	}
}
async function parseAST(content) {
	return await parseInWorker(content);
}
export { targetMissing as i, parseFailed as n, parseQueryTarget as r, buildQuerySummary as t };
