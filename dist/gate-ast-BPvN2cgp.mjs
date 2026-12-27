// src/extensions/capability-system/plugins/codebase/capabilities/gate-ast.ts
function isObject(value) {
	return typeof value === "object" && value !== null;
}
function isAnyNode(value) {
	return isObject(value);
}
function isString(value) {
	return typeof value === "string";
}
function isBoolean(value) {
	return typeof value === "boolean";
}
function isNumber(value) {
	return typeof value === "number";
}
function walk(node, visitor, _parent) {
	if (!isAnyNode(node)) return;
	visitor(node, _parent);
	walkChildren(node, visitor, node);
}
function walkChildren(node, visitor, _parent) {
	for (const key in node) {
		const value = node[key];
		if (typeof value === "object" && value !== null) walkChildValue(value, visitor, node);
	}
}
function walkChildValue(value, visitor, parent) {
	if (Array.isArray(value)) for (const child of value) walk(child, visitor, parent);
	else walk(value, visitor, parent);
}
const DECISION_HANDLERS = {
	IfStatement: () => 1,
	ConditionalExpression: () => 1,
	SwitchStatement: (n) => Math.max(0, (n.cases ?? []).length - 1),
	ForStatement: () => 1,
	WhileStatement: () => 1,
	DoWhileStatement: () => 1,
	LogicalExpression: (n) => {
		const op = n.operator;
		if (!isString(op)) return 0;
		return op === "&&" || op === "||" ? 1 : 0;
	},
	CatchClause: () => 1
};
function countDecisions(node) {
	let count = 0;
	walk(node, (n) => {
		if (!isAnyNode(n)) return;
		const typeStr = n.type;
		if (!isString(typeStr)) return;
		const handler = DECISION_HANDLERS[typeStr];
		if (handler !== void 0) count += handler(n);
	});
	return count;
}
function collectFunctionStats(ast) {
	const funcs = [];
	walk(ast, (node) => {
		if (!isAnyNode(node)) return;
		const type = node.type;
		if (!isFunctionNode(type)) return;
		const name = deriveFunctionName(node);
		const loc = getFunctionLoc(node);
		const body = node.body;
		const complexity = 1 + countDecisions(body);
		funcs.push({
			name,
			startLine: loc.start,
			endLine: loc.end,
			complexity
		});
	});
	return funcs;
}
function isFunctionNode(type) {
	return type === "FunctionDeclaration" || type === "FunctionExpression" || type === "ArrowFunctionExpression";
}
function deriveFunctionName(node) {
	let name = "<anonymous>";
	const id = node.id;
	if (id !== void 0 && isObject(id) && isString(id.name)) return id.name;
	const parent = node.parent;
	if (parent === void 0 || !isAnyNode(parent)) return name;
	name = nameFromAssignment(parent, name);
	if (name !== "<anonymous>") return name;
	name = nameFromVariableDeclarator(parent, name);
	return name;
}
function nameFromAssignment(parent, name) {
	if (parent.type !== "AssignmentExpression") return name;
	const left = parent.left;
	if (left === void 0 || !isAnyNode(left) || left.type !== "Identifier") return name;
	return isString(left.name) ? left.name : name;
}
function nameFromVariableDeclarator(parent, name) {
	if (parent.type !== "VariableDeclarator") return name;
	const id = parent.id;
	if (id === void 0 || !isAnyNode(id) || id.type !== "Identifier") return name;
	return isString(id.name) ? id.name : name;
}
function getFunctionLoc(node) {
	const loc = node.loc;
	if (!isObject(loc)) return {
		start: 0,
		end: 0
	};
	return {
		start: loc.start !== void 0 && isNumber(loc.start.line) ? loc.start.line : 0,
		end: loc.end !== void 0 && isNumber(loc.end.line) ? loc.end.line : 0
	};
}
function collectImports(ast) {
	const imports = [];
	walk(ast, (node) => {
		if (!isAnyNode(node)) return;
		if (node.type === "ImportDeclaration") {
			const source = node.source;
			if (source !== void 0 && isObject(source) && isString(source.value)) imports.push(source.value);
		}
	});
	return imports;
}
function bodyHasCatch(node) {
	if (!isAnyNode(node) || node.type !== "FunctionDeclaration") return false;
	if (!isBoolean(node.async)) return false;
	const body = node.body;
	if (body === void 0 || !isAnyNode(body) || body.type !== "BlockStatement") return false;
	let found = false;
	walk(body, (n) => {
		if (isAnyNode(n) && n.type === "CatchClause") found = true;
	});
	return found;
}
function hasErrorHandling(ast) {
	let hasError = false;
	walk(ast, (node) => {
		if (!isAnyNode(node)) return;
		if (node.type === "TryStatement") hasError = true;
		if (bodyHasCatch(node)) hasError = true;
		if (node.type === "CallExpression" && node.callee !== void 0 && isAnyNode(node.callee)) {
			const callee = node.callee;
			if (isString(callee.name) && callee.name === "catch") hasError = true;
		}
	});
	return hasError;
}
function exportedFunctions(ast, asyncOnly) {
	const found = [];
	walk(ast, (node) => {
		if (!isAnyNode(node)) return;
		const type = node.type;
		if (!isFunctionNode(type)) return;
		const parent = node.parent;
		if (parent === void 0 || !isAnyNode(parent) || !isExported(parent)) return;
		if (asyncOnly && !isAsyncFunction(node, parent)) return;
		found.push(node);
	});
	return found;
}
function isExported(parent) {
	return parent.type === "ExportNamedDeclaration" || parent.type === "ExportDefaultDeclaration";
}
function isAsyncFunction(node, parent) {
	if (isBoolean(node.async) && node.async) return true;
	if (parent === void 0 || parent.parent === void 0 || !isAnyNode(parent.parent)) return false;
	const pAsync = parent.parent.async;
	return isBoolean(pAsync) ? pAsync : false;
}
function isParamComparison(node, params) {
	if (!isAnyNode(node)) return false;
	const test = node.test;
	if (!isAnyNode(test) || test.type !== "BinaryExpression") return false;
	const left = test.left;
	if (!isAnyNode(left)) return false;
	if (left.name === void 0 && left.type !== "Identifier") return false;
	const paramName = left.name;
	if (paramName === void 0 || paramName === "") return false;
	return isParamNameMatch(paramName, params);
}
function isParamNameMatch(paramName, params) {
	return params.some((p) => isAnyNode(p) && isString(p.name) && p.name === paramName);
}
function isSchemaValidationCall(node) {
	if (!isAnyNode(node)) return false;
	const callee = node.callee;
	if (callee === void 0 || !isAnyNode(callee)) return false;
	const name = getCalleeName(callee);
	if (name === void 0 || name === "") return false;
	if (![
		"parse",
		"validate",
		"check",
		"sanitize",
		"isValid"
	].includes(name)) return false;
	if (callee.object === void 0 || !isAnyNode(callee.object)) return false;
	return [
		"zod",
		"yup",
		"Joi"
	].includes(isString(callee.object.name) ? callee.object.name : "");
}
function getCalleeName(callee) {
	if (isString(callee.name)) return callee.name;
	if (callee.member !== void 0 && isAnyNode(callee.member) && isAnyNode(callee.member.property)) return isString(callee.member.property.name) ? callee.member.property.name : void 0;
}
function checkValidationChild(child, params, onFound) {
	if (child === void 0 || child === null || typeof child !== "object") return;
	if (Array.isArray(child)) for (const item of child) checkValidation(item, params, onFound);
	else checkValidation(child, params, onFound);
}
function checkValidation(node, params, onFound) {
	if (!isAnyNode(node)) return;
	if (node.type === "IfStatement" && isParamComparison(node, params)) onFound();
	if (node.type === "CallExpression" && isSchemaValidationCall(node)) onFound();
	for (const key in node) checkValidationChild(node[key], params, onFound);
}
function hasInputValidation(node) {
	if (!isAnyNode(node)) return false;
	if (node.type !== "FunctionDeclaration" && node.type !== "FunctionExpression" && node.type !== "ArrowFunctionExpression") return false;
	const paramsVal = node.params;
	if (!Array.isArray(paramsVal) || paramsVal.length === 0) return true;
	let hasValidation = false;
	checkValidation(node.body, paramsVal, () => {
		hasValidation = true;
	});
	return hasValidation;
}
export { collectImports as a, exportedFunctions as c, hasInputValidation as d, isParamComparison as f, collectFunctionStats as i, getFunctionLoc as l, walk as m, checkValidation as n, countDecisions as o, isSchemaValidationCall as p, checkValidationChild as r, deriveFunctionName as s, bodyHasCatch as t, hasErrorHandling as u };
