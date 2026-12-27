import { a as HALSTEAD_BUGS_DIVISOR, l as MI_CYCLOMATIC_COEF, m as MI_LOG_VOLUME_COEF, o as HALSTEAD_KEYWORDS, p as MI_LOC_COEF, s as HALSTEAD_OPERATORS } from "./complexity-core-CYXPcTRz.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/complexity-halstead.ts
/**
* codebase.complexity Halstead metrics collection and computation.
*
* Extracted from complexity.ts to satisfy quality gate
* (max-lines-per-function: 20, max-depth: 3).
*/
function toStringSafe(value) {
	return typeof value === "string" ? value : JSON.stringify(value);
}
function addOperator(counts, op) {
	if (HALSTEAD_OPERATORS.includes(op) || HALSTEAD_KEYWORDS.includes(op)) counts.operators.set(op, (counts.operators.get(op) ?? 0) + 1);
}
function addOperand(counts, operand) {
	if (operand && ![
		"true",
		"false",
		"null",
		"undefined"
	].includes(operand)) counts.operands.set(operand, (counts.operands.get(operand) ?? 0) + 1);
}
function addCallExpressionOperands(node, counts) {
	const callee = node.callee;
	addCallExpressionCallee(callee, counts);
	for (const arg of node.arguments ?? []) {
		const argument = arg;
		if (isIdentifierNode(argument)) addOperand(counts, argument.name);
	}
}
function addCallExpressionCallee(callee, counts) {
	if (callee?.type === "Identifier" && typeof callee.name === "string") {
		addOperand(counts, callee.name);
		return;
	}
	if (callee?.type === "MemberExpression") {
		const property = callee.property;
		if (property?.type === "Identifier" && typeof property.name === "string") addOperand(counts, property.name);
	}
}
function isIdentifierNode(node) {
	return node?.type === "Identifier" && typeof node.name === "string";
}
function handleCallExpression(node, counts) {
	addCallExpressionOperands(node, counts);
}
function handleVariableDeclarator(node, counts) {
	const id = node.id;
	if (id?.type === "Identifier" && typeof id.name === "string") addOperand(counts, id.name);
}
function handleMemberExpression(node, counts) {
	const property = node.property;
	if (property?.type === "Identifier" && typeof property.name === "string") addOperand(counts, property.name);
}
function handleLiteral(node, counts) {
	addOperand(counts, node.value !== void 0 ? toStringSafe(node.value) : "<template>");
}
function halsteadHandlers() {
	return /* @__PURE__ */ new Map([
		["CallExpression", (node, c) => handleCallExpression(node, c)],
		["VariableDeclarator", (node, c) => handleVariableDeclarator(node, c)],
		["MemberExpression", (node, c) => handleMemberExpression(node, c)]
	]);
}
function visitHalstead(node, counts) {
	const n = node;
	const op = n.operator;
	if (typeof op === "string") addOperator(counts, op);
	const left = n.left;
	if (left?.type === "Identifier" && typeof left.name === "string") addOperand(counts, left.name);
	const right = n.right;
	if (right?.type === "Identifier" && typeof right.name === "string") addOperand(counts, right.name);
	const type = n.type;
	if (type === "Literal" || type === "TemplateLiteral") {
		handleLiteral(node, counts);
		return;
	}
	if (type) halsteadHandlers().get(type)?.(node, counts);
}
function walk(n, visitor) {
	if (!n || typeof n !== "object") return;
	visitor(n);
	walkChildren(n, visitor);
}
function walkChildren(obj, visitor) {
	for (const key of Object.keys(obj)) {
		const child = obj[key];
		if (child && typeof child === "object") walkAstOrArray(child, visitor);
	}
}
function walkAstOrArray(node, visitor) {
	if (Array.isArray(node)) for (const entry of node) walk(entry, visitor);
	else walk(node, visitor);
}
function collectHalstead(node, counts) {
	walk(node, (n) => visitHalstead(n, counts));
}
function computeHalstead(counts) {
	const n1 = counts.operators.size;
	const n2 = counts.operands.size;
	let N1 = 0;
	let N2 = 0;
	for (const v of counts.operators.values()) N1 += v;
	for (const v of counts.operands.values()) N2 += v;
	const vocabulary = n1 + n2;
	const length = N1 + N2;
	const volume = length * Math.log2(vocabulary);
	const difficulty = n1 / 2 * (N2 / n2);
	const effort = difficulty * volume;
	const bugs = volume / HALSTEAD_BUGS_DIVISOR;
	return {
		n1,
		n2,
		N1,
		N2,
		vocabulary,
		length,
		volume,
		difficulty,
		effort,
		bugs
	};
}
function computeMaintainabilityIndex(volume, cyclomatic, lines) {
	const lnVolume = Math.log(volume);
	const lnLoc = Math.log(lines);
	const raw = 171 - MI_LOG_VOLUME_COEF * lnVolume - MI_CYCLOMATIC_COEF * cyclomatic - MI_LOC_COEF * lnLoc;
	return Math.max(0, Math.min(100, raw));
}
export { computeMaintainabilityIndex as a, handleLiteral as c, visitHalstead as d, computeHalstead as i, handleMemberExpression as l, addOperator as n, halsteadHandlers as o, collectHalstead as r, handleCallExpression as s, addOperand as t, handleVariableDeclarator as u };
