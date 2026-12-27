#!/usr/bin/env node
import { A as Integer, G as _Object_, _ as Union, k as Literal, q as Optional } from "../../../../script-Dbj0kW9v.mjs";
import "../../../../build-DJtVkVyB.mjs";
import { t as Mutex } from "../../../../mutex-CRsq_U_h.mjs";
import { join } from "path";
import { promises } from "fs";
import { Text } from "@earendil-works/pi-tui";
// src/extensions/master-tool/commands/demo/counter.ts
/**
* Demo Counter Command - Minimal Stateful Example
*
* Demonstrates simplest stateful command with:
* - In-memory counter (persisted to file)
* - Auto-restore, auto-save
* - Mutex safety
* - Custom renderer
*
* Category: demo
*/
var CounterState = class CounterState {
	count = 0;
	mutex = new Mutex();
	_dirty = false;
	get isDirty() {
		return this._dirty;
	}
	set isDirty(val) {
		this._dirty = val;
	}
	markDirty() {
		this._dirty = true;
	}
	markClean() {
		this._dirty = false;
	}
	async increment(delta = 1) {
		const release = await this.mutex.lock();
		try {
			this.count += delta;
			this.markDirty();
			return this.count;
		} finally {
			release();
		}
	}
	async reset() {
		const release = await this.mutex.lock();
		try {
			this.count = 0;
			this.markDirty();
		} finally {
			release();
		}
	}
	getSnapshot() {
		return { count: this.count };
	}
	static getPersistencePath(ctx, commandName) {
		return join(ctx.cwd, ".piclaw", "demo", `${commandName}.json`);
	}
	async load(ctx) {
		const filePath = CounterState.getPersistencePath(ctx, "demo.counter");
		try {
			const content = await promises.readFile(filePath, "utf-8");
			const data = JSON.parse(content);
			this.count = data.count ?? 0;
			this.markClean();
			return true;
		} catch {
			this.count = 0;
			this.markClean();
			return false;
		}
	}
	async save(ctx) {
		if (!this.isDirty) return;
		const filePath = CounterState.getPersistencePath(ctx, "demo.counter");
		const dir = join(ctx.cwd, ".piclaw", "demo");
		const release = await this.mutex.lock();
		try {
			await promises.mkdir(dir, { recursive: true });
			const tempPath = filePath + `.tmp.${Date.now()}.${process.pid}.json`;
			await promises.writeFile(tempPath, JSON.stringify(this.getSnapshot(), null, 2));
			await promises.rename(tempPath, filePath);
			this.markClean();
		} finally {
			release();
		}
	}
};
const metadata = {
	name: "demo.counter",
	category: "demo",
	description: "Simple counter with persistence - stateful command example",
	longDescription: `
Increments a counter and persists to .piclaw/demo/demo.counter.json.
Shows how to implement stateful command with:
- StateClass (CounterState)
- Mutex safety
- Auto-restore from file
- Auto-save on dirty
- Custom renderer
  `.trim(),
	examples: [
		"master_tool({ command: 'demo.counter', args: { action: 'inc' } })",
		"master_tool({ command: 'demo.counter', args: { action: 'get' } })",
		"master_tool({ command: 'demo.counter', args: { action: 'reset' } })"
	],
	tags: [
		"demo",
		"stateful",
		"example"
	],
	permissions: ["fs:write"],
	experimental: false
};
const schema = _Object_({
	action: Union([
		Literal("inc"),
		Literal("get"),
		Literal("reset")
	], { description: "Action to perform" }),
	delta: Optional(Integer({ description: "Increment amount (default: 1)" }))
}, { additionalProperties: false });
async function handleInc(state, args) {
	const delta = args.delta ?? 1;
	const newValue = await state.increment(delta);
	return {
		code: 0,
		stdout: `🔢 Counter: ${newValue} (added ${delta})`,
		stderr: "",
		data: {
			action: "inc",
			value: newValue,
			delta
		}
	};
}
function handleGet(state, _args) {
	const current = state.count;
	return Promise.resolve({
		code: 0,
		stdout: `🔢 Counter: ${current}`,
		stderr: "",
		data: {
			action: "get",
			value: current
		}
	});
}
async function handleReset(state) {
	await state.reset();
	return {
		code: 0,
		stdout: "✅ Counter reset to 0",
		stderr: "",
		data: {
			action: "reset",
			value: 0
		}
	};
}
async function execute(args, _cwd, signal, ctx) {
	const state = ctx?.commandState;
	if (!state) return buildStateMissingResult();
	if (signal?.aborted) return buildCancelledResult();
	try {
		return await dispatchAction(state, args);
	} catch (error) {
		return buildErrorResult(error instanceof Error ? error.message : String(error));
	}
}
function buildStateMissingResult() {
	return {
		code: 1,
		stdout: "",
		stderr: "State not initialized. This command requires stateful support.",
		data: { error: "state_missing" }
	};
}
function buildCancelledResult() {
	return {
		code: 1,
		stdout: "",
		stderr: "Cancelled",
		data: { error: "cancelled" }
	};
}
function buildErrorResult(message) {
	return {
		code: 1,
		stdout: "",
		stderr: `Error: ${message}`,
		data: { error: message }
	};
}
async function dispatchAction(state, args) {
	switch (args.action) {
		case "inc": return await handleInc(state, args);
		case "get": return await handleGet(state, args);
		case "reset": return await handleReset(state);
		default: return buildUnknownActionResult(args.action);
	}
}
function buildUnknownActionResult(action) {
	return {
		code: 1,
		stdout: "",
		stderr: `Unknown action: ${action}`,
		data: { error: "unknown_action" }
	};
}
function renderInc(data, theme) {
	const lines = [
		theme.fg("success", "✅ Incremented"),
		`Counter value: ${theme.fg("accent", String(data.value ?? 0))}`,
		`Added: ${theme.fg("accent", String(data.delta ?? 0))}`
	];
	return new Text(lines.join("\n"));
}
function renderGet(data, theme) {
	const lines = [theme.fg("accent", "📊 Counter Value"), theme.fg("accent", `   ${data.value ?? 0}`)];
	return new Text(lines.join("\n"));
}
function renderReset(theme) {
	const lines = [theme.fg("warning", "🔄 Reset"), "Counter set to 0"];
	return new Text(lines.join("\n"));
}
function renderResult(result, _options, theme) {
	if (result.code !== 0) return new Text(theme.fg("error", `❌ ${result.stderr}`));
	const data = result.data;
	if (!data) return new Text(theme.fg("text", result.stdout));
	switch (data.action) {
		case "inc": return renderInc(data, theme);
		case "get": return renderGet(data, theme);
		case "reset": return renderReset(theme);
		default: return new Text(theme.fg("text", result.stdout));
	}
}
const StateClass = CounterState;
const getPersistencePath = (ctx, commandName) => CounterState.getPersistencePath(ctx, commandName);
var counter_default = {
	metadata,
	schema,
	execute,
	renderResult,
	StateClass,
	getPersistencePath
};
export { CounterState, StateClass, counter_default as default, execute, getPersistencePath, metadata, renderResult, schema };
