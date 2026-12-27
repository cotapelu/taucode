#!/usr/bin/env node
import { A as Integer, G as _Object_, _ as Union, k as Literal, q as Optional, y as String$1 } from "../../../../script-Dbj0kW9v.mjs";
import "../../../../build-DJtVkVyB.mjs";
import { t as Mutex } from "../../../../mutex-CRsq_U_h.mjs";
import { dirname, join } from "path";
import { promises } from "fs";
import { Text } from "@earendil-works/pi-tui";
// src/extensions/master-tool/commands/todo/manage.ts
/**
* Todo Manager Command - Stateful Example
*
* Demonstrates full stateful command capabilities:
* - State class with mutex
* - File persistence (.piclaw/commands/todo.manage.json)
* - Auto-restore from session/file
* - Auto-save on dirty
* - Custom renderer
*
* Category: productivity
*/
const MAX_RECENT_TASKS = 10;
var TodoState = class TodoState {
	_tasks = [];
	_nextId = 1;
	mutex = new Mutex();
	_dirty = false;
	_listeners = /* @__PURE__ */ new Set();
	get tasks() {
		return this._tasks;
	}
	get isDirty() {
		return this._dirty;
	}
	set isDirty(val) {
		this._dirty = val;
	}
	markDirty() {
		this._dirty = true;
		this.notify();
	}
	markClean() {
		this._dirty = false;
	}
	subscribe(listener) {
		this._listeners.add(listener);
		return () => this._listeners.delete(listener);
	}
	notify() {
		for (const l of this._listeners) l();
	}
	async add(content) {
		const release = await this.mutex.lock();
		try {
			const item = {
				id: this._nextId++,
				content,
				done: false,
				createdAt: Date.now()
			};
			this._tasks.push(item);
			this.markDirty();
			return item;
		} finally {
			release();
		}
	}
	async toggle(id) {
		const release = await this.mutex.lock();
		try {
			const task = this._tasks.find((t) => t.id === id);
			if (!task) return false;
			task.done = !task.done;
			this.markDirty();
			return true;
		} finally {
			release();
		}
	}
	async remove(id) {
		const release = await this.mutex.lock();
		try {
			const idx = this._tasks.findIndex((t) => t.id === id);
			if (idx === -1) return false;
			this._tasks.splice(idx, 1);
			this.markDirty();
			return true;
		} finally {
			release();
		}
	}
	getSnapshot() {
		return {
			tasks: this._tasks.map((t) => ({ ...t })),
			nextId: this._nextId
		};
	}
	async load(ctx) {
		const filePath = TodoState.getPersistencePath(ctx, "todo.manage");
		try {
			const content = await promises.readFile(filePath, "utf-8");
			const data = JSON.parse(content);
			await this.restoreFromData(data);
			return true;
		} catch {
			this.resetToFreshState();
			return false;
		}
	}
	async restoreFromData(data) {
		const release = await this.mutex.lock();
		try {
			this._tasks = data.tasks?.map((t) => ({
				...t,
				createdAt: t.createdAt ?? Date.now()
			})) ?? [];
			this._nextId = data.nextId ?? 1;
			this.markClean();
			this.notify();
		} finally {
			release();
		}
	}
	resetToFreshState() {
		this._tasks = [];
		this._nextId = 1;
		this.markClean();
	}
	async save(ctx) {
		if (!this.isDirty) return;
		const filePath = TodoState.getPersistencePath(ctx, "todo.manage");
		const dir = dirname(filePath);
		const release = await this.mutex.lock();
		try {
			await promises.mkdir(dir, { recursive: true });
			const snapshot = this.getSnapshot();
			const tempPath = filePath + `.tmp.${Date.now()}.${process.pid}.json`;
			await promises.writeFile(tempPath, JSON.stringify(snapshot, null, 2));
			await promises.rename(tempPath, filePath);
			this.markClean();
		} finally {
			release();
		}
	}
	static getPersistencePath(ctx, commandName) {
		return join(ctx.cwd, ".piclaw", "commands", `${commandName}.json`);
	}
};
const metadata = {
	name: "todo.manage",
	category: "productivity",
	description: "Manage todo list with persistence, mutex safety, and custom UI",
	longDescription: `
Full-featured todo manager with:
- Add, toggle, remove tasks
- Automatic persistence to .piclaw/commands/todo.manage.json
- Mutex-safe concurrent access
- Session restore
- Auto-save on changes
- Beautiful TUI renderer
  `.trim(),
	examples: [
		"master_tool({ command: 'todo.manage', args: { action: 'add', content: 'Buy milk' } })",
		"master_tool({ command: 'todo.manage', args: { action: 'list' } })",
		"master_tool({ command: 'todo.manage', args: { action: 'toggle', id: 1 } })",
		"master_tool({ command: 'todo.manage', args: { action: 'remove', id: 2 } })"
	],
	tags: [
		"productivity",
		"stateful",
		"example"
	],
	permissions: ["fs:write"],
	experimental: false
};
const schema = _Object_({
	action: Union([
		Literal("add"),
		Literal("list"),
		Literal("toggle"),
		Literal("remove")
	], { description: "Action to perform" }),
	content: Optional(String$1({ description: "Task content (required for add)" })),
	id: Optional(Integer({ description: "Task ID (required for toggle/remove)" }))
}, { additionalProperties: false });
async function handleAdd(state, args) {
	if (!args.content) return {
		code: 1,
		stdout: "",
		stderr: "content required for add action",
		data: { error: "validation" }
	};
	const item = await state.add(args.content);
	return {
		code: 0,
		stdout: `✅ Added task #${item.id}: ${item.content}`,
		stderr: "",
		data: {
			action: "add",
			item
		}
	};
}
function handleList(state) {
	const tasks = state.tasks;
	const pending = tasks.filter((t) => !t.done).length;
	const done = tasks.filter((t) => t.done).length;
	let output = `📝 Todo List\n\n`;
	output += `Total: ${tasks.length} (${done} done, ${pending} pending)\n\n`;
	if (tasks.length === 0) output += "No tasks. Add one with action='add'.\\n";
	else for (const task of tasks) {
		const icon = task.done ? "✅" : "⏳";
		output += `${icon} [${task.id}] ${task.content}\\n`;
	}
	return Promise.resolve({
		code: 0,
		stdout: output.trim(),
		stderr: "",
		data: {
			action: "list",
			tasks,
			stats: {
				total: tasks.length,
				done,
				pending
			}
		}
	});
}
async function handleToggle(state, args) {
	if (args.id === void 0) return {
		code: 1,
		stdout: "",
		stderr: "id required for toggle action",
		data: { error: "validation" }
	};
	if (!await state.toggle(args.id)) return {
		code: 1,
		stdout: "",
		stderr: `Task #${args.id} not found`,
		data: { error: "not_found" }
	};
	const taskAfter = state.tasks.find((t) => t.id === args.id);
	if (!taskAfter) return {
		code: 1,
		stdout: "",
		stderr: `Task #${args.id} not found`,
		data: { error: "not_found" }
	};
	return {
		code: 0,
		stdout: `✅ Toggled task #${args.id}: ${taskAfter.done ? "done" : "pending"}`,
		stderr: "",
		data: {
			action: "toggle",
			id: args.id,
			done: taskAfter.done
		}
	};
}
async function handleRemove(state, args) {
	if (args.id === void 0) return {
		code: 1,
		stdout: "",
		stderr: "id required for remove action",
		data: { error: "validation" }
	};
	if (!await state.remove(args.id)) return {
		code: 1,
		stdout: "",
		stderr: `Task #${args.id} not found`,
		data: { error: "not_found" }
	};
	return {
		code: 0,
		stdout: `✅ Removed task #${args.id}`,
		stderr: "",
		data: {
			action: "remove",
			id: args.id
		}
	};
}
function validateState(ctx) {
	const state = ctx?.commandState;
	if (!state) return null;
	return state;
}
function checkSignal(signal) {
	if (signal?.aborted) return {
		code: 1,
		stdout: "",
		stderr: "Operation cancelled",
		data: { error: "cancelled" }
	};
	return null;
}
async function routeAction(state, args) {
	switch (args.action) {
		case "add": return await handleAdd(state, args);
		case "list": return await handleList(state);
		case "toggle": return await handleToggle(state, args);
		case "remove": return await handleRemove(state, args);
		default: return {
			code: 1,
			stdout: "",
			stderr: "Unknown action: " + String(args.action),
			data: { error: "unknown_action" }
		};
	}
}
async function execute(args, _cwd, signal, ctx) {
	const state = validateState(ctx);
	if (!state) return {
		code: 1,
		stdout: "",
		stderr: "State not initialized. This command requires stateful support.",
		data: { error: "state_missing" }
	};
	const signalResult = checkSignal(signal);
	if (signalResult) return signalResult;
	try {
		return await routeAction(state, args);
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		return {
			code: 1,
			stdout: "",
			stderr: "Error: " + message,
			data: { error: message }
		};
	}
}
function renderAdd(theme, data) {
	const item = data.item;
	const line1 = theme.fg("success", "✓ Added todo");
	const line2 = theme.fg("accent", "#" + item.id) + ": " + item.content;
	return new Text(line1 + "\n" + line2, 0, 0);
}
function renderList(theme, data) {
	const lines = [];
	lines.push(theme.fg("accent", "📝 Todo List").bold());
	lines.push("");
	lines.push("Total: " + theme.fg("accent", data.stats.total.toString()) + " | " + theme.fg("success", data.stats.done + " done") + " | " + theme.fg("text", data.stats.pending + " pending"));
	if (data.tasks.length > 0) {
		lines.push("");
		const recent = data.tasks.slice(-10);
		for (const task of recent) {
			const icon = task.done ? "✅" : "⏳";
			const color = task.done ? "dim" : "text";
			lines.push(icon + " " + theme.fg(color, "[" + task.id + "] " + task.content));
		}
		if (data.tasks.length > MAX_RECENT_TASKS) lines.push(theme.fg("dim", "... and " + (data.tasks.length - MAX_RECENT_TASKS) + " more"));
	} else lines.push("\nNo tasks yet. Add one with action='add'.");
	return new Text(lines.join("\n"), 0, 0);
}
function renderToggle(theme, data) {
	const line1 = theme.fg("success", "✓ Toggled task #" + data.id);
	const status = data.done ? "DONE" : "PENDING";
	const color = data.done ? "success" : "text";
	const line2 = "Status: " + theme.fg(color, status);
	return new Text(line1 + "\n" + line2, 0, 0);
}
function renderRemove(theme, data) {
	return new Text(theme.fg("warning", "🗑️  Removed task #" + data.id), 0, 0);
}
function renderDefault(result, theme) {
	return new Text(theme.fg("muted", result.stdout), 0, 0);
}
function renderResult(result, _options, theme) {
	if (result.code !== 0) return new Text(theme.fg("error", "❌ " + result.stderr), 0, 0);
	const data = result.data;
	if (!data) return new Text(theme.fg("text", result.stdout), 0, 0);
	switch (data.action) {
		case "add": return renderAdd(theme, data);
		case "list": return renderList(theme, data);
		case "toggle": return renderToggle(theme, data);
		case "remove": return renderRemove(theme, data);
		default: return renderDefault(result, theme);
	}
}
const StateClass = TodoState;
const getPersistencePath = (ctx, commandName) => TodoState.getPersistencePath(ctx, commandName);
var manage_default = {
	metadata,
	schema,
	execute,
	renderResult,
	StateClass,
	getPersistencePath
};
export { StateClass, TodoState, manage_default as default, execute, getPersistencePath, metadata, renderResult, schema };
