import { t as resolveSecurePath } from "./path-security-ATu3OI6s.mjs";
import { promises } from "fs";
// src/extensions/capability-system/plugins/codebase/capabilities/analyze-ast-security.ts
/**
* codebase.analyze_ast path security helpers.
*
* Extracted from analyze_ast.ts to satisfy quality gate
* (max-lines-per-function: 20, max-depth: 3).
*/
function resolveAnalysisTarget(cwd, requested) {
	try {
		return { filePath: resolveSecurePath(cwd, requested) };
	} catch (err) {
		return { error: {
			content: [{
				type: "text",
				text: `Access denied: ${String(err)}`
			}],
			isError: true,
			details: {
				file: requested,
				error: "path_traversal"
			}
		} };
	}
}
async function targetExists(filePath) {
	try {
		await promises.access(filePath);
		return true;
	} catch {
		return false;
	}
}
export { targetExists as n, resolveAnalysisTarget as t };
