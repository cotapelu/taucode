import { n as holdsMarkdown, t as firstDirWith } from "./asset-path-DNca7X0w.mjs";
import * as path$1 from "node:path";
import { fileURLToPath } from "node:url";
// src/extensions/tools/skill-reader/skills-dir.ts
/**
* Where the bundled skill templates live, across build layouts.
*
* A bundler (`vp pack`) inlines every module into a chunk at the root of
* `dist/`, so `__dirname` no longer carries the source-relative path the source
* tree had: the templates that live at
* `src/extensions/tools/skill-reader/skills/` are emitted at
* `dist/extensions/tools/skill-reader/skills/`, two segments deeper than
* `join(__dirname, "skills")` computes. Both readers of this directory — the
* `read_skill` command and the dynamic skill list — therefore resolve it here,
* once, rather than each guessing a layout (shotgun surgery).
*
* The source layout is tried first so a checked-out tree, and the unit tests
* that assert on it, keep resolving exactly where they did before.
*/
const __filename = fileURLToPath(import.meta.url);
const __dirname = path$1.dirname(__filename);
/** Every directory the bundled skill templates can live in, in order. */
function skillsDirCandidates() {
	return [
		path$1.join(__dirname, "skills"),
		path$1.join(__dirname, "skill-reader", "skills"),
		path$1.join(__dirname, "extensions", "tools", "skill-reader", "skills"),
		path$1.join(__dirname, "tools", "skills", "skills-md")
	];
}
/**
* The skills directory that actually holds `.md` templates.
*
* Falls back to the source-layout path when no candidate matches, so a missing
* directory is reported by the reader rather than silently resolved elsewhere.
*/
function getSkillsDir() {
	const candidates = skillsDirCandidates();
	return firstDirWith(candidates, holdsMarkdown) ?? candidates[0] ?? process.cwd();
}
export { getSkillsDir as t };
