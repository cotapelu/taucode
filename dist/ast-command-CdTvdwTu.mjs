import { n as detectFirst, r as isDynamicString, t as calleeMethodName } from "./ast-helpers-t5E0BzsL.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/audit/ast-command.ts
/** Command-spawning methods whose first argument is the executable line. */
const DANGEROUS_METHODS = [
	"exec",
	"spawn",
	"fork"
];
/** Detect command injection via exec/spawn/fork with dynamic input. */
async function detectCommandInjection(content) {
	return await detectFirst(content, (node) => {
		if (node.type !== "CallExpression") return false;
		const methodName = calleeMethodName(node);
		if (methodName === null || methodName === "" || !DANGEROUS_METHODS.includes(methodName)) return false;
		const firstArg = node.arguments?.[0];
		if (firstArg === void 0 || typeof firstArg !== "object") return false;
		return isDynamicString(firstArg) || firstArg.type === "Identifier";
	});
}
export { detectCommandInjection as t };
