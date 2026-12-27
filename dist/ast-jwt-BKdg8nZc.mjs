import { a as locationOf, s as walk, t as calleeMethodName } from "./ast-helpers-t5E0BzsL.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/audit/ast-jwt.ts
/** JWT verification detector. */
/** Symmetric algorithms the v2 gate rejects for signing. */
const HMAC_ALGORITHMS = [
	"HS256",
	"HS384",
	"HS512"
];
/** The names the jwt library is imported under. */
const JWT_NAMES = ["jwt", "JWT"];
/** True when an Identifier node names the jwt library. */
function isJwtName(node) {
	return node?.type === "Identifier" && typeof node.name === "string" && JWT_NAMES.includes(node.name);
}
/** True when a CallExpression targets the official jwt object. */
function isJwtCall(node) {
	const callee = node.callee;
	if (callee?.type !== "MemberExpression") return isJwtName(callee);
	return isJwtName(callee.object) || isJwtName(callee.property);
}
/** True when a jwt.sign options argument names a symmetric algorithm. */
function signsWithHmac(optionsArg) {
	if (!optionsArg) return false;
	if (optionsArg.type === "Literal" && typeof optionsArg.value === "string" && HMAC_ALGORITHMS.includes(optionsArg.value)) return true;
	return hasHmacAlgorithmProperty(optionsArg);
}
function hasHmacAlgorithmProperty(optionsArg) {
	if (optionsArg?.type !== "ObjectExpression") return false;
	for (const prop of optionsArg.properties ?? []) if (isHmacAlgorithmProp(prop)) return true;
	return false;
}
function isHmacAlgorithmProp(prop) {
	if (prop.type !== "Property") return false;
	if (prop.key?.name !== "algorithm") return false;
	const value = prop.value;
	return value?.type === "Literal" && typeof value.value === "string" && HMAC_ALGORITHMS.includes(value.value);
}
/** Find the `algorithms` property value in an options object expression, or null. */
function findAlgorithmsProperty(optionsArg) {
	if (optionsArg?.type !== "ObjectExpression") return void 0;
	for (const prop of optionsArg.properties ?? []) {
		const p = prop;
		if (p.key?.name === "algorithms") return p.value;
	}
}
/** The `algorithms` array elements of a jwt options argument, or [] when absent. */
function declaredAlgorithms(optionsArg) {
	const found = findAlgorithmsProperty(optionsArg);
	if (!found) return [];
	if (found.type === "ArrayExpression") return (found["elements"] ?? []).filter((el) => el !== void 0);
	return [found];
}
/** True when one of the declared algorithm literals equals `value`. */
function declaresAlgorithm(algorithms, value) {
	return algorithms.some((el) => el.type === "Literal" && el.value === value);
}
/** Read the `parse` off the dynamically imported parser module, if it has one. */
function parserOf(mod) {
	const parse = mod.parse ?? mod.default?.parse;
	return typeof parse === "function" ? parse : null;
}
/** Find all `jwt.*` calls in the AST. */
function findJwtCalls(ast) {
	const calls = [];
	walk(ast, (node) => {
		if (node.type === "CallExpression" && isJwtCall(node)) calls.push(node);
	});
	return calls;
}
/** Find the first jwt.sign call using a symmetric (HMAC) algorithm, or null. */
function findHmacSignCall(jwtCalls) {
	for (const node of jwtCalls) {
		if (calleeMethodName(node) !== "sign") continue;
		if (signsWithHmac((Array.isArray(node.arguments) ? node.arguments : [])[2])) return node;
	}
	return null;
}
/** Check whether any jwt.verify call declares RS256 in its algorithms. */
const JWT_ARG_INDEX_ALGORITHMS = 3;
function hasProperRs256Verify(jwtCalls) {
	for (const node of jwtCalls) {
		if (calleeMethodName(node) !== "verify") continue;
		const args = Array.isArray(node.arguments) ? node.arguments : [];
		if (args.length >= JWT_ARG_INDEX_ALGORITHMS) {
			const arg2 = args[2];
			if (arg2 !== void 0 && declaresAlgorithm(declaredAlgorithms(arg2), "RS256")) return true;
		}
	}
	return false;
}
/** Find the first jwt.sign/.verify/.decode call, or null. */
function findFirstJwtMethodCall(jwtCalls) {
	for (const node of jwtCalls) {
		const m = calleeMethodName(node);
		if (m === "sign" || m === "verify" || m === "decode") return node;
	}
	return null;
}
/** Find the first jwt.decode call, or null. */
function findFirstJwtDecodeCall(jwtCalls) {
	for (const node of jwtCalls) if (calleeMethodName(node) === "decode") return node;
	return null;
}
/** Detect JWT verification issues: sign with HS256, missing verify with RS256, and use of decode. */
async function detectJwtVerification(content) {
	try {
		const parse = parserOf(await import("@typescript-eslint/parser"));
		if (parse === null) return null;
		const jwtCalls = findJwtCalls(parse(content, {
			sourceType: "module",
			ecmaVersion: "latest",
			ts: true,
			jsx: true,
			errorOnUnknownVersion: false
		}));
		if (jwtCalls.length === 0) return null;
		const hmacSign = findHmacSignCall(jwtCalls);
		if (hmacSign) return locationOf(hmacSign);
		if (!hasProperRs256Verify(jwtCalls)) {
			const decode = findFirstJwtDecodeCall(jwtCalls);
			if (decode) return locationOf(decode);
			const first = findFirstJwtMethodCall(jwtCalls);
			if (first) return locationOf(first);
		}
		return null;
	} catch {
		return null;
	}
}
/** Find the first jwt.* call in the AST, or null. */
function findJwtCall(ast) {
	return findJwtCalls(ast)[0] ?? null;
}
export { signsWithHmac as a, findJwtCall as i, declaresAlgorithm as n, detectJwtVerification as r, declaredAlgorithms as t };
