import { i as isStringLiteral, n as detectFirst, r as isDynamicString, t as calleeMethodName } from "./ast-helpers-t5E0BzsL.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/audit/ast-sql.ts
/** Query methods whose first argument is the SQL that must never be built. */
const QUERY_METHODS = [
	"query",
	"execute",
	"raw",
	"exec",
	"selection",
	"find",
	"findOne",
	"findAll",
	"update",
	"delete",
	"insert"
];
/**
* Detect SQL injection: a query method whose first argument is built from
* fragments. A static string literal is the only safe shape.
*/
async function detectSqlInjection(content) {
	return await detectFirst(content, (node) => {
		if (node.type !== "CallExpression") return false;
		const methodName = calleeMethodName(node);
		if (methodName === null || methodName === "" || !QUERY_METHODS.includes(methodName)) return false;
		const firstArg = node.arguments?.[0];
		if (firstArg === void 0) return false;
		if (isStringLiteral(firstArg)) return false;
		return isDynamicString(firstArg);
	});
}
export { detectSqlInjection as t };
