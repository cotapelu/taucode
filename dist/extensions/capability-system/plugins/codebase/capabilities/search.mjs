#!/usr/bin/env node
import { A as Integer, G as _Object_, M as Boolean, q as Optional, y as String } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
import { extname, join, relative } from "path";
import { promises } from "fs";
// src/extensions/capability-system/plugins/codebase/capabilities/search.ts
/**
* codebase.search capability
*
* Searches code files for a query string (case-sensitive or insensitive).
* Returns matching lines with file path, line number, column, and snippet.
*/
const CODE_EXTENSIONS = [
	".ts",
	".tsx",
	".js",
	".jsx",
	".json",
	".md"
];
const MAX_SNIPPET_LENGTH = 120;
const MAX_SEARCH_RESULTS = 50;
const schema = _Object_({
	query: String({ description: "Search query (plain text)" }),
	filePattern: Optional(String({ description: "Optional file extension filter (e.g., '.ts') or partial path" })),
	maxResults: Optional(Integer({ description: "Maximum results to return (default 50)" })),
	caseSensitive: Optional(Boolean({ description: "Case-sensitive search (default false)" }))
}, { additionalProperties: false });
async function walkDir(dir, callback) {
	const entries = await promises.readdir(dir, { withFileTypes: true });
	for (const entry of entries) {
		if (entry.name === "node_modules" || entry.name === "dist" || entry.name === ".git" || entry.name === "coverage" || entry.name === ".next") continue;
		const full = join(dir, entry.name);
		if (entry.isDirectory()) await walkDir(full, callback);
		else if (entry.isFile()) await callback(full);
	}
}
function shouldProcess(ext, filePath, filePattern) {
	if (!CODE_EXTENSIONS.includes(ext)) return false;
	if (!filePattern) return true;
	if (filePattern.includes(ext)) return true;
	if (filePath.toLowerCase().includes(filePattern.toLowerCase())) return true;
	if (filePattern.startsWith(".") && ext === filePattern.toLowerCase()) return true;
	return false;
}
async function scanAndCollect(filePath, cwd, query, caseSensitive, matches, maxResults) {
	if (matches.length >= maxResults) return true;
	return processLines(await promises.readFile(filePath, "utf-8"), cwd, filePath, query, caseSensitive, matches, maxResults);
}
function processLines(content, cwd, filePath, query, caseSensitive, matches, maxResults) {
	const lines = content.split("\n");
	const q = caseSensitive ? query : query.toLowerCase();
	for (let i = 0; i < lines.length; i++) {
		if (matches.length >= maxResults) return true;
		const line = lines[i] ?? "";
		const idx = (caseSensitive ? line : line.toLowerCase()).indexOf(q);
		if (idx !== -1) {
			const relPath = relative(cwd, filePath);
			matches.push({
				file: relPath,
				line: i + 1,
				column: idx + 1,
				text: line.trim().substring(0, MAX_SNIPPET_LENGTH)
			});
		}
	}
	return matches.length >= maxResults;
}
async function handleFile(filePath, ctx) {
	if (ctx.matches.length >= ctx.maxResults) return;
	if (!shouldProcess(extname(filePath).toLowerCase(), filePath, ctx.filePattern)) return;
	await scanAndCollect(filePath, ctx.cwd, ctx.query, ctx.caseSensitive, ctx.matches, ctx.maxResults);
}
function formatSearchOutput(matches, query) {
	return matches.length === 0 ? `No matches for "${query}"` : matches.map((m) => `${m.file}:${m.line}:${m.column}: ${m.text}`).join("\n");
}
async function execute(params, ctx) {
	const prepared = validateAndPrepare(params, ctx);
	if (prepared.isError) return prepared;
	const { cwd, query, maxResults, caseSensitive, filePattern } = prepared;
	const matches = [];
	const context = {
		cwd,
		query,
		maxResults,
		caseSensitive,
		filePattern,
		matches
	};
	try {
		await walkDir(cwd, async (fp) => {
			if (matches.length >= maxResults) return;
			await handleFile(fp, context);
		});
	} catch {}
	return formatSearchResult(matches, query);
}
/** Validate input and prepare search configuration. Returns error if query missing. */
function validateAndPrepare(params, ctx) {
	const cwd = ctx.cwd ?? process.cwd();
	const query = params.query;
	if (query === void 0 || query === "") return {
		isError: true,
		content: [{
			type: "text",
			text: "Query is required"
		}]
	};
	return {
		cwd,
		query,
		maxResults: params.maxResults ?? MAX_SEARCH_RESULTS,
		caseSensitive: params.caseSensitive ?? false,
		filePattern: params.filePattern?.toLowerCase()
	};
}
/** Format matches into final response object. */
function formatSearchResult(matches, query) {
	return {
		content: [{
			type: "text",
			text: formatSearchOutput(matches, query)
		}],
		details: {
			matches,
			total: matches.length,
			query
		},
		isError: false
	};
}
var search_default = {
	execute,
	schema
};
export { search_default as default, execute, schema };
