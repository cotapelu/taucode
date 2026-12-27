// src/extensions/capability-system/plugins/codebase/capabilities/complexity-walker.ts
function walk(node, visitor, parent) {
	if (!node || typeof node !== "object") return;
	visitor(node, parent);
	walkChildren(node, visitor);
}
function walkChildren(obj, visitor) {
	for (const key of Object.keys(obj)) {
		const child = obj[key];
		if (!child || typeof child !== "object") continue;
		if (Array.isArray(child)) for (const entry of child) walk(entry, visitor);
		else walk(child, visitor);
	}
}
const DECISION_HANDLERS = {
	IfStatement: () => 1,
	ConditionalExpression: () => 1,
	SwitchStatement: (n) => Math.max(0, (n["cases"] ?? []).length - 1),
	ForStatement: () => 1,
	WhileStatement: () => 1,
	DoWhileStatement: () => 1,
	LogicalExpression: (n) => {
		const op = n.operator;
		return op === "&&" || op === "||" ? 1 : 0;
	},
	CatchClause: () => 1,
	FunctionExpression: handleFunctionDecision,
	ArrowFunctionExpression: handleFunctionDecision,
	FunctionDeclaration: handleFunctionDecision
};
function handleFunctionDecision(node) {
	const body = node.body;
	if (body) return countDecisions(body);
	return 0;
}
function countForNode(node) {
	const handler = DECISION_HANDLERS[node.type];
	return handler ? handler(node) : 0;
}
function countDecisions(node) {
	let count = 0;
	walk(node, (n) => {
		count += countForNode(n);
	});
	return count;
}
export { countForNode as n, walk as r, countDecisions as t };
