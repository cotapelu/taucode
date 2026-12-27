import { s as walk } from "./ast-helpers-t5E0BzsL.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/audit/ast-idor.ts
/** IDOR (Broken Access Control) detector. */
/** Read the `parse` off the dynamically imported parser module, if it has one. */
function parserOf(mod) {
	const parse = mod.parse ?? mod.default?.parse;
	return typeof parse === "function" ? parse : null;
}
/** Read a node's `name`, for the places that narrow on an Identifier. */
function nameOf(node) {
	const value = node?.name;
	return typeof value === "string" ? value : void 0;
}
/** Read a child node off `value`, which AST types leave untyped. */
function asNode(value) {
	return value !== null && typeof value === "object" ? value : void 0;
}
/** True when a member expression reads `req.user` or `req.userId`. */
function isReqUserMember(object, property) {
	if (object?.type !== "Identifier" || nameOf(object) !== "req") return false;
	if (property?.type !== "Identifier") return false;
	const propName = nameOf(property);
	return propName === "user" || propName === "userId";
}
/** True when a member expression reads `req.user.<anything>` (nested). */
function isReqUserProperty(object, property) {
	if (object?.type !== "MemberExpression") return false;
	if (object.object?.type !== "Identifier" || nameOf(object.object) !== "req") return false;
	if (object.property?.type !== "Identifier" || nameOf(object.property) !== "user") return false;
	return property?.type === "Identifier";
}
function isReqUserRef(node) {
	if (node?.type !== "MemberExpression") return false;
	return isReqUserMember(node.object, node.property) || isReqUserProperty(node.object, node.property);
}
/** True when the function body mentions the request object (req, ctx, request). */
function usesRequestObject(funcNode) {
	let uses = false;
	walk(funcNode, (n) => {
		const name = nameOf(n);
		if (n.type === "Identifier" && (name === "req" || name === "ctx" || name === "request")) uses = true;
	});
	return uses;
}
/** The properties of an object expression, as the property checks read them. */
function propertiesOf(node) {
	const properties = node?.properties;
	return Array.isArray(properties) ? properties : [];
}
/** True when `where.userId` inside the options argument is a req.user reference. */
function optionsWhereTiesToUser(optionsArg) {
	if (optionsArg?.type !== "ObjectExpression") return false;
	for (const prop of propertiesOf(optionsArg)) if (hasWhereUserIdReqRef(prop)) return true;
	return false;
}
function hasWhereUserIdReqRef(prop) {
	if (!isWhereProperty(prop)) return false;
	const value = asNode(prop.value);
	if (value?.type !== "ObjectExpression") return false;
	return hasUserIdReqRef(propertiesOf(value));
}
function isWhereProperty(prop) {
	return prop.type === "Property" && nameOf(prop.key) === "where";
}
function hasUserIdReqRef(properties) {
	for (const inner of properties) if (inner.type === "Property" && nameOf(inner.key) === "userId") {
		const innerValue = asNode(inner.value);
		if (innerValue && isReqUserRef(innerValue)) return true;
	}
	return false;
}
/**
* True when the first argument ties the query to the caller: a `userId` that is
* a req.user reference, or SQL that already binds the caller's id.
*/
function firstArgTiesToUser(firstArg) {
	if (firstArg?.type === "ObjectExpression") return hasUserIdProp(firstArg);
	if (isUserIdSqlLiteral(firstArg)) return true;
	return false;
}
function hasUserIdProp(firstArg) {
	for (const prop of propertiesOf(firstArg)) {
		const propValue = asNode(prop.value);
		if (prop.type === "Property" && nameOf(prop.key) === "userId" && propValue && isReqUserRef(propValue)) return true;
	}
	return false;
}
function isUserIdSqlLiteral(firstArg) {
	if (firstArg?.type !== "Literal" || typeof firstArg.value !== "string") return false;
	return firstArg.value.includes("user_id") && (firstArg.value.includes("$req") || firstArg.value.includes("?"));
}
/** True when the query call already scopes its result to the requesting user. */
function hasUserIdFilter(callNode, methodName) {
	const args = Array.isArray(callNode.arguments) ? callNode.arguments : [];
	if (methodName === "findById" || methodName === "findByPrimary") {
		const arg1 = args[1];
		return arg1 !== void 0 && optionsWhereTiesToUser(arg1);
	}
	if (args.length === 0) return false;
	const arg0 = args[0];
	if (arg0 === void 0) return false;
	return firstArgTiesToUser(arg0);
}
/** Data-access method names whose result must be scoped to the caller. */
const DATA_ACCESS_METHODS = [
	"findById",
	"findOne",
	"find",
	"query",
	"select",
	"findByPrimary"
];
/** Method name of a data-access call. */
function idorMethodName(node) {
	const callee = node.callee;
	if (callee?.type === "MemberExpression") {
		const property = callee.property;
		return property?.type === "Identifier" ? nameOf(property) ?? null : null;
	}
	return nameOf(node) ?? null;
}
/** Every handler-shaped function in the file. */
function collectFunctions(ast) {
	const functions = [];
	walk(ast, (node) => {
		const isVarFn = node.type === "VariableDeclarator" && node.init?.type === "FunctionExpression";
		if (node.type === "FunctionDeclaration" || isVarFn || node.type === "ArrowFunctionExpression") functions.push(node);
	});
	return functions;
}
/** The first data-access call inside one handler that is not scoped to the caller. */
function unguardedAccessIn(funcNode) {
	let localFound = null;
	walk(funcNode, (n) => {
		if (localFound || n.type !== "CallExpression") return;
		const methodName = idorMethodName(n);
		if (!methodName || !DATA_ACCESS_METHODS.includes(methodName)) return;
		if (!hasUserIdFilter(n, methodName)) localFound = n;
	});
	return localFound;
}
/** Find the first unguarded data access in a function, or null. */
function findUnguardedAccess(func) {
	const unguarded = unguardedAccessIn(func);
	if (!unguarded) return null;
	const start = unguarded.loc?.start;
	return {
		line: start?.line ?? 0,
		column: start?.column ?? 0
	};
}
async function detectIDOR(content) {
	const parse = parserOf(await import("@typescript-eslint/parser"));
	if (parse === null) return null;
	try {
		const ast = parse(content, {
			sourceType: "module",
			ecmaVersion: "latest",
			ts: true,
			jsx: true,
			errorOnUnknownVersion: false
		});
		for (const func of collectFunctions(ast)) {
			if (!usesRequestObject(func)) continue;
			const result = findUnguardedAccess(func);
			if (result) return result;
		}
	} catch {}
	return null;
}
export { hasUserIdFilter as a, optionsWhereTiesToUser as c, firstArgTiesToUser as i, collectFunctions as n, idorMethodName as o, detectIDOR as r, isReqUserRef as s, DATA_ACCESS_METHODS as t };
