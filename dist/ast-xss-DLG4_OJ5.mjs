import { n as detectFirst, r as isDynamicString } from "./ast-helpers-t5E0BzsL.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/audit/ast-xss.ts
/** XSS detector. */
/** The right-hand side of an `x.innerHTML = …` assignment, or null. */
function innerHtmlAssignment(node) {
	if (node.type !== "AssignmentExpression") return null;
	const left = node["left"];
	if (left?.type !== "MemberExpression") return null;
	const prop = left["property"];
	return prop?.type === "Identifier" && prop.name === "innerHTML" ? node["right"] ?? null : null;
}
/** The argument of `document.write(…)`, or null for any other write. */
function documentWriteArgument(node) {
	const callee = node.callee;
	if (callee?.type !== "MemberExpression") return null;
	const property = callee["property"];
	if (property?.type !== "Identifier" || property.name !== "write") return null;
	const obj = callee.object;
	const objName = obj?.type === "Identifier" ? obj.name : "";
	const args = node.arguments;
	return objName === "document" ? args?.[0] ?? null : null;
}
/** The argument of `res.send(…)` / `response.send(…)`, or null. */
function responseSendArgument(node) {
	const callee = node.callee;
	if (callee?.type !== "MemberExpression") return null;
	const obj = callee.object;
	const objName = obj?.type === "Identifier" ? obj.name : "";
	const property = callee["property"];
	if ((objName === "res" || objName === "response") && property?.name === "send") return node.arguments?.[0] ?? null;
	return null;
}
/** The argument a DOM/response sink would echo back, or null when the node is not one of those sinks. */
function xssSinkArgument(node) {
	if (node.type === "AssignmentExpression") return innerHtmlAssignment(node);
	if (node.type !== "CallExpression") return null;
	return documentWriteArgument(node) ?? responseSendArgument(node);
}
async function detectXSS(content) {
	return await detectFirst(content, (node) => {
		const target = xssSinkArgument(node);
		if (target === null) return false;
		return isDynamicString(target) || target.type === "Identifier";
	});
}
export { detectXSS as t };
