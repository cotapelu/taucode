import { readdirSync, statSync } from "node:fs";
// src/utils/asset-path.ts
/**
* Resolve a path-based runtime asset across build layouts.
*
* A bundler (`vp pack`) inlines every module into a chunk at the root of
* `dist/`, so `__dirname` no longer carries the source-relative path the source
* tree had: an asset that lived at `src/extensions/tools/<name>/<asset>` is
* emitted at `dist/extensions/tools/<name>/<asset>`, deeper than
* `join(__dirname, "<asset>")` computes. Every path-based loader therefore has
* to try the layouts rather than assume one.
*
* `statSync` probing (not a try/catch around `import`) is deliberate: the
* choice must be decidable at module scope, before anything is imported.
*/
/** True when `dir` exists and is a directory. */
function isDirectory(dir) {
	try {
		return statSync(dir).isDirectory();
	} catch {
		return false;
	}
}
/** Direct children of `dir`, or [] when it cannot be read. */
function entriesOf(dir) {
	try {
		return readdirSync(dir);
	} catch {
		return [];
	}
}
/**
* The first candidate directory that exists and satisfies `probe`.
*
* `probe` defaults to "holds at least one entry", which is what a directory a
* loader subsequently reads from must look like. Callers that need a specific
* marker (a `manifest.json` sibling, a `.md` template) pass their own.
*/
function firstDirWith(candidates, probe = (entries) => entries.length > 0) {
	for (const candidate of candidates) {
		if (!isDirectory(candidate)) continue;
		if (probe(entriesOf(candidate))) return candidate;
	}
}
/** True when a directory contains at least one Markdown template. */
function holdsMarkdown(entries) {
	return entries.some((entry) => entry.endsWith(".md"));
}
export { holdsMarkdown as n, firstDirWith as t };
