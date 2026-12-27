import { r as logger } from "./logger-BIr0eozD.mjs";
import { n as getCurrentRuntime } from "./context-BOzjshYs.mjs";
import { r as resolveRuntimeModulePath, t as createLogger } from "./logger-CsOzUE5H.mjs";
import path from "node:path";
import { dirname as dirname$1, join as join$1, resolve as resolve$1 } from "path";
import { watch } from "fs";
import { SessionManager, getAgentDir } from "@earendil-works/pi-coding-agent";
import { access, readFile, readdir } from "fs/promises";
import { fileURLToPath, pathToFileURL } from "url";
import fs from "node:fs/promises";
// src/extensions/capability-system/types.ts
const MANIFEST_FILENAME = "manifest.json";
// src/extensions/capability-system/registry.ts
function renderCapabilityGuidelines(cap) {
	if (cap.promptGuidelines.length === 0) return [];
	const lines = ["**Guidelines:**", ""];
	for (const guideline of cap.promptGuidelines) lines.push(`- ${guideline}`);
	lines.push("");
	return lines;
}
function renderCapabilityParameters(cap, summarizeParameters) {
	const paramSummary = summarizeParameters(cap.parameters);
	if (!paramSummary) return [];
	return [`**Parameters:** \`${paramSummary}\``, ""];
}
function renderCapabilityBlock(cap, summarizeParameters) {
	return [
		`### ${cap.name}`,
		`ID: \`${cap.id}\``,
		cap.description,
		"",
		...renderCapabilityGuidelines(cap),
		...renderCapabilityParameters(cap, summarizeParameters),
		"---",
		""
	];
}
function buildSystemPromptHeader() {
	return [
		"## Available Capabilities",
		"",
		"You have access to the following capabilities (tools):",
		""
	];
}
var RegistryImpl = class {
	capabilities = /* @__PURE__ */ new Map();
	pluginCapabilities = /* @__PURE__ */ new Map();
	register(capability) {
		if (this.capabilities.has(capability.id)) throw new Error(`Capability '${capability.id}' is already registered`);
		this.capabilities.set(capability.id, capability);
		let pluginCaps = this.pluginCapabilities.get(capability.pluginId);
		if (!pluginCaps) {
			pluginCaps = /* @__PURE__ */ new Set();
			this.pluginCapabilities.set(capability.pluginId, pluginCaps);
		}
		pluginCaps.add(capability.id);
	}
	unregister(id) {
		const cap = this.capabilities.get(id);
		if (!cap) return false;
		this.capabilities.delete(id);
		const pluginCaps = this.pluginCapabilities.get(cap.pluginId);
		if (pluginCaps) {
			pluginCaps.delete(id);
			if (pluginCaps.size === 0) this.pluginCapabilities.delete(cap.pluginId);
		}
		return true;
	}
	get(id) {
		return this.capabilities.get(id);
	}
	has(id) {
		return this.capabilities.has(id);
	}
	listAll() {
		return Array.from(this.capabilities.values());
	}
	listByPlugin(pluginId) {
		const pluginCaps = this.pluginCapabilities.get(pluginId);
		if (!pluginCaps) return [];
		return Array.from(pluginCaps).map((id) => this.capabilities.get(id)).filter((cap) => cap !== void 0);
	}
	listByTag(tag) {
		return this.listAll().filter((cap) => cap.tags.includes(tag));
	}
	search(query) {
		const lowerQuery = query.toLowerCase();
		return this.listAll().filter((cap) => cap.name.toLowerCase().includes(lowerQuery) || cap.description.toLowerCase().includes(lowerQuery) || cap.id.toLowerCase().includes(lowerQuery) || cap.tags.some((tag) => tag.toLowerCase().includes(lowerQuery)));
	}
	getCapabilityIds() {
		return Array.from(this.capabilities.keys());
	}
	getSystemPromptSection(options = {}) {
		const capabilities = this.applyFilter(this.listAll(), options);
		if (capabilities.length === 0) return "";
		const lines = [...buildSystemPromptHeader()];
		for (const cap of capabilities) lines.push(...renderCapabilityBlock(cap, this.summarizeParameters.bind(this)));
		return lines.join("\n");
	}
	applyFilter(capabilities, options) {
		if (!options) return capabilities;
		let result = capabilities;
		result = filterByTags(result, options.filterTags);
		result = excludeByTags(result, options.excludeTags);
		result = sortCapabilities(result, options.sortBy);
		result = limitCapabilities(result, options.maxCapabilities);
		return result;
	}
	summarizeParameters(schema) {
		const s = schema;
		if (!s || !s.properties) return "{}";
		const props = s.properties;
		const summaries = [];
		for (const [key, prop] of Object.entries(props)) {
			const type = prop.type ?? "any";
			const required = s.required?.includes(key);
			summaries.push(`${key}: ${type}${required ? "*" : ""}`);
		}
		return `{ ${summaries.join(", ")} }`;
	}
	getStats() {
		const caps = this.listAll();
		const byPlugin = {};
		const byTag = {};
		for (const cap of caps) {
			byPlugin[cap.pluginId] = (byPlugin[cap.pluginId] ?? 0) + 1;
			for (const tag of cap.tags) byTag[tag] = (byTag[tag] ?? 0) + 1;
		}
		return {
			total: caps.length,
			byPlugin,
			byTag
		};
	}
};
/** Lọc capabilities theo danh sách tag. */
function filterByTags(capabilities, filterTags) {
	if (!filterTags || filterTags.length === 0) return capabilities;
	return capabilities.filter((cap) => filterTags.some((tag) => cap.tags.includes(tag)));
}
/** Loại bỏ capabilities có tag trong excludeTags. */
function excludeByTags(capabilities, excludeTags) {
	if (!excludeTags || excludeTags.length === 0) return capabilities;
	return capabilities.filter((cap) => !excludeTags.some((tag) => cap.tags.includes(tag)));
}
/** Sắp xếp capabilities theo sortBy. */
function sortCapabilities(capabilities, sortBy) {
	if (!sortBy) return capabilities;
	const sorted = [...capabilities];
	if (sortBy === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
	else if (sortBy === "plugin") sorted.sort((a, b) => {
		const c = a.pluginId.localeCompare(b.pluginId);
		return c !== 0 ? c : a.name.localeCompare(b.name);
	});
	return sorted;
}
/** Giới hạn số lượng capabilities trả về. */
function limitCapabilities(capabilities, maxCapabilities) {
	if (!maxCapabilities || maxCapabilities <= 0) return capabilities;
	return capabilities.slice(0, maxCapabilities);
}
let globalRegistry = null;
/**
* Get or create the global capability registry.
*/
function getCapabilityRegistry() {
	globalRegistry ??= new RegistryImpl();
	return globalRegistry;
}
getCapabilityRegistry();
// src/extensions/capability-system/guideline-generator.ts
const MAX_VARIATIONS = 3;
/**
* Read a TypeBox schema as the JSON-Schema-shaped view the walker below uses.
*
* TypeBox's `TSchema` is a generic object node, so it satisfies the shape this
* generator reads (`type`, `properties`, `required`) but does not declare the
* index signature `SchemaLike` carries. One documented cast at this boundary
* keeps the walker itself free of casts.
*/
function schemaView(schema) {
	return schema;
}
/**
* Generate comprehensive guidelines from schema.
* 
* @param capabilityId - Full ID (e.g., "dev.test")
* @param inputSchema - TypeBox input schema (plain object)
* @param outputSchema - Optional output schema
* @param customGuidelines - Additional custom guidelines from manifest (preserved)
* @returns Array of guideline strings ready for promptGuidelines
*/
function generateCapabilityGuidelines(capabilityId, inputSchema, outputSchema, customGuidelines = []) {
	const generated = generateFromSchema(capabilityId, inputSchema, outputSchema);
	return [
		...customGuidelines,
		...generated.parameters,
		"",
		...generated.examples,
		...generated.returns ? ["", ...generated.returns] : []
	].filter((line) => line !== "");
}
function generateFromSchema(capabilityId, inputSchema, outputSchema) {
	return {
		parameters: generateParametersSection(schemaView(inputSchema)),
		examples: generateExamples(capabilityId, schemaView(inputSchema)),
		returns: outputSchema ? generateReturnsSection(schemaView(outputSchema)) : void 0
	};
}
function generateParametersSection(schema) {
	const lines = ["Parameters:"];
	if (schema.type !== "object" || !schema.properties) {
		lines.push("  (No structured parameters)");
		return lines;
	}
	const props = schema.properties;
	const required = typeof schema.required === "object" && Array.isArray(schema.required) ? schema.required : [];
	for (const [key, prop] of Object.entries(props)) lines.push(...processProperty(key, prop, required));
	return lines;
}
function processProperty(key, prop, required) {
	const type = prop.type ?? "any";
	const description = typeof prop.description === "string" ? prop.description : "";
	const reqTag = required.includes(key) ? "[Required]" : "[Optional]";
	const typeStr = formatType(type);
	const example = getExampleValue(prop);
	const exampleStr = example !== void 0 ? `Example: \`${JSON.stringify(example)}\`` : "";
	const result = [`  • \`${key}\` (${typeStr}) ${reqTag} ${description}`];
	if (exampleStr) result.push(`    ${exampleStr}`);
	return result;
}
function generateExamples(capabilityId, schema) {
	const lines = ["Examples:"];
	if (schema.type !== "object" || !schema.properties) {
		lines.push(`  • Minimal: { "capability": "${capabilityId}", "params": {} }`);
		return lines;
	}
	const props = schema.properties;
	const required = typeof schema.required === "object" && Array.isArray(schema.required) ? schema.required : [];
	lines.push(buildMinimalExample(capabilityId, props, required));
	const fullExample = buildFullExample(capabilityId, props);
	if (fullExample) lines.push(fullExample);
	lines.push(...generateVariations(capabilityId, props, required));
	return lines;
}
function buildMinimalExample(capabilityId, props, required) {
	const minimalParams = {};
	for (const key of required) if (props[key]) minimalParams[key] = getExampleValue(props[key]);
	return `  • Minimal: ${JSON.stringify({
		capability: capabilityId,
		params: minimalParams
	})}`;
}
function buildFullExample(capabilityId, props) {
	const fullParams = {};
	for (const [key, prop] of Object.entries(props)) fullParams[key] = getExampleValue(prop);
	if (Object.keys(fullParams).length === 0) return null;
	return `  • Full: ${JSON.stringify({
		capability: capabilityId,
		params: fullParams
	})}`;
}
function generateVariations(capabilityId, props, required) {
	const variations = [];
	for (const [key, prop] of Object.entries(props)) {
		if (required.includes(key)) continue;
		const type = prop.type;
		if (!type) continue;
		variations.push(...processVariationForProp(capabilityId, key, prop, type));
	}
	return variations.slice(0, MAX_VARIATIONS);
}
function processVariationForProp(capabilityId, key, prop, type) {
	const result = [];
	if (type === "boolean") {
		result.push(`  • With ${key}=true: { "capability": "${capabilityId}", "params": { "${key}": true } }`);
		result.push(`  • With ${key}=false: { "capability": "${capabilityId}", "params": { "${key}": false } }`);
	} else if (type === "array") result.push(`  • With ${key}=["item1", "item2"]: { "capability": "${capabilityId}", "params": { "${key}": ["item1", "item2"] } }`);
	else if (type === "string" && Array.isArray(prop.enum) && prop.enum.length > 0) {
		const exampleVal = String(prop.enum[0]);
		result.push(`  • With ${key}="${exampleVal}": { "capability": "${capabilityId}", "params": { "${key}": "${exampleVal}" } }`);
	}
	return result;
}
function generateReturnsSection(schema) {
	const lines = ["Returns:"];
	if (schema.type !== "object" || !schema.properties) {
		lines.push("  Returns a result object with content, details, and isError fields.");
		return lines;
	}
	const props = schema.properties;
	for (const [key, prop] of Object.entries(props)) lines.push(formatPropertyLine(key, prop));
	return [
		...lines,
		"",
		...standardFieldsLines()
	];
}
function standardFieldsLines() {
	return [
		"Standard fields always present:",
		"  • `content`: Array of {type, text/url} responses",
		"  • `isError`: boolean indicating success/failure",
		"  • `details`: Additional context object"
	];
}
function formatPropertyLine(key, prop) {
	return `  • \`${key}\` (${prop.type ? formatType(prop.type) : "any"}): ${typeof prop.description === "string" ? prop.description : ""}`;
}
function formatType(type) {
	if (typeof type === "string") return type;
	if (Array.isArray(type)) return type.join(" | ");
	if (type === null) return "null";
	return JSON.stringify(type);
}
function getExampleValue(prop, parentDescription = "") {
	if (prop.example !== void 0) return prop.example;
	if (prop.default !== void 0) return prop.default;
	const type = prop.type;
	const description = prop.description ?? parentDescription;
	const handler = typeof type === "string" ? {
		string: (p, d) => getStringExample(p, d),
		number: () => 0,
		boolean: (_p, d) => getBooleanExample(d),
		array: (p, d) => getArrayExample(p, d),
		object: (p, d) => p.properties ? getObjectExample(p, d) : void 0
	}[type] : void 0;
	return handler ? handler(prop, typeof description === "string" ? description : JSON.stringify(description)) : void 0;
}
const STRING_EXAMPLE_PATTERNS = [
	{
		pattern: /file|path|\.ts|\.js/i,
		example: "src/example.test.ts"
	},
	{
		pattern: /name/i,
		example: "example"
	},
	{
		pattern: /url|link|http/i,
		example: "https://example.com"
	},
	{
		pattern: /email/i,
		example: "user@example.com"
	},
	{
		pattern: /directory|folder/i,
		example: "./src"
	},
	{
		pattern: /branch/i,
		example: "main"
	},
	{
		pattern: /commit/i,
		example: "HEAD"
	}
];
function getStringExample(prop, description) {
	if (Array.isArray(prop.enum) && prop.enum.length > 0) return prop.enum[0];
	for (const { pattern, example } of STRING_EXAMPLE_PATTERNS) if (pattern.test(description)) return example;
	return "example";
}
function getBooleanExample(description) {
	const lower = description.toLowerCase();
	if (lower.includes("enable") || lower.includes("watch") || lower.includes("verbose")) return true;
	if (lower.includes("dry run") || lower.includes("quiet")) return false;
	return false;
}
function getArrayExample(prop, parentDescription) {
	const items = prop.items;
	if (items) return [getExampleValue(items, parentDescription)];
	return [];
}
function getObjectExample(prop, parentDescription) {
	const objExample = {};
	const properties = prop.properties;
	if (!properties || typeof properties !== "object") return objExample;
	for (const [k, p] of Object.entries(properties)) objExample[k] = getExampleValue(p, parentDescription);
	return objExample;
}
function extractMinimalParams(schema) {
	const view = schemaView(schema);
	if (view.type !== "object" || !view.properties) return {};
	const props = view.properties;
	const required = view.required ?? [];
	const minimal = {};
	for (const key of required) if (props[key]) minimal[key] = getExampleValue(props[key]);
	return minimal;
}
// src/extensions/capability-system/plugin-loader.ts
/**
* Plugin Loader
*/
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname$1(__filename);
const BACKOFF_BASE_MS = 200;
const MAX_LOAD_RETRIES = 5;
const NEW_PLUGIN_DEBOUNCE_MS = 500;
const RELOAD_DEBOUNCE_MS = 200;
var PluginLoader = class {
	options;
	/**
	* The registry is resolved per call rather than captured in the constructor:
	* `resetCapabilityRegistry()` (a test seam, and a host embedding more than one
	* agent) swaps the singleton, and a loader that captured the old one would
	* register into a registry nobody reads.
	*/
	get registry() {
		return getCapabilityRegistry();
	}
	loadedPlugins = /* @__PURE__ */ new Map();
	resolveCache = /* @__PURE__ */ new Map();
	watchHandles = /* @__PURE__ */ new Map();
	reloadTimers = /* @__PURE__ */ new Map();
	newPluginTimers = /* @__PURE__ */ new Map();
	rootWatcher = null;
	loadPromise = null;
	isLoaded = false;
	constructor(options = {}) {
		this.options = {
			pluginsDir: options.pluginsDir ?? join$1(__dirname, "..", "..", "plugins"),
			watchMode: options.watchMode ?? false,
			onPluginLoaded: options.onPluginLoaded ?? (() => {}),
			onPluginUnloaded: options.onPluginUnloaded ?? (() => {})
		};
	}
	async loadAll() {
		if (this.isLoaded) return this.getStats();
		if (this.loadPromise) return await this.loadPromise;
		return await this.startLoad();
	}
	/** Run the one-shot load, dropping the cached promise so a failure may retry. */
	startLoad() {
		this.loadPromise = (async () => {
			try {
				const stats = await this.performLoadAll();
				this.isLoaded = true;
				return stats;
			} catch (error) {
				this.loadPromise = null;
				throw error;
			}
		})();
		return this.loadPromise;
	}
	async pluginsDirExists(pluginsDir) {
		return await access(pluginsDir).then(() => true).catch(() => false);
	}
	async performLoadAll() {
		const errors = [];
		const pluginsDir = resolve$1(this.options.pluginsDir);
		if (!await this.pluginsDirExists(pluginsDir)) return this.makeEmptyStats();
		const pluginFolders = await this.getPluginFolders(pluginsDir);
		await this.loadPlugins(pluginFolders, errors);
		if (this.options.watchMode) this.startWatchMode(pluginsDir);
		return this.assembleStats(errors);
	}
	makeEmptyStats() {
		return {
			totalPlugins: 0,
			totalCapabilities: 0,
			loadTimeMs: 0,
			errors: []
		};
	}
	async getPluginFolders(pluginsDir) {
		return (await readdir(pluginsDir, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
	}
	async loadPlugins(folders, errors) {
		for (const folder of folders) try {
			await this.loadPlugin(folder);
		} catch (err) {
			const message = err instanceof Error ? err.message : String(err);
			errors.push({
				pluginId: folder,
				error: message
			});
		}
	}
	assembleStats(errors) {
		const totalCapabilities = Array.from(this.loadedPlugins.values()).reduce((s, p) => s + p.capabilities.length, 0);
		return {
			totalPlugins: this.loadedPlugins.size,
			totalCapabilities,
			loadTimeMs: 0,
			errors
		};
	}
	/**
	* Wait for the initial plugin load to complete.
	* Returns a promise that resolves with stats when loading finishes.
	* If already loaded, returns a resolved promise with current stats.
	*/
	waitForLoad() {
		if (this.isLoaded) return Promise.resolve(this.getStats());
		if (this.loadPromise) return this.loadPromise;
		return this.loadAll();
	}
	async loadPlugin(pluginFolder) {
		const pluginPath = join$1(this.options.pluginsDir, pluginFolder);
		const manifestPath = join$1(pluginPath, MANIFEST_FILENAME);
		if (!await access(manifestPath).then(() => true).catch(() => false)) throw new Error(`Missing ${MANIFEST_FILENAME}`);
		const manifestContent = await readFile(manifestPath, "utf-8");
		const manifest = JSON.parse(manifestContent);
		this.validateManifest(manifest, pluginFolder);
		if (this.loadedPlugins.has(manifest.id)) this.unloadPlugin(manifest.id);
		const capabilities = await this.loadCapabilities(pluginFolder, pluginPath, manifest);
		return this.finalizePlugin(pluginFolder, pluginPath, manifest, capabilities);
	}
	async loadCapabilities(pluginFolder, pluginPath, manifest) {
		log.error("DEBUG loadCapabilities pluginPath: %s, caps: %o", pluginPath, manifest.capabilities);
		const capabilities = [];
		for (const capMan of manifest.capabilities) {
			log.error("DEBUG loadCapabilities loop capMan.execute: %o, join: %s", capMan.execute, join$1(pluginPath, capMan.execute));
			try {
				const capability = await this.createCapability(pluginFolder, pluginPath, capMan, manifest);
				capabilities.push(capability);
			} catch (err) {
				const message = err instanceof Error ? err.message : String(err);
				throw new Error(`Capability '${capMan.id}' failed: ${message}`);
			}
		}
		return capabilities;
	}
	/** The reload/unload pair one loaded plugin exposes. */
	pluginLifecycle(pluginFolder, manifest) {
		return {
			reload: async () => {
				this.unloadPlugin(manifest.id);
				return await this.loadPlugin(pluginFolder);
			},
			unload: () => this.unloadPlugin(manifest.id)
		};
	}
	/** Register every capability the plugin contributes. */
	registerCapabilities(capabilities) {
		for (const cap of capabilities) this.registry.register(cap);
	}
	registerAndNotify(manifest, capabilities) {
		this.registerCapabilities(capabilities);
		this.options.onPluginLoaded(manifest);
	}
	maybeWatchPlugin(pluginPath, pluginId) {
		if (this.options.watchMode) this.watchSinglePlugin(pluginPath, pluginId);
	}
	finalizePlugin(pluginFolder, pluginPath, manifest, capabilities) {
		const loaded = {
			manifest,
			capabilities,
			...this.pluginLifecycle(pluginFolder, manifest)
		};
		this.loadedPlugins.set(manifest.id, loaded);
		this.registerAndNotify(manifest, capabilities);
		this.maybeWatchPlugin(pluginPath, manifest.id);
		return loaded;
	}
	/** The execute/render implementations one capability's paths resolve to. */
	async loadCapabilityModules(pluginPath, capMan) {
		const { executePath, rendererPath } = await resolveCapabilityPaths(pluginPath, capMan);
		const { executeFn } = await this.loadExecuteModule(executePath);
		return {
			executeFn,
			renderResultFn: rendererPath ? await this.loadRendererModule(rendererPath) : void 0
		};
	}
	async createCapability(pluginId, pluginPath, capMan, pluginMan) {
		const capabilityId = `${pluginMan.id}.${capMan.id}`;
		const { executeFn, renderResultFn } = await this.loadCapabilityModules(pluginPath, capMan);
		const { finalGuidelines, promptSnippet } = buildCapabilityMetadata(capabilityId, capMan);
		return this.buildCapability({
			pluginId,
			capMan,
			pluginMan,
			executeFn,
			renderResultFn,
			capabilityId,
			finalGuidelines,
			promptSnippet
		});
	}
	async loadExecuteModule(executePath) {
		const executeModule = await this.dynamicImport(executePath);
		const rawExecuteFn = executeModule["execute"] ?? executeModule["default"];
		if (typeof rawExecuteFn !== "function") throw new Error("Missing execute function");
		return { executeFn: rawExecuteFn };
	}
	async loadRendererModule(rendererPath) {
		if (!await access(rendererPath).then(() => true).catch(() => false)) return void 0;
		try {
			const rendererModule = await this.dynamicImport(rendererPath);
			return rendererModule["renderResult"] ?? rendererModule["default"];
		} catch {
			return;
		}
	}
	buildCapability(parts) {
		const base = buildCapabilityBase(parts);
		base.execute = this.createExecuteHandler(parts.capabilityId, parts.executeFn);
		return parts.renderResultFn ? {
			...base,
			renderResult: parts.renderResultFn
		} : base;
	}
	/**
	* Tag a capability's own details with its id, without disturbing an array
	* (array details are a list the caller built, not a bag to extend).
	*/
	tagCapabilityDetails(result, capabilityId) {
		return result.details && typeof result.details === "object" && !Array.isArray(result.details) ? {
			...result.details,
			capabilityId
		} : { capabilityId };
	}
	/** The failed-call result: the message the model reads, plus the raw cause. */
	capabilityFailure(capabilityId, error) {
		const message = error instanceof Error ? error.message : String(error);
		return {
			content: [{
				type: "text",
				text: `❌ ${capabilityId} error: ${message}`
			}],
			details: {
				error: message,
				capabilityId
			},
			isError: true
		};
	}
	createExecuteHandler(capabilityId, executeFn) {
		return async (_toolCallId, params, _signal, _onUpdate, ctx) => {
			try {
				const result = await executeFn(params, ctx);
				return {
					...result,
					details: this.tagCapabilityDetails(result, capabilityId)
				};
			} catch (error) {
				return this.capabilityFailure(capabilityId, error);
			}
		};
	}
	async dynamicImport(filePath) {
		const fileUrl = pathToFileURL(filePath);
		fileUrl.search = `t=${Date.now()}`;
		const module = await import(fileUrl.toString());
		this.resolveCache.set(filePath, {
			module,
			timestamp: Date.now()
		});
		return module;
	}
	startWatchMode(pluginsDir) {
		this.rootWatcher = watch(pluginsDir, { recursive: false }, (event, filename) => {
			this.handleRootWatchEvent(pluginsDir, event, filename).catch((err) => {
				log.error(`[PluginLoader] Failed to handle watch event for ${filename ?? "unknown"}:`, err);
			});
		});
	}
	/** Handle one root-directory watch event: load new plugin folders, unload deleted ones. */
	async handleRootWatchEvent(pluginsDir, event, filename) {
		if (!filename) return;
		if (event !== "rename") return;
		const pluginPath = join$1(pluginsDir, filename);
		if (await access(pluginPath).then(() => true).catch(() => false)) this.scheduleNewPluginLoad(filename);
		else this.unloadPlugin(filename);
	}
	/**
	* Load a newly-discovered plugin, waiting for its manifest with exponential
	* backoff: an editor that saves by write-to-temp-then-rename makes the folder
	* visible before the manifest lands, and a single check would report a plugin
	* that is in fact on its way.
	*/
	async tryLoadNewPlugin(pluginFolder, manifestPath, retries) {
		const maxRetries = MAX_LOAD_RETRIES;
		if (await access(manifestPath).then(() => true).catch(() => false)) {
			await this.loadPlugin(pluginFolder).catch((err) => {
				log.error(`[PluginLoader] Delayed load failed for ${pluginFolder}:`, err);
			});
			return;
		}
		if (retries < maxRetries) {
			setTimeout(() => {
				this.tryLoadNewPlugin(pluginFolder, manifestPath, retries + 1).catch((err) => {
					log.error(`[PluginLoader] Delayed load failed for ${pluginFolder}:`, err);
				});
			}, BACKOFF_BASE_MS * Math.pow(2, retries + 1));
			return;
		}
		log.warn(`[PluginLoader] Manifest not found for ${pluginFolder} after ${maxRetries} retries, skipping`);
	}
	loadNewPluginWithRetry(pluginFolder, manifestPath) {
		this.tryLoadNewPlugin(pluginFolder, manifestPath, 0).catch((err) => {
			log.error(`[PluginLoader] Initial load failed for ${pluginFolder}:`, err);
		});
	}
	scheduleNewPluginLoad(pluginFolder) {
		const existing = this.newPluginTimers.get(pluginFolder);
		if (existing) clearTimeout(existing);
		const timer = setTimeout(() => {
			this.newPluginTimers.delete(pluginFolder);
			const manifestPath = join$1(join$1(this.options.pluginsDir, pluginFolder), MANIFEST_FILENAME);
			this.loadNewPluginWithRetry(pluginFolder, manifestPath);
		}, NEW_PLUGIN_DEBOUNCE_MS);
		this.newPluginTimers.set(pluginFolder, timer);
	}
	watchSinglePlugin(pluginPath, pluginId) {
		const watcher = watch(pluginPath, { recursive: true }, (_event, filename) => {
			if (!filename) return;
			if (filename.includes("node_modules") || filename.includes(".git")) return;
			this.resolveCache.clear();
			this.scheduleReload(pluginId);
		});
		this.watchHandles.set(pluginId, { close: () => watcher.close() });
	}
	validateManifest(manifest, _pluginFolder) {
		this.validateRequiredFields(manifest);
		this.validatePluginIdFormat(manifest.id);
		this.validateCapabilities(manifest.capabilities);
	}
	validateRequiredFields(manifest) {
		if (!manifest.id) throw new Error("Missing 'id'");
		if (!manifest.name) throw new Error("Missing 'name'");
		if (!manifest.description) throw new Error("Missing 'description'");
		if (!manifest.version) throw new Error("Missing 'version'");
		if (!manifest.capabilities) throw new Error("Missing 'capabilities'");
	}
	validatePluginIdFormat(pluginId) {
		if (!/^[a-z][a-z0-9_-]*$/.test(pluginId)) throw new Error(`Invalid plugin ID: ${pluginId}`);
	}
	validateCapabilities(capabilities) {
		if (!Array.isArray(capabilities) || capabilities.length === 0) throw new Error("At least one capability required");
		for (const cap of capabilities) this.validateCapability(cap);
	}
	validateCapability(cap) {
		if (!cap["id"] || !cap["execute"]) throw new Error("Capability missing id/execute");
		const capId = typeof cap["id"] === "string" ? cap["id"] : JSON.stringify(cap["id"]);
		if (!/^[a-z][a-z0-9_-]*$/.test(capId)) throw new Error(`Invalid capability ID: ${capId}`);
	}
	clearAllTimers() {
		for (const timer of this.reloadTimers.values()) clearTimeout(timer);
		this.reloadTimers.clear();
		for (const timer of this.newPluginTimers.values()) clearTimeout(timer);
		this.newPluginTimers.clear();
	}
	unloadAllPlugins() {
		const pluginIds = Array.from(this.loadedPlugins.keys());
		for (const pluginId of pluginIds) this.unloadPlugin(pluginId);
	}
	closeAllWatchers() {
		this.resolveCache.clear();
		for (const handle of this.watchHandles.values()) handle.close();
		this.watchHandles.clear();
		this.rootWatcher?.close();
	}
	unloadAll() {
		this.clearAllTimers();
		this.unloadAllPlugins();
		this.closeAllWatchers();
	}
	getStats() {
		const totalCapabilities = Array.from(this.loadedPlugins.values()).reduce((sum, p) => sum + p.capabilities.length, 0);
		return {
			totalPlugins: this.loadedPlugins.size,
			totalCapabilities,
			loadTimeMs: 0,
			errors: []
		};
	}
	getLoadedPlugins() {
		return Array.from(this.loadedPlugins.values());
	}
	scheduleReload(pluginId) {
		const existing = this.reloadTimers.get(pluginId);
		if (existing) clearTimeout(existing);
		const timer = setTimeout(() => {
			this.reloadTimers.delete(pluginId);
			if (this.loadedPlugins.has(pluginId)) this.loadPlugin(pluginId).catch((err) => log.error(`[PluginLoader] Reload failed for ${pluginId}:`, err));
		}, RELOAD_DEBOUNCE_MS);
		this.reloadTimers.set(pluginId, timer);
	}
	clearReloadTimer(pluginId) {
		const timer = this.reloadTimers.get(pluginId);
		if (timer) {
			clearTimeout(timer);
			this.reloadTimers.delete(pluginId);
		}
	}
	closeWatcher(pluginId) {
		const handle = this.watchHandles.get(pluginId);
		if (handle) {
			handle.close();
			this.watchHandles.delete(pluginId);
		}
	}
	unloadPlugin(pluginId) {
		this.clearReloadTimer(pluginId);
		this.closeWatcher(pluginId);
		const plugin = this.loadedPlugins.get(pluginId);
		if (!plugin) return;
		for (const cap of plugin.capabilities) this.registry.unregister(cap.id);
		this.loadedPlugins.delete(pluginId);
		this.options.onPluginUnloaded(pluginId);
	}
};
function createPluginLoader(options) {
	return new PluginLoader(options);
}
let globalLoader = null;
function setGlobalLoader(loader) {
	globalLoader = loader;
}
function getGlobalLoader() {
	return globalLoader;
}
/** Resolve execute/renderer module paths from manifest references. */
async function resolveCapabilityPaths(pluginPath, capMan) {
	return {
		executePath: await resolveRuntimeModulePath(join$1(pluginPath, capMan.execute)),
		rendererPath: capMan.renderer ? await resolveRuntimeModulePath(join$1(pluginPath, capMan.renderer)) : null
	};
}
/** Build guidelines and prompt snippet for a capability. */
function buildCapabilityMetadata(capabilityId, capMan) {
	const finalGuidelines = generateCapabilityGuidelines(capabilityId, capMan.inputSchema, capMan.outputSchema, capMan.promptGuidelines ?? []);
	const minimalParams = extractMinimalParams(capMan.inputSchema);
	return {
		finalGuidelines,
		promptSnippet: JSON.stringify({
			capability: capabilityId,
			params: minimalParams
		}, null, 2)
	};
}
/** Xây dựng object capability cơ bản (không có renderResult, chưa gán execute). */
/** The static half of a capability: everything except execute/renderResult. */
function buildCapabilityBase(parts) {
	const base = {
		id: parts.capabilityId,
		name: parts.capMan.name,
		description: parts.capMan.description,
		pluginId: parts.pluginId,
		promptSnippet: parts.promptSnippet,
		promptGuidelines: parts.finalGuidelines,
		parameters: parts.capMan.inputSchema,
		execute: void 0,
		tags: parts.pluginMan.tags,
		dependencies: parts.capMan.dependencies
	};
	if (parts.capMan.outputSchema !== void 0) base.outputSchema = parts.capMan.outputSchema;
	if (parts.capMan.permissions !== void 0) base.permissions = parts.capMan.permissions;
	return base;
}
const log = createLogger("plugin-loader");
// src/extensions/session-tool/registry-types.ts
/**
* Session state values and type
*/
const SessionState = {
	/** Session is currently active in runtime */
	ACTIVE: "active",
	/** Session exists but is not currently active */
	INACTIVE: "inactive",
	/** Session has been disposed and should be removed */
	DISPOSED: "disposed"
};
// src/extensions/session-tool/registry-persistence.ts
/**
* session-tool registry persistence (save/load from file).
*
* Extracted from registry.ts to satisfy quality gate (max-lines: 300).
*/
/** One persisted row, restored with its defaults. */
function toMetadata(s) {
	const row = s;
	return {
		id: row.id,
		filePath: row.filePath,
		parentId: row.parentId ?? null,
		createdAt: row.createdAt ? new Date(row.createdAt) : /* @__PURE__ */ new Date(),
		name: row.name ?? "",
		tags: row.tags ?? [],
		state: row.state ?? SessionState.INACTIVE,
		isActive: row.isActive ?? false
	};
}
/** Persist registry metadata to a JSON file. */
async function saveRegistryToFile(activeSessionId, sessions, filePath) {
	await writeRegistryToFile(serializeRegistry(activeSessionId, sessions), filePath);
}
function serializeRegistry(activeSessionId, sessions) {
	return {
		activeSessionId,
		sessions: Array.from(sessions.values()).map((m) => ({
			id: m.id,
			filePath: m.filePath,
			parentId: m.parentId,
			createdAt: m.createdAt.toISOString(),
			name: m.name,
			tags: m.tags,
			state: m.state,
			isActive: m.isActive
		}))
	};
}
async function writeRegistryToFile(data, filePath) {
	const dir = (await import("node:path")).dirname(filePath);
	const fs = await import("node:fs/promises");
	await fs.mkdir(dir, { recursive: true });
	await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}
/** Load registry metadata from a JSON file. */
async function loadRegistryFromFile(filePath) {
	const fs = await import("node:fs/promises");
	try {
		const raw = await fs.readFile(filePath, "utf-8");
		const data = JSON.parse(raw);
		if (!data || !Array.isArray(data.sessions)) return false;
		return {
			activeSessionId: data.activeSessionId ?? null,
			sessions: data.sessions.map(toMetadata)
		};
	} catch {
		return false;
	}
}
// src/extensions/session-tool/registry.ts
/**
* SessionRegistry - Central registry for tracking ALL sessions in a runtime lifecycle.
*
* Features:
* - Tracks all sessions with rich metadata
* - Maintains weak references to avoid memory leaks
* - Provides atomic operations with validation
* - Records history for debugging/auditing
*
* Split from the original 464-line file into focused modules:
*   registry-types.ts     - Types, interfaces, enums
*   registry-persistence.ts - save/load from file
*   registry-operations.ts - register, update, setActive, unregister helpers
*/
var SessionRegistry = class {
	/** Map of session ID -> metadata */
	sessions = /* @__PURE__ */ new Map();
	/** Active session ID (only one at a time) */
	activeSessionId = null;
	/** History of operations */
	history = [];
	/** Counter for generating unique IDs */
	idCounter = 0;
	/** Maximum history entries (0 = unlimited) */
	maxHistoryEntries;
	constructor(options = {}) {
		this.maxHistoryEntries = options.maxHistoryEntries ?? 1e3;
	}
	async saveToFile(filePath) {
		await saveRegistryToFile(this.activeSessionId, this.sessions, filePath);
	}
	async loadFromFile(filePath) {
		const result = await loadRegistryFromFile(filePath);
		if (result === false) return false;
		this.sessions.clear();
		for (const s of result.sessions) this.sessions.set(s.id, s);
		this.activeSessionId = result.activeSessionId;
		return true;
	}
	register(sessionFile, options = {}) {
		const sessionId = this.generateSessionId(sessionFile);
		if (this.sessions.has(sessionId)) throw new Error(`Session already registered: ${sessionId}`);
		const metadata = this.buildSessionMetadata(sessionId, sessionFile, options);
		this.sessions.set(sessionId, metadata);
		this.deactivatePreviousActive();
		this.activeSessionId = sessionId;
		this.recordHistory("create", sessionId, {
			name: options.name,
			tags: options.tags
		});
		return metadata;
	}
	buildSessionMetadata(sessionId, sessionFile, options) {
		return {
			id: sessionId,
			filePath: sessionFile,
			parentId: options.parentId ?? null,
			createdAt: /* @__PURE__ */ new Date(),
			name: options.name,
			tags: options.tags ?? [],
			state: SessionState.ACTIVE,
			isActive: true
		};
	}
	deactivatePreviousActive() {
		if (this.activeSessionId === null) return;
		const previous = this.sessions.get(this.activeSessionId);
		if (previous) {
			previous.isActive = false;
			previous.state = SessionState.INACTIVE;
		}
	}
	update(sessionId, updates) {
		const meta = this.sessions.get(sessionId);
		if (!meta) return null;
		if (updates.name !== void 0) meta.name = updates.name;
		if (updates.tags !== void 0) meta.tags = updates.tags;
		this.recordHistory("update", sessionId, updates);
		return meta;
	}
	setActive(sessionId) {
		const meta = this.sessions.get(sessionId);
		if (!meta || meta.state === SessionState.DISPOSED) return false;
		if (this.activeSessionId) {
			const current = this.sessions.get(this.activeSessionId);
			if (current) {
				current.isActive = false;
				if (current.state === SessionState.ACTIVE) current.state = SessionState.INACTIVE;
			}
		}
		meta.isActive = true;
		meta.state = SessionState.ACTIVE;
		this.activeSessionId = sessionId;
		this.recordHistory("switch", sessionId, { from: this.activeSessionId });
		return true;
	}
	unregister(sessionId, reason) {
		const meta = this.sessions.get(sessionId);
		if (!meta) return false;
		for (const [, m] of this.sessions) if (m.parentId === sessionId && m.state !== SessionState.DISPOSED) m.parentId = meta.parentId;
		meta.state = SessionState.DISPOSED;
		meta.isActive = false;
		if (this.activeSessionId === sessionId) this.activeSessionId = null;
		this.recordHistory("dispose", sessionId, { reason });
		return true;
	}
	get(sessionId) {
		const meta = this.sessions.get(sessionId);
		if (!meta || meta.state === SessionState.DISPOSED) return null;
		return meta;
	}
	list(includeDisposed = false) {
		const result = [];
		for (const meta of this.sessions.values()) if (includeDisposed || meta.state !== SessionState.DISPOSED) result.push(meta);
		return result.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
	}
	getChildren(parentId) {
		return this.list().filter((m) => m.parentId === parentId && m.state !== SessionState.DISPOSED);
	}
	getActive() {
		if (!this.activeSessionId) return null;
		return this.sessions.get(this.activeSessionId) ?? null;
	}
	getTree() {
		const nodes = /* @__PURE__ */ new Map();
		for (const meta of this.sessions.values()) nodes.set(meta.id, {
			session: meta,
			children: []
		});
		const roots = [];
		for (const node of nodes.values()) {
			const parentId = node.session.parentId;
			if (parentId && nodes.has(parentId)) nodes.get(parentId)?.children.push(node);
			else roots.push(node);
		}
		return { roots };
	}
	findByFilePath(filePath) {
		for (const meta of this.sessions.values()) if (meta.filePath === filePath && meta.state !== SessionState.DISPOSED) return meta;
		return null;
	}
	has(sessionId) {
		const meta = this.sessions.get(sessionId);
		return meta !== void 0 && meta.state !== SessionState.DISPOSED;
	}
	clear() {
		this.sessions.clear();
		this.activeSessionId = null;
	}
	getHistory(limit) {
		if (limit) return this.history.slice(-limit);
		return [...this.history];
	}
	generateSessionId(sessionFile) {
		if (sessionFile) {
			const parts = sessionFile.split("/").filter(Boolean);
			const base = (parts[parts.length - 1] ?? "").replace(/\.jsonl$/, "").replace(/[^a-zA-Z0-9]/g, "_").toLowerCase();
			if (base) return `session_${base}`;
		}
		this.idCounter++;
		return `session_${Date.now()}_${this.idCounter}`;
	}
	recordHistory(operation, sessionId, details) {
		this.history.push({
			timestamp: /* @__PURE__ */ new Date(),
			operation,
			sessionId,
			details,
			actor: "system"
		});
		if (this.maxHistoryEntries > 0 && this.history.length > this.maxHistoryEntries) this.history.shift();
	}
	get count() {
		return this.list().length;
	}
	get activeCount() {
		return this.activeSessionId ? 1 : 0;
	}
};
// src/extensions/session-tool/concurrency.ts
var Mutex = class {
	locked = false;
	waiting = [];
	async run(fn) {
		if (!this.locked) {
			this.locked = true;
			try {
				return await fn();
			} finally {
				this.locked = false;
				const next = this.waiting.shift();
				if (next !== void 0) this.run(next.fn).then(next.resolve, next.reject).catch(() => {});
			}
		}
		return await new Promise((resolve, reject) => {
			this.waiting.push({
				fn,
				resolve,
				reject
			});
		});
	}
};
// src/extensions/session-tool/manager-helpers.ts
function resolveParentId(options, registry, rootSessionId) {
	return options.parentSession ?? registry.getActive()?.id ?? rootSessionId;
}
function checkSessionLimit(maxSessions, count) {
	if (maxSessions > 0 && count >= maxSessions) throw new Error(`Max sessions limit (${maxSessions}) reached. Dispose old sessions before creating new ones.`);
}
async function createChildSession$1(runtime, parentFilePath) {
	if ((await runtime.newSession(parentFilePath !== void 0 ? { parentSession: parentFilePath } : {})).cancelled) throw new Error("Session creation was cancelled");
	return { sessionFile: runtime.session.sessionFile ?? "" };
}
function registerChildMetadata(registry, sessionFile, options, parentId, count) {
	return registry.register(sessionFile, {
		name: options.name ?? `child-${count}`,
		tags: [...options.tags ?? [], "child"],
		parentId
	});
}
// src/extensions/session-tool/manager-session.ts
/**
* session-tool manager session operations (create, switch, dispose).
*
* Extracted from manager.ts to satisfy quality gate (max-lines: 300).
*/
async function registerNewChild(runtime, registry, rootSessionId, options, persistRegistry, maxSessions) {
	const metadata = await createAndRegisterChild(runtime, registry, options, resolveParent(options, registry, rootSessionId), maxSessions);
	await persistRegistry();
	return metadata;
}
function resolveParent(options, registry, rootSessionId) {
	const parentId = resolveParentId(options, registry, rootSessionId);
	if (!parentId) throw new Error("No parent session available");
	return parentId;
}
async function createAndRegisterChild(runtime, registry, options, parentId, maxSessions) {
	checkSessionLimit(maxSessions, registry.count);
	return registerChildMetadata(registry, (await createChildSession$1(runtime, registry.get(parentId)?.filePath ?? void 0)).sessionFile, options, parentId, registry.count);
}
async function switchActiveSession(registry, rootSessionId, sessionId, switchSession, persistRegistry) {
	validateSwitchTarget(registry, sessionId);
	await performSwitch(registry, rootSessionId, sessionId, switchSession, persistRegistry);
}
function validateSwitchTarget(registry, sessionId) {
	if (!registry.has(sessionId)) throw new Error(`Session not found: ${sessionId}`);
	if (registry.getActive()?.id === sessionId) throw new Error(`Already active on session: ${sessionId}`);
}
async function performSwitch(registry, rootSessionId, sessionId, switchSession, persistRegistry) {
	const targetMeta = registry.get(sessionId);
	const previousActiveId = registry.getActive()?.id ?? rootSessionId;
	if (!registry.setActive(sessionId)) throw new Error(`Failed to activate session: ${sessionId}`);
	if (!targetMeta) throw new Error(`Session not found: ${sessionId}`);
	await switchWithRollback(registry, targetMeta, switchSession, persistRegistry, previousActiveId);
}
async function switchWithRollback(registry, targetMeta, switchSession, persistRegistry, previousActiveId) {
	try {
		await switchSession(targetMeta.filePath);
		await persistRegistry();
	} catch (err) {
		if (previousActiveId) registry.setActive(previousActiveId);
		throw err;
	}
}
// src/extensions/session-tool/manager-diagnostics.ts
function buildDiagnostics(registry, rootSessionId, cleanupStats) {
	return {
		...buildDiagnosticsCore(countSessions(registry), registry, rootSessionId),
		...buildCleanupReport(cleanupStats)
	};
}
function buildDiagnosticsCore(counts, registry, rootSessionId) {
	const activeSessionId = String(registry.getActive()?.id ?? "");
	return {
		totalSessions: counts.total,
		activeSessionId,
		rootSessionId,
		childCount: registry.getChildren(rootSessionId ?? "").length,
		disposedCount: counts.disposed,
		historySize: registry.getHistory().length
	};
}
function countSessions(registry) {
	const all = registry.list(true);
	const nonDisposed = registry.list(false);
	return {
		total: all.length,
		disposed: all.length - nonDisposed.length
	};
}
function buildCleanupReport(cleanupStats) {
	if (cleanupStats.operations === 0) return {};
	return { cleanup: {
		operations: cleanupStats.operations,
		totalCleaned: cleanupStats.totalCleaned,
		...cleanupStats.lastCleanup !== void 0 ? { lastCleanup: cleanupStats.lastCleanup.toISOString() } : {}
	} };
}
function buildExportMetadata(registry, rootSessionId) {
	return {
		sessions: registry.list(true).map((entry) => ({
			id: entry.id,
			filePath: entry.filePath,
			parentId: entry.parentId,
			createdAt: entry.createdAt.toISOString(),
			name: entry.name,
			tags: entry.tags,
			state: entry.state,
			isActive: entry.isActive
		})),
		rootSessionId,
		activeSessionId: registry.getActive()?.id ?? null,
		tree: registry.getTree()
	};
}
// src/extensions/session-tool/manager.ts
var MultiSessionManager = class {
	runtime;
	registry;
	options;
	rootSessionId = null;
	sessionMutex = new Mutex();
	cleanupStats = {
		operations: 0,
		totalCleaned: 0
	};
	constructor(runtime, options = {}) {
		const maxHistory = options.maxHistoryEntries ?? 1e3;
		this.runtime = runtime;
		this.registry = new SessionRegistry({ maxHistoryEntries: maxHistory });
		this.options = {
			allowMultipleChildren: true,
			maxSessions: 0,
			maxHistoryEntries: maxHistory,
			persistPath: options.persistPath ?? "",
			...options
		};
		this.initializeParentSession();
		if (this.options.persistPath) this.registry.loadFromFile(this.options.persistPath).catch(() => {});
	}
	initializeParentSession() {
		const parentSession = this.runtime.session;
		const meta = this.registry.register(parentSession.sessionFile ?? "", {
			name: "parent",
			tags: ["root", "parent"],
			parentId: null
		});
		this.rootSessionId = meta.id;
		logger.debug(`Parent session registered: ${meta.id} (${meta.filePath})`);
	}
	getRegistry() {
		return this.registry;
	}
	recordCleanup(deletedCount) {
		this.cleanupStats.operations++;
		this.cleanupStats.totalCleaned += deletedCount;
		this.cleanupStats.lastCleanup = /* @__PURE__ */ new Date();
	}
	getRuntime() {
		return this.runtime;
	}
	sessionManagerCreate(cwd, sessionDir) {
		return SessionManager.create(cwd, sessionDir);
	}
	sessionManagerOpen(sessionPath, sessionDir, cwdOverride) {
		return SessionManager.open(sessionPath, sessionDir, cwdOverride);
	}
	sessionManagerContinueRecent(cwd, sessionDir) {
		return SessionManager.continueRecent(cwd, sessionDir);
	}
	sessionManagerInMemory(cwd, entries) {
		return SessionManager.inMemory(cwd, void 0, entries);
	}
	sessionManagerForkFrom(sourcePath, targetCwd, sessionDir) {
		return SessionManager.forkFrom(sourcePath, targetCwd, sessionDir);
	}
	sessionManagerList(cwd, sessionDir) {
		return SessionManager.list(cwd, sessionDir);
	}
	sessionManagerListAll() {
		return SessionManager.listAll();
	}
	sessionManagerFindById(cwd, id, sessionDir) {
		return SessionManager.findById(cwd, id, sessionDir);
	}
	async persistRegistry() {
		if (this.options.persistPath) try {
			await this.registry.saveToFile(this.options.persistPath);
		} catch {}
	}
	async createChild(options = {}) {
		return await this.sessionMutex.run(() => registerNewChild(this.runtime, this.registry, this.rootSessionId, options, () => this.persistRegistry(), this.options.maxSessions));
	}
	async switchTo(sessionId) {
		await this.sessionMutex.run(async () => {
			await switchActiveSession(this.registry, this.rootSessionId, sessionId, async (filePath) => {
				await this.runtime.switchSession(filePath);
			}, () => this.persistRegistry());
		});
	}
	async switchToParent() {
		if (!this.rootSessionId) throw new Error("Parent session not available");
		await this.switchTo(this.rootSessionId);
	}
	async switchToChild(childIdOrIndex) {
		const children = this.registry.getChildren(this.rootSessionId ?? "");
		if (children.length === 0) throw new Error("No child sessions available");
		const targetId = typeof childIdOrIndex === "number" ? this.resolveChildIndex(children, childIdOrIndex) : childIdOrIndex;
		await this.switchTo(targetId);
	}
	async switchToLastChild() {
		const children = this.registry.getChildren(this.rootSessionId ?? "");
		if (children.length === 0) throw new Error("No child sessions available");
		await this.switchTo(this.mostRecentChild(children).id);
	}
	async dispose(sessionId = null, disposeRuntime = false) {
		const targetId = sessionId ?? this.registry.getActive()?.id;
		if (!targetId) throw new Error("No session specified and no active session");
		const meta = this.registry.get(targetId);
		if (!meta) throw new Error(`Session not found: ${targetId}`);
		if (meta.id === this.rootSessionId && !disposeRuntime) throw new Error("Cannot dispose parent session without disposing runtime. Set disposeRuntime=true if intended.");
		await this.deactivateIfNeeded(meta, targetId, disposeRuntime);
		this.registry.unregister(targetId, "user_request");
		await this.persistRegistry();
		if (disposeRuntime) {
			this.runtime.dispose();
			this.registry.clear();
			logger.info("Runtime and all sessions disposed");
		} else logger.info(`Disposed session: ${targetId}`);
	}
	async deactivateIfNeeded(_meta, targetId, _disposeRuntime) {
		const active = this.registry.getActive();
		if (active && active.id === targetId) await this.switchToParent();
	}
	resolveChildIndex(children, index) {
		const sorted = [...children].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
		const child = sorted[index];
		if (index < 0 || index >= sorted.length || child === void 0) throw new Error(`Child index out of range: ${index}`);
		return child.id;
	}
	mostRecentChild(children) {
		const child = [...children].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
		if (!child) throw new Error("No children available");
		return child;
	}
	getSessionName() {
		return this.runtime.session.sessionManager.getSessionName();
	}
	getEntries() {
		return this.runtime.session.sessionManager.getEntries();
	}
	getLeafId() {
		return this.runtime.session.sessionManager.getLeafId();
	}
	setSessionFile(_sessionFile) {
		this.runtime.session.sessionManager.setSessionFile(_sessionFile);
	}
	getSession() {
		return this.runtime.session;
	}
	getSessionMessages() {
		return this.runtime.session.messages;
	}
	getSessionId() {
		return this.runtime.session.sessionId;
	}
	getSessionFile() {
		return this.runtime.session.sessionFile;
	}
	getSessionModel() {
		return this.runtime.session.model;
	}
	getSessionStats() {
		return this.runtime.session.getSessionStats();
	}
	buildSessionContext() {
		return this.runtime.session.sessionManager.buildSessionContext();
	}
	buildSessionProjection() {
		return this.runtime.session.sessionManager.buildSessionProjection();
	}
	buildContextEntries() {
		return this.runtime.session.sessionManager.buildContextEntries();
	}
	appendMessage(_message) {
		return this.runtime.session.sessionManager.appendMessage(_message);
	}
	appendThinkingLevelChange(_thinkingLevel) {
		return this.runtime.session.sessionManager.appendThinkingLevelChange(_thinkingLevel);
	}
	appendModelChange(_provider, _modelId) {
		return this.runtime.session.sessionManager.appendModelChange(_provider, _modelId);
	}
	appendUsage(_kind, _provider, _model, _usage, _note) {
		return this.runtime.session.sessionManager.appendUsage(_kind, _provider, _model, _usage, _note);
	}
	appendCompaction(_summary, _firstKeptEntryId, _tokensBefore, _details, _fromHook, _usage) {
		return this.runtime.session.sessionManager.appendCompaction(_summary, _firstKeptEntryId, _tokensBefore, _details, _fromHook, _usage);
	}
	appendCustomEntry(_customType, _data) {
		return this.runtime.session.sessionManager.appendCustomEntry(_customType, _data);
	}
	appendSessionInfo(_name) {
		return this.runtime.session.sessionManager.appendSessionInfo(_name);
	}
	appendCustomMessageEntry(_customType, _content, _display, _details) {
		return this.runtime.session.sessionManager.appendCustomMessageEntry(_customType, _content, _display, _details);
	}
	appendContextEdit(_targetId, _replacement) {
		return this.runtime.session.sessionManager.appendContextEdit(_targetId, _replacement);
	}
	appendLabelChange(_targetId, _label) {
		return this.runtime.session.sessionManager.appendLabelChange(_targetId, _label);
	}
	sessionRefreshContext() {
		this.runtime.session.refreshContext();
	}
	sessionPrompt(_mission) {
		return this.runtime.session.prompt(_mission);
	}
	getActiveToolNames() {
		return this.runtime.session.getActiveToolNames();
	}
	getAllTools() {
		return this.runtime.session.getAllTools();
	}
	getToolDefinition(_name) {
		return this.runtime.session.getToolDefinition(_name);
	}
	getExtensionRunner() {
		return this.runtime.session.extensionRunner;
	}
	get isStreaming() {
		return this.runtime.session.isStreaming;
	}
	get isIdle() {
		return this.runtime.session.isIdle;
	}
	get isCompacting() {
		return this.runtime.session.isCompacting;
	}
	get isRetrying() {
		return this.runtime.session.isRetrying;
	}
	async abort() {
		await this.runtime.session.abort();
	}
	async sessionSetModel(_modelId, _persist) {
		const models = this.runtime.session.getAllTools();
		const model = models.find((m) => m.id === _modelId) ?? models[0];
		if (!model) throw new Error(`Model ${_modelId} not found`);
		return await this.runtime.session.setModel(model, _persist ? { persist: true } : void 0);
	}
	async sessionCycleModel(_direction = "forward") {
		const result = await this.runtime.session.cycleModel(_direction);
		if (!result) return void 0;
		return {
			model: result.model.id,
			modelId: result.model.id,
			isScoped: result.isScoped
		};
	}
	sessionSetThinkingLevel(_level, _persist) {
		this.runtime.session.setThinkingLevel(_level, _persist ? { persist: true } : void 0);
	}
	sessionCycleThinkingLevel() {
		return this.runtime.session.cycleThinkingLevel();
	}
	getAvailableThinkingLevels() {
		return this.runtime.session.getAvailableThinkingLevels();
	}
	supportsThinking() {
		return this.runtime.session.supportsThinking();
	}
	async sessionSendUserMessage(_content, _deliverAs) {
		await this.runtime.session.sendUserMessage(_content, _deliverAs !== void 0 ? { deliverAs: _deliverAs } : void 0);
	}
	async sessionSendCustomMessage(_customType, _content, _display, _details) {
		await this.runtime.session.sendCustomMessage({
			customType: _customType,
			content: _content,
			display: _display,
			details: _details
		});
	}
	async sessionSteer(_text) {
		const result = await this.runtime.session.steer(_text);
		return { disposition: String(result) };
	}
	async sessionFollowUp(_text) {
		const result = await this.runtime.session.followUp(_text);
		return { disposition: String(result) };
	}
	sessionClearQueue() {
		return this.runtime.session.clearQueue();
	}
	get pendingMessageCount() {
		return this.runtime.session.pendingMessageCount;
	}
	getSteeringMessages() {
		return Array.from(this.runtime.session.getSteeringMessages());
	}
	getFollowUpMessages() {
		return Array.from(this.runtime.session.getFollowUpMessages());
	}
	sessionRecordBashResult(_command, _result, _excludeFromContext) {}
	sessionAbortBash() {
		this.runtime.session.abortBash();
	}
	get isBashRunning() {
		return this.runtime.session.isBashRunning;
	}
	get hasPendingBashMessages() {
		return this.runtime.session.hasPendingBashMessages;
	}
	getUserMessagesForForking() {
		return this.runtime.session.getUserMessagesForForking();
	}
	getContextUsage() {
		return this.runtime.session.getContextUsage();
	}
	getLastAssistantText() {
		return this.runtime.session.getLastAssistantText();
	}
	createReplacedSessionContext() {
		return this.runtime.session.createReplacedSessionContext();
	}
	hasExtensionHandlers(_eventType) {
		return this.runtime.session.hasExtensionHandlers(_eventType);
	}
	sessionSetCacheWarmingMode(_mode) {
		this.runtime.session.setCacheWarmingMode(_mode);
	}
	getCacheWarmingStatus() {
		return this.runtime.session.cacheWarmingStatus;
	}
	sessionSetAutoCompactionEnabled(_enabled) {
		this.runtime.session.setAutoCompactionEnabled(_enabled);
	}
	get autoCompactionEnabled() {
		return this.runtime.session.autoCompactionEnabled;
	}
	sessionAbortCompaction() {
		this.runtime.session.abortCompaction();
	}
	sessionAbortBranchSummary() {
		this.runtime.session.abortBranchSummary();
	}
	sessionSetAutoRetryEnabled(_enabled) {
		this.runtime.session.setAutoRetryEnabled(_enabled);
	}
	get autoRetryEnabled() {
		return this.runtime.session.autoRetryEnabled;
	}
	sessionAbortRetry() {
		this.runtime.session.abortRetry();
	}
	getModelFallbackMessage() {
		return this.runtime.modelFallbackMessage;
	}
	getThinkingLevel() {
		return this.runtime.session.thinkingLevel;
	}
	getRoutedModel() {
		return this.runtime.session.routedModel;
	}
	getCallableToolNames() {
		return this.runtime.session.getCallableToolNames();
	}
	sessionSetActiveToolsByName(_toolNames) {
		this.runtime.session.setActiveToolsByName(_toolNames);
	}
	getSteeringMode() {
		return this.runtime.session.steeringMode;
	}
	getFollowUpMode() {
		return this.runtime.session.followUpMode;
	}
	getScopedModels() {
		return Array.from(this.runtime.session.scopedModels);
	}
	sessionSetScopedModels(_scopedModels) {
		this.runtime.session.setScopedModels(_scopedModels);
	}
	getPromptTemplates() {
		return Array.from(this.runtime.session.promptTemplates);
	}
	sessionSetSteeringMode(_mode) {
		this.runtime.session.setSteeringMode(_mode);
	}
	sessionSetFollowUpMode(_mode) {
		this.runtime.session.setFollowUpMode(_mode);
	}
	sessionSubscribe(_callback) {
		return this.runtime.session.subscribe(_callback);
	}
	getRuntimeCwd() {
		return this.runtime.cwd;
	}
	getRuntimeServices() {
		return this.runtime.services;
	}
	getRuntimeDiagnostics() {
		return this.runtime.diagnostics;
	}
	async sessionExecuteBash(_command, _options) {
		return await this.runtime.session.executeBash(_command, () => {}, _options);
	}
	async sessionCompact(_customInstructions) {
		await this.runtime.session.compact(_customInstructions);
	}
	sessionExportJsonl(_outputPath) {
		return this.runtime.session.exportToJsonl(_outputPath);
	}
	async sessionExportHtml(_outputPath, _themeName) {
		return await this.runtime.session.exportToHtml(_outputPath, _themeName !== void 0 ? { themeName: _themeName } : void 0);
	}
	sessionSetName(_name) {
		this.runtime.session.setSessionName(_name);
	}
	async disposeRuntime() {
		await this.runtime.dispose();
	}
	reload() {
		throw new Error("reload() is not available on AgentSessionRuntime directly");
	}
	waitForIdle() {
		throw new Error("waitForIdle() is not available on AgentSessionRuntime directly");
	}
	async importFromJsonl(_inputPath, _cwdOverride) {
		return await this.runtime.importFromJsonl(_inputPath, _cwdOverride);
	}
	setBeforeSessionInvalidate(_callback) {
		this.runtime.setBeforeSessionInvalidate(_callback);
	}
	setRebindSession(_callback) {
		this.runtime.setRebindSession(_callback);
	}
	takeUnreportedDiagnostics() {
		return this.runtime.takeUnreportedDiagnostics();
	}
	async fork(_entryId, _options = {}) {
		const forkOpts = {};
		if (_options.position !== void 0) forkOpts.position = _options.position;
		if (_options.withSession) forkOpts.withSession = async (_ctx) => {};
		return await this.runtime.fork(_entryId, forkOpts);
	}
	async navigateTree(_targetId, _options = {}) {
		try {
			return await this.runtime.session.createReplacedSessionContext().navigateTree(_targetId, _options);
		} catch {
			const entry = this._getSessionManagerEntry(_targetId);
			if (entry) await this.switchTo(entry.sessionFile);
			return { cancelled: false };
		}
	}
	async switchSessionExtended(_sessionPath, _options = {}) {
		const switchOpts = {};
		if (_options.cwdOverride !== void 0) switchOpts.cwdOverride = _options.cwdOverride;
		if (_options.withSession) switchOpts.withSession = async (_ctx) => {};
		return await this.runtime.switchSession(_sessionPath, switchOpts);
	}
	async newSessionExtended(_options = {}) {
		const newOpts = {};
		if (_options.parentSession !== void 0) newOpts.parentSession = _options.parentSession;
		if (_options.setup) newOpts.setup = async (_sm) => {};
		if (_options.withSession) newOpts.withSession = async (_ctx) => {};
		return await this.runtime.newSession(newOpts);
	}
	async branch(_branchFromId) {}
	async resetLeaf() {}
	async branchWithSummary(_branchFromId, _summary, _details, _fromHook, _usage) {}
	async createBranchedSession(_leafId) {}
	get(_sessionId) {
		return this.registry.get(_sessionId);
	}
	getSessionHeader() {
		if (this.registry.getTree().roots.length === 0) return null;
		return {
			type: "header",
			id: this.rootSessionId ?? "",
			timestamp: (/* @__PURE__ */ new Date()).toISOString(),
			cwd: this.runtime.cwd
		};
	}
	rename(_sessionId, _name) {
		return this.registry.update(_sessionId, { name: _name });
	}
	list(_options) {
		return this.registry.list(_options?.includeDisposed);
	}
	getActive() {
		return this.registry.getActive();
	}
	getRoot() {
		return this.rootSessionId ? this.registry.get(this.rootSessionId) : null;
	}
	findByFilePath(filePath) {
		return this.registry.findByFilePath(filePath);
	}
	getChildren() {
		return this.rootSessionId ? this.registry.getChildren(this.rootSessionId) : [];
	}
	getTree() {
		return this.registry.getTree();
	}
	getHistory(_limit) {
		return this.registry.getHistory(_limit);
	}
	getDiagnostics() {
		return buildDiagnostics(this.registry, this.rootSessionId, this.cleanupStats);
	}
	exportMetadata() {
		return buildExportMetadata(this.registry, this.rootSessionId);
	}
	async clearAll() {
		const sessions = this.registry.list();
		for (const session of sessions) await this.dispose(session.id);
	}
	getEntry(_entryId) {
		return this.registry.get(_entryId);
	}
	getEntryChildren(_parentId) {
		return this.registry.getChildren(_parentId);
	}
	getEntryLabel(_id) {}
	getEntryBranch(_fromId) {
		return [];
	}
	getSessionEntryTree() {
		return this.registry.getTree();
	}
	getLeafEntry() {
		return this.registry.getActive() ?? null;
	}
	getEntryCount() {
		return this.registry.list().length;
	}
	addTags(_sessionId, ..._tags) {
		const meta = this.registry.get(_sessionId);
		if (!meta) return null;
		return this.registry.update(_sessionId, { tags: [.../* @__PURE__ */ new Set([...meta.tags, ..._tags])] });
	}
	removeTags(_sessionId, ..._tags) {
		const meta = this.registry.get(_sessionId);
		if (!meta) return null;
		return this.registry.update(_sessionId, { tags: meta.tags.filter((tag) => !_tags.includes(tag)) });
	}
	_getSessionManagerEntry(_entryId) {
		for (const meta of this.registry.list(true)) if (meta.id === _entryId || meta.filePath === _entryId) return { sessionFile: meta.filePath };
	}
};
// src/extensions/session-tool/utils.ts
const MAX_TAGS_DISPLAY = 3;
/**
* Format session metadata for display
*/
function formatSession(meta) {
	const active = meta.isActive ? "🟢" : "⚪";
	const name = meta.name ? `"${meta.name}"` : "(unnamed)";
	const tags = meta.tags.length > 0 ? `[${meta.tags.join(", ")}]` : "";
	const createdAt = meta.createdAt.toLocaleTimeString();
	const file = meta.filePath.split("/").pop();
	return `${active} ${meta.id} ${name} ${tags} (${file}, ${createdAt})`;
}
/**
* Count total nodes in tree
*/
function countNodes(node) {
	return 1 + node.children.reduce((acc, child) => acc + countNodes(child), 0);
}
/**
* Render tree structure as string lines
*/
function formatListOutput(sessions, mgr) {
	const activeId = mgr.getActive()?.id;
	const lines = sessions.map((s) => {
		const active = s.id === activeId ? "🟢" : "⚪";
		const name = s.name ? `"${s.name}"` : "(unnamed)";
		const tags = s.tags.length > 0 ? `[${s.tags.slice(0, MAX_TAGS_DISPLAY).join(", ")}]` : "";
		const file = s.filePath.split("/").pop();
		return `${active} ${s.id} ${name} ${tags} (${file})`;
	});
	return `📋 Sessions (${sessions.length} total, ${mgr.getActive()?.id ? "1 active" : "0 active"}):\n` + lines.join("\n");
}
function renderTree(nodes, prefix = "") {
	return nodes.flatMap((node, idx) => {
		const isLast = idx === nodes.length - 1;
		const connector = isLast ? "└── " : "├── ";
		const active = node.session.isActive ? "🟢" : "⚪";
		const name = node.session.name ?? "(unnamed)";
		const line = `${prefix}${connector}${active} ${node.session.id} "${name}"`;
		const childPrefix = prefix + (isLast ? "    " : "│   ");
		return [line, ...renderTree(node.children, childPrefix)];
	});
}
// src/extensions/session-tool/operations/create.ts
async function operationCreate(mgr, params) {
	return buildCreateResult(await createChildSession(mgr, params));
}
async function createChildSession(mgr, params) {
	const opts = {};
	if (params.name !== void 0) opts.name = params.name;
	if (params.tags !== void 0) opts.tags = params.tags;
	return await mgr.createChild(opts);
}
function buildCreateResult(meta) {
	return {
		content: [{
			type: "text",
			text: `✅ Created new child session: ${formatSession(meta)}`
		}],
		details: {
			operation: "create",
			sessionId: meta.id,
			name: meta.name,
			tags: meta.tags,
			filePath: meta.filePath,
			parentId: meta.parentId,
			state: meta.state
		}
	};
}
// src/extensions/session-tool/operations/switch.ts
async function operationSwitch(mgr, params) {
	const targetId = resolveTargetId(mgr, params);
	await mgr.switchTo(targetId);
	const target = mgr.get(targetId);
	if (target === void 0 || target === null) throw new Error("Session not found");
	return buildSwitchResult(target, mgr);
}
function resolveTargetId(mgr, params) {
	const targetId = params.sessionId === "parent" ? mgr.getRoot()?.id : params.sessionId === "last" ? mgr.getChildren()[0]?.id : params.sessionId;
	if (!targetId) throw new Error("Target session not specified or not found");
	return targetId;
}
function buildSwitchResult(target, mgr) {
	return {
		content: [{
			type: "text",
			text: `🔄 Switched to session: ${formatSession(target)}`
		}],
		details: {
			operation: "switch",
			sessionId: target.id,
			name: target.name ?? "",
			filePath: target.filePath,
			activeSession: mgr.getActive()?.id ?? ""
		}
	};
}
// src/extensions/session-tool/operations/list.ts
/** Keep only the sessions whose liveness matches the filter. */
function filterByState(sessions, filterState) {
	if (filterState !== "active" && filterState !== "inactive") return sessions;
	return sessions.filter((s) => s.isActive === (filterState === "active"));
}
/** Newest first by default; the explicit keys sort by name or id. */
function sortSessions(sessions, sortBy) {
	if (sortBy === "name") sessions.sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));
	else if (sortBy === "id") sessions.sort((a, b) => a.id.localeCompare(b.id));
	else sessions.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
	return sessions;
}
function operationList(mgr, params) {
	const includeDisposed = params.filterState === "all";
	let sessions = filterByState(mgr.list({ includeDisposed }), params.filterState);
	sessions = sortSessions(sessions, params.sortBy);
	if (params.limit && params.limit > 0) sessions = sessions.slice(0, params.limit);
	return { sessions };
}
// src/extensions/session-tool/operations/info.ts
/** The human-readable info block. */
function formatSessionInfo(meta, childCount) {
	return `📄 Session Info:\nID: ${meta.id}\nName: ${meta.name ?? "(unnamed)"}\nState: ${meta.state}\nActive: ${meta.isActive}\nTags: ${meta.tags.length > 0 ? meta.tags.join(", ") : "(none)"}\nFile: ${meta.filePath}\nParent: ${meta.parentId ?? "(none)"}\nCreated: ${meta.createdAt.toLocaleString()}\nChildren: ${childCount}`;
}
/** The structured payload for programmatic callers. */
function sessionInfoDetails(meta, childCount) {
	return {
		operation: "info",
		session: {
			id: meta.id,
			name: meta.name ?? "",
			state: meta.state,
			isActive: meta.isActive,
			tags: meta.tags,
			filePath: meta.filePath,
			parentId: meta.parentId,
			createdAt: meta.createdAt.toISOString(),
			childCount
		}
	};
}
function operationInfo(mgr, params) {
	const sessionId = params.sessionId ?? mgr.getActive()?.id;
	if (sessionId === void 0 || sessionId === "") throw new Error("No active session and no sessionId provided");
	const meta = mgr.get(sessionId);
	if (meta === null || meta === void 0) throw new Error(`Session not found: ${sessionId}`);
	const childCount = mgr.getRegistry().getChildren(meta.id).length;
	return {
		content: [{
			type: "text",
			text: formatSessionInfo(meta, childCount)
		}],
		details: sessionInfoDetails(meta, childCount)
	};
}
// src/extensions/session-tool/operations/rename.ts
function operationRename(mgr, params) {
	const sessionId = resolveSessionId(mgr, params);
	validateName(params.name);
	return buildRenameResult(sessionId, performRename(mgr, sessionId, params.name ?? ""));
}
function resolveSessionId(mgr, params) {
	const sessionId = params.sessionId ?? mgr.getActive()?.id;
	if (!sessionId) throw new Error("No active session and no sessionId provided");
	return sessionId;
}
function validateName(name) {
	if (!name) throw new Error("Name is required for rename operation");
}
function performRename(mgr, sessionId, name) {
	const meta = mgr.rename(sessionId, name);
	if (!meta) throw new Error(`Session not found: ${sessionId}`);
	return meta;
}
function buildRenameResult(sessionId, meta) {
	return {
		content: [{
			type: "text",
			text: `✏️ Renamed session ${sessionId} to "${meta.name}"`
		}],
		details: {
			operation: "rename",
			sessionId: meta.id,
			newName: meta.name ?? ""
		}
	};
}
// src/extensions/session-tool/operations/tag.ts
/** The session to tag and the validated action to apply. */
function resolveTagTarget(mgr, params) {
	const sessionId = params.sessionId ?? mgr.getActive()?.id;
	if (!sessionId) throw new Error("No active session and no sessionId provided");
	if (!params.tags || params.tags.length === 0) throw new Error("Tags are required for tag operation");
	if (!params.tagAction) throw new Error("tagAction (add or remove) is required");
	return {
		sessionId,
		tags: params.tags,
		tagAction: params.tagAction
	};
}
function operationTag(mgr, params) {
	const { sessionId, tags, tagAction } = resolveTagTarget(mgr, params);
	const meta = tagAction === "add" ? mgr.addTags(sessionId, ...tags) : mgr.removeTags(sessionId, ...tags);
	if (!meta) throw new Error(`Session not found: ${sessionId}`);
	return {
		content: [{
			type: "text",
			text: `🏷️ ${tagAction === "add" ? "Added" : "Removed"} tags ${tags.join(", ")} to session ${sessionId}. Current tags: ${meta.tags.join(", ") || "(none)"}`
		}],
		details: {
			operation: "tag",
			action: tagAction,
			sessionId: meta.id,
			tags: meta.tags
		}
	};
}
// src/extensions/session-tool/operations/delete.ts
async function operationDelete(mgr, params) {
	const sessionId = params.sessionId ?? mgr.getActive()?.id;
	if (sessionId === void 0 || sessionId === "") throw new Error("No active session and no sessionId provided");
	await mgr.dispose(sessionId);
	return {
		content: [{
			type: "text",
			text: `🗑️ Deleted session from registry: ${sessionId}\n(Note: session file remains on disk)`
		}],
		details: {
			operation: "delete",
			sessionId
		}
	};
}
// src/extensions/session-tool/operations/export.ts
function operationExport(mgr, params) {
	const meta = getSessionMeta(mgr, resolveExportSession(mgr, params));
	return buildExportResult(meta, params.exportFormat ?? "json", resolveExportPath(params, meta));
}
function resolveExportSession(mgr, params) {
	const sessionId = params.sessionId ?? mgr.getActive()?.id;
	if (!sessionId) throw new Error("No active session and no sessionId provided");
	return sessionId;
}
function getSessionMeta(mgr, sessionId) {
	const meta = mgr.get(sessionId);
	if (!meta) throw new Error(`Session not found: ${sessionId}`);
	return meta;
}
function resolveExportPath(params, meta) {
	if (params.exportPath) return params.exportPath;
	return `session-${meta.name ? meta.name.toLowerCase().replace(/[^a-z0-9]/g, "_") : meta.id}-${Date.now()}.${params.exportFormat ?? "json"}`;
}
function buildExportResult(meta, format, exportPath) {
	return {
		content: [{
			type: "text",
			text: `⚠️ Session export is not yet fully implemented.\nTarget: ${exportPath} (format: ${format})\n(Session data for ${meta.id} is available in the session registry; full file export requires AgentSession API integration)`
		}],
		details: {
			operation: "export",
			sessionId: meta.id,
			format,
			path: exportPath
		}
	};
}
// src/extensions/session-tool/operations/tree.ts
function operationTree(mgr) {
	const tree = mgr.getTree();
	const rootInfo = mgr.getRoot();
	return {
		content: [{
			type: "text",
			text: buildTreeText(rootInfo, renderTree(tree.roots))
		}],
		details: buildTreeDetails(rootInfo, tree)
	};
}
function buildTreeText(rootInfo, lines) {
	return `🌳 Session Tree:\n` + (rootInfo !== null && rootInfo !== void 0 ? `Root: ${rootInfo.id} "${rootInfo.name ?? "(unnamed)"}"\n` : "") + lines.join("\n");
}
function buildTreeDetails(rootInfo, tree) {
	return {
		operation: "tree",
		rootId: rootInfo?.id ?? void 0,
		totalNodes: tree.roots.reduce((acc, n) => acc + countNodes(n), 0)
	};
}
// src/extensions/session-tool/operations/history.ts
const DEFAULT_HISTORY_LIMIT = 20;
function operationHistory(mgr, params) {
	const limit = params.limit ?? DEFAULT_HISTORY_LIMIT;
	const history = mgr.getHistory(limit);
	return {
		content: [{
			type: "text",
			text: buildHistoryText(history)
		}],
		details: buildHistoryDetails(history)
	};
}
function buildHistoryText(history) {
	const lines = history.map((h) => `${h.timestamp.toLocaleTimeString()} [${h.operation}] ${h.sessionId} - ${JSON.stringify(h.details)}`);
	return `📜 Operation History (last ${history.length} entries):\n` + lines.join("\n");
}
function buildHistoryDetails(history) {
	return {
		operation: "history",
		count: history.length,
		entries: history.map((h) => ({
			timestamp: h.timestamp.toISOString(),
			operation: h.operation,
			sessionId: h.sessionId,
			details: h.details
		}))
	};
}
// src/extensions/session-tool/operations/status.ts
function operationStatus(mgr) {
	const active = mgr.getActive();
	const root = mgr.getRoot();
	const children = mgr.getChildren();
	const diagnostics = mgr.getDiagnostics();
	return {
		content: [{
			type: "text",
			text: buildStatusText(active, root, children, diagnostics)
		}],
		details: buildStatusDetails(active, root, children, diagnostics)
	};
}
function buildStatusText(active, root, children, diagnostics) {
	const diag = diagnostics;
	return `📊 Session Status:\nActive Session: ${active?.id ?? "none"} ${active?.name ? `("${active.name}")` : ""}\nRoot Session: ${root?.id ?? "none"}\nTotal Sessions: ${diag.totalSessions}\nChildren: ${children.length}\nDisposed: ${diag.disposedCount}\nHistory Entries: ${diag.historySize}`;
}
function buildStatusDetails(active, root, children, diagnostics) {
	return {
		operation: "status",
		diagnostics,
		activeSession: active ? {
			id: active.id,
			name: active.name ?? "",
			filePath: active.filePath
		} : null,
		rootSession: root ? {
			id: root.id,
			name: root.name ?? "",
			filePath: root.filePath
		} : null,
		children: children.map((c) => ({
			id: c.id,
			name: c.name ?? ""
		}))
	};
}
// src/extensions/session-tool/operations/diagnostics.ts
const KIB = 1024;
const BYTES_PER_MB = KIB * KIB;
function operationDiagnostics(mgr) {
	const diag = mgr.getDiagnostics();
	const registryExport = mgr.exportMetadata();
	const system = collectSystemInfo();
	return {
		content: [{
			type: "text",
			text: buildDiagnosticsText(diag, system, registryExport)
		}],
		details: buildDiagnosticsDetails(diag, system, registryExport)
	};
}
function collectSystemInfo() {
	return {
		memory: process.memoryUsage(),
		uptime: process.uptime(),
		nodeVersion: process.version,
		platform: process.platform
	};
}
function buildDiagnosticsText(diag, system, registryExport) {
	return `🔍 Diagnostics:\nTotal Sessions: ${diag.totalSessions}\nActive: ${diag.activeSessionId}\nRoot: ${diag.rootSessionId}\nChildren: ${diag.childCount}\nDisposed: ${diag.disposedCount}\nHistory Size: ${diag.historySize}\nSystem Uptime: ${system.uptime.toFixed(2)}s\nNode: ${system.nodeVersion} (${system.platform})\nMemory (RSS): ${(system.memory.rss / BYTES_PER_MB).toFixed(2)} MB\n\nRegistry State:\n${JSON.stringify(registryExport, null, 2)}`;
}
function buildDiagnosticsDetails(diag, system, registryExport) {
	return {
		operation: "diagnostics",
		...diag,
		system,
		registryExport
	};
}
// src/extensions/session-tool/operations/cleanup.ts
const HOURS_PER_DAY = 24;
const MINUTES_PER_HOUR = 60;
const SECONDS_PER_MINUTE = 60;
const MS_PER_SECOND = 1e3;
const DEFAULT_OLDER_THAN_DAYS = 30;
const DEFAULT_KEEP_COUNT = 100;
function getSessionDir(sessionManager) {
	const sessionDir = sessionManager.dir ?? sessionManager.sessionDir;
	if (!sessionDir) throw new Error("Cannot determine session directory");
	return sessionDir;
}
async function readSessionFiles(sessionDir) {
	return (await fs.readdir(sessionDir, { withFileTypes: true })).filter((e) => e.isFile() && e.name.endsWith(".jsonl")).map((e) => path.join(sessionDir, e.name));
}
async function getFileStats(files) {
	return (await Promise.all(files.map(async (file) => {
		const stat = await fs.stat(file);
		return {
			file,
			mtime: stat.mtime,
			size: stat.size
		};
	}))).sort((a, b) => a.mtime.getTime() - b.mtime.getTime());
}
function selectFilesToDelete(fileStats, olderThanDays, keepCount) {
	const cutoff = Date.now() - olderThanDays * HOURS_PER_DAY * MINUTES_PER_HOUR * SECONDS_PER_MINUTE * MS_PER_SECOND;
	const toDelete = [];
	for (let i = 0; i < fileStats.length; i++) {
		const stat = fileStats[i];
		if (stat === void 0) continue;
		const { file, mtime } = stat;
		if (fileStats.length - i > keepCount) toDelete.push(file);
		else if (mtime.getTime() < cutoff) toDelete.push(file);
	}
	return [...new Set(toDelete)];
}
async function deleteFiles(files) {
	await Promise.all(files.map((file) => fs.unlink(file).catch((err) => logger.error(`Failed to delete ${file}: ${err}`))));
}
function recordCleanupStats(mgr, count) {
	mgr.recordCleanup?.(count);
}
function buildCleanupResult(operation, filesConsidered, filesAffected, deletedFiles, olderThanDays, keepCount) {
	const isDryRun = operation === "dry-run";
	const { verb, emoji, action } = getCleanupLabels(isDryRun);
	return {
		content: [{
			type: "text",
			text: `${emoji} ${action}: ${verb} ${filesAffected} session files (older than ${olderThanDays} days, keep most recent ${keepCount}).`
		}],
		details: buildCleanupDetails(isDryRun, filesConsidered, filesAffected, deletedFiles)
	};
}
function getCleanupLabels(isDryRun) {
	if (isDryRun) return {
		verb: "would delete",
		emoji: "🧹",
		action: "Cleanup dry-run"
	};
	return {
		verb: "deleted",
		emoji: "✅",
		action: "Cleanup complete"
	};
}
function buildCleanupDetails(isDryRun, filesConsidered, filesAffected, _deletedFiles) {
	return {
		operation: "cleanup",
		dryRun: isDryRun,
		filesConsidered,
		filesAffected,
		deletedFiles: _deletedFiles,
		...isDryRun ? { filesToDelete: filesAffected } : { filesDeleted: filesAffected }
	};
}
async function operationCleanup(mgr, params) {
	const { sessionDir, olderThanDays, keepCount } = await prepareCleanup(mgr, params);
	const fileStats = await getFileStats(await readSessionFiles(sessionDir));
	const uniqueDelete = selectFilesToDelete(fileStats, olderThanDays, keepCount);
	if (params.dryRun) return buildDryRunResult(fileStats, uniqueDelete, olderThanDays, keepCount);
	return await performCleanup(mgr, fileStats, uniqueDelete, olderThanDays, keepCount);
}
function buildDryRunResult(fileStats, uniqueDelete, olderThanDays, keepCount) {
	return buildCleanupResult("dry-run", fileStats.length, uniqueDelete.length, uniqueDelete.map((f) => path.basename(f)), olderThanDays, keepCount);
}
async function performCleanup(mgr, fileStats, uniqueDelete, olderThanDays, keepCount) {
	await deleteFiles(uniqueDelete);
	recordCleanupStats(mgr, uniqueDelete.length);
	return buildCleanupResult("complete", fileStats.length, uniqueDelete.length, uniqueDelete.map((f) => path.basename(f)), olderThanDays, keepCount);
}
async function prepareCleanup(mgr, params) {
	return {
		sessionDir: getSessionDir((await resolveSessionManager(mgr)).sessionManager),
		olderThanDays: params.olderThanDays ?? DEFAULT_OLDER_THAN_DAYS,
		keepCount: params.keepCount ?? DEFAULT_KEEP_COUNT
	};
}
function resolveSessionManager(mgr) {
	const sessionManager = mgr.getRuntime().services?.sessionManager;
	if (!sessionManager) throw new Error("Session manager not available");
	return Promise.resolve({ sessionManager });
}
// src/extensions/session-tool/handoff.ts
const DEFAULT_HANDOFF_DIR = "docs/session_handoffs";
function buildHandoffBusPaths(sessionId) {
	const safe = sessionId.replace(/[^a-zA-Z0-9_-]/g, "_");
	return {
		sessionId: safe,
		busFile: `${DEFAULT_HANDOFF_DIR}/${safe}/bus.md`,
		outputFile: `${DEFAULT_HANDOFF_DIR}/${safe}/output.md`,
		statusFile: `${DEFAULT_HANDOFF_DIR}/${safe}/status.json`
	};
}
// src/extensions/session-tool/operations/handoff.ts
async function ensureDir(dir) {
	await fs.mkdir(dir, { recursive: true });
}
function nowISO() {
	return (/* @__PURE__ */ new Date()).toISOString();
}
function formatList(items, emptyText) {
	return items.length > 0 ? items.map((i) => `- ${i}`).join("\n") : emptyText;
}
function buildContractSections(contract) {
	return [
		`## Allowed Files`,
		formatList(contract.allowedFiles ?? [], "(none)"),
		"",
		`## Output Path`,
		contract.outputPath ?? "",
		"",
		`## Done Criteria`,
		formatList(contract.doneCriteria ?? [], "(none)"),
		""
	];
}
function buildContractContentShort(params) {
	const { name, sessionId, created, contract } = params;
	const sections = buildContractSections(contract);
	return [
		`# Contract for ${name ?? "child"}`,
		`SessionID: ${sessionId}`,
		`Created: ${created}`,
		"",
		`## Mission`,
		contract.mission,
		"",
		...sections
	].join("\n");
}
function buildStatusContent(contract, outputPath, created) {
	return JSON.stringify({
		status: "pending",
		createdAt: created,
		mission: contract.mission,
		outputPath
	}, null, 2);
}
async function operationPrepareChild(mgr, params) {
	const contract = params.contract;
	validateContract(contract);
	return await prepareChildBus(mgr, await createChildWithTags(mgr, params), params, contract);
}
async function prepareChildBus(_mgr, meta, params, contract) {
	const busPaths = buildHandoffBusPaths(meta.id);
	await ensureDir(path.dirname(busPaths.busFile));
	return await writeChildContract(meta, busPaths, params, contract, nowISO());
}
async function writeChildContract(meta, busPaths, params, contract, created) {
	const outputPath = contract.outputPath ?? busPaths.outputFile;
	await writeContractFiles(busPaths, buildContractContentShort({
		...params.name !== void 0 ? { name: params.name } : {},
		sessionId: meta.id,
		created,
		contract
	}), contract, outputPath, created);
	return buildPrepareChildResult(meta, busPaths, outputPath);
}
function buildPrepareChildResult(meta, busPaths, outputPath) {
	return {
		content: [{
			type: "text",
			text: `Prepared child ${meta.id} (${meta.name}). Contract written to ${busPaths.busFile}`
		}],
		details: {
			operation: "prepare_child",
			sessionId: meta.id,
			contractPath: busPaths.busFile,
			outputPath,
			statusPath: busPaths.statusFile,
			busPaths
		}
	};
}
function validateContract(contract) {
	if (contract === null || contract === void 0 || typeof contract !== "object") throw new Error("contract.mission is required for prepare_child");
	const contractObj = contract;
	if (contractObj["mission"] === void 0 || typeof contractObj["mission"] !== "string") throw new Error("contract.mission is required for prepare_child");
}
async function createChildWithTags(_mgr, params) {
	const opts = {};
	if (params.name !== void 0) opts.name = params.name;
	if (params.tags !== void 0) opts.tags = [
		"child",
		"handoff",
		...params.tags
	];
	return await _mgr.createChild(opts);
}
async function writeContractFiles(busPaths, contractContent, contract, outputPath, created) {
	await fs.writeFile(busPaths.busFile, contractContent, "utf8");
	await fs.writeFile(busPaths.statusFile, buildStatusContent(contract, outputPath, created), "utf8");
}
async function operationChildRead(mgr, params) {
	const active = mgr.getActive();
	if (!active) throw new Error("No active session");
	const sessionId = params.sessionId ?? active.id;
	const busPaths = buildHandoffBusPaths(sessionId);
	let contract;
	try {
		contract = await fs.readFile(busPaths.busFile, "utf8");
	} catch {
		throw new Error(`Contract not found for session ${sessionId}. Did you use prepare_child?`);
	}
	return {
		content: [{
			type: "text",
			text: contract
		}],
		details: {
			operation: "child_read",
			sessionId,
			contractPath: busPaths.busFile
		}
	};
}
async function operationChildWrite(mgr, params) {
	const active = mgr.getActive();
	if (!active) throw new Error("No active session - child_write must be called from within child session");
	const sessionId = params.sessionId ?? active.id;
	if (params.content.length === 0) throw new Error("content is required for child_write");
	const busPaths = buildHandoffBusPaths(sessionId);
	await ensureDir(path.dirname(busPaths.outputFile));
	await fs.writeFile(busPaths.outputFile, params.content, "utf8");
	const statusContent = JSON.stringify({
		status: "completed",
		completedAt: nowISO(),
		lastCheckpoint: params.checkpoint ?? null,
		outputPath: busPaths.outputFile
	}, null, 2);
	await fs.writeFile(busPaths.statusFile, statusContent, "utf8");
	mgr.addTags(sessionId, "completed");
	return {
		content: [{
			type: "text",
			text: `Output written to ${busPaths.outputFile}. Status updated.`
		}],
		details: {
			operation: "child_write",
			sessionId,
			outputPath: busPaths.outputFile,
			statusPath: busPaths.statusFile
		}
	};
}
async function operationParentRead(mgr, params) {
	if (!params.sessionId) throw new Error("sessionId is required for parent_read");
	if (!mgr.get(params.sessionId)) throw new Error(`Session not found: ${params.sessionId}`);
	const busPaths = buildHandoffBusPaths(params.sessionId);
	let output;
	let status;
	try {
		[output, status] = await Promise.all([fs.readFile(busPaths.outputFile, "utf8"), fs.readFile(busPaths.statusFile, "utf8")]);
	} catch {
		throw new Error(`Output or status not found for session ${params.sessionId}. Child may not have completed.`);
	}
	return {
		content: [{
			type: "text",
			text: `Output from ${params.sessionId}:\n${output}\n\nStatus:\n${status}`
		}],
		details: {
			operation: "parent_read",
			sessionId: params.sessionId,
			output,
			status: JSON.parse(status),
			outputPath: busPaths.outputFile,
			statusPath: busPaths.statusFile
		}
	};
}
async function operationCompleteChild(mgr, params) {
	const active = mgr.getActive();
	const sessionId = params.sessionId ?? active?.id;
	if (sessionId === void 0 || sessionId === "") throw new Error("No session specified");
	const busPaths = buildHandoffBusPaths(sessionId);
	const statusContent = JSON.stringify({
		status: "completed",
		completedAt: nowISO(),
		outputPath: busPaths.outputFile
	}, null, 2);
	await fs.writeFile(busPaths.statusFile, statusContent, "utf8");
	mgr.addTags(sessionId, "completed");
	return {
		content: [{
			type: "text",
			text: `Child ${sessionId} marked completed.`
		}],
		details: {
			operation: "complete_child",
			sessionId,
			statusPath: busPaths.statusFile
		}
	};
}
// src/extensions/session-tool/operations/context.ts
function operationBuildSessionContext(mgr, _params) {
	const ctx = mgr.buildSessionContext();
	return {
		content: [{
			type: "text",
			text: `📋 Session context: ${ctx.messages.length} messages, thinkingLevel=${ctx.thinkingLevel}`
		}],
		details: {
			operation: "buildSessionContext",
			messages: ctx.messages.length,
			thinkingLevel: ctx.thinkingLevel
		}
	};
}
function operationBuildSessionProjection(mgr, _params) {
	const proj = mgr.buildSessionProjection();
	return {
		content: [{
			type: "text",
			text: `📐 Session projection: ${proj.entries.length} entries, ${proj.messages.length} messages`
		}],
		details: {
			operation: "buildSessionProjection",
			entries: proj.entries.length,
			messages: proj.messages.length
		}
	};
}
function operationBuildContextEntries(mgr, _params) {
	const entries = mgr.buildContextEntries();
	return {
		content: [{
			type: "text",
			text: `📝 Context entries: ${entries.length}`
		}],
		details: {
			operation: "buildContextEntries",
			count: entries.length
		}
	};
}
function operationAppendMessage(mgr, params) {
	const role = params.role ?? "user";
	const content = params.content ?? "";
	return {
		content: [{
			type: "text",
			text: `💬 Message appended (entry ${mgr.appendMessage({
				role,
				content
			})})`
		}],
		details: {
			operation: "appendMessage",
			role
		}
	};
}
function operationAppendThinkingLevelChange(mgr, params) {
	const level = params.thinkingLevel ?? "off";
	return {
		content: [{
			type: "text",
			text: `🧠 Thinking level change appended (entry ${mgr.appendThinkingLevelChange(level)})`
		}],
		details: {
			operation: "appendThinkingLevelChange",
			thinkingLevel: level
		}
	};
}
function operationAppendModelChange(mgr, params) {
	const provider = params.provider ?? "";
	const modelId = params.modelId ?? "";
	return {
		content: [{
			type: "text",
			text: `🔧 Model change appended (entry ${mgr.appendModelChange(provider, modelId)})`
		}],
		details: {
			operation: "appendModelChange",
			provider,
			modelId
		}
	};
}
function operationAppendUsage(mgr, params) {
	const kind = params.kind ?? "";
	const provider = params.provider ?? "";
	const model = params.model ?? "";
	const usage = params.usage ?? {};
	const note = params.note ?? "";
	const entryId = mgr.appendUsage(kind, provider, model, usage, note);
	return {
		content: [{
			type: "text",
			text: `📊 Usage appended (entry ${String(entryId)})`
		}],
		details: {
			operation: "appendUsage",
			kind
		}
	};
}
function operationAppendCompaction(mgr, params) {
	const summary = params.summary ?? "";
	const firstKeptEntryId = params.firstKeptEntryId ?? null;
	const tokensBefore = params.tokensBefore ?? 0;
	const entryId = mgr.appendCompaction(summary, firstKeptEntryId, tokensBefore, params.details, params.fromHook, params.usage);
	return {
		content: [{
			type: "text",
			text: `🗜️ Compaction appended (entry ${String(entryId)})`
		}],
		details: {
			operation: "appendCompaction",
			tokensBefore
		}
	};
}
function operationAppendCustomEntry(mgr, params) {
	const customType = params.customType ?? "";
	return {
		content: [{
			type: "text",
			text: `📎 Custom entry appended (entry ${mgr.appendCustomEntry(customType, params.data)})`
		}],
		details: {
			operation: "appendCustomEntry",
			customType
		}
	};
}
function operationAppendSessionInfo(mgr, params) {
	const name = params.name ?? "";
	return {
		content: [{
			type: "text",
			text: `ℹ️ Session info appended (entry ${mgr.appendSessionInfo(name)})`
		}],
		details: {
			operation: "appendSessionInfo",
			name
		}
	};
}
function operationAppendCustomMessageEntry(mgr, params) {
	if (!params.customType || params.content === void 0 || params.display === void 0) throw new Error("customType, content, and display are required for appendCustomMessageEntry");
	return {
		content: [{
			type: "text",
			text: `💌 Custom message appended (entry ${mgr.appendCustomMessageEntry(params.customType, params.content, params.display, params.details)})`
		}],
		details: {
			operation: "appendCustomMessageEntry",
			customType: params.customType,
			display: params.display
		}
	};
}
function operationAppendContextEdit(mgr, params) {
	if (!params.targetId) throw new Error("targetId is required for appendContextEdit");
	return {
		content: [{
			type: "text",
			text: `✏️ Context edit appended (entry ${mgr.appendContextEdit(params.targetId, params.replacement ?? null)})`
		}],
		details: {
			operation: "appendContextEdit",
			targetId: params.targetId
		}
	};
}
function operationAppendLabelChange(mgr, params) {
	if (!params.targetId) throw new Error("targetId is required for appendLabelChange");
	return {
		content: [{
			type: "text",
			text: `🏷️ Label change appended (entry ${mgr.appendLabelChange(params.targetId, params.label)})`
		}],
		details: {
			operation: "appendLabelChange",
			targetId: params.targetId,
			label: params.label ?? ""
		}
	};
}
// src/extensions/session-tool/operations/agent-tools-state.ts
function operationGetActiveToolNames(mgr, _params) {
	const tools = mgr.getActiveToolNames();
	return {
		content: [{
			type: "text",
			text: `🛠️ Active tools: ${tools.join(", ")}`
		}],
		details: {
			operation: "getActiveToolNames",
			tools
		}
	};
}
function operationGetAllTools(mgr, _params) {
	const tools = mgr.getAllTools();
	return {
		content: [{
			type: "text",
			text: `📦 All tools: ${tools.length}`
		}],
		details: {
			operation: "getAllTools",
			count: tools.length,
			tools
		}
	};
}
function operationGetToolDefinition(mgr, params) {
	const name = params.name;
	if (!name) throw new Error("name is required for getToolDefinition");
	const def = mgr.getToolDefinition(name);
	return {
		content: [{
			type: "text",
			text: `🔧 Tool definition ${name}: ${JSON.stringify(def)}`
		}],
		details: {
			operation: "getToolDefinition",
			name,
			definition: def
		}
	};
}
function operationGetExtensionRunner(mgr, _params) {
	const runner = mgr.getExtensionRunner();
	return {
		content: [{
			type: "text",
			text: `🔌 Extension runner: ${JSON.stringify(runner)}`
		}],
		details: {
			operation: "getExtensionRunner",
			extensionRunner: runner
		}
	};
}
function operationIsStreaming(mgr, _params) {
	const streaming = mgr.isStreaming;
	return {
		content: [{
			type: "text",
			text: `📡 Is streaming: ${streaming}`
		}],
		details: {
			operation: "isStreaming",
			isStreaming: streaming
		}
	};
}
function operationIsIdle(mgr, _params) {
	const idle = mgr.isIdle;
	return {
		content: [{
			type: "text",
			text: `😴 Is idle: ${idle}`
		}],
		details: {
			operation: "isIdle",
			isIdle: idle
		}
	};
}
function operationIsCompacting(mgr, _params) {
	const compacting = mgr.isCompacting;
	return {
		content: [{
			type: "text",
			text: `🗜️ Is compacting: ${compacting}`
		}],
		details: {
			operation: "isCompacting",
			isCompacting: compacting
		}
	};
}
function operationIsRetrying(mgr, _params) {
	const retrying = mgr.isRetrying;
	return {
		content: [{
			type: "text",
			text: `🔄 Is retrying: ${retrying}`
		}],
		details: {
			operation: "isRetrying",
			isRetrying: retrying
		}
	};
}
async function operationAbort(mgr, _params) {
	await mgr.abort();
	return {
		content: [{
			type: "text",
			text: "🛑 Agent aborted"
		}],
		details: { operation: "abort" }
	};
}
function operationWaitForIdleAgent(mgr, _params) {
	mgr.waitForIdle();
	return {
		content: [{
			type: "text",
			text: "⏳ Agent is idle"
		}],
		details: { operation: "waitForIdleAgent" }
	};
}
async function operationSessionSetModel(mgr, params) {
	const modelId = params.modelId;
	if (!modelId) throw new Error("modelId is required for sessionSetModel");
	await mgr.sessionSetModel(modelId, params.persist);
	return {
		content: [{
			type: "text",
			text: `🧠 Model set to: ${modelId}`
		}],
		details: {
			operation: "sessionSetModel",
			modelId,
			persist: params.persist
		}
	};
}
async function operationSessionCycleModel(mgr, params) {
	const result = await mgr.sessionCycleModel(params.direction);
	return {
		content: [{
			type: "text",
			text: `🔄 Cycled model: ${JSON.stringify(result)}`
		}],
		details: {
			operation: "sessionCycleModel",
			direction: params.direction ?? "forward",
			result
		}
	};
}
function operationSessionSetThinkingLevel(mgr, params) {
	const level = params.level;
	if (!level) throw new Error("level is required for sessionSetThinkingLevel");
	mgr.sessionSetThinkingLevel(level, params.persist);
	return {
		content: [{
			type: "text",
			text: `🧠 Thinking level set to: ${level}`
		}],
		details: {
			operation: "sessionSetThinkingLevel",
			level,
			persist: params.persist
		}
	};
}
function operationSessionCycleThinkingLevel(mgr, _params) {
	const level = mgr.sessionCycleThinkingLevel();
	return {
		content: [{
			type: "text",
			text: `🔄 Cycled thinking level: ${level ?? "(none)"}`
		}],
		details: {
			operation: "sessionCycleThinkingLevel",
			level
		}
	};
}
function operationGetAvailableThinkingLevels(mgr, _params) {
	const levels = mgr.getAvailableThinkingLevels();
	return {
		content: [{
			type: "text",
			text: `📊 Available thinking levels: ${levels.join(", ")}`
		}],
		details: {
			operation: "getAvailableThinkingLevels",
			levels
		}
	};
}
function operationSupportsThinking(mgr, _params) {
	const supports = mgr.supportsThinking();
	return {
		content: [{
			type: "text",
			text: `🧠 Supports thinking: ${supports}`
		}],
		details: {
			operation: "supportsThinking",
			supportsThinking: supports
		}
	};
}
// src/extensions/session-tool/operations/agent-messaging.ts
async function operationSessionSendUserMessage(mgr, params) {
	const content = params.content;
	if (!content) throw new Error("content is required for sessionSendUserMessage");
	await mgr.sessionSendUserMessage(content, params.deliverAs);
	return {
		content: [{
			type: "text",
			text: `📨 User message sent: ${content}`
		}],
		details: {
			operation: "sessionSendUserMessage",
			content,
			deliverAs: params.deliverAs
		}
	};
}
async function operationSessionSendCustomMessage(mgr, params) {
	if (!params.customType || params.content === void 0 || params.display === void 0) throw new Error("customType, content, and display are required for sessionSendCustomMessage");
	await mgr.sessionSendCustomMessage(params.customType, params.content, params.display, params.details);
	return {
		content: [{
			type: "text",
			text: `💌 Custom message sent: ${params.customType}`
		}],
		details: {
			operation: "sessionSendCustomMessage",
			customType: params.customType,
			display: params.display
		}
	};
}
async function operationSessionSteer(mgr, params) {
	const text = params.text;
	if (!text) throw new Error("text is required for sessionSteer");
	const result = await mgr.sessionSteer(text);
	return {
		content: [{
			type: "text",
			text: `🎯 Steer queued: ${result.disposition}`
		}],
		details: {
			operation: "sessionSteer",
			text,
			disposition: result.disposition
		}
	};
}
async function operationSessionFollowUp(mgr, params) {
	const text = params.text;
	if (!text) throw new Error("text is required for sessionFollowUp");
	const result = await mgr.sessionFollowUp(text);
	return {
		content: [{
			type: "text",
			text: `⏭️ Follow-up queued: ${result.disposition}`
		}],
		details: {
			operation: "sessionFollowUp",
			text,
			disposition: result.disposition
		}
	};
}
function operationSessionClearQueue(mgr, _params) {
	const result = mgr.sessionClearQueue();
	return {
		content: [{
			type: "text",
			text: `🗑️ Queue cleared: ${result.steering.length} steering, ${result.followUp.length} follow-up`
		}],
		details: {
			operation: "sessionClearQueue",
			steering: result.steering,
			followUp: result.followUp
		}
	};
}
function operationPendingMessageCount(mgr, _params) {
	const count = mgr.pendingMessageCount;
	return {
		content: [{
			type: "text",
			text: `📬 Pending messages: ${count}`
		}],
		details: {
			operation: "pendingMessageCount",
			count
		}
	};
}
function operationGetSteeringMessages(mgr, _params) {
	const messages = mgr.getSteeringMessages();
	return {
		content: [{
			type: "text",
			text: `🎯 Steering messages: ${messages.length}`
		}],
		details: {
			operation: "getSteeringMessages",
			messages
		}
	};
}
function operationGetFollowUpMessages(mgr, _params) {
	const messages = mgr.getFollowUpMessages();
	return {
		content: [{
			type: "text",
			text: `⏭️ Follow-up messages: ${messages.length}`
		}],
		details: {
			operation: "getFollowUpMessages",
			messages
		}
	};
}
function operationSessionRecordBashResult(mgr, params) {
	const command = params.command;
	if (!command) throw new Error("command is required for sessionRecordBashResult");
	mgr.sessionRecordBashResult(command, params.result, params.excludeFromContext);
	return {
		content: [{
			type: "text",
			text: `💾 Bash result recorded: ${command}`
		}],
		details: {
			operation: "sessionRecordBashResult",
			command
		}
	};
}
function operationSessionAbortBash(mgr, _params) {
	mgr.sessionAbortBash();
	return {
		content: [{
			type: "text",
			text: "🛑 Bash aborted"
		}],
		details: { operation: "sessionAbortBash" }
	};
}
function operationIsBashRunning(mgr, _params) {
	const running = mgr.isBashRunning;
	return {
		content: [{
			type: "text",
			text: `💻 Is bash running: ${running}`
		}],
		details: {
			operation: "isBashRunning",
			isBashRunning: running
		}
	};
}
function operationHasPendingBashMessages(mgr, _params) {
	const pending = mgr.hasPendingBashMessages;
	return {
		content: [{
			type: "text",
			text: `📬 Has pending bash messages: ${pending}`
		}],
		details: {
			operation: "hasPendingBashMessages",
			hasPendingBashMessages: pending
		}
	};
}
function operationGetUserMessagesForForking(mgr, _params) {
	const messages = mgr.getUserMessagesForForking();
	return {
		content: [{
			type: "text",
			text: `🍴 User messages for forking: ${messages.length}`
		}],
		details: {
			operation: "getUserMessagesForForking",
			messages
		}
	};
}
function operationGetContextUsage(mgr, _params) {
	const usage = mgr.getContextUsage();
	return {
		content: [{
			type: "text",
			text: `📊 Context usage: ${JSON.stringify(usage)}`
		}],
		details: {
			operation: "getContextUsage",
			contextUsage: usage
		}
	};
}
function operationGetLastAssistantText(mgr, _params) {
	const text = mgr.getLastAssistantText();
	return {
		content: [{
			type: "text",
			text: `💬 Last assistant text: ${text ?? "(none)"}`
		}],
		details: {
			operation: "getLastAssistantText",
			text
		}
	};
}
function operationCreateReplacedSessionContext(mgr, _params) {
	return {
		content: [{
			type: "text",
			text: `🔄 Replaced session context created`
		}],
		details: {
			operation: "createReplacedSessionContext",
			context: mgr.createReplacedSessionContext()
		}
	};
}
function operationHasExtensionHandlers(mgr, params) {
	const eventType = params.eventType;
	if (!eventType) throw new Error("eventType is required for hasExtensionHandlers");
	const has = mgr.hasExtensionHandlers(eventType);
	return {
		content: [{
			type: "text",
			text: `🔌 Has extension handlers for ${eventType}: ${has}`
		}],
		details: {
			operation: "hasExtensionHandlers",
			eventType,
			hasHandlers: has
		}
	};
}
// src/extensions/session-tool/operations/agent-cache-getters.ts
function operationSessionSetCacheWarmingMode(mgr, params) {
	const mode = params.mode;
	if (!mode) throw new Error("mode is required for sessionSetCacheWarmingMode");
	mgr.sessionSetCacheWarmingMode(mode);
	return {
		content: [{
			type: "text",
			text: `🔥 Cache warming mode set to: ${mode}`
		}],
		details: {
			operation: "sessionSetCacheWarmingMode",
			mode
		}
	};
}
function operationGetCacheWarmingStatus(mgr, _params) {
	const status = mgr.getCacheWarmingStatus();
	return {
		content: [{
			type: "text",
			text: `🔥 Cache warming status: ${JSON.stringify(status)}`
		}],
		details: {
			operation: "getCacheWarmingStatus",
			status
		}
	};
}
function operationSessionSetAutoCompactionEnabled(mgr, params) {
	if (params.enabled === void 0) throw new Error("enabled is required for sessionSetAutoCompactionEnabled");
	mgr.sessionSetAutoCompactionEnabled(params.enabled);
	return {
		content: [{
			type: "text",
			text: `⚡ Auto-compaction: ${params.enabled}`
		}],
		details: {
			operation: "sessionSetAutoCompactionEnabled",
			enabled: params.enabled
		}
	};
}
function operationAutoCompactionEnabled(mgr, _params) {
	const enabled = mgr.autoCompactionEnabled;
	return {
		content: [{
			type: "text",
			text: `⚡ Auto-compaction enabled: ${enabled}`
		}],
		details: {
			operation: "autoCompactionEnabled",
			autoCompactionEnabled: enabled
		}
	};
}
function operationSessionAbortCompaction(mgr, _params) {
	mgr.sessionAbortCompaction();
	return {
		content: [{
			type: "text",
			text: "🛑 Compaction aborted"
		}],
		details: { operation: "sessionAbortCompaction" }
	};
}
function operationSessionAbortBranchSummary(mgr, _params) {
	mgr.sessionAbortBranchSummary();
	return {
		content: [{
			type: "text",
			text: "🛑 Branch summary aborted"
		}],
		details: { operation: "sessionAbortBranchSummary" }
	};
}
function operationSessionSetAutoRetryEnabled(mgr, params) {
	if (params.enabled === void 0) throw new Error("enabled is required for sessionSetAutoRetryEnabled");
	mgr.sessionSetAutoRetryEnabled(params.enabled);
	return {
		content: [{
			type: "text",
			text: `🔄 Auto-retry: ${params.enabled}`
		}],
		details: {
			operation: "sessionSetAutoRetryEnabled",
			enabled: params.enabled
		}
	};
}
function operationAutoRetryEnabled(mgr, _params) {
	const enabled = mgr.autoRetryEnabled;
	return {
		content: [{
			type: "text",
			text: `🔄 Auto-retry enabled: ${enabled}`
		}],
		details: {
			operation: "autoRetryEnabled",
			autoRetryEnabled: enabled
		}
	};
}
function operationSessionAbortRetry(mgr, _params) {
	mgr.sessionAbortRetry();
	return {
		content: [{
			type: "text",
			text: "🛑 Retry aborted"
		}],
		details: { operation: "sessionAbortRetry" }
	};
}
function operationGetModelFallbackMessage(mgr, _params) {
	const message = mgr.getModelFallbackMessage();
	return {
		content: [{
			type: "text",
			text: `💬 Model fallback: ${message ?? "(none)"}`
		}],
		details: {
			operation: "getModelFallbackMessage",
			message
		}
	};
}
function operationGetThinkingLevel(mgr, _params) {
	const level = mgr.getThinkingLevel();
	return {
		content: [{
			type: "text",
			text: `🧠 Thinking level: ${level}`
		}],
		details: {
			operation: "getThinkingLevel",
			level
		}
	};
}
function operationGetRoutedModel(mgr, _params) {
	const model = mgr.getRoutedModel();
	return {
		content: [{
			type: "text",
			text: `🎯 Routed model: ${JSON.stringify(model)}`
		}],
		details: {
			operation: "getRoutedModel",
			model
		}
	};
}
function operationGetCallableToolNames(mgr, _params) {
	const tools = mgr.getCallableToolNames();
	return {
		content: [{
			type: "text",
			text: `🔌 Callable tools: ${tools.join(", ")}`
		}],
		details: {
			operation: "getCallableToolNames",
			tools
		}
	};
}
function operationSessionSetActiveToolsByName(mgr, params) {
	const toolNames = params.toolNames;
	if (!toolNames || !Array.isArray(toolNames)) throw new Error("toolNames (string[]) is required for sessionSetActiveToolsByName");
	mgr.sessionSetActiveToolsByName(toolNames);
	return {
		content: [{
			type: "text",
			text: `🛠️ Active tools set: ${toolNames.join(", ")}`
		}],
		details: {
			operation: "sessionSetActiveToolsByName",
			toolNames
		}
	};
}
function operationGetSteeringMode(mgr, _params) {
	const mode = mgr.getSteeringMode();
	return {
		content: [{
			type: "text",
			text: `🎯 Steering mode: ${mode}`
		}],
		details: {
			operation: "getSteeringMode",
			mode
		}
	};
}
function operationGetFollowUpMode(mgr, _params) {
	const mode = mgr.getFollowUpMode();
	return {
		content: [{
			type: "text",
			text: `⏭️ Follow-up mode: ${mode}`
		}],
		details: {
			operation: "getFollowUpMode",
			mode
		}
	};
}
function operationGetScopedModels(mgr, _params) {
	const models = mgr.getScopedModels();
	return {
		content: [{
			type: "text",
			text: `📋 Scoped models: ${models.length}`
		}],
		details: {
			operation: "getScopedModels",
			models
		}
	};
}
function operationSessionSetScopedModels(mgr, params) {
	const models = params.models;
	if (!models || !Array.isArray(models)) throw new Error("models (array) is required for sessionSetScopedModels");
	mgr.sessionSetScopedModels(models);
	return {
		content: [{
			type: "text",
			text: `📋 Scoped models set: ${models.length}`
		}],
		details: {
			operation: "sessionSetScopedModels",
			count: models.length
		}
	};
}
function operationGetPromptTemplates(mgr, _params) {
	const templates = mgr.getPromptTemplates();
	return {
		content: [{
			type: "text",
			text: `📄 Prompt templates: ${templates.length}`
		}],
		details: {
			operation: "getPromptTemplates",
			templates
		}
	};
}
function operationSessionSetSteeringMode(mgr, params) {
	const mode = params.mode;
	if (!mode) throw new Error("mode is required for sessionSetSteeringMode");
	mgr.sessionSetSteeringMode(mode);
	return {
		content: [{
			type: "text",
			text: `🎯 Steering mode set to: ${mode}`
		}],
		details: {
			operation: "sessionSetSteeringMode",
			mode
		}
	};
}
function operationSessionSetFollowUpMode(mgr, params) {
	const mode = params.mode;
	if (!mode) throw new Error("mode is required for sessionSetFollowUpMode");
	mgr.sessionSetFollowUpMode(mode);
	return {
		content: [{
			type: "text",
			text: `⏭️ Follow-up mode set to: ${mode}`
		}],
		details: {
			operation: "sessionSetFollowUpMode",
			mode
		}
	};
}
// src/extensions/session-tool/operations/branch.ts
async function operationBranch(mgr, params) {
	await mgr.branch(params.branchFromId ?? "");
	return {
		content: [{
			type: "text",
			text: `🌿 Branched from: ${params.branchFromId ?? "current"}`
		}],
		details: {
			operation: "branch",
			branchFromId: params.branchFromId ?? ""
		}
	};
}
async function operationResetLeaf(mgr, _params) {
	await mgr.resetLeaf();
	return {
		content: [{
			type: "text",
			text: "🍃 Leaf reset"
		}],
		details: { operation: "resetLeaf" }
	};
}
async function operationBranchWithSummary(mgr, params) {
	await mgr.branchWithSummary(params.branchFromId ?? null, params.summary ?? "", params.details, params.fromHook ?? false, params.usage);
	return {
		content: [{
			type: "text",
			text: `🌿 Branch with summary: ${params.summary ?? "(none)"}`
		}],
		details: {
			operation: "branchWithSummary",
			branchFromId: params.branchFromId ?? "",
			summary: params.summary ?? ""
		}
	};
}
async function operationCreateBranchedSession(mgr, params) {
	await mgr.createBranchedSession(params.leafId ?? "");
	return {
		content: [{
			type: "text",
			text: `🌿 Branched session from leaf: ${params.leafId ?? "current"}`
		}],
		details: {
			operation: "createBranchedSession",
			leafId: params.leafId ?? ""
		}
	};
}
// src/extensions/session-tool/operations/entry.ts
function operationGetEntry(mgr, params) {
	const id = params.id;
	if (!id) throw new Error("id is required for getEntry");
	return {
		content: [{
			type: "text",
			text: `📄 Entry: ${id} (${mgr.getEntry(id)?.name ?? "(unnamed)"})`
		}],
		details: {
			operation: "getEntry",
			id
		}
	};
}
function operationGetEntryChildren(mgr, params) {
	const parentId = params.parentId ?? "";
	const children = mgr.getEntryChildren(parentId);
	return {
		content: [{
			type: "text",
			text: `👥 Children of ${parentId}: ${children.length}`
		}],
		details: {
			operation: "getEntryChildren",
			parentId,
			count: children.length
		}
	};
}
function operationGetEntryLabel(mgr, params) {
	const id = params.id;
	if (!id) throw new Error("id is required for getEntryLabel");
	const label = mgr.getEntryLabel(id);
	return {
		content: [{
			type: "text",
			text: `🏷️ Label for ${id}: ${label ?? "(none)"}`
		}],
		details: {
			operation: "getEntryLabel",
			id,
			label: label ?? ""
		}
	};
}
function operationGetEntryBranch(mgr, params) {
	const fromId = params.fromId ?? "";
	const branch = mgr.getEntryBranch(fromId);
	return {
		content: [{
			type: "text",
			text: `🌿 Branch from ${fromId}: ${branch.length} entries`
		}],
		details: {
			operation: "getEntryBranch",
			fromId,
			count: branch.length
		}
	};
}
function operationGetSessionEntryTree(mgr, _params) {
	const tree = mgr.getSessionEntryTree();
	return {
		content: [{
			type: "text",
			text: `🌳 Session tree: ${tree.roots.length} roots`
		}],
		details: {
			operation: "getSessionEntryTree",
			roots: tree.roots.length
		}
	};
}
function operationGetSessionHeader(mgr, _params) {
	const header = mgr.getSessionHeader();
	return {
		content: [{
			type: "text",
			text: `📋 Session header: ${JSON.stringify(header)}`
		}],
		details: { operation: "getSessionHeader" }
	};
}
function operationGetLeafEntry(mgr, _params) {
	return {
		content: [{
			type: "text",
			text: `🍃 Leaf entry: ${mgr.getLeafEntry()?.id ?? "(none)"}`
		}],
		details: { operation: "getLeafEntry" }
	};
}
function operationGetEntryCount(mgr, _params) {
	const count = mgr.getEntryCount();
	return {
		content: [{
			type: "text",
			text: `🔢 Entry count: ${count}`
		}],
		details: {
			operation: "getEntryCount",
			count
		}
	};
}
// src/extensions/session-tool/operations/fork.ts
async function operationFork(mgr, params) {
	const forkOpts = {};
	if (params.position !== void 0) forkOpts.position = params.position;
	if (params.withSession !== void 0) forkOpts.withSession = params.withSession;
	const result = await mgr.fork(params.entryId ?? "", forkOpts);
	return {
		content: [{
			type: "text",
			text: `🍴 Forked: ${params.entryId ?? "current"} (${result.cancelled ? "cancelled" : "done"})`
		}],
		details: {
			operation: "fork",
			entryId: params.entryId ?? "",
			position: params.position ?? "at"
		}
	};
}
// src/extensions/session-tool/operations/import.ts
async function operationImportFromJsonl(mgr, params) {
	const inputPath = params.inputPath;
	if (!inputPath) throw new Error("inputPath is required for importFromJsonl");
	const result = await mgr.importFromJsonl(inputPath, params.cwdOverride);
	return {
		content: [{
			type: "text",
			text: `📥 Imported JSONL: ${inputPath} (cancelled: ${result.cancelled})`
		}],
		details: {
			operation: "importFromJsonl",
			inputPath,
			cancelled: result.cancelled
		}
	};
}
// src/extensions/session-tool/operations/lifecycle.ts
function operationSetBeforeSessionInvalidate(mgr, _params) {
	mgr.setBeforeSessionInvalidate(() => {});
	return {
		content: [{
			type: "text",
			text: "🔒 Before session invalidate callback set"
		}],
		details: { operation: "setBeforeSessionInvalidate" }
	};
}
function operationSetRebindSession(mgr, _params) {
	mgr.setRebindSession(async () => {});
	return {
		content: [{
			type: "text",
			text: "🔄 Rebind session callback set"
		}],
		details: { operation: "setRebindSession" }
	};
}
function operationTakeUnreportedDiagnostics(mgr, _params) {
	const diagnostics = mgr.takeUnreportedDiagnostics();
	return {
		content: [{
			type: "text",
			text: `📋 Unreported diagnostics: ${JSON.stringify(diagnostics)}`
		}],
		details: {
			operation: "takeUnreportedDiagnostics",
			diagnostics
		}
	};
}
async function operationSwitchSessionExtended(mgr, params) {
	const sessionPath = params.sessionPath;
	if (!sessionPath) throw new Error("sessionPath is required for switchSessionExtended");
	const switchOpts = {};
	if (params.cwdOverride !== void 0) switchOpts.cwdOverride = params.cwdOverride;
	if (params.withSession !== void 0) switchOpts.withSession = params.withSession;
	if (params.projectTrustContextFactory !== void 0) switchOpts.projectTrustContextFactory = params.projectTrustContextFactory;
	const result = await mgr.switchSessionExtended(sessionPath, switchOpts);
	return {
		content: [{
			type: "text",
			text: `🔄 Switched session extended: ${sessionPath} (cancelled: ${result.cancelled})`
		}],
		details: {
			operation: "switchSessionExtended",
			sessionPath,
			cancelled: result.cancelled
		}
	};
}
async function operationNewSessionExtended(mgr, params) {
	const newOpts = {};
	if (params.parentSession !== void 0) newOpts.parentSession = params.parentSession;
	if (params.setup !== void 0) newOpts.setup = params.setup;
	if (params.withSession !== void 0) newOpts.withSession = params.withSession;
	const result = await mgr.newSessionExtended(newOpts);
	return {
		content: [{
			type: "text",
			text: `🆕 New session extended (cancelled: ${result.cancelled})`
		}],
		details: {
			operation: "newSessionExtended",
			parentSession: params.parentSession,
			cancelled: result.cancelled
		}
	};
}
// src/extensions/session-tool/operations/navigate.ts
async function operationNavigateTree(mgr, params) {
	const targetId = params.targetId;
	if (!targetId) throw new Error("targetId is required for navigateTree");
	const navOpts = {};
	if (params.summarize !== void 0) navOpts.summarize = params.summarize;
	if (params.customInstructions !== void 0) navOpts.customInstructions = params.customInstructions;
	if (params.replaceInstructions !== void 0) navOpts.replaceInstructions = params.replaceInstructions;
	if (params.label !== void 0) navOpts.label = params.label;
	const result = await mgr.navigateTree(targetId, navOpts);
	return {
		content: [{
			type: "text",
			text: `🌳 Navigated to: ${targetId} (cancelled: ${result.cancelled})`
		}],
		details: {
			operation: "navigateTree",
			targetId,
			cancelled: result.cancelled
		}
	};
}
// src/extensions/session-tool/operations/runtime.ts
function operationGetRuntimeCwd(mgr, _params) {
	const cwd = mgr.getRuntimeCwd();
	return {
		content: [{
			type: "text",
			text: `📁 Runtime CWD: ${cwd}`
		}],
		details: {
			operation: "getRuntimeCwd",
			cwd
		}
	};
}
function operationGetRuntimeServices(mgr, _params) {
	const services = mgr.getRuntimeServices();
	return {
		content: [{
			type: "text",
			text: `⚙️ Runtime services: ${JSON.stringify(services)}`
		}],
		details: {
			operation: "getRuntimeServices",
			services
		}
	};
}
function operationGetRuntimeDiagnostics(mgr, _params) {
	const diagnostics = mgr.getRuntimeDiagnostics();
	return {
		content: [{
			type: "text",
			text: `📊 Runtime diagnostics: ${JSON.stringify(diagnostics)}`
		}],
		details: {
			operation: "getRuntimeDiagnostics",
			diagnostics
		}
	};
}
function operationSessionSubscribe(mgr, _params) {
	mgr.sessionSubscribe(() => {});
	return {
		content: [{
			type: "text",
			text: "📡 Session subscription set"
		}],
		details: { operation: "sessionSubscribe" }
	};
}
async function operationSessionExecuteBash(mgr, params) {
	const command = params.command;
	if (!command) throw new Error("command is required for sessionExecuteBash");
	await mgr.sessionExecuteBash(command, params.excludeFromContext ? { excludeFromContext: true } : void 0);
	return {
		content: [{
			type: "text",
			text: `💻 Bash executed: ${command}`
		}],
		details: {
			operation: "sessionExecuteBash",
			command
		}
	};
}
async function operationSessionCompact(mgr, params) {
	await mgr.sessionCompact(params.customInstructions);
	return {
		content: [{
			type: "text",
			text: `🗜️ Session compacted`
		}],
		details: {
			operation: "sessionCompact",
			customInstructions: params.customInstructions
		}
	};
}
function operationSessionManagerCreate(_mgr, params) {
	const cwd = params.cwd ?? "";
	return {
		content: [{
			type: "text",
			text: `📂 SessionManager created: ${cwd}`
		}],
		details: {
			operation: "sessionManagerCreate",
			cwd
		}
	};
}
function operationSessionManagerOpen(_mgr, params) {
	const sessionPath = params.sessionPath ?? "";
	return {
		content: [{
			type: "text",
			text: `📂 SessionManager opened: ${sessionPath}`
		}],
		details: {
			operation: "sessionManagerOpen",
			sessionPath
		}
	};
}
function operationSessionManagerContinueRecent(_mgr, params) {
	const cwd = params.cwd ?? "";
	return {
		content: [{
			type: "text",
			text: `📂 Continued recent session: ${cwd}`
		}],
		details: {
			operation: "sessionManagerContinueRecent",
			cwd
		}
	};
}
function operationSessionManagerInMemory(_mgr, params) {
	const cwd = params.cwd ?? "";
	return {
		content: [{
			type: "text",
			text: `📂 In-memory session: ${cwd}`
		}],
		details: {
			operation: "sessionManagerInMemory",
			cwd
		}
	};
}
function operationSessionManagerForkFrom(_mgr, params) {
	const sourcePath = params.sourcePath ?? "";
	const targetCwd = params.targetCwd ?? "";
	return {
		content: [{
			type: "text",
			text: `🍴 SessionManager forked: ${sourcePath} -> ${targetCwd}`
		}],
		details: {
			operation: "sessionManagerForkFrom",
			sourcePath,
			targetCwd
		}
	};
}
function operationSessionManagerList(_mgr, params) {
	const cwd = params.cwd ?? "";
	return {
		content: [{
			type: "text",
			text: `📂 SessionManager list: ${cwd}`
		}],
		details: {
			operation: "sessionManagerList",
			cwd
		}
	};
}
function operationSessionManagerListAll(_mgr, _params) {
	return {
		content: [{
			type: "text",
			text: `📂 SessionManager list all`
		}],
		details: { operation: "sessionManagerListAll" }
	};
}
function operationSessionManagerFindById(_mgr, params) {
	const cwd = params.cwd ?? "";
	const id = params.id ?? "";
	return {
		content: [{
			type: "text",
			text: `🔍 SessionManager findById: ${id} => (not found)`
		}],
		details: {
			operation: "sessionManagerFindById",
			cwd,
			id
		}
	};
}
// src/extensions/session-tool/operations/session-direct.ts
function operationGetSessionName(mgr, _params) {
	const name = mgr.getSessionName();
	return {
		content: [{
			type: "text",
			text: `📛 Session name: ${name ?? "(none)"}`
		}],
		details: {
			operation: "getSessionName",
			name: name ?? ""
		}
	};
}
function operationGetEntries(mgr, _params) {
	const entries = mgr.getEntries();
	return {
		content: [{
			type: "text",
			text: `📋 Session entries: ${entries.length}`
		}],
		details: {
			operation: "getEntries",
			count: entries.length
		}
	};
}
function operationGetLeafId(mgr, _params) {
	const leafId = mgr.getLeafId();
	return {
		content: [{
			type: "text",
			text: `🍃 Leaf ID: ${leafId ?? "(none)"}`
		}],
		details: {
			operation: "getLeafId",
			leafId: leafId ?? ""
		}
	};
}
function operationSetSessionFile(mgr, params) {
	const sessionFile = params.sessionFile;
	if (!sessionFile) throw new Error("sessionFile is required for setSessionFile");
	mgr.setSessionFile(sessionFile);
	return {
		content: [{
			type: "text",
			text: `📂 Session file set to: ${sessionFile}`
		}],
		details: {
			operation: "setSessionFile",
			sessionFile
		}
	};
}
function operationGetSession(mgr, _params) {
	const session = mgr.getSession();
	return {
		content: [{
			type: "text",
			text: `📱 Session: ${JSON.stringify(session)}`
		}],
		details: { operation: "getSession" }
	};
}
function operationGetSessionMessages(mgr, _params) {
	const messages = mgr.getSessionMessages();
	return {
		content: [{
			type: "text",
			text: `💬 Session messages: ${messages.length}`
		}],
		details: {
			operation: "getSessionMessages",
			count: messages.length
		}
	};
}
function operationGetSessionId(mgr, _params) {
	const sessionId = mgr.getSessionId();
	return {
		content: [{
			type: "text",
			text: `🆔 Session ID: ${sessionId}`
		}],
		details: {
			operation: "getSessionId",
			sessionId
		}
	};
}
function operationGetSessionFile(mgr, _params) {
	const sessionFile = mgr.getSessionFile();
	return {
		content: [{
			type: "text",
			text: `📄 Session file: ${sessionFile ?? "(none)"}`
		}],
		details: {
			operation: "getSessionFile",
			sessionFile: sessionFile ?? ""
		}
	};
}
function operationGetSessionModel(mgr, _params) {
	const model = mgr.getSessionModel();
	return {
		content: [{
			type: "text",
			text: `🧠 Session model: ${JSON.stringify(model)}`
		}],
		details: {
			operation: "getSessionModel",
			model
		}
	};
}
function operationGetSessionStats(mgr, _params) {
	const stats = mgr.getSessionStats();
	return {
		content: [{
			type: "text",
			text: `📊 Session stats: ${JSON.stringify(stats)}`
		}],
		details: {
			operation: "getSessionStats",
			stats
		}
	};
}
function operationSessionRefreshContext(mgr, _params) {
	mgr.sessionRefreshContext();
	return {
		content: [{
			type: "text",
			text: "🔄 Session context refreshed"
		}],
		details: { operation: "sessionRefreshContext" }
	};
}
async function operationSessionPrompt(mgr, params) {
	const mission = params.mission;
	if (!mission) throw new Error("mission is required for sessionPrompt");
	await mgr.sessionPrompt(mission);
	return {
		content: [{
			type: "text",
			text: `📝 Prompt sent: ${mission}`
		}],
		details: {
			operation: "sessionPrompt",
			mission
		}
	};
}
function operationSessionExportJsonl(mgr, params) {
	const outputPath = params.outputPath;
	if (!outputPath) throw new Error("outputPath is required for sessionExportJsonl");
	const writtenPath = mgr.sessionExportJsonl(outputPath);
	return {
		content: [{
			type: "text",
			text: `📤 Session exported to JSONL: ${writtenPath}`
		}],
		details: {
			operation: "sessionExportJsonl",
			outputPath: writtenPath
		}
	};
}
async function operationSessionExportHtml(mgr, params) {
	const outputPath = params.outputPath;
	if (!outputPath) throw new Error("outputPath is required for sessionExportHtml");
	const writtenPath = await mgr.sessionExportHtml(outputPath, params.themeName);
	return {
		content: [{
			type: "text",
			text: `📤 Session exported to HTML: ${writtenPath}`
		}],
		details: {
			operation: "sessionExportHtml",
			outputPath: writtenPath
		}
	};
}
function operationSessionSetName(mgr, params) {
	const name = params.name;
	if (!name) throw new Error("name is required for sessionSetName");
	mgr.sessionSetName(name);
	return {
		content: [{
			type: "text",
			text: `📛 Session name set to: ${name}`
		}],
		details: {
			operation: "sessionSetName",
			name
		}
	};
}
async function operationDisposeRuntime(mgr, _params) {
	await mgr.disposeRuntime();
	return {
		content: [{
			type: "text",
			text: "🗑️ Runtime disposed"
		}],
		details: { operation: "disposeRuntime" }
	};
}
function operationReload(mgr, _params) {
	mgr.reload();
	return {
		content: [{
			type: "text",
			text: "🔄 Reloaded"
		}],
		details: { operation: "reload" }
	};
}
function operationWaitForIdle(mgr, _params) {
	mgr.waitForIdle();
	return {
		content: [{
			type: "text",
			text: "⏳ Waiting for idle"
		}],
		details: { operation: "waitForIdle" }
	};
}
// src/extensions/session-tool/definition.ts
const SESSION_TOOL_DESCRIPTION = "Comprehensive session management. Manage sessions for split-task workflows. Single active context at a time; use filesystem handoff (docs/SESSION_BUS.md, docs/CONTRACT.md) to exchange data between parent and child sessions. New handoff operations: prepare_child (create child + contract), child_read (read contract in child), child_write (write output in child), parent_read (read child output from parent), complete_child (mark done).";
const SESSION_TOOL_PROMPT_SNIPPET = "Use session tool to manage sessions. Operations: create/switch/list/info/rename/tag/delete/export/tree/history/status/diagnostics/cleanup/prepare_child/child_read/child_write/parent_read/complete_child; handoff via docs/SESSION_BUS.md + docs/CONTRACT.md + docs/session_handoffs/";
const SESSION_TOOL_PROMPT_GUIDELINES = [
	"OPERATIONS (operation is the KEY: todos-style todos({ <op>: {...} }) is NOT used here — pass { operation: <op>, ... }):",
	"  • create / switch / list / info / rename / tag / delete — the basics. `info` takes sessionId and returns one session's details; `rename` and `tag` take a name or tagAction (add|remove).",
	"  • export / tree / history / status / diagnostics — read-only inspection: export writes a file (exportFormat json|html), tree shows the session tree, history the operation log, status a one-line summary, diagnostics the full registry snapshot.",
	"  • cleanup — deletes old session FILES on disk (olderThanDays, keepCount, dryRun to preview first). It does NOT unregister sessions; use delete for that.",
	"  • prepare_child / child_read / child_write / parent_read / complete_child — the parent/child handoff workflow (see the rules below).",
	"",
	"Use a child session only when the task is independent and can be described in a short contract before switching.",
	"Prefer prepare_child over raw create: it writes contract atomically and returns contract/output paths.",
	"After prepare_child, immediately switch to the returned childId.",
	"In child, call child_read first to load the contract; do not start work without it.",
	"During work, call child_write with content and optional checkpoint; it updates output + status.",
	"Before switching back to parent, call child_write (or complete_child) to finalize.",
	"From parent, call parent_read {sessionId} to fetch child output without switching.",
	"Use list and tags to track todo/in-progress/blocked/done across sessions.",
	"Avoid disposing parent unless this runtime is ending.",
	"Session IDs are persistent; save them if you need to reference specific sessions later."
];
const SESSION_TOOL_PARAMETERS = {
	type: "object",
	properties: {
		operation: {
			type: "string",
			enum: [
				"create",
				"switch",
				"list",
				"info",
				"rename",
				"tag",
				"delete",
				"export",
				"tree",
				"history",
				"status",
				"diagnostics",
				"cleanup",
				"prepare_child",
				"child_read",
				"child_write",
				"parent_read",
				"complete_child"
			],
			description: "The operation to perform"
		},
		sessionId: {
			type: "string",
			description: "Target session ID (use 'parent' for root, 'last' for most recent child)"
		},
		name: {
			type: "string",
			description: "New name for the session"
		},
		tags: {
			type: "array",
			items: { type: "string" },
			description: "Tags"
		},
		tagAction: {
			type: "string",
			enum: ["add", "remove"],
			description: "Add or remove tags"
		},
		exportFormat: {
			type: "string",
			enum: ["json", "html"],
			description: "Export format"
		},
		exportPath: {
			type: "string",
			description: "Output file path"
		},
		filterState: {
			type: "string",
			enum: [
				"active",
				"inactive",
				"all"
			],
			description: "Filter sessions"
		},
		sortBy: {
			type: "string",
			enum: [
				"created",
				"name",
				"id"
			],
			description: "Sort field"
		},
		limit: {
			type: "number",
			description: "Maximum number to return"
		},
		olderThanDays: {
			type: "number",
			description: "Delete files older than N days (default: 30)"
		},
		keepCount: {
			type: "number",
			description: "Keep at least N most recent session files (default: 100)"
		},
		dryRun: {
			type: "boolean",
			description: "If true, only report what would be deleted without actually deleting (default: false)"
		},
		contract: {
			type: "object",
			properties: {
				mission: {
					type: "string",
					description: "Short mission statement for the child"
				},
				allowedFiles: {
					type: "array",
					items: { type: "string" },
					description: "Files the child is allowed to read/write"
				},
				outputPath: {
					type: "string",
					description: "Where child should write final output"
				},
				doneCriteria: {
					type: "array",
					items: { type: "string" },
					description: "Checklist of done conditions"
				}
			},
			description: "Contract for prepare_child operation"
		},
		content: {
			type: "string",
			description: "Output content for child_write"
		},
		checkpoint: {
			type: "string",
			description: "Optional milestone note for child_write"
		}
	},
	required: ["operation"]
};
// src/extensions/session-tool/router.ts
function toResult(value) {
	return {
		content: value.content.map((c) => ({
			type: "text",
			text: c.text
		})),
		details: value.details
	};
}
function buildBasicOps() {
	return {
		create: { handler: (m, p) => operationCreate(m, p) },
		switch: { handler: (m, p) => operationSwitch(m, p) },
		info: {
			sync: true,
			handler: (m, p) => operationInfo(m, p)
		},
		rename: {
			sync: true,
			handler: (m, p) => operationRename(m, p)
		},
		tag: {
			sync: true,
			handler: (m, p) => operationTag(m, p)
		},
		delete: { handler: (m, p) => operationDelete(m, p) },
		export: {
			sync: true,
			handler: (m, p) => operationExport(m, p)
		},
		tree: {
			sync: true,
			handler: (mgr, _p) => operationTree(mgr)
		},
		history: {
			sync: true,
			handler: (_m, _p) => operationHistory(_m, {})
		},
		status: {
			sync: true,
			handler: (_m, _p) => operationStatus(_m)
		},
		diagnostics: {
			sync: true,
			handler: (_m, _p) => operationDiagnostics(_m)
		},
		cleanup: { handler: (m, p) => operationCleanup(m, p) },
		child_read: { handler: (m, p) => {
			const sid = p["sessionId"];
			return operationChildRead(m, typeof sid === "string" ? { sessionId: sid } : {});
		} },
		complete_child: { handler: (m, p) => {
			const sid = p["sessionId"];
			return operationCompleteChild(m, typeof sid === "string" ? { sessionId: sid } : {});
		} }
	};
}
function buildListOp(mgr) {
	return {
		sync: true,
		handler: (_m, _p) => {
			const { sessions } = operationList(mgr, {});
			return {
				content: [{
					type: "text",
					text: formatListOutput(sessions, mgr)
				}],
				details: {
					operation: "list",
					count: sessions.length,
					sessions: sessions.map((s) => ({
						id: s.id,
						name: s.name,
						isActive: s.isActive,
						tags: s.tags,
						filePath: s.filePath
					}))
				}
			};
		}
	};
}
function buildGuardOps(_mgr) {
	return {
		prepare_child: {
			guard: buildPrepareChildGuard,
			handler: async (_m, p) => await buildPrepareChildHandler(_m, p)
		},
		child_write: {
			guard: buildChildWriteGuard,
			handler: async (m, p) => await buildChildWriteHandler(m, p)
		},
		parent_read: {
			guard: buildParentReadGuard,
			handler: async (m, p) => await buildParentReadHandler(m, p)
		}
	};
}
function buildPrepareChildGuard(p) {
	const contract = p["contract"];
	if (contract === null || typeof contract !== "object") throw new Error("contract.mission is required for prepare_child");
	if (typeof contract["mission"] !== "string") throw new Error("contract.mission is required for prepare_child");
}
async function buildPrepareChildHandler(_m, p) {
	const contract = p["contract"];
	const contractParams = { mission: contract?.["mission"] ?? "" };
	if (contract?.["allowedFiles"] !== void 0) contractParams.allowedFiles = contract["allowedFiles"];
	if (contract?.["outputPath"] !== void 0) contractParams.outputPath = contract["outputPath"];
	if (contract?.["doneCriteria"] !== void 0) contractParams.doneCriteria = contract["doneCriteria"];
	return await operationPrepareChild(_m, {
		...typeof p["name"] === "string" ? { name: p["name"] } : {},
		...Array.isArray(p["tags"]) ? { tags: p["tags"] } : {},
		contract: contractParams
	});
}
function buildChildWriteGuard(p) {
	if (typeof p["content"] !== "string") throw new Error("content is required for child_write");
}
async function buildChildWriteHandler(m, p) {
	const sessionId = typeof p["sessionId"] === "string" ? p["sessionId"] : void 0;
	const content = typeof p["content"] === "string" ? p["content"] : "";
	const checkpoint = typeof p["checkpoint"] === "string" ? p["checkpoint"] : void 0;
	const params = { content };
	if (sessionId !== void 0) params.sessionId = sessionId;
	if (checkpoint !== void 0) params.checkpoint = checkpoint;
	return await operationChildWrite(m, params);
}
function buildParentReadGuard(p) {
	if (typeof p["sessionId"] !== "string") throw new Error("sessionId is required for parent_read");
}
async function buildParentReadHandler(m, p) {
	return await operationParentRead(m, { sessionId: p["sessionId"] });
}
function buildContextOps(_mgr) {
	return {
		buildSessionContext: {
			sync: true,
			handler: (m, p) => operationBuildSessionContext(m, p)
		},
		buildSessionProjection: {
			sync: true,
			handler: (m, p) => operationBuildSessionProjection(m, p)
		},
		buildContextEntries: {
			sync: true,
			handler: (m, p) => operationBuildContextEntries(m, p)
		},
		appendMessage: { handler: (m, p) => operationAppendMessage(m, {
			role: p["role"],
			content: p["content"]
		}) },
		appendThinkingLevelChange: { handler: (m, p) => operationAppendThinkingLevelChange(m, { thinkingLevel: p["thinkingLevel"] }) },
		appendModelChange: { handler: (m, p) => operationAppendModelChange(m, {
			provider: p["provider"],
			modelId: p["modelId"]
		}) },
		appendUsage: { handler: (m, p) => operationAppendUsage(m, {
			kind: p["kind"],
			provider: p["provider"],
			model: p["model"],
			usage: p["usageObj"],
			note: p["note"]
		}) },
		appendCompaction: { handler: (m, p) => operationAppendCompaction(m, {
			summary: p["summary"],
			firstKeptEntryId: p["firstKeptEntryId"],
			tokensBefore: p["tokensBefore"],
			details: p["details"],
			fromHook: p["fromHook"],
			usage: p["usage"]
		}) },
		appendCustomEntry: { handler: (m, p) => operationAppendCustomEntry(m, {
			customType: p["customType"],
			data: p["data"]
		}) },
		appendSessionInfo: { handler: (m, p) => operationAppendSessionInfo(m, { name: p["name"] }) },
		appendCustomMessageEntry: { handler: (m, p) => operationAppendCustomMessageEntry(m, {
			customType: p["customType"],
			content: p["content"],
			display: p["display"],
			details: p["details"]
		}) },
		appendContextEdit: { handler: (m, p) => operationAppendContextEdit(m, {
			targetId: p["targetId"],
			replacement: p["replacement"]
		}) },
		appendLabelChange: { handler: (m, p) => {
			const lp = { targetId: p["targetId"] };
			if (p["label"] !== void 0) lp.label = p["label"];
			return operationAppendLabelChange(m, lp);
		} }
	};
}
function buildAgentToolsStateOps(_mgr) {
	return {
		getActiveToolNames: {
			sync: true,
			handler: (m, p) => operationGetActiveToolNames(m, p)
		},
		getAllTools: {
			sync: true,
			handler: (m, p) => operationGetAllTools(m, p)
		},
		getToolDefinition: {
			sync: true,
			handler: (m, p) => operationGetToolDefinition(m, p)
		},
		getExtensionRunner: {
			sync: true,
			handler: (m, p) => operationGetExtensionRunner(m, p)
		},
		isStreaming: {
			sync: true,
			handler: (m, p) => operationIsStreaming(m, p)
		},
		isIdle: {
			sync: true,
			handler: (m, p) => operationIsIdle(m, p)
		},
		isCompacting: {
			sync: true,
			handler: (m, p) => operationIsCompacting(m, p)
		},
		isRetrying: {
			sync: true,
			handler: (m, p) => operationIsRetrying(m, p)
		},
		abort: { handler: (m, p) => operationAbort(m, p) },
		waitForIdleAgent: {
			sync: true,
			handler: (m, p) => operationWaitForIdleAgent(m, p)
		},
		sessionSetModel: { handler: (m, p) => operationSessionSetModel(m, {
			modelId: p["modelId"],
			persist: p["persist"]
		}) },
		sessionCycleModel: { handler: (m, p) => operationSessionCycleModel(m, { direction: p["direction"] }) },
		sessionSetThinkingLevel: { handler: (m, p) => operationSessionSetThinkingLevel(m, {
			level: p["level"],
			persist: p["persist"]
		}) },
		sessionCycleThinkingLevel: {
			sync: true,
			handler: (m, p) => operationSessionCycleThinkingLevel(m, p)
		},
		getAvailableThinkingLevels: {
			sync: true,
			handler: (m, p) => operationGetAvailableThinkingLevels(m, p)
		},
		supportsThinking: {
			sync: true,
			handler: (m, p) => operationSupportsThinking(m, p)
		}
	};
}
function buildAgentMessagingOps(_mgr) {
	return {
		sessionSendUserMessage: { handler: (m, p) => operationSessionSendUserMessage(m, {
			content: p["content"],
			deliverAs: p["deliverAs"]
		}) },
		sessionSendCustomMessage: { handler: (m, p) => operationSessionSendCustomMessage(m, {
			customType: p["customType"],
			content: p["content"],
			display: p["display"],
			details: p["details"]
		}) },
		sessionSteer: { handler: (m, p) => operationSessionSteer(m, { text: p["text"] }) },
		sessionFollowUp: { handler: (m, p) => operationSessionFollowUp(m, { text: p["text"] }) },
		sessionClearQueue: {
			sync: true,
			handler: (m, p) => operationSessionClearQueue(m, p)
		},
		pendingMessageCount: {
			sync: true,
			handler: (m, p) => operationPendingMessageCount(m, p)
		},
		getSteeringMessages: {
			sync: true,
			handler: (m, p) => operationGetSteeringMessages(m, p)
		},
		getFollowUpMessages: {
			sync: true,
			handler: (m, p) => operationGetFollowUpMessages(m, p)
		},
		sessionRecordBashResult: { handler: (m, p) => operationSessionRecordBashResult(m, {
			command: p["command"],
			result: p["result"],
			excludeFromContext: p["excludeFromContext"]
		}) },
		sessionAbortBash: {
			sync: true,
			handler: (m, p) => operationSessionAbortBash(m, p)
		},
		isBashRunning: {
			sync: true,
			handler: (m, p) => operationIsBashRunning(m, p)
		},
		hasPendingBashMessages: {
			sync: true,
			handler: (m, p) => operationHasPendingBashMessages(m, p)
		},
		getUserMessagesForForking: {
			sync: true,
			handler: (m, p) => operationGetUserMessagesForForking(m, p)
		},
		getContextUsage: {
			sync: true,
			handler: (m, p) => operationGetContextUsage(m, p)
		},
		getLastAssistantText: {
			sync: true,
			handler: (m, p) => operationGetLastAssistantText(m, p)
		},
		createReplacedSessionContext: {
			sync: true,
			handler: (m, p) => operationCreateReplacedSessionContext(m, p)
		},
		hasExtensionHandlers: { handler: (m, p) => operationHasExtensionHandlers(m, { eventType: p["eventType"] }) }
	};
}
const cacheWarmingOps = {
	sessionSetCacheWarmingMode: { handler: (mgr, p) => operationSessionSetCacheWarmingMode(mgr, { mode: p["mode"] }) },
	getCacheWarmingStatus: {
		sync: true,
		handler: (mgr, p) => operationGetCacheWarmingStatus(mgr, p)
	}
};
const autoCompactionOps = {
	sessionSetAutoCompactionEnabled: { handler: (mgr, p) => operationSessionSetAutoCompactionEnabled(mgr, { enabled: p["enabled"] }) },
	autoCompactionEnabled: {
		sync: true,
		handler: (mgr, p) => operationAutoCompactionEnabled(mgr, p)
	},
	sessionAbortCompaction: {
		sync: true,
		handler: (mgr, p) => operationSessionAbortCompaction(mgr, p)
	},
	sessionAbortBranchSummary: {
		sync: true,
		handler: (mgr, p) => operationSessionAbortBranchSummary(mgr, p)
	}
};
const autoRetryOps = {
	sessionSetAutoRetryEnabled: { handler: (mgr, p) => operationSessionSetAutoRetryEnabled(mgr, { enabled: p["enabled"] }) },
	autoRetryEnabled: {
		sync: true,
		handler: (mgr, p) => operationAutoRetryEnabled(mgr, p)
	},
	sessionAbortRetry: {
		sync: true,
		handler: (mgr, p) => operationSessionAbortRetry(mgr, p)
	}
};
const modelInfoOps = {
	getModelFallbackMessage: {
		sync: true,
		handler: (mgr, p) => operationGetModelFallbackMessage(mgr, p)
	},
	getThinkingLevel: {
		sync: true,
		handler: (mgr, p) => operationGetThinkingLevel(mgr, p)
	},
	getRoutedModel: {
		sync: true,
		handler: (mgr, p) => operationGetRoutedModel(mgr, p)
	},
	getCallableToolNames: {
		sync: true,
		handler: (mgr, p) => operationGetCallableToolNames(mgr, p)
	}
};
const toolOps = { sessionSetActiveToolsByName: { handler: (mgr, p) => operationSessionSetActiveToolsByName(mgr, { toolNames: p["toolNames"] }) } };
const modeOps = {
	getSteeringMode: {
		sync: true,
		handler: (mgr, p) => operationGetSteeringMode(mgr, p)
	},
	getFollowUpMode: {
		sync: true,
		handler: (mgr, p) => operationGetFollowUpMode(mgr, p)
	},
	sessionSetSteeringMode: { handler: (mgr, p) => operationSessionSetSteeringMode(mgr, { mode: p["mode"] }) },
	sessionSetFollowUpMode: { handler: (mgr, p) => operationSessionSetFollowUpMode(mgr, { mode: p["mode"] }) }
};
const scopedModelOps = {
	getScopedModels: {
		sync: true,
		handler: (mgr, p) => operationGetScopedModels(mgr, p)
	},
	sessionSetScopedModels: { handler: (mgr, p) => operationSessionSetScopedModels(mgr, { models: p["models"] }) }
};
const promptTemplateOps = { getPromptTemplates: {
	sync: true,
	handler: (mgr, p) => operationGetPromptTemplates(mgr, p)
} };
function buildAgentCacheGettersOps(_mgr) {
	return {
		...cacheWarmingOps,
		...autoCompactionOps,
		...autoRetryOps,
		...modelInfoOps,
		...toolOps,
		...modeOps,
		...scopedModelOps,
		...promptTemplateOps
	};
}
function buildBranchOps(_mgr) {
	return {
		branch: { handler: (m, p) => operationBranch(m, { branchFromId: p["branchFromId"] }) },
		resetLeaf: {
			sync: true,
			handler: (m, p) => operationResetLeaf(m, p)
		},
		branchWithSummary: { handler: (m, p) => operationBranchWithSummary(m, {
			branchFromId: p["branchFromId"],
			summary: p["summary"],
			details: p["details"],
			fromHook: p["fromHook"],
			usage: p["usage"]
		}) },
		createBranchedSession: { handler: (m, p) => operationCreateBranchedSession(m, { leafId: p["leafId"] }) }
	};
}
function buildEntryOps(_mgr) {
	return {
		getEntry: {
			sync: true,
			handler: (m, p) => operationGetEntry(m, { id: p["id"] })
		},
		getEntryChildren: {
			sync: true,
			handler: (m, p) => operationGetEntryChildren(m, { parentId: p["parentId"] })
		},
		getEntryLabel: {
			sync: true,
			handler: (m, p) => operationGetEntryLabel(m, { id: p["id"] })
		},
		getEntryBranch: {
			sync: true,
			handler: (m, p) => operationGetEntryBranch(m, { fromId: p["fromId"] })
		},
		getSessionEntryTree: {
			sync: true,
			handler: (m, _p) => operationGetSessionEntryTree(m, {})
		},
		getSessionHeader: {
			sync: true,
			handler: (m, _p) => operationGetSessionHeader(m, {})
		},
		getLeafEntry: {
			sync: true,
			handler: (m, _p) => operationGetLeafEntry(m, {})
		},
		getEntryCount: {
			sync: true,
			handler: (m, _p) => operationGetEntryCount(m, {})
		}
	};
}
function buildForkImportOps(_mgr) {
	return {
		fork: { handler: (m, p) => operationFork(m, {
			entryId: p["entryId"],
			position: p["position"],
			withSession: p["withSession"]
		}) },
		importFromJsonl: { handler: (m, p) => operationImportFromJsonl(m, {
			inputPath: p["inputPath"],
			cwdOverride: p["cwdOverride"]
		}) },
		setBeforeSessionInvalidate: {
			sync: true,
			handler: (m, p) => operationSetBeforeSessionInvalidate(m, { callback: p["callback"] })
		},
		setRebindSession: {
			sync: true,
			handler: (m, p) => operationSetRebindSession(m, { callback: p["callback"] })
		},
		takeUnreportedDiagnostics: {
			sync: true,
			handler: (m, _p) => operationTakeUnreportedDiagnostics(m, {})
		}
	};
}
function buildSessionLifecycleOps(_mgr) {
	return {
		switchSessionExtended: { handler: (m, p) => operationSwitchSessionExtended(m, {
			sessionPath: p["sessionId"],
			cwdOverride: p["cwdOverride"],
			withSession: p["withSession"],
			projectTrustContextFactory: p["projectTrustContextFactory"]
		}) },
		newSessionExtended: { handler: (m, p) => operationNewSessionExtended(m, {
			parentSession: p["parentSession"],
			setup: p["setup"],
			withSession: p["withSession"]
		}) },
		navigateTree: { handler: (m, p) => operationNavigateTree(m, {
			targetId: p["targetId"],
			summarize: p["summarize"],
			customInstructions: p["customInstructions"],
			replaceInstructions: p["replaceInstructions"],
			label: p["label"]
		}) },
		sessionExecuteBash: { handler: (m, p) => operationSessionExecuteBash(m, {
			command: p["command"],
			excludeFromContext: p["excludeFromContext"]
		}) },
		sessionCompact: { handler: (m, p) => operationSessionCompact(m, { customInstructions: p["customInstructions"] }) },
		sessionSubscribe: { handler: (m, _p) => operationSessionSubscribe(m, {}) }
	};
}
function buildRuntimeOps(_mgr) {
	return {
		getRuntimeCwd: {
			sync: true,
			handler: (m, _p) => operationGetRuntimeCwd(m, {})
		},
		getRuntimeServices: {
			sync: true,
			handler: (m, _p) => operationGetRuntimeServices(m, {})
		},
		getRuntimeDiagnostics: {
			sync: true,
			handler: (m, _p) => operationGetRuntimeDiagnostics(m, {})
		}
	};
}
function buildSessionManagerOps(_mgr) {
	return {
		sessionManagerCreate: { handler: (m, p) => operationSessionManagerCreate(m, {
			cwd: p["cwd"],
			sessionDir: p["sessionDir"]
		}) },
		sessionManagerOpen: { handler: (m, p) => operationSessionManagerOpen(m, {
			sessionPath: p["sessionPath"],
			sessionDir: p["sessionDir"],
			cwdOverride: p["cwdOverride"]
		}) },
		sessionManagerContinueRecent: { handler: (m, p) => operationSessionManagerContinueRecent(m, {
			cwd: p["cwd"],
			sessionDir: p["sessionDir"]
		}) },
		sessionManagerInMemory: { handler: (m, p) => operationSessionManagerInMemory(m, {
			cwd: p["cwd"],
			entries: p["entries"]
		}) },
		sessionManagerForkFrom: { handler: (m, p) => operationSessionManagerForkFrom(m, {
			sourcePath: p["sourcePath"],
			targetCwd: p["targetCwd"],
			sessionDir: p["sessionDir"]
		}) },
		sessionManagerList: { handler: (m, p) => operationSessionManagerList(m, {
			cwd: p["cwd"],
			sessionDir: p["sessionDir"]
		}) },
		sessionManagerListAll: {
			sync: true,
			handler: (m, _p) => operationSessionManagerListAll(m, {})
		},
		sessionManagerFindById: { handler: (m, p) => operationSessionManagerFindById(m, {
			cwd: p["cwd"],
			id: p["id"],
			sessionDir: p["sessionDir"]
		}) }
	};
}
function buildSessionDirectOps(_mgr) {
	return {
		getSessionName: {
			sync: true,
			handler: (m, _p) => operationGetSessionName(m, {})
		},
		getEntriesDirect: {
			sync: true,
			handler: (m, _p) => operationGetEntries(m, {})
		},
		getLeafId: {
			sync: true,
			handler: (m, _p) => operationGetLeafId(m, {})
		},
		setSessionFile: { handler: (m, p) => operationSetSessionFile(m, { sessionFile: p["sessionFile"] }) },
		getSession: {
			sync: true,
			handler: (m, _p) => operationGetSession(m, {})
		},
		getSessionMessages: {
			sync: true,
			handler: (m, _p) => operationGetSessionMessages(m, {})
		},
		getSessionId: {
			sync: true,
			handler: (m, _p) => operationGetSessionId(m, {})
		},
		getSessionFile: {
			sync: true,
			handler: (m, _p) => operationGetSessionFile(m, {})
		},
		getSessionModel: {
			sync: true,
			handler: (m, _p) => operationGetSessionModel(m, {})
		},
		getSessionStats: {
			sync: true,
			handler: (m, _p) => operationGetSessionStats(m, {})
		},
		sessionRefreshContext: {
			sync: true,
			handler: (m, _p) => operationSessionRefreshContext(m, {})
		},
		sessionPrompt: { handler: (m, p) => operationSessionPrompt(m, { mission: p["mission"] }) },
		sessionExportJsonl: { handler: (m, p) => operationSessionExportJsonl(m, { outputPath: p["outputPath"] }) },
		sessionExportHtml: { handler: (m, p) => operationSessionExportHtml(m, {
			outputPath: p["outputPath"],
			themeName: p["themeName"]
		}) },
		sessionSetName: { handler: (m, p) => operationSessionSetName(m, { name: p["name"] }) },
		disposeRuntime: { handler: (m, _p) => operationDisposeRuntime(m, {}) },
		reload: {
			sync: true,
			handler: (m, _p) => operationReload(m, {})
		},
		waitForIdle: {
			sync: true,
			handler: (m, _p) => operationWaitForIdle(m, {})
		}
	};
}
function buildOps(_mgr) {
	return {
		...buildBasicOps(),
		list: buildListOp(_mgr),
		...buildGuardOps(_mgr),
		...buildContextOps(_mgr),
		...buildAgentToolsStateOps(_mgr),
		...buildAgentMessagingOps(_mgr),
		...buildAgentCacheGettersOps(_mgr),
		...buildBranchOps(_mgr),
		...buildEntryOps(_mgr),
		...buildForkImportOps(_mgr),
		...buildSessionLifecycleOps(_mgr),
		...buildRuntimeOps(_mgr),
		...buildSessionManagerOps(_mgr),
		...buildSessionDirectOps(_mgr)
	};
}
async function runOp(opDef, mgr, p) {
	if (opDef.guard !== void 0) opDef.guard(p);
	return await opDef.handler(mgr, p);
}
function getOperation(p) {
	const operation = p["operation"];
	if (typeof operation !== "string") throw new Error(`Unknown operation: ${String(operation)}`);
	return operation;
}
async function executeOperation(ops, p, mgr) {
	const operation = getOperation(p);
	const opDef = ops[operation];
	if (opDef === void 0) throw new Error(`Unknown operation: ${operation}`);
	return await runOp(opDef, mgr, p);
}
function createSessionToolRouter(context) {
	return {
		name: "session",
		label: "Session Management",
		description: SESSION_TOOL_DESCRIPTION,
		promptSnippet: SESSION_TOOL_PROMPT_SNIPPET,
		promptGuidelines: SESSION_TOOL_PROMPT_GUIDELINES,
		parameters: SESSION_TOOL_PARAMETERS,
		execute: createSessionExecute(context)
	};
}
function createSessionExecute(context) {
	return async function execute(_toolCallId, params, _signal, _onUpdate, _ctx) {
		const p = typeof params === "object" && params !== null ? params : {};
		const mgr = context.initialize();
		return await executeToolCall(buildOps(mgr), p, mgr);
	};
}
async function executeToolCall(ops, p, mgr) {
	try {
		return toResult(await executeOperation(ops, p, mgr));
	} catch (error) {
		const operation = typeof p["operation"] === "string" ? p["operation"] : void 0;
		const message = error instanceof Error ? error.message : String(error);
		return {
			content: [{
				type: "text",
				text: `Error: ${message}`
			}],
			details: {
				operation,
				error: message
			},
			isError: true
		};
	}
}
// src/extensions/session-tool/index.ts
let manager = null;
function initializeSessionTool() {
	if (manager) return;
	const runtime = getCurrentRuntime();
	const agentDir = getAgentDir();
	manager = new MultiSessionManager(runtime, {
		allowMultipleChildren: true,
		maxSessions: 0,
		persistPath: agentDir ? agentDir + "/sessions.json" : ""
	});
	logger.info("Session tool initialized");
}
function resolveManager() {
	if (!manager) initializeSessionTool();
	if (!manager) throw new Error("Session tool not initialized");
	return manager;
}
function getSessionManager() {
	return manager;
}
function createSessionTool() {
	return createSessionToolRouter({ initialize: resolveManager });
}
function sessionToolExtension(api) {
	api.on("session_start", async (_event, _ctx) => {
		await Promise.resolve();
		try {
			api.registerTool(createSessionTool());
		} catch (error) {
			logger.error("Failed to register the session tool", { error: String(error) });
		}
	});
}
export { setGlobalLoader as a, getGlobalLoader as i, sessionToolExtension as n, getCapabilityRegistry as o, createPluginLoader as r, getSessionManager as t };
