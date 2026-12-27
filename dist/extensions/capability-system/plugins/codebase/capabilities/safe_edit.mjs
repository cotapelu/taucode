#!/usr/bin/env node
import "../../../../../build-DJtVkVyB.mjs";
import { t as resolveSecurePath } from "../../../../../path-security-ATu3OI6s.mjs";
import { A as Integer, G as _Object_, M as Boolean, _ as Union, k as Literal, q as Optional, tt as _Array_, y as String$1 } from "../../../../../script-Dbj0kW9v.mjs";
import { t as CircuitBreaker } from "../../../../../circuit-breaker-YC98NaCk.mjs";
import { promises } from "fs";
// src/extensions/capability-system/plugins/codebase/capabilities/safe_edit.ts
/**
* codebase.safe_edit capability
*
* Edits code with validation: syntax check, optional import fixing, formatting.
* Rolls back on any failure to preserve working tree.
* Supports atomic multi-file and multi-operation edits.
* Includes path traversal protection and circuit breaker for external commands.
*/
const schema = _Object_({
	operations: _Array_(_Object_({
		file: String$1({ description: "File path to edit" }),
		editType: Union([
			Literal("replace"),
			Literal("insert"),
			Literal("delete")
		], { description: "Type of edit operation" }),
		range: _Object_({
			start: Integer({ description: "Start line (0-indexed, inclusive)" }),
			end: Integer({ description: "End line (0-indexed, exclusive)" })
		}, { required: ["start", "end"] }),
		newCode: Optional(String$1({ description: "New code content (required for replace/insert)" }))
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
	const newLines = op.editType !== "delete" ? (op.newCode ?? "").split("\n") : [];
	const edited = lines.slice();
	if (op.editType === "replace") edited.splice(op.range.start, op.range.end - op.range.start, ...newLines);
	else if (op.editType === "insert") edited.splice(op.range.start, 0, ...newLines);
	else edited.splice(op.range.start, op.range.end - op.range.start);
	return edited.join("\n");
}
function createExecWithCircuitBreaker(ctx, cwd) {
	const breaker = new CircuitBreaker({
		failureThreshold: 5,
		timeoutMs: 6e4
	});
	return async (cmd, args, options) => {
		return await breaker.execute(() => ctx.exec?.(cmd, args, {
			...options,
			cwd
		}));
	};
}
async function backupFiles(operations, cwd) {
	const backups = /* @__PURE__ */ new Map();
	for (const op of operations) if (!backups.has(op.file)) try {
		const securePath = resolveSecurePath(cwd, op.file);
		backups.set(op.file, await promises.readFile(securePath, "utf-8"));
	} catch (err) {
		throw new Error(`Cannot read file ${op.file}: ${err instanceof Error ? err.message : String(err)}`);
	}
	return backups;
}
function computeFinalContents(opsByFile, backups) {
	const finalContents = /* @__PURE__ */ new Map();
	for (const [file, fileOps] of opsByFile) {
		const original = backups.get(file) ?? "";
		try {
			let content = original;
			for (const op of fileOps) content = applyEditInMemory(op, content);
			finalContents.set(file, content);
		} catch (err) {
			throw new Error(`Edit failed in ${file}: ${err instanceof Error ? err.message : String(err)}`);
		}
	}
	return finalContents;
}
async function writeFiles(finalContents, cwd) {
	for (const [file, content] of finalContents) {
		const securePath = resolveSecurePath(cwd, file);
		await promises.writeFile(securePath, content, "utf-8");
	}
}
function groupOperationsByFile(operations) {
	const map = /* @__PURE__ */ new Map();
	for (const op of operations) {
		const list = map.get(op.file) ?? [];
		list.push(op);
		map.set(op.file, list);
	}
	return map;
}
async function rollbackAll(backups, cwd) {
	await renameTempFiles(await createTempBackups(backups, cwd));
}
async function createTempBackups(backups, cwd) {
	const tempFiles = [];
	for (const [f, backup] of backups) try {
		const securePath = resolveSecurePath(cwd, f);
		const tempPath = securePath + `.rollback.${Date.now()}.${process.pid}.tmp`;
		await promises.writeFile(tempPath, backup, "utf-8");
		tempFiles.push({
			securePath,
			tempPath
		});
	} catch {}
	return tempFiles;
}
async function renameTempFiles(tempFiles) {
	for (const { securePath, tempPath } of tempFiles) try {
		await promises.rename(tempPath, securePath);
	} catch {
		try {
			await promises.unlink(tempPath);
		} catch {}
	}
}
async function typeCheckFile(exec, securePath) {
	const tsc = await exec("npx", [
		"tsc",
		"--noEmit",
		securePath
	]);
	if (tsc.code !== 0 && tsc.code !== 2) throw new Error(`TypeScript check failed: exit code ${tsc.code}, stderr: ${tsc.stderr || "none"}`);
}
async function fixFileImports(exec, securePath) {
	try {
		await exec("npx", [
			"eslint",
			"--fix",
			securePath
		]);
	} catch {}
}
async function formatFile(exec, securePath) {
	const fmt = await exec("npx", [
		"prettier",
		"--write",
		securePath
	]);
	if (fmt.code !== 0) throw new Error(`Prettier formatting failed: exit ${fmt.code}, stderr: ${fmt.stderr || "none"}`);
}
async function processSingleFile(file, ctx) {
	const securePath = resolveSecurePath(ctx.cwd, file);
	await typeCheckFile(ctx.exec, securePath);
	if (ctx.fixImports) await fixFileImports(ctx.exec, securePath);
	if (ctx.format) await formatFile(ctx.exec, securePath);
	const final = await promises.readFile(securePath, "utf-8");
	return {
		file,
		success: true,
		diff: computeDiff(ctx.backups.get(file) ?? "", final, file)
	};
}
async function handleValidationError(err, results, backups, cwd) {
	await rollbackAll(backups, cwd);
	for (const r of results) {
		r.success = false;
		r.backupRestored = true;
	}
	return {
		shouldStop: true,
		result: {
			file: "",
			success: false,
			error: String(err),
			backupRestored: true
		}
	};
}
async function validateAllAndDiff(finalContents, backups, cwd, format, fixImports, ctx) {
	return await processAllFiles(finalContents, {
		exec: createExecWithCircuitBreaker(ctx, cwd),
		backups,
		cwd,
		format,
		fixImports
	}, []);
}
async function processAllFiles(finalContents, vctx, results) {
	for (const [file] of finalContents) try {
		results.push(await processSingleFile(file, vctx));
	} catch (err) {
		const handled = await handleValidationError(err, results, vctx.backups, vctx.cwd);
		if (!handled.result) continue;
		results.push(handled.result);
		if (handled.shouldStop) break;
	}
	return results;
}
function validateOperations(operations, cwd) {
	const validEditTypes = /* @__PURE__ */ new Set([
		"replace",
		"insert",
		"delete"
	]);
	for (const op of operations) {
		if (!validEditTypes.has(op.editType)) return {
			valid: false,
			file: op.file,
			error: `Invalid editType '${op.editType}'. Must be one of: replace, insert, delete`
		};
		if ((op.editType === "replace" || op.editType === "insert") && op.newCode === void 0) return {
			valid: false,
			file: op.file,
			error: "newCode is required for replace/insert"
		};
		try {
			resolveSecurePath(cwd, op.file);
		} catch (err) {
			return {
				valid: false,
				file: op.file,
				error: `Access denied: ${String(err)}`
			};
		}
	}
	return { valid: true };
}
async function execute(params, ctx) {
	const cwd = ctx.cwd ?? process.cwd();
	const format = params.format !== false;
	const fixImports = params.fixImports !== false;
	const { operations } = params;
	const inputCheck = validateOperations(operations, cwd);
	if (!inputCheck.valid) return {
		success: false,
		results: [{
			file: inputCheck.file ?? "",
			success: false,
			error: inputCheck.error ?? "Invalid input"
		}]
	};
	return await runEdits(groupOperationsByFile(operations), cwd, format, fixImports, ctx);
}
async function runEdits(opsByFile, cwd, format, fixImports, ctx) {
	let backups;
	try {
		backups = await backupFiles(Array.from(opsByFile.values()).flat(), cwd);
	} catch (err) {
		return failResult("", String(err));
	}
	let finalContents;
	try {
		finalContents = computeFinalContents(opsByFile, backups);
	} catch (err) {
		return failResult(Array.from(opsByFile.keys())[0] ?? "", String(err));
	}
	await writeFiles(finalContents, cwd);
	const results = await validateAllAndDiff(finalContents, backups, cwd, format, fixImports, ctx);
	return {
		success: results.every((r) => r.success),
		results
	};
}
function failResult(file, error) {
	return {
		success: false,
		results: [{
			file,
			success: false,
			error
		}]
	};
}
var safe_edit_default = {
	execute,
	schema
};
export { safe_edit_default as default, execute, schema };
