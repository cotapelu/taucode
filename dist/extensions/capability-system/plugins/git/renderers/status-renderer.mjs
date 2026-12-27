#!/usr/bin/env node
import { Text } from "@earendil-works/pi-tui";
// src/extensions/capability-system/plugins/git/renderers/status-renderer.ts
/**
* Git Status Renderer
*/
function renderError(result, theme) {
	return new Text(theme.fg("error", result.details.error ?? "Unknown error"), 0, 0);
}
function renderBranch(branch, theme) {
	return `Branch: ${theme.fg("muted", branch ?? "unknown")}`;
}
function renderCategory(label, files, emptyStyle, itemStyle, itemIcon, theme, _options) {
	return [`${label}: ${theme.fg(files.length > 0 ? emptyStyle : "text", `${files.length}`)}`, ...files.length > 0 ? files.map((f) => `  ${theme.fg(itemStyle, itemIcon)} ${f}`) : []];
}
function renderResult(result, _options, theme) {
	if (result.isError) return renderError(result, theme);
	const { branch, staged = [], unstaged = [], untracked = [] } = result.details ?? {};
	const lines = [
		theme.fg("accent", "📋 Git Status").bold(),
		"",
		renderBranch(branch, theme),
		...renderCategory("Staged", staged, "success", "success", "✓", theme),
		...renderCategory("Unstaged", unstaged, "warning", "warning", "✗", theme),
		...renderCategory("Untracked", untracked, "dim", "dim", "?", theme)
	].filter(Boolean);
	return new Text(lines.join("\n"), 0, 0);
}
var status_renderer_default = { renderResult };
export { status_renderer_default as default, renderResult };
