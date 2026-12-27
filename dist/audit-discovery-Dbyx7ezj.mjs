import { a as EXCLUDE_EXTS, i as EXCLUDE_DIRS, u as SOURCE_EXTS } from "./audit-core-DdmiJqc5.mjs";
import { join } from "path";
import { promises } from "fs";
// src/extensions/capability-system/plugins/codebase/capabilities/audit-discovery.ts
/**
* system.audit file discovery.
*
* Extracted from audit.ts to satisfy quality gate
* (max-lines-per-function: 20).
*/
/** Recursively collect auditable source paths relative to the project root. */
async function walkDir(dir, relDir, out) {
	const entries = await promises.readdir(dir, { withFileTypes: true });
	for (const entry of entries) {
		if (EXCLUDE_DIRS.has(entry.name)) continue;
		const fullPath = join(dir, entry.name);
		const relPath = join(relDir, entry.name);
		if (entry.isDirectory()) {
			await walkDir(fullPath, relPath, out);
			continue;
		}
		const ext = entry.name.slice(entry.name.lastIndexOf("."));
		if (!SOURCE_EXTS.includes(ext)) continue;
		if (EXCLUDE_EXTS.some((suffix) => entry.name.endsWith(suffix))) continue;
		out.push(relPath);
	}
}
async function discoverSourceFiles(cwd) {
	const files = [];
	const srcDir = join(cwd, "src");
	try {
		await promises.access(srcDir);
		await walkDir(srcDir, "src", files);
	} catch {}
	return files;
}
/** The files to audit, or null when there is nothing to audit. */
async function auditSources(cwd) {
	const files = await discoverSourceFiles(cwd);
	return files.length === 0 ? null : files;
}
export { auditSources as t };
