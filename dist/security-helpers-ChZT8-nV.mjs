// src/extensions/capability-system/plugins/codebase/capabilities/audit/security-helpers.ts
/** Security Audit helper functions. */
/** True when any token appears in a file's content. */
function containsAny(content, tokens) {
	return tokens.some((token) => content.includes(token));
}
/** True when a file looks like an HTTP server/handler. */
function isWebServerFile(content) {
	return content.includes("req, res") || content.includes("req, res, next") || content.includes("app.get(") || content.includes("app.post(") || content.includes("router.get(") || content.includes("router.post(") || content.includes("res.send(") || content.includes("res.json(") || content.includes("express()") || content.includes("fastify()");
}
export { isWebServerFile as n, containsAny as t };
