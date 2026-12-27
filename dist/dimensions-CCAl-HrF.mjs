import "./dimension-security--7dtr5bb.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/audit/dimensions.ts
function auditE2EFlow(files) {
	const issues = [];
	for (const file of files) if (file.includes("route") || file.includes("controller") || file.includes("handler")) {}
	return issues;
}
/** Determine if a file is likely an HTTP server/handler (Express, Fastify, etc.) */
function isWebServerFile(content) {
	return content.includes("req, res") || content.includes("req, res, next") || content.includes("app.get(") || content.includes("app.post(") || content.includes("router.get(") || content.includes("router.post(") || content.includes("res.send(") || content.includes("res.json(") || content.includes("express()") || content.includes("fastify()");
}
export { isWebServerFile as n, auditE2EFlow as t };
