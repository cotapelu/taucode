import { A as Integer, G as _Object_, M as Boolean, _ as Union, k as Literal, q as Optional, tt as _Array_, y as String } from "../../../../../script-Dbj0kW9v.mjs";
import "../../../../../build-DJtVkVyB.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/safe-edit-core.ts
/**
* codebase.safe_edit core types, schema, and diff computation.
*
* Extracted from safe_edit.ts to satisfy quality gate (max-lines: 300).
*/
const schema = _Object_({
	operations: _Array_(_Object_({
		file: String({ description: "File path to edit" }),
		editType: Union([
			Literal("replace"),
			Literal("insert"),
			Literal("delete")
		], { description: "Type of edit operation" }),
		range: _Object_({
			start: Integer({ description: "Start line (0-indexed, inclusive)" }),
			end: Integer({ description: "End line (0-indexed, exclusive)" })
		}, { required: ["start", "end"] }),
		newCode: Optional(String({ description: "New code content (required for replace/insert)" }))
	}), { description: "List of edit operations to apply atomically" }),
	format: Optional(Boolean({ description: "Run Prettier after edit (default true)" })),
	fixImports: Optional(Boolean({ description: "Attempt to fix imports automatically (default true)" }))
}, { additionalProperties: false });
function computeDiff(original, modified, file) {
	const origLines = original.split("\n");
	const modLines = modified.split("\n");
	const max = Math.max(origLines.length, modLines.length);
	let diff = `diff --git a/${file} b/${file}\n--- a/${file}\n+++ b/${file}\n`;
	for (let i = 0; i < max; i++) {
		const orig = origLines[i] ?? "";
		const mod = modLines[i] ?? "";
		if (orig !== mod) {
			if (orig) diff += `- ${orig}\n`;
			if (mod) diff += `+ ${mod}\n`;
		} else if (orig) diff += `  ${orig}\n`;
	}
	return diff;
}
function validateEditOp(op, lineCount) {
	if (op.range.start < 0 || op.range.end < op.range.start || op.range.end > lineCount) throw new Error(`Invalid range ${JSON.stringify(op.range)} for file with ${lineCount} lines`);
	if (op.editType !== "delete" && op.newCode === void 0) throw new Error(`newCode is required for editType '${op.editType}'`);
}
function applyEditInMemory(op, content) {
	const lines = content.split("\n");
	validateEditOp(op, lines.length);
	const newLines = op.editType !== "delete" ? op.newCode?.split("\n") ?? [] : [];
	const edited = lines.slice();
	if (op.editType === "replace") edited.splice(op.range.start, op.range.end - op.range.start, ...newLines);
	else if (op.editType === "insert") edited.splice(op.range.start, 0, ...newLines);
	else edited.splice(op.range.start, op.range.end - op.range.start);
	return edited.join("\n");
}
export { applyEditInMemory, computeDiff, schema, validateEditOp };
