import { dirname, resolve } from "path";
// src/extensions/capability-system/plugins/codebase/capabilities/dependency-tree-resolve.ts
/**
* Dependency tree module resolution.
*
* Extracted from dependency_tree.ts to satisfy quality gate
* (max-lines: 300, max-lines-per-function: 20, max-depth: 3).
*/
/** Resolve a module specifier to a file path within the provided set of files. */
function resolveInAllFiles(specifier, referrer, allFiles) {
	if (!specifier.startsWith(".") && !specifier.startsWith("/")) return null;
	const refDir = dirname(referrer);
	return resolveModule(resolve(refDir, specifier), specifier, allFiles);
}
function resolveModule(base, specifier, allFiles) {
	for (const ext of [
		".ts",
		".tsx",
		".js",
		".jsx",
		""
	]) {
		const candidate = base + ext;
		if (allFiles.has(candidate)) return candidate;
	}
	const typed = resolveTypedCounterpart(base, allFiles);
	if (typed !== "") return typed;
	if (allFiles.has(specifier)) return specifier;
	if (allFiles.has(resolve(specifier))) return resolve(specifier);
	return null;
}
/**
* The typed counterpart of a specifier that already carries a JS extension.
*
* A TypeScript file imports its sibling as `./b.js` (the ESM convention Node's
* resolution requires), which is `./b.ts` on disk. APPENDING an extension cannot
* express that — the specifier already has one — so before Cycle 54 every such
* import was dropped, and a whole TypeScript tree came out with `totalEdges: 0`
* (this repository carries 233 `.js` specifiers in `src/`).
*/
const TYPED_EXTENSIONS = [
	[".js", ".ts"],
	[".jsx", ".tsx"],
	[".mjs", ".mts"]
];
/** Resolve a `./x.js` specifier to the `./x.ts` file, when that is what exists. */
function resolveTypedCounterpart(base, allFiles) {
	for (const [from, to] of TYPED_EXTENSIONS) {
		if (!base.endsWith(from)) continue;
		const candidate = `${base.slice(0, -from.length)}${to}`;
		if (allFiles.has(candidate)) return candidate;
	}
	return null;
}
export { resolveInAllFiles as n, resolveTypedCounterpart as r, TYPED_EXTENSIONS as t };
