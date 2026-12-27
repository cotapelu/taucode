import { G as _Object_, M as Boolean, S as Number, U as Unknown, _ as Union, k as Literal, l as Record, q as Optional, y as String$1 } from "../../../../script-Dbj0kW9v.mjs";
import "../../../../build-DJtVkVyB.mjs";
// src/extensions/capability-system/plugins/http/request.ts
function parseBody(body, headers) {
	if (body === null || body === void 0) return {
		body: void 0,
		contentType: void 0
	};
	if (typeof body === "string") return {
		body,
		contentType: headers["content-type"]
	};
	return {
		body: JSON.stringify(body),
		contentType: "application/json"
	};
}
function parseResponse(response) {
	const isJson = (response.headers.get("content-type") ?? "").includes("application/json");
	return response.text().then((text) => {
		const data = parseResponseBody(text, isJson);
		return buildHttpResponse(response, extractHeaders(response.headers), data);
	});
}
function parseResponseBody(text, isJson) {
	if (!isJson || text === "") return text;
	try {
		return JSON.parse(text);
	} catch {
		return text;
	}
}
function extractHeaders(headers) {
	const result = {};
	for (const [key, value] of headers.entries()) result[key] = value;
	return result;
}
function buildHttpResponse(response, headers, data) {
	return {
		status: response.status,
		statusText: response.statusText,
		headers,
		data,
		url: response.url,
		durationMs: 0
	};
}
const schema = _Object_({
	url: String$1({ description: "URL to request" }),
	method: Optional(Union([
		Literal("GET"),
		Literal("POST"),
		Literal("PUT"),
		Literal("DELETE"),
		Literal("PATCH"),
		Literal("HEAD"),
		Literal("OPTIONS")
	])),
	headers: Optional(Record(String$1(), String$1())),
	body: Optional(Union([String$1(), Record(String$1(), Unknown())])),
	timeout: Optional(Number()),
	followRedirects: Optional(Boolean()),
	validateStatus: Optional(Boolean())
}, { additionalProperties: false });
async function execute(params, ctx) {
	const startTime = Date.now();
	try {
		const response = await (ctx.fetch ?? ((url, init) => globalThis.fetch(url, init)))(params.url, buildInit(params));
		const httpResponse = await parseResponse(response);
		httpResponse.durationMs = Date.now() - startTime;
		return buildHttpResult(httpResponse, !response.ok);
	} catch (error) {
		return buildHttpError(error);
	}
}
function buildHttpResult(httpResponse, isError) {
	return {
		content: [{
			type: "text",
			text: JSON.stringify(httpResponse, null, 2)
		}],
		details: httpResponse,
		isError
	};
}
function buildHttpError(error) {
	const msg = error instanceof Error ? error.message : String(error);
	return {
		content: [{
			type: "text",
			text: `❌ HTTP request failed: ${msg}`
		}],
		isError: true,
		details: { error: msg }
	};
}
function buildInit(params) {
	const headers = { ...params.headers };
	const init = { method: params.method ?? "GET" };
	if (params.headers !== void 0) init.headers = headers;
	if (params.body !== void 0) {
		const { body, contentType } = parseBody(params.body, params.headers ?? {});
		if (body !== void 0) init.body = body;
		if (contentType !== void 0) {
			headers["content-type"] = contentType;
			init.headers = headers;
		}
	}
	if (params.timeout !== void 0) {
		const controller = new AbortController();
		setTimeout(() => controller.abort(), params.timeout);
		init.signal = controller.signal;
	}
	return init;
}
var request_default = {
	execute,
	schema
};
export { request_default as default, execute, schema };
