import { r as parseInWorker } from "./parser-worker-CXXZqzDL.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/gate-parse.ts
/**
* Quality Gate AST parsing abstraction.
*
* Extracted from quality_gate.ts to satisfy quality gate (max-lines: 300).
*/
/** Parse AST — off-thread: a syntax error or a very large file must not stall
* the event loop (and the TUI with it) while the parser runs on it. */
async function parseAST(content, _filename) {
	return await parseInWorker(content);
}
export { parseAST as t };
