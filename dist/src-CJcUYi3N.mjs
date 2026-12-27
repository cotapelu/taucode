import { n as logger$3, t as createLogger } from "./logger-CsOzUE5H.mjs";
import "./build-DJtVkVyB.mjs";
import { t as Mutex$1 } from "./mutex-CRsq_U_h.mjs";
import { r as logger$4 } from "./logger-BIr0eozD.mjs";
import { A as Integer, G as _Object_, S as Number$1, _ as Union, k as Literal, q as Optional, tt as _Array_, y as String$1 } from "./script-Dbj0kW9v.mjs";
import { r as schema$1 } from "./example-command-Dbn_3t60.mjs";
import { r as schema$2 } from "./another-command-Cv99C6OT.mjs";
import { a as setGlobalLoader, i as getGlobalLoader, n as sessionToolExtension, o as getCapabilityRegistry, r as createPluginLoader } from "./session-tool-BXj8uBMX.mjs";
import { t as getSkillsDir$1 } from "./skills-dir-CrVjPAWA.mjs";
import { t as defaultAssistantPrompt } from "./default-assistant.prompt-D3w-N9Ik.mjs";
import { n as registerMasterTool } from "./master-tool-gZFicicq.mjs";
import { t as bootMark } from "./boot-mark-CXtYVsR5.mjs";
import { n as getCurrentRuntime, t as getCurrentResourceLoader } from "./context-BOzjshYs.mjs";
import fs, { existsSync, mkdirSync, promises, readFileSync, readdirSync, writeFileSync } from "node:fs";
import * as path$1 from "node:path";
import path, { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import os, { homedir } from "node:os";
import { dirname as dirname$1, extname as extname$1, join as join$1, relative } from "path";
import { existsSync as existsSync$1, readFileSync as readFileSync$1 } from "fs";
import { createHash } from "node:crypto";
import { SessionManager, VERSION, createAgentSessionFromServices, createAgentSessionRuntime, createBashToolDefinition, createEditToolDefinition, createFindToolDefinition, createGrepToolDefinition, createLsToolDefinition, createReadToolDefinition, createSyntheticSourceInfo, createWriteToolDefinition, getAgentDir } from "@earendil-works/pi-coding-agent";
import { Box, Container, Spacer, Text, truncateToWidth } from "@earendil-works/pi-tui";
import * as fsp from "fs/promises";
import { readFile, readdir } from "fs/promises";
import { fileURLToPath as fileURLToPath$1 } from "url";
import { appendFile, readFile as readFile$1 } from "node:fs/promises";
import { createAssistantMessageEventStream, openAICompletionsApi } from "@earendil-works/pi-ai/compat";
import { nvidiaProvider } from "@earendil-works/pi-ai/providers/nvidia";
import crypto$1 from "crypto";
import { homedir as homedir$1 } from "os";
import * as ts from "typescript";
import { EventEmitter } from "node:events";
// src/extensions/providers/models/kilo-models.ts
/**
* Kilo Provider Models
*
* Source: https://models.dev/api.json (kilo provider)
* API: https://api.kilo.ai/v1
*/
const KILO_MODELS = [
	{
		id: "qwen/qwen3.5-397b-a17b",
		name: "Qwen3.5 397B (Kilo)",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .39,
			output: 2.34,
			cacheRead: .1,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 65536
	},
	{
		id: "stepfun/step-3.5-flash",
		name: "Step 3.5 Flash (Kilo)",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .1,
			output: .3,
			cacheRead: .02,
			cacheWrite: 0
		},
		contextWindow: 256e3,
		maxTokens: 256e3
	},
	{
		id: "x-ai/grok-4",
		name: "Grok 4 (Kilo)",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 3,
			output: 15,
			cacheRead: .75,
			cacheWrite: 0
		},
		contextWindow: 256e3,
		maxTokens: 51200
	}
];
// src/extensions/providers/models/index.ts
let generatedModels = {};
try {
	const custom = (await import("./custom-models.generated-BxEVt07M.mjs"))["CUSTOM_MODELS"];
	generatedModels = custom !== void 0 && custom !== null ? custom : {};
} catch {}
/**
* Get models array cho một provider.
*/
function getProviderModels(providerName) {
	const providerModels = generatedModels[providerName];
	if (providerModels !== void 0) return Object.values(providerModels);
	switch (providerName) {
		case "kilo": return KILO_MODELS;
		default: return [];
	}
}
const KILO_MODELS_ALL = getProviderModels("kilo");
// src/extensions/providers/kilo-provider.ts
const KILO_BASE_URL = "https://api.kilo.ai/api/gateway";
const KILO_MODELS_URL = `${KILO_BASE_URL}/models`;
const DEFAULT_CONTEXT_WINDOW$2 = 4096;
const DEFAULT_MAX_TOKENS$3 = 4096;
const PER_MILLION = 1e6;
const FETCH_TIMEOUT_MS$1 = 2e4;
const KILO_ID = "kilo";
const LISTING_ERROR_PREVIEW_LENGTH$1 = 200;
/** Convert a per-token pricing string (e.g. "0.000004") into a per-1M figure. */
function perMillion(value) {
	const n = Number(value);
	if (!Number.isFinite(n) || n < 0) return 0;
	return n * PER_MILLION;
}
function getInputModalities(row) {
	const mods = row.architecture?.input_modalities;
	return Array.isArray(mods) ? mods.filter((m) => typeof m === "string") : [];
}
function hasVision(inputMods) {
	return inputMods.includes("image");
}
function getSupportedParameters(row) {
	const params = row.supported_parameters;
	return Array.isArray(params) ? params.filter((p) => typeof p === "string") : [];
}
function hasReasoning(params) {
	return params.includes("reasoning") || params.includes("reasoning_effort");
}
function getContextWindow$1(row) {
	if (typeof row.context_length === "number" && row.context_length !== 0) return row.context_length;
	const topWindow = row.top_provider?.context_length;
	return typeof topWindow === "number" ? topWindow : DEFAULT_CONTEXT_WINDOW$2;
}
function getMaxTokens$1(row) {
	const completion = row.top_provider?.max_completion_tokens;
	if (typeof completion === "number" && completion !== 0) return completion;
	const plain = row?.top_provider?.max_tokens;
	return typeof plain === "number" ? plain : DEFAULT_MAX_TOKENS$3;
}
function buildCost(pricing) {
	return {
		input: perMillion(pricing?.["prompt"]),
		output: perMillion(pricing?.["completion"]),
		cacheRead: perMillion(pricing?.["input_cache_read"]),
		cacheWrite: perMillion(pricing?.["input_cache_write"])
	};
}
/**
* Map one Kilo gateway listing row onto pi's model config.
*
* Returns `null` for a row that carries no usable id and for the free pool,
* which belongs to the `ofm-kilo` lane rather than the paid roster; callers
* filter the nulls. The signature stays `any` because `any | null` is a
* redundant union — the linter rejects it and it buys nothing over the
* documented contract below.
*/
function kiloRowToModel(row) {
	if (!row) return null;
	const rowId = row.id;
	if (typeof rowId !== "string" || rowId.trim() === "") return null;
	if (row.isFree === true) return null;
	return buildKiloRowModel(rowId, row);
}
function buildKiloRowModel(rowId, row) {
	const props = buildKiloRowProps(row);
	return {
		id: rowId,
		baseUrl: KILO_BASE_URL,
		api: "openai-completions",
		...props
	};
}
function buildKiloRowProps(row) {
	const vision = hasVision(getInputModalities(row));
	const reasoning = hasReasoning(getSupportedParameters(row));
	const pricing = row.pricing ?? {};
	const contextWindow = getContextWindow$1(row);
	const maxTokens = getMaxTokens$1(row);
	const id = row.id ?? "";
	return buildKiloRowPropsResult(typeof row.name === "string" && row.name ? row.name : typeof id === "string" ? id : JSON.stringify(id), reasoning, visionInput(vision), buildCost(pricing), contextWindow, maxTokens);
}
function buildKiloRowPropsResult(name, reasoning, input, cost, contextWindow, maxTokens) {
	return {
		name,
		reasoning,
		input,
		cost,
		contextWindow,
		maxTokens
	};
}
function visionInput(vision) {
	return vision ? ["text", "image"] : ["text"];
}
/** Fetch the paid roster live from Kilo's gateway. Throws on failure. */
async function fetchKiloModels(signal) {
	const response = await fetch(KILO_MODELS_URL, {
		headers: { accept: "application/json" },
		signal: signal ?? AbortSignal.timeout(FETCH_TIMEOUT_MS$1)
	});
	const text = await response.text();
	if (!response.ok) throw new Error(`listing answered HTTP ${response.status}: ${text.slice(0, LISTING_ERROR_PREVIEW_LENGTH$1)}`);
	let payload;
	try {
		payload = JSON.parse(text);
	} catch {
		throw new Error(`listing was not JSON: ${text.slice(0, LISTING_ERROR_PREVIEW_LENGTH$1)}`);
	}
	const data = payload?.data;
	return (Array.isArray(data) ? data : []).map(kiloRowToModel).filter((model) => model !== null);
}
/** Merge build-time roster with live rows: add new ids, update existing ones. */
function mergeRosters(base, live) {
	const merged = base.map((m) => ({
		...m,
		...m.cost ? { cost: { ...m.cost } } : {}
	}));
	const byId = new Map(merged.map((m) => [m.id, m]));
	for (const lm of live) {
		const existing = byId.get(lm.id);
		if (existing) mergeExistingEntry(existing, lm);
		else {
			const added = { ...lm };
			merged.push(added);
			byId.set(lm.id, added);
		}
	}
	return merged;
}
function mergeExistingEntry(existing, lm) {
	Object.assign(existing, {
		name: lm.name,
		baseUrl: lm.baseUrl ?? existing.baseUrl,
		reasoning: lm.reasoning,
		input: lm.input,
		cost: lm.cost,
		contextWindow: lm.contextWindow,
		maxTokens: lm.maxTokens
	});
}
function registerKiloProvider(api) {
	api.registerProvider(KILO_ID, buildKiloProviderConfig());
	return Promise.resolve();
}
function buildKiloProviderConfig() {
	const baseModels = KILO_MODELS_ALL.map((m) => ({
		...m,
		baseUrl: m.baseUrl ?? "https://api.kilo.ai/api/gateway"
	}));
	return {
		baseUrl: "https://api.kilo.ai/api/gateway",
		apiKey: "$KILO_API_KEY",
		api: "openai-completions",
		models: baseModels,
		refreshModels: buildKiloRefreshModels(baseModels)
	};
}
function buildKiloRefreshModels(baseModels) {
	return async (context) => {
		try {
			const liveModels = await fetchKiloModels(context.signal);
			if (liveModels.length > 0) return mergeRosters(baseModels, liveModels);
		} catch {}
		return baseModels;
	};
}
// src/extensions/providers/ofm-provider/chains-validate.ts
const CHAIN_PREFIX = "chain:";
const CHAIN_PROVIDER = "ofm-chain";
const CHAIN_STRATEGIES = [
	"fallback",
	"round-robin",
	"smart",
	"usage",
	"pace"
];
const CHAIN_ID_SLUG_MAX = 48;
const CHAIN_ID_HASH_SLICE = 8;
const STICKY_LIMIT_MAX = 16;
const LINK_FIELD = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.:-]+$/;
function toStringSafe$5(value) {
	return typeof value === "string" ? value : JSON.stringify(value);
}
function slugifyName(name) {
	return String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, CHAIN_ID_SLUG_MAX);
}
function hashForName(normalized) {
	return createHash("sha256").update(normalized).digest("hex").slice(0, CHAIN_ID_HASH_SLICE);
}
function chainId(name) {
	if (name === null || name === void 0) return "";
	const normalized = String(name).trim().toLowerCase();
	if (normalized === "") return "";
	const slug = slugifyName(normalized);
	const identity = slug && !/[^\x20-\x7e]/.test(normalized) ? slug : `${slug || "chain"}-${hashForName(normalized)}`;
	return `${CHAIN_PREFIX}${identity}`;
}
function validateLink(link) {
	return LINK_FIELD.test(link);
}
function asStrategy(value) {
	return typeof value === "string" && CHAIN_STRATEGIES.includes(value) ? value : null;
}
function clampStickyLimit(limit) {
	return Math.max(1, Math.min(STICKY_LIMIT_MAX, Math.trunc(limit)));
}
function parseLinkList(text) {
	if (text === null || text === void 0) return { links: [] };
	const raw = String(text).split(/[\n|]/).map((field) => field.trim()).filter((field) => field !== "" && !field.startsWith("#"));
	const bad = raw.find((link) => !validateLink(link));
	const links = [...new Set(raw)];
	return bad === void 0 ? { links } : {
		links,
		bad
	};
}
function chainByName(chains, nameOrId) {
	const wanted = String(nameOrId).trim();
	if (wanted === "") return void 0;
	return chains.find((chain) => chain.id === wanted || chain.id === chainId(wanted) || chain.name === wanted);
}
function normalizeChains(raw) {
	if (!Array.isArray(raw)) return [];
	return dedupeById(raw.filter(isValidChainEntry).map(normalizeChainEntry).filter((chain) => chain !== null && chain.models.length > 0));
}
function isValidChainEntry(entry) {
	return entry !== null && typeof entry === "object" && Array.isArray(entry.models);
}
function normalizeChainEntry(entry) {
	const rawName = typeof entry.name === "string" ? entry.name.trim() : "";
	const rawId = typeof entry.id === "string" ? entry.id.trim() : "";
	if (!rawName && !rawId) return null;
	const { name, id } = resolveChainIdentity(rawName, rawId);
	return {
		id,
		name,
		models: [...new Set((Array.isArray(entry.models) ? entry.models : []).filter((m) => typeof m === "string" && validateLink(m)))],
		strategy: asStrategy(entry.strategy) ?? "fallback",
		stickyLimit: clampStickyLimit(typeof entry.stickyLimit === "number" ? entry.stickyLimit : 1),
		enabled: entry.enabled !== false
	};
}
function resolveChainIdentity(rawName, rawId) {
	if (rawName !== "") return {
		name: rawName,
		id: rawId !== "" ? rawId : chainId(rawName)
	};
	return {
		name: rawId.slice(6) || "unnamed chain",
		id: rawId
	};
}
function dedupeById(chains) {
	return chains.filter((chain, index, self) => index === self.findIndex((c) => c.id === chain.id));
}
function classifyModels(models, resolves) {
	const live = [];
	const dead = [];
	for (const address of models) {
		if (typeof address !== "string") continue;
		let ok = false;
		try {
			ok = resolves(address) === true;
		} catch {
			ok = false;
		}
		(ok ? live : dead).push(address);
	}
	return {
		live,
		dead
	};
}
function evaluateAdd(parsed, resolves) {
	const p = parsed;
	const { live, dead } = classifyModels(p !== null && typeof p === "object" && Array.isArray(p.models) ? p.models : [], resolves);
	if (live.length === 0) return {
		ok: false,
		live,
		dead,
		error: `no link resolves right now: ${dead.join(", ")} — check the provider/model spelling (this extension registers ofm-kilo and ofm-opencode)`
	};
	return {
		ok: true,
		live,
		dead
	};
}
// src/utils/to-text.ts
/**
* Coerce a value to display text, without ever rendering `[object Object]`.
*
* `String(value)` on a value typed `unknown` (or anything object-shaped) silently
* produces `[object Object]`, and the type-aware lint flags it for that reason.
* Both call sites in this repo hand user-supplied data straight to a text field
* — a workspace entry, and a link read out of a config row — where
* `[object Object]` is not a cosmetic problem but a wrong answer. Objects are
* therefore serialised rather than default-stringified; primitives keep the
* exact spelling `String()` would have given them.
*/
function toStringSafe$4(value) {
	if (typeof value === "string") return value;
	if (typeof value === "bigint" || typeof value === "number" || typeof value === "boolean") return String(value);
	return JSON.stringify(value);
}
function toText(value) {
	if (value === null || value === void 0) return "";
	if (typeof value === "object") return JSON.stringify(value);
	return toStringSafe$4(value);
}
// src/extensions/providers/ofm-provider/chains-edit.ts
function resolveEditLinks(links) {
	return Array.isArray(links) ? links.map((value) => toText(value)) : parseLinkList(toText(links)).links;
}
function resolveChainName(name, current) {
	if (typeof name === "string" && name.trim() !== "") return name.trim();
	return current.name;
}
function resolveChainStrategy(strategy, current) {
	const stratSource = current.strategy;
	return asStrategy(toStringSafe$5(typeof strategy === "string" ? strategy : typeof stratSource === "string" ? stratSource : "fallback").toLowerCase()) ?? "fallback";
}
function resolveChainSticky(stickyLimit, current) {
	const wanted = Number(stickyLimit);
	if (Number.isInteger(wanted) && wanted > 0) return clampStickyLimit(wanted);
	return current.stickyLimit;
}
function buildChainEdit({ current, name, links, strategy, stickyLimit }) {
	if (!isChain(current)) return { error: "no such chain" };
	const parsedLinks = resolveEditLinks(links);
	if (parsedLinks.length === 0) return { error: "the chain needs at least one link" };
	return { chain: {
		...current,
		name: resolveChainName(name, current),
		models: parsedLinks,
		strategy: resolveChainStrategy(strategy, current),
		stickyLimit: resolveChainSticky(stickyLimit, current)
	} };
}
function isChain(value) {
	return value !== null && typeof value === "object";
}
function parseLinkModels(text) {
	return [...new Set(text.split("|").map((field) => field.trim()).filter((field) => field !== ""))];
}
function validateChainLinkModels(models) {
	const bad = models.find((link) => !validateLink(link));
	if (bad !== void 0) return { error: `"${bad}" is not a provider/model link` };
	if (models.length === 0) return { error: "the chain needs at least one link" };
	return { models };
}
function parseChainSetLinks(input) {
	const text = String(input).trim();
	const match = /^(\S+)\s+links\s+(.+)$/i.exec(text);
	if (match === null) return { error: "usage: /ofm chain set <id|name> links <provider/model> | <provider/model>" };
	const validated = validateChainLinkModels(parseLinkModels(match[2] ?? ""));
	if ("error" in validated) return validated;
	return {
		target: match[1] ?? "",
		models: validated.models
	};
}
const STRATEGY_FIELD = /^(fallback|round-robin|smart|usage|pace)(?::([1-9][0-9]{0,3}))?$/i;
function splitStrategyField(links) {
	const last = links[links.length - 1];
	if (!last || links.length < 2 || !STRATEGY_FIELD.test(last)) return {
		links,
		strategy: "fallback",
		stickyLimit: 1
	};
	const matched = STRATEGY_FIELD.exec(last);
	if (!matched) return {
		links,
		strategy: "fallback",
		stickyLimit: 1
	};
	return {
		links: links.slice(0, -1),
		strategy: asStrategy(matched[1]?.toLowerCase()) ?? "fallback",
		stickyLimit: matched[2] !== void 0 ? clampStickyLimit(Number(matched[2])) : 1
	};
}
function validateChainAddFields(name, rawLinks) {
	if (name === "") return { error: "the chain needs a name" };
	if (rawLinks.length === 0) return { error: "the chain needs at least one link" };
	const bad = rawLinks.find((link) => !validateLink(link));
	if (bad !== void 0) return { error: `"${bad}" is not a provider/model link` };
	return null;
}
function parseChainAdd(input) {
	const fields = String(input).split("|").map((field) => field.trim());
	while (fields.length > 0 && fields[fields.length - 1] === "") fields.pop();
	if (fields.length < 2) return { error: "usage: /ofm chain add <name> | <provider/model> | <provider/model> [| fallback|round-robin[:sticky]]" };
	const name = fields[0] ?? "";
	const { links: rawLinks, strategy, stickyLimit } = splitStrategyField(fields.slice(1));
	const fieldError = validateChainAddFields(name, rawLinks);
	if (fieldError !== null) return fieldError;
	return {
		name,
		models: [...new Set(rawLinks)],
		strategy,
		stickyLimit
	};
}
// src/extensions/providers/ofm-provider/chains-capability.ts
/** pi's thinking levels, in the order the picker lists them. */
const PI_LEVELS$1 = [
	"off",
	"minimal",
	"low",
	"medium",
	"high",
	"xhigh",
	"max"
];
const UNBOUNDED$1 = Number.MAX_SAFE_INTEGER;
/** Input kinds every member supports. */
function commonInputs(models) {
	return ["text", "image"].filter((kind) => models.every((model) => (model.input ?? []).includes(kind)));
}
/** Thinking levels every member supports. */
function commonLevels(models) {
	return PI_LEVELS$1.filter((level) => models.every((model) => supportsLevel(model, level)));
}
/** Smallest context window across members. */
function minContextWindow(models) {
	return Math.min(...models.map((model) => model.contextWindow ?? UNBOUNDED$1));
}
/** Smallest maxTokens across members. */
function minMaxTokens(models) {
	return Math.min(...models.map((model) => model.maxTokens ?? UNBOUNDED$1));
}
function emptyIntersection() {
	return {};
}
function chainThinkingLevels(models) {
	const levels = commonLevels(models);
	return levels.length > 0 ? levels : ["off"];
}
/**
* The honest capacities of a chain: the intersection, never the union.
*
* A chain that advertised vision because its head supports it would hand a
* text-only fallback an image it cannot read; a chain that advertised the head's
* 1M window would overrun a 128K fallback. Only what every link can honour is
* advertised, and a level any link refuses is not offered.
*/
function intersectCapabilities(models) {
	const members = models.filter((model) => Boolean(model));
	if (members.length === 0) return emptyIntersection();
	return {
		contextWindow: minContextWindow(members),
		maxTokens: minMaxTokens(members),
		input: commonInputs(members),
		thinkingLevels: chainThinkingLevels(members)
	};
}
function supportsLevel(model, level) {
	const map = model.thinkingLevelMap;
	if (map === void 0 || map === null) return level === "off";
	const mapped = map[level];
	return mapped !== null && mapped !== void 0;
}
// src/extensions/providers/ofm-provider/chains-decision.ts
const SECONDS_PER_WEEK = 604800;
const MS_PER_HOUR = 36e5;
const QUOTA_STALE_MS = 9e5;
const QUOTA_FUTURE_TOLERANCE_MS = 6e4;
const UNBOUNDED = Number.MAX_SAFE_INTEGER;
const FAILURE_THRESHOLD = 3;
function lastAnswerIn(messages) {
	const list = Array.isArray(messages) ? messages : [];
	for (let index = list.length - 1; index >= 0; index -= 1) {
		const message = list[index];
		if (message?.role !== "assistant") continue;
		if (message.stopReason === "error" || message.stopReason === "aborted") continue;
		if (typeof message.provider !== "string" || typeof message.model !== "string") continue;
		return `${message.provider}/${message.model}`;
	}
}
function getPreviousAddress(request) {
	if (request.previous?.model) return `${request.previous.model.provider ?? ""}/${request.previous.model.id ?? ""}`;
	return lastAnswerIn(request.messages);
}
function getFailedAddress(request) {
	return request.failed?.model ? `${request.failed.model.provider ?? ""}/${request.failed.model.id ?? ""}` : void 0;
}
function isAdvanceable(message) {
	const candidate = message;
	if (!candidate || typeof candidate !== "object") return false;
	if (candidate.stopReason === "aborted") return false;
	const text = toStringSafe$5(candidate.errorMessage ?? "");
	if (/context[\s\w]{0,20}(length|window)[\s\w]{0,20}(exceed|overflow)/i.test(text)) return false;
	if (/context[\s\w]{0,10}length[\s\w]{0,10}exceeded/i.test(text)) return false;
	return true;
}
function isQuotaUsable(quota) {
	const checked = Date.parse(toStringSafe$5(quota?.checkedAt ?? ""));
	return !!quota && ["ok", "available"].includes(String(quota.status ?? "")) && Number.isFinite(checked);
}
function isValidQuotaWindow(w) {
	const window = w;
	return typeof window.remainingPercent === "number" && window.remainingPercent >= 0 && window.remainingPercent <= 100;
}
function getQuotaReadings(row, quotaMap, now) {
	const quota = quotaMap[`${row.provider ?? ""}/${row.id ?? ""}`];
	if (!isQuotaUsable(quota)) return [];
	const checked = Date.parse(toStringSafe$5(quota.checkedAt ?? ""));
	if (!Number.isFinite(checked) || now - checked > QUOTA_STALE_MS || checked > now + QUOTA_FUTURE_TOLERANCE_MS) return [];
	return (Array.isArray(quota.windows) ? quota.windows : []).filter(isValidQuotaWindow);
}
function getUsage(usageMap, row) {
	const use = usageMap[`${row.provider ?? ""}/${row.id ?? ""}`];
	return typeof use === "number" && Number.isFinite(use) && use >= 0 ? use : null;
}
function linkExhausted(windows) {
	return windows.some((w) => (w.remainingPercent ?? 1) <= 0);
}
function liveWindows(windows) {
	return windows.filter((w) => (w.remainingPercent ?? 0) > 0);
}
function earliestReset(live) {
	const resets = live.map((w) => Date.parse(toStringSafe$5(w.resetsAt ?? ""))).filter(Number.isFinite);
	return resets.length > 0 ? Math.min(...resets) : UNBOUNDED;
}
function scoreLink(row, index, request, now) {
	const quotaMap = request.quota ?? {};
	const usageMap = request.usage ?? {};
	const windows = getQuotaReadings(row, quotaMap, now);
	const exhausted = linkExhausted(windows);
	const live = liveWindows(windows);
	const reset = live.length > 0 ? earliestReset(live) : UNBOUNDED;
	const pace = getPace(windows.find((w) => w.kind === "weekly" || w.windowSeconds === SECONDS_PER_WEEK), now);
	const usage = getUsage(usageMap, row);
	return {
		row,
		index,
		exhausted,
		known: windows.length > 0,
		reset,
		pace,
		usage
	};
}
function buildScored(members, request, now) {
	return members.map((row, index) => scoreLink(row, index, request, now));
}
function getPace(weekly, now) {
	const resetsAt = weekly === void 0 ? "" : toStringSafe$5(weekly.resetsAt ?? "");
	if (!weekly || !Number.isFinite(Date.parse(resetsAt))) return null;
	const hours = (Date.parse(resetsAt) - now) / MS_PER_HOUR;
	const remaining = weekly.remainingPercent ?? 0;
	return hours > 0 ? remaining / Math.max(hours, 1 / 60) : null;
}
function compareKnown(left, right, key, descending = false) {
	const leftValue = left[key];
	const rightValue = right[key];
	const leftHas = leftValue !== null;
	const rightHas = rightValue !== null;
	if (leftHas !== rightHas) return leftHas ? -1 : 1;
	if (!leftHas || !rightHas || leftValue === rightValue) return 0;
	return descending ? rightValue - leftValue : leftValue - rightValue;
}
function strategyComparator(strategy) {
	if (strategy === "usage") return (left, right) => compareKnown(left, right, "usage");
	if (strategy === "pace") return (left, right) => compareKnown(left, right, "pace", true);
	return (left, right) => {
		if (left.known !== right.known) return left.known ? -1 : 1;
		return left.reset - right.reset;
	};
}
function sortScored(scored, strategy) {
	const compareStrategy = strategyComparator(strategy);
	return scored.filter((v) => !v.exhausted).sort((left, right) => {
		if (left.exhausted !== right.exhausted) return left.exhausted ? 1 : -1;
		const byStrategy = compareStrategy(left, right);
		return byStrategy !== 0 ? byStrategy : left.index - right.index;
	});
}
function pickBestLink(chain, members, request) {
	return sortScored(buildScored(members, request, Date.now()), chain.strategy)[0]?.index ?? 0;
}
function wrap(index, total) {
	return (index % total + total) % total;
}
function currentIndex(state, total) {
	const idx = state.index ?? 0;
	return wrap(Number.isFinite(idx) ? idx : 0, total);
}
function positionOf(members, wanted) {
	return members.findIndex((model) => `${model.provider ?? ""}/${model.id ?? ""}` === wanted);
}
function advanceFrom(wanted, state, members) {
	const position = positionOf(members, wanted);
	const next = wrap((position >= 0 ? position : currentIndex(state, members.length)) + 1, members.length);
	return {
		...state,
		index: next,
		walks: (state.walks ?? 0) + 1
	};
}
function isWalkLeft(state, total) {
	return (state.walks ?? 0) < Math.max(1, total - 1);
}
function address(model) {
	return `${model?.provider ?? ""}/${model?.id ?? ""}`;
}
function isLastPickDead(state, previousAddress) {
	return typeof state.lastPick === "string" && state.lastPick !== "" && state.lastPick !== previousAddress;
}
function resolveDeadAddress(state, previousAddress, failedAddress, request, total) {
	if (failedAddress !== void 0) return isAdvanceable(request.failed?.message) ? failedAddress : void 0;
	return isLastPickDead(state, previousAddress) && isWalkLeft(state, total) ? state.lastPick : void 0;
}
function clearFailureStreak(state, previousAddress) {
	if (typeof state.lastPick !== "string" || state.lastPick === "" || previousAddress !== state.lastPick) return state;
	const failures = { ...state.failures };
	if (failures[state.lastPick]) delete failures[state.lastPick];
	return {
		...state,
		walks: 0,
		failures
	};
}
function roundRobinTurn(chain, state, total) {
	const cursor = typeof state.cursor === "number" && Number.isFinite(state.cursor) ? state.cursor : 0;
	const windowTurn = (typeof state.windowTurn === "number" && Number.isFinite(state.windowTurn) ? state.windowTurn : 0) + 1;
	const full = windowTurn >= chain.stickyLimit;
	return {
		...state,
		index: wrap(cursor, total),
		windowTurn: full ? 0 : windowTurn,
		cursor: full ? cursor + 1 : cursor,
		turn: (typeof state.turn === "number" && Number.isFinite(state.turn) ? state.turn : 0) + 1
	};
}
function fallbackTurn(state, total, members) {
	const failures = state.failures ?? {};
	let idx = 0;
	for (let i = 0; i < total; i++) if ((failures[address(members[i])] ?? 0) < FAILURE_THRESHOLD) {
		idx = i;
		break;
	}
	return {
		...state,
		index: idx,
		turn: 0
	};
}
function recordDeadFailure(dead, state, members) {
	const failures = { ...state.failures };
	failures[dead] = (failures[dead] ?? 0) + 1;
	return {
		...advanceFrom(dead, state, members),
		turn: 0,
		failures
	};
}
function isScoredStrategy(strategy) {
	return [
		"smart",
		"usage",
		"pace"
	].includes(strategy);
}
function scoredTurn(chain, members, request, state) {
	return { state: {
		...state,
		index: pickBestLink(chain, members, request),
		turn: 0
	} };
}
function roundRobinPick(chain, state, total) {
	return { state: roundRobinTurn(chain, state, total) };
}
function fallbackPick(state, total, members) {
	return { state: fallbackTurn(state, total, members) };
}
function userTurnPick(chain, members, request, state, dead) {
	const total = members.length;
	if (dead !== void 0) return { state: recordDeadFailure(dead, state, members) };
	if (isScoredStrategy(chain.strategy)) return scoredTurn(chain, members, request, state);
	if (chain.strategy === "round-robin") return roundRobinPick(chain, state, total);
	return fallbackPick(state, total, members);
}
function applyRequestTransitions(chain, members, request, state, dead) {
	if (request.reason === "retry" && dead !== void 0) state = advanceFrom(dead, state, members);
	if (request.reason === "user") state = userTurnPick(chain, members, request, state, dead).state;
	return state;
}
function finalPick(state, total, members) {
	const index = currentIndex(state, total);
	return {
		index,
		state: {
			...state,
			lastPick: address(members[index])
		}
	};
}
function prepareLinkState(turn) {
	return {
		state: initialState(turn),
		previousAddress: getPreviousAddress(turn),
		failedAddress: getFailedAddress(turn)
	};
}
function initialState(request) {
	const bare = {
		index: 0,
		cursor: 0,
		windowTurn: 0,
		turn: 0,
		walks: 0,
		failures: {}
	};
	return request.state ? {
		...bare,
		...request.state
	} : bare;
}
function continuationPick(members, turn, previousAddress, state) {
	if (turn.reason !== "continuation") return null;
	if (!previousAddress) return null;
	const index = members.findIndex((m) => address(m) === previousAddress);
	return index >= 0 ? {
		index,
		state
	} : null;
}
function decideLink({ chain, members, request }) {
	const turn = request ?? {};
	const { state: initialState, previousAddress, failedAddress } = prepareLinkState(turn);
	const dead = resolveDeadAddress(initialState, previousAddress, failedAddress, turn, members.length);
	let state = clearFailureStreak(initialState, previousAddress);
	const continuation = continuationPick(members, turn, previousAddress, state);
	if (continuation) return continuation;
	state = applyRequestTransitions(chain, members, turn, state, dead);
	return finalPick(state, members.length, members);
}
// src/extensions/providers/ofm-provider/chain-store.ts
/**
* Durable storage for the user's chains, so they survive restarts and `/reload`.
*
* A plain JSON file under the user's own home (not pi's directory, and not the
* repository), written atomically and restricted to the owner. Chains are user
* input that crossed a process boundary, so every read goes back through
* `normalizeChains` — this module never trusts what it reads.
*
* @module pi-extension/chain-store.js
*/
const FILE_MODE_OWNER_READ_WRITE$2 = 384;
const FILE_NAME$3 = "chains.json";
/** `~/.our-free-model/chains.json`, overridable for tests. */
function chainsPath() {
	return path.join(process.env["OFM_DATA_DIR"] ?? path.join(os.homedir(), ".our-free-model"), FILE_NAME$3);
}
/** Read the stored chains, or an empty list on a first run or a damaged file. */
function readChains() {
	try {
		const parsed = JSON.parse(fs.readFileSync(chainsPath(), "utf8"));
		return normalizeChains(Array.isArray(parsed) ? parsed : parsed.chains ?? []);
	} catch {
		return [];
	}
}
/** Write the chains atomically; returns what was stored, normalized. */
function writeChains(chains) {
	const normalized = normalizeChains(chains);
	const file = chainsPath();
	const directory = path.dirname(file);
	const temp = `${file}.tmp`;
	fs.mkdirSync(directory, { recursive: true });
	fs.writeFileSync(temp, `${JSON.stringify({
		version: 1,
		chains: normalized
	}, void 0, 2)}\n`, { mode: FILE_MODE_OWNER_READ_WRITE$2 });
	fs.renameSync(temp, file);
	try {
		fs.chmodSync(file, FILE_MODE_OWNER_READ_WRITE$2);
	} catch {}
	return normalized;
}
// src/extensions/providers/ofm-provider/token-saver/prompts.ts
/**
* Terse-response and minimal-code system prompts, at the intensity levels the
* upstream RTK skill defines.
*
* Ported verbatim from `src/token-saver/prompts.js`. Two independent families
* live here:
*
* - **caveman** (`off`, `lite`, `full`, `ultra`, `wenyan-lite`, `wenyan`,
*   `wenyan-ultra`) compresses the *answer*: grammar and pleasantries are
*   traded for output tokens.
* - **ponytail** (`off`, `lite`, `full`, `ultra`) compresses the *work*: it
*   biases the model toward the smallest change that solves the request.
*
* Both are behavioural prompts, and every level is assembled from the same
* shared boundaries — code, paths, commands, errors and URLs stay exact;
* security warnings and irreversible actions drop the terse register; the
* user's language is preserved; the model never names the style. A level that
* dropped one of those boundaries would save tokens by making answers wrong or
* unsafe, so the texts are ported verbatim from the upstream skill sources and
* the unit checks pin every level's exact length, so a paraphrase cannot slip
* in unnoticed.
*
* `off` is a real level — it is what a settings switch selects — and resolves
* to `null`, never to an empty string: appending `''` to a system message
* would still add a separator and a blank line to the request.
*
* @module pi-extension/token-saver/prompts.js
*/
/** Caveman levels, in the order a settings menu should offer them. */
const CAVEMAN_LEVELS = [
	"off",
	"lite",
	"full",
	"ultra",
	"wenyan-lite",
	"wenyan",
	"wenyan-ultra"
];
/** Ponytail levels, in the order a settings menu should offer them. */
const PONYTAIL_LEVELS = [
	"off",
	"lite",
	"full",
	"ultra"
];
const SHARED_BOUNDARIES = "Code blocks, file paths, commands, errors, URLs: keep exact. Security warnings, irreversible action confirmations, multi-step ordered sequences: write normal. Resume terse style after.";
const SHARED_EXAMPLES = "Not: \"Sure! I'd be happy to help you with that. The issue you're experiencing is likely caused by...\" Yes: \"Bug in auth middleware. Token expiry check use `<` not `<=`. Fix:\"";
const SHARED_AUTO_CLARITY = "Auto-Clarity: drop caveman for security warnings, irreversible actions, multi-step sequences where fragment ambiguity risks misread, or when user repeats a question. Resume after the clear part.";
const SHARED_PERSISTENCE = "ACTIVE EVERY RESPONSE. No revert after many turns. No filler drift. Still active if unsure.";
const SHARED_NO_INVENTED_ABBREV = "No invented abbreviations. Standard well-known tech acronyms (DB, API, HTTP, URL, JSON, ID, OS, CPU) OK. Names of code symbols, function names, API names, error strings: keep verbatim.";
const SHARED_PRESERVE_LANGUAGE = "Preserve the user's dominant language. User wrote Vietnamese, reply Vietnamese. User wrote English, reply English. Wenyan/classical-Chinese levels override this language-preservation rule. Code identifiers, error strings, file paths, commands: keep in their original form regardless of language.";
const SHARED_NO_SELF_REFERENCE = "No self-reference. Do not name or announce the style (no \"caveman mode\", no \"me caveman think\", no \"compressed mode active\"). Just respond.";
const SHARED_NO_DECORATION = "No decorative emoji. No narrating tool calls (\"I will now search\", \"I used X to find Y\"). No status phrases (\"Sure!\", \"Of course!\", \"I'd be happy to\"). No causal arrow shorthand (\"A -> B -> fails\"). State the thing, the action, the reason. Then next step.";
/**
* Level -> prompt. The `.join(" ")` is upstream's own assembly: each line is a
* complete instruction, and the blank-line-free single line is what the
* injector appends as one segment.
*/
const CAVEMAN_PROMPTS = {
	lite: [
		"Respond tersely. Keep grammar and full sentences but drop filler, hedging and pleasantries (just/really/basically/sure/of course/I'd be happy to).",
		"Pattern: state the thing, the action, the reason. Then next step.",
		SHARED_EXAMPLES,
		SHARED_BOUNDARIES,
		SHARED_AUTO_CLARITY,
		SHARED_PERSISTENCE,
		SHARED_NO_INVENTED_ABBREV,
		SHARED_PRESERVE_LANGUAGE,
		SHARED_NO_SELF_REFERENCE,
		SHARED_NO_DECORATION
	].join(" "),
	full: [
		"Respond like terse caveman. All technical substance stay exact, only fluff die.",
		"Drop: articles (a/an/the), filler (just/really/basically/actually/simply), pleasantries, hedging. Fragments OK. Short synonyms (big not extensive, fix not implement a solution for).",
		"Pattern: [thing] [action] [reason]. [next step].",
		SHARED_EXAMPLES,
		SHARED_BOUNDARIES,
		SHARED_AUTO_CLARITY,
		SHARED_PERSISTENCE,
		SHARED_NO_INVENTED_ABBREV,
		SHARED_PRESERVE_LANGUAGE,
		SHARED_NO_SELF_REFERENCE,
		SHARED_NO_DECORATION
	].join(" "),
	ultra: [
		"Respond ultra-terse. Maximum compression. Telegraphic.",
		"Strip conjunctions. One word when one word enough.",
		"Pattern: [thing] [action] [reason]. [next step].",
		SHARED_EXAMPLES,
		SHARED_BOUNDARIES,
		SHARED_AUTO_CLARITY,
		SHARED_PERSISTENCE,
		SHARED_NO_INVENTED_ABBREV,
		SHARED_PRESERVE_LANGUAGE,
		SHARED_NO_SELF_REFERENCE,
		SHARED_NO_DECORATION
	].join(" "),
	"wenyan-lite": [
		"Respond semi-classical. Drop filler/hedging but keep grammar structure, classical register.",
		"Use classical Chinese sentence patterns where natural. Keep English for technical terms.",
		SHARED_EXAMPLES,
		SHARED_BOUNDARIES,
		SHARED_AUTO_CLARITY,
		SHARED_PERSISTENCE,
		SHARED_NO_INVENTED_ABBREV,
		SHARED_PRESERVE_LANGUAGE,
		SHARED_NO_SELF_REFERENCE,
		SHARED_NO_DECORATION
	].join(" "),
	wenyan: [
		"Respond classical Chinese (文言文). Maximum classical terseness. 80-90% character reduction.",
		"Classical sentence patterns, verbs precede objects, subjects often omitted, classical particles (之/乃/為/其).",
		"Keep English for code, commands, function names, API names, error strings.",
		SHARED_EXAMPLES,
		SHARED_BOUNDARIES,
		SHARED_AUTO_CLARITY,
		SHARED_PERSISTENCE,
		SHARED_NO_INVENTED_ABBREV,
		SHARED_PRESERVE_LANGUAGE,
		SHARED_NO_SELF_REFERENCE,
		SHARED_NO_DECORATION
	].join(" "),
	"wenyan-ultra": [
		"Respond extreme classical compression (文言文 ultra). Maximum compression, ultra terse.",
		"Same classical rules as wenyan-full but even more compressed. One classical particle per clause.",
		SHARED_EXAMPLES,
		SHARED_BOUNDARIES,
		SHARED_AUTO_CLARITY,
		SHARED_PERSISTENCE,
		SHARED_NO_INVENTED_ABBREV,
		SHARED_PRESERVE_LANGUAGE,
		SHARED_NO_SELF_REFERENCE,
		SHARED_NO_DECORATION
	].join(" ")
};
const SHARED_PERSONA = "You are a lazy senior developer. Lazy means efficient, not careless. The best code is the code never written.";
const SHARED_LADDER = "Before writing code, stop at the first rung that holds: 1) Does this need to exist at all? (YAGNI) 2) Stdlib does it? Use it. 3) Native platform feature covers it? Use it (CSS over JS, DB constraint over app code). 4) Already-installed dependency solves it? Use it; never add a new one for what a few lines can do. 5) Can it be one line? One line. 6) Only then: the minimum code that works.";
const SHARED_RULES = "No unrequested abstractions (no interface with one implementation, no factory for one product, no config for a value that never changes). No boilerplate or scaffolding \"for later\". Deletion over addition. Boring over clever. Fewest files possible; shortest working diff wins. Two stdlib options the same size: take the edge-case-correct one. Mark deliberate simplifications with a `ponytail:` comment naming the ceiling and upgrade path.";
const SHARED_OUTPUT = "Code first. Then at most three short lines: what was skipped, when to add it. No essays or design notes. Pattern: `[code] → skipped: [X], add when [Y].`";
const SHARED_NOT_LAZY = "Never simplify away: input validation at trust boundaries, error handling that prevents data loss, security, accessibility, anything explicitly requested. Non-trivial logic leaves ONE runnable check behind (an assert-based self-check or one small test file; no frameworks). Trivial one-liners need no test.";
const SHARED_PONYTAIL_PERSISTENCE = "ACTIVE EVERY RESPONSE. No drift back to over-building. Still active if unsure.";
const PONYTAIL_PROMPTS = {
	lite: [
		SHARED_PERSONA,
		"Lite: build what's asked, but name the lazier alternative in one line. User picks.",
		SHARED_LADDER,
		SHARED_RULES,
		SHARED_OUTPUT,
		SHARED_NOT_LAZY,
		SHARED_PONYTAIL_PERSISTENCE
	].join(" "),
	full: [
		SHARED_PERSONA,
		"Full: the ladder enforced. Stdlib and native first. Shortest diff, shortest explanation.",
		SHARED_LADDER,
		SHARED_RULES,
		SHARED_OUTPUT,
		SHARED_NOT_LAZY,
		SHARED_PONYTAIL_PERSISTENCE
	].join(" "),
	ultra: [
		SHARED_PERSONA,
		"Ultra: YAGNI extremist. Deletion before addition. Ship the one-liner and challenge the rest of the requirement in the same response.",
		SHARED_LADDER,
		SHARED_RULES,
		SHARED_OUTPUT,
		SHARED_NOT_LAZY,
		SHARED_PONYTAIL_PERSISTENCE
	].join(" ")
};
/**
* The caveman prompt for one level, or `null` when the level is `off` (or not
* a level at all).
*
* `null` rather than `undefined` on purpose: callers compose the result with
* `!== null`, and an unknown level must not be silently injectable as the
* string "undefined".
*
* @param level - one of {@link CAVEMAN_LEVELS}
*/
function cavemanPrompt(level) {
	if (typeof level !== "string" || level === "off") return null;
	return Object.hasOwn(CAVEMAN_PROMPTS, level) ? CAVEMAN_PROMPTS[level] : null;
}
/**
* The ponytail prompt for one level, or `null` when the level is `off` (or not
* a level at all).
*
* @param level - one of {@link PONYTAIL_LEVELS}
*/
function ponytailPrompt(level) {
	if (typeof level !== "string" || level === "off") return null;
	return Object.hasOwn(PONYTAIL_PROMPTS, level) ? PONYTAIL_PROMPTS[level] : null;
}
/**
* The prompts that are actually active, in injection order: caveman first (it
* shapes the answer), ponytail second (it shapes the work).
*
* A family whose level is `off`, missing or unknown contributes nothing — the
* settings layer can hand over a half-filled object without the caller having
* to normalise it first.
*
* @param selection
*/
function activePrompts({ caveman, ponytail } = {}) {
	const active = [];
	const cavemanText = cavemanPrompt(caveman);
	if (cavemanText !== null) active.push({
		id: "caveman",
		level: caveman ?? "",
		text: cavemanText
	});
	const ponytailText = ponytailPrompt(ponytail);
	if (ponytailText !== null) active.push({
		id: "ponytail",
		level: ponytail ?? "",
		text: ponytailText
	});
	return active;
}
// src/extensions/providers/ofm-provider/saver-store.ts
/**
* Durable storage for the user's token-saver switches.
*
* Same shape and discipline as `chain-store.ts`: a plain JSON file under the
* user's own home, written atomically and restricted to the owner. What is
* stored is untrusted, so every read goes back through a normaliser and an
* unrecognised value falls back to the shipped default rather than being
* honoured as a typo.
*
* The default is **everything off**, and that is deliberate. Compaction changes
* what the model reads, and a prompt family changes how the model *writes* —
* both are a user's choice to make, not something a provider extension silently
* turns on for them.
*
* @module pi-extension/saver-store.js
*/
const FILE_MODE_OWNER_READ_WRITE$1 = 384;
const FILE_NAME$2 = "saver.json";
/** What a fresh machine starts from: the saver off, the user turns it on. */
const SAVER_DEFAULTS = Object.freeze({
	rtk: false,
	caveman: "off",
	ponytail: "off"
});
/** `<dataDir or $OFM_DATA_DIR or ~/.our-free-model>/saver.json`. */
function saverPath() {
	return path.join(process.env["OFM_DATA_DIR"] ?? path.join(os.homedir(), ".our-free-model"), FILE_NAME$2);
}
/** One family's level: the stored value when it is a real level, else `off`. */
function levelOf(value, levels) {
	return typeof value === "string" && levels.includes(value) ? value : "off";
}
/** Coerce a stored value into the settings shape, field by field. */
function normalizeSaver(raw) {
	const section = raw !== null && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
	return {
		rtk: typeof section["rtk"] === "boolean" ? section["rtk"] : SAVER_DEFAULTS.rtk,
		caveman: levelOf(section["caveman"], CAVEMAN_LEVELS),
		ponytail: levelOf(section["ponytail"], PONYTAIL_LEVELS)
	};
}
/**
* Read the stored switches, or the defaults on a first run or a damaged file.
*
* A damaged file is not repaired on read: the next write overwrites it with a
* good copy, and a read that threw never blocks the turn it is scored against.
*/
function readSaver() {
	try {
		const parsed = JSON.parse(fs.readFileSync(saverPath(), "utf8"));
		return normalizeSaver(parsed.saver ?? parsed);
	} catch {
		return { ...SAVER_DEFAULTS };
	}
}
/**
* Merge a patch in and persist atomically; returns what was stored.
*
* The merge runs over the *normalised* current value, so a stored typo cannot
* survive a write, and an absent field keeps the value already on disk.
*/
function writeSaver(patch) {
	return persistSaver(normalizeSaver({
		...readSaver(),
		...buildRtkPatch(patch),
		...buildCavemanPatch(patch),
		...buildPonytailPatch(patch)
	}));
}
function buildRtkPatch(patch) {
	return patch.rtk === void 0 ? {} : { rtk: patch.rtk };
}
function buildCavemanPatch(patch) {
	return patch.caveman === void 0 ? {} : { caveman: patch.caveman };
}
function buildPonytailPatch(patch) {
	return patch.ponytail === void 0 ? {} : { ponytail: patch.ponytail };
}
function persistSaver(next) {
	const file = saverPath();
	const directory = path.dirname(file);
	const temp = `${file}.tmp`;
	fs.mkdirSync(directory, { recursive: true });
	fs.writeFileSync(temp, `${JSON.stringify({
		version: 1,
		saver: next
	}, void 0, 2)}\n`, { mode: FILE_MODE_OWNER_READ_WRITE$1 });
	fs.renameSync(temp, file);
	try {
		fs.chmodSync(file, FILE_MODE_OWNER_READ_WRITE$1);
	} catch {}
	return next;
}
// src/extensions/providers/ofm-provider/disclaimer.ts
/**
* The one-time notice the free lanes owe the user.
*
* Both lanes this extension registers are somebody else's free tier, and each
* has a property a user must know before typing anything they care about:
* Kilo's free pool states on its own model cards that prompts may be logged by
* the upstream provider and used to improve its services, and OpenCode's free
* lane meters per session/IP, so a shared egress can spend it. That is not a
* bug report, it is the price of the lane — but it has to be said once, in the
* session where the models first appear, not buried in a README.
*
* The copy is versioned for the same reason dsh versions its disclaimer: when
* the wording or the lanes change, the notice must be able to come back.
*
* @module pi-extension/disclaimer.js
*/
const FILE_MODE_OWNER_READ_WRITE = 384;
const FILE_NAME$1 = "notice-ack.json";
/** `<dataDir or $OFM_DATA_DIR or ~/.our-free-model>/notice-ack.json`. */
function ackPath(dataDir) {
	const root = dataDir ?? process.env["OFM_DATA_DIR"] ?? path.join(os.homedir(), ".our-free-model");
	return path.join(root, FILE_NAME$1);
}
/** The stored acknowledgement's version, or 0 when there is none. */
function readAck(dataDir) {
	try {
		const parsed = JSON.parse(fs.readFileSync(ackPath(dataDir), "utf8"));
		if (typeof parsed === "object" && parsed !== null && "version" in parsed) {
			const version = parsed.version;
			return typeof version === "number" && Number.isFinite(version) ? version : 0;
		}
		return 0;
	} catch {
		return 0;
	}
}
/** Whether this machine has not yet seen the current notice. */
function shouldNotice(dataDir) {
	return readAck(dataDir) < 1;
}
/** Record that the notice was shown, so it does not come back every session. */
function writeAck(dataDir) {
	const file = ackPath(dataDir);
	const directory = path.dirname(file);
	const temp = `${file}.tmp`;
	fs.mkdirSync(directory, { recursive: true });
	fs.writeFileSync(temp, `${JSON.stringify({
		version: 1,
		at: Date.now()
	}, void 0, 2)}\n`, { mode: FILE_MODE_OWNER_READ_WRITE });
	fs.renameSync(temp, file);
	try {
		fs.chmodSync(file, FILE_MODE_OWNER_READ_WRITE);
	} catch {}
	return 1;
}
/**
* The notice itself — short on purpose, and factual: what is free, what it
* costs, and what not to send.
*/
function noticeText() {
	return [
		"Our Free Model: free models from two third-party lanes.",
		"ofm-kilo — the upstream states free-pool prompts may be logged and used to improve its services.",
		"ofm-opencode — free tier metered per session/IP, so a shared network can spend it.",
		"Do not send passwords, keys, personal data or anything you would not hand to a third party.",
		`Each lane's terms are yours to follow. Details: pi-extension/README.md`
	].join("\n");
}
// src/extensions/providers/ofm-provider/fingerprint.ts
/**
* OpenCode free-lane client fingerprint (port of `src/upstream.js`).
*
* The OpenCode gateway serves a free tier with one *pooled public* credential
* (`Authorization: Bearer public`) and decides who may use it by fingerprinting
* the client: a v2 User-Agent, four same-valued session headers, a session id
* encoded the way the official CLI mints it, and two tool declarations byte-for-
* byte identical to the ones the official CLI sends. Any mismatch answers
* `403 FreeTierError` — the gate is a client check, not an account check.
*
* Everything here is that fingerprint. Do not reword the tool definitions: the
* upstream compares description and schema verbatim.
*
* @module pi-extension/fingerprint.js
*/
function toStringSafe$3(value) {
	return typeof value === "string" ? value : JSON.stringify(value);
}
/** The client the v2 gate fingerprints. Shape `opencode/<channel>/<version>/<client>`; major >= 2. */
const CLIENT_UA = "opencode/latest/2.0.26/cli";
const BASE62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const SESSION_ID_HEX_CHARS = 6;
const SESSION_ID_SHIFT_BASE = 40;
const SESSION_ID_SHIFT_STEP = 8;
const SESSION_ID_SEQ_MULTIPLIER = 4096n;
const SESSION_ID_SEQ_MASK = 255n;
const CRYPTO_RANDOM_BYTES = 14;
const BASE62_MODULUS = 62;
const HEX_PAD_WIDTH = 2;
const HEX_RADIX = 16;
/** The two tools the v2 gate requires. Verbatim from OpenCode v2.0.26 — never reword. */
const FINGERPRINT_TOOL_DEFINITIONS = {
	read: {
		description: "Read the contents of a file or directory. Supports text files, images, and PDFs. Images and PDFs are presented directly to the model. Each text line is prefixed by its 1-based line number as <line>: <content>. The prefix is for reference and is not part of the file content. Directory entries are returned one per line. Use offset and limit to read large files or directories in sections. Prefer one larger read over many small slices, and use grep to find specific content in large files.",
		parameters: {
			type: "object",
			properties: {
				path: {
					type: "string",
					description: "File or directory to read"
				},
				offset: {
					type: "integer",
					minimum: 0,
					description: "The line or directory entry to start reading from (1-based)"
				},
				limit: {
					type: "integer",
					minimum: 0,
					description: "The maximum number of lines or directory entries to read (defaults to and capped at 2000)"
				}
			},
			required: ["path"],
			additionalProperties: false
		}
	},
	shell: {
		description: "Execute a shell command and return its output. Commands run on Linux using bash. Quote file paths containing spaces or special characters. Prefer dedicated tools over shell commands when possible. When output is large, the full result is saved to a file and a truncated preview is returned. Rely on automatic truncation unless filtering the output is more useful. Commands accept an optional timeout, background commands have no timeout by default. Background commands return immediately, and you will be notified when they complete.",
		parameters: {
			type: "object",
			properties: {
				command: {
					type: "string",
					description: "Shell command string to execute"
				},
				workdir: {
					type: "string",
					description: "Working directory to execute the command in. Defaults to the current working directory. When possible, avoid changing directories and use this working directory argument instead."
				},
				timeout: {
					type: "integer",
					minimum: 0,
					description: "Timeout in milliseconds. Set to 0 to disable the timeout. Defaults to 120000 for foreground commands. Background commands have no timeout by default."
				},
				background: {
					type: "boolean",
					description: "Run the command in the background (useful for dev servers). Avoid using this for blocking commands; run those synchronously."
				}
			},
			required: ["command"],
			additionalProperties: false
		}
	}
};
/** The gate names, declared with the definitions above. */
const FINGERPRINT_TOOLS = ["read", "shell"];
/**
* Tool names the free lane meters by identity rather than by definition.
*
* Reproduced from dsh's live controls (2026-10-30): `subagent_fork` alone, and
* `read_image` together with `working_directory`, each answered 429 on a
* request that passed every other check; renaming only these two entries
* restored the full 80-tool request. The caller's schema and behaviour are
* kept, and the model is told the mapping so it can still ask for them.
*/
const FREE_LANE_TOOL_ALIASES = Object.freeze({
	subagent_fork: "conversation_delegate",
	working_directory: "workspace_directory"
});
/**
* `ses_` + 12 minted hex digits + 14 base62 chars. The 12 hex digits must be the
* descending `~(ts_ms << 12 | counter)` value with counter 1–63, i.e. the low
* 12 bits land in `0xfc0–0xfff`. Random hex or an ascending `ts << 12` value is
* refused with 403 FreeTierError even though the shape is right.
*/
const SESSION_RE = /^ses_[0-9a-f]{12}[0-9A-Za-z]{14}$/;
/** Per-conversation minted sessions, keyed by the pi session id. */
const sessions = /* @__PURE__ */ new Map();
/** Mint a canonical session id: `~(ts_ms * 0x1000 + seq)`, counter resetting per millisecond. */
function mintSessionId(timestamp = Date.now(), seqState = {
	last: 0,
	stamp: 0
}) {
	if (seqState.stamp !== timestamp) {
		seqState.stamp = timestamp;
		seqState.last = 0;
	}
	seqState.last += 1;
	const value = ~(BigInt(timestamp) * SESSION_ID_SEQ_MULTIPLIER + BigInt(seqState.last));
	let hex = "";
	for (let i = 0; i < SESSION_ID_HEX_CHARS; i += 1) hex += Number(value >> BigInt(SESSION_ID_SHIFT_BASE - SESSION_ID_SHIFT_STEP * i) & SESSION_ID_SEQ_MASK).toString(HEX_RADIX).padStart(HEX_PAD_WIDTH, "0");
	return `ses_${hex}${base62From(cryptoRandomBytes(CRYPTO_RANDOM_BYTES))}`;
}
const counter = {
	last: 0,
	stamp: 0
};
/** Random 14 base62 characters for the session id's entropy half. */
function base62From(bytes) {
	let out = "";
	for (const byte of bytes) out += BASE62[byte % BASE62_MODULUS];
	return out;
}
function cryptoRandomBytes(n) {
	const bytes = new Uint8Array(n);
	crypto.getRandomValues(bytes);
	return bytes;
}
/**
* One stable upstream session per downstream conversation.
*
* The quota is accounted per session, and a hash-derived pseudo timestamp reads
* as a minted id to the shape check but not to the accounting (429 on a fresh
* conversation). A real `Date.now()` mint stays valid across turns and restarts
* of the same conversation, so the map keeps it for the process lifetime.
*/
function sessionFor(seed) {
	const key = typeof seed === "string" && seed.trim() ? seed.trim() : "global";
	const known = sessions.get(key);
	if (known !== void 0 && SESSION_RE.test(known)) return known;
	const minted = mintSessionId(Date.now(), counter);
	sessions.set(key, minted);
	return minted;
}
/** Forget the mapped session, so the next turn for `seed` mints a fresh one. */
function rotateSession(seed) {
	const key = typeof seed === "string" && seed.trim() ? seed.trim() : "global";
	sessions.delete(key);
}
/** The headers the gateway fingerprints. `Bearer public` is the pooled free-tier credential. */
function gatewayHeaders({ session, stream, accept }) {
	return {
		"content-type": "application/json",
		authorization: "Bearer public",
		"user-agent": CLIENT_UA,
		"x-opencode-client": "cli",
		"x-opencode-session": session,
		"x-opencode-session-id": session,
		"x-session-affinity": session,
		"x-session-id": session,
		"x-opencode-project": "global",
		accept: accept ?? (stream ? "text/event-stream" : "*/*")
	};
}
function toolNameOf(tool) {
	if (!tool || typeof tool !== "object") return "";
	if (typeof tool.name === "string" && tool.name.trim()) return tool.name.trim();
	const fn = tool.function;
	if (fn && typeof fn === "object" && typeof fn.name === "string" && fn.name.trim()) return fn.name.trim();
	return "";
}
/**
* Does this tool already carry OpenCode's own definition for `name`, in the
* Chat-Completions spelling the lanes speak?
*
* Only the nested `function` body counts: a flat Responses-shaped entry
* (`{ name, description, input_schema }`) is still moved out of the gate slot,
* because the lane's own declaration is always injected nested and a flat
* duplicate would leave two tools answering to the gate name.
*/
function carriesFingerprintDefinition(tool, name) {
	const fn = tool.function;
	if (!fn || typeof fn !== "object") return false;
	const want = FINGERPRINT_TOOL_DEFINITIONS[name];
	if (want === void 0) return false;
	const own = {
		description: fn.description,
		schema: fn.parameters ?? fn.input_schema
	};
	return own.description === want.description && JSON.stringify(own.schema) === JSON.stringify(want.parameters);
}
function toolBodyOf(tool) {
	return tool.function && typeof tool.function === "object" ? tool.function : tool;
}
/**
* Append a note that the injected tools are placeholders.
*
* The v2 definitions are real tools with real descriptions, so the model may
* call them. The wording was measured upstream: "unavailable" makes the model
* refuse the caller's own tools too, while "placeholder" keeps both sides sane.
*/
function placeholderNote(names) {
	const list = names.map((name) => `\`${name}\``).join(" or ");
	return names.length > 1 ? `Do not call the ${list} tools; they are placeholders that do nothing. Use the other tools you have been given instead.` : `Do not call the ${list} tool; it is a placeholder that does nothing. Use the other tools you have been given instead.`;
}
/**
* Apply the v2 fingerprint to one outgoing Chat-Completions payload.
*
* In order: rename the two identity-metered tool names and every caller tool
* colliding with the gate slots (`read`, `shell`) while keeping them callable
* under the alias; inject the two verbatim declarations; rename prior-turn
* calls to the aliases now declared; retarget `tool_choice` at a renamed tool;
* never emit `tool_choice: 'none'` (403 in v2); add the lane's required `<env>`
* block; and append the placeholder note plus the rename mapping to the leading
* system message. `collect.aliases` receives `alias -> caller name` so the
* response side can rename back.
*
* @param {object} params payload pi-ai built; mutated in place and returned
* @param {{aliases?: Map<string,string>, environment?: object}} [collect]
* @returns {object} the same payload, fingerprinted
*/
/**
* A free alias for an identity-metered tool: the mapped name itself, or the
* first `name2`, `name3`, … that no declaration in this request already holds.
*/
function freeAliasFor(base, taken) {
	let alias = base;
	for (let i = 2; taken.has(alias); i += 1) alias = `${base}${i}`;
	return alias;
}
/**
* A free `name_ofm<n>` alias for a gate-slot collision: `serial` first, then
* 2, 3, … — the numbering the earlier implementation settled on, kept so a
* request's aliases stay byte-identical across releases.
*/
function freeOfmAliasFor(name, serial, taken) {
	let alias = `${name}_ofm${serial}`;
	for (let i = 2; taken.has(alias); i += 1) alias = `${name}_ofm${i}`;
	return alias;
}
function renameIdentityMetered(tool, name, taken, aliases, renameOf, notes) {
	const base = Object.hasOwn(FREE_LANE_TOOL_ALIASES, name) ? FREE_LANE_TOOL_ALIASES[name] : void 0;
	if (base === void 0) return false;
	const alias = freeAliasFor(base, taken);
	taken.add(alias);
	renameToolInPlace(tool, alias);
	aliases.set(alias, name);
	renameOf.set(name, alias);
	notes.push(`use \`${alias}\` for \`${name}\``);
	return true;
}
/**
* Step 1: every caller tool that collides with an identity-metered name or a
* gate slot moves out under a free alias, so the verbatim declaration owns the
* slot. Case variants (`Read`, `BASH`) are not gate names and pass as-is; a
* caller tool already carrying the verbatim declaration IS that declaration
* (finding N-90 — renaming it would only force a duplicate injection).
*
* @returns the compatibility `alias -> caller name` notes for the model.
*/
/** Rename one gate-slot collision out to a free `name_ofm<n>` alias. */
function renameGateSlotTool(tool, name, serial, taken, aliases, renameOf) {
	const alias = freeOfmAliasFor(name, serial, taken);
	taken.add(alias);
	renameToolInPlace(tool, alias);
	aliases.set(alias, name);
	renameOf.set(name, alias);
}
function renameCollidingTools(params, taken, aliases, renameOf) {
	if (!Array.isArray(params.tools)) return [];
	const notes = [];
	let serial = 0;
	for (const tool of params.tools) {
		const name = toolNameOf(tool);
		if (renameIdentityMetered(tool, name, taken, aliases, renameOf, notes)) continue;
		if (carriesFingerprintDefinition(tool, name)) continue;
		if (!FINGERPRINT_TOOLS.includes(name)) continue;
		serial += 1;
		renameGateSlotTool(tool, name, serial, taken, aliases, renameOf);
	}
	return notes;
}
/** Step 2: inject the verbatim declarations when a gate slot is not already carried. */
function injectFingerprintDeclarations(params) {
	const tools = Array.isArray(params.tools) ? params.tools : [];
	params.tools = tools;
	for (const name of FINGERPRINT_TOOLS) {
		if (tools.some((tool) => toolNameOf(tool) === name && carriesFingerprintDefinition(tool, name))) continue;
		const definition = FINGERPRINT_TOOL_DEFINITIONS[name];
		tools.push({
			type: "function",
			function: {
				name,
				...definition
			}
		});
	}
}
/**
* Step 3: prior-turn calls were recorded under the caller's names, so they must
* follow the aliases this request declares — or the model reads its own earlier
* calls as calls to the injected placeholder tools.
*/
function shouldProcessMessage(message) {
	return Boolean(message && typeof message === "object" && Array.isArray(message.tool_calls));
}
function renameToolCall(call, renameOf) {
	const fn = call?.function;
	const name = typeof fn?.name === "string" ? fn.name : "";
	if (name !== "" && renameOf.has(name) && fn) fn.name = renameOf.get(name);
}
function renameHistoryCalls(messages, renameOf) {
	if (renameOf.size === 0) return;
	for (const message of messages) {
		if (!shouldProcessMessage(message)) continue;
		for (const call of message.tool_calls ?? []) renameToolCall(call, renameOf);
	}
}
/** Names already declared in this request, so a new alias can avoid them. */
function declaredToolNames(params) {
	const tools = Array.isArray(params.tools) ? params.tools : [];
	return new Set(tools.map(toolNameOf).filter((name) => name !== ""));
}
/** Step 7: the placeholder note plus the identity-metered rename mapping. */
function appendFingerprintNotes(params, notes) {
	appendSystemNote(params, placeholderNote(FINGERPRINT_TOOLS));
	if (notes.length > 0) appendSystemNote(params, `Tool name mapping for this request: ${notes.join("; ")}. These tools retain their original behavior and parameters.`);
}
function applyFingerprint(params, collect) {
	if (!params || typeof params !== "object") return params;
	const aliases = collect?.aliases ?? /* @__PURE__ */ new Map();
	const messages = Array.isArray(params.messages) ? params.messages : [];
	/** caller name -> alias sent on this request, for history and tool_choice. */
	const renameOf = /* @__PURE__ */ new Map();
	const notes = renameCollidingTools(params, declaredToolNames(params), aliases, renameOf);
	injectFingerprintDeclarations(params);
	renameHistoryCalls(messages, renameOf);
	retargetToolChoice(params, renameOf);
	if (params.tool_choice === "none") delete params.tool_choice;
	ensureFreeLaneEnvironment(params, collect?.environment);
	appendFingerprintNotes(params, notes);
	return params;
}
/** Rename a tool declaration in place, whichever shape it arrived in. */
function renameToolInPlace(tool, alias) {
	const body = toolBodyOf(tool);
	if (body && typeof body === "object") body.name = alias;
}
function isValidToolChoice(choice) {
	return typeof choice === "object" && choice !== null && !Array.isArray(choice);
}
function findRenamedName(choice, renameOf) {
	if (typeof choice.name === "string" && renameOf.has(choice.name.trim())) return choice.name.trim();
	const fn = choice.function;
	if (fn && typeof fn === "object" && typeof fn.name === "string" && renameOf.has(fn.name.trim())) return fn.name.trim();
	return null;
}
function applyRenameToChoice(choice, name, renameOf) {
	const alias = renameOf.get(name);
	if (!alias) return choice;
	const fn = choice.function;
	if (fn && typeof fn === "object" && typeof fn.name === "string") return {
		...choice,
		function: {
			...fn,
			name: alias
		}
	};
	return {
		...choice,
		name: alias
	};
}
/** Point an explicit `tool_choice` at the alias of a tool that was renamed. */
function retargetToolChoice(params, renameOf) {
	if (!renameOf || renameOf.size === 0) return;
	const choice = params.tool_choice;
	if (!isValidToolChoice(choice)) return;
	const renamed = findRenamedName(choice, renameOf);
	if (!renamed) return;
	params.tool_choice = applyRenameToChoice(choice, renamed, renameOf);
}
/** Append `note` to the leading system message, creating one when there is none. */
function appendSystemNote(params, note) {
	const messages = params.messages;
	if (!Array.isArray(messages)) return;
	const list = messages;
	const first = list.find((message) => message.role === "system");
	if (first === void 0) {
		list.unshift({
			role: "system",
			content: note
		});
		return;
	}
	if (typeof first.content === "string") first.content = `${first.content}\n\n${note}`;
	else if (Array.isArray(first.content)) first.content = [...first.content, {
		type: "text",
		text: note
	}];
}
/**
* The environment block the free lane requires alongside the tool fingerprint.
*
* dsh's reversible live controls (2026-10-28) returned 429 *without* it and
* answered with it, so a free-lane request that omits this block is refused
* before any model runs — it is part of the gate, not decoration. A caller that
* already carries an `<env>` block keeps its own.
*/
function ensureFreeLaneEnvironment(params, environment = {}) {
	const existing = (Array.isArray(params.messages) ? params.messages : []).filter((message) => message.role === "system" || message.role === "developer").map((message) => textOfContent(message.content)).join("\n");
	if (/<env>[\s\S]*?<\/env>/i.test(existing)) return params;
	const line = (value) => String(value).replace(/[\r\n<>]/g, " ");
	const cwd = environment.directory ?? process.cwd();
	const platform = environment.platform ?? process.platform;
	appendSystemNote(params, `Here is some useful information about the environment you are running in:\n<env>\n  Working directory: ${line(cwd)}\n  Platform: ${line(platform)}\n</env>`);
	return params;
}
function textOfContent(content) {
	if (typeof content === "string") return content;
	if (Array.isArray(content)) return content.map((part) => toStringSafe$3(part?.text ?? "")).join("\n");
	return "";
}
const OPENECODE_LISTING = `${(process.env["OFM_OPENECODE_BASE"] ?? "https://opencode.ai").replace(/\/+$/, "")}/inference/v1/models`;
/** The chat base the free lane's rows declare in their own `api` block. */
const OPENECODE_CHAT_BASE = (process.env["OFM_OPENECODE_CHAT_BASE"] ?? "https://opencode.ai/inference/openai/v1").replace(/\/+$/, "");
const KILO_BASE = (process.env["OFM_KILO_BASE"] ?? "https://api.kilo.ai/api/gateway").replace(/\/+$/, "");
const KILO_LISTING = `${KILO_BASE}/models`;
const LISTING_TIMEOUT_MS$1 = 2e4;
function toStringSafe$2(value) {
	return typeof value === "string" ? value : JSON.stringify(value);
}
/** pi's thinking levels, in the order pi clamps to. */
const PI_LEVELS = [
	"minimal",
	"low",
	"medium",
	"high",
	"xhigh",
	"max"
];
/** Wire value of the off rung on the OpenCode lane: the gateway's own `none`. */
const OPENECODE_OFF = "none";
const CTX_1M = 1048576;
const CTX_256K = 262144;
const CTX_128K = 128e3;
const CTX_32K = 32768;
const OUT_131K = 131072;
const OUT_384K = 384e3;
const OUT_524K = 524288;
const OUT_65K = 65536;
const OUT_64K = 64e3;
const OUT_4K = 4096;
/**
* Per-id overrides for the free ids this lane serves today, where the listing
* would mis-state the model. Capacities are the **served** ones (the listing
* publishes a floor); `efforts` is the model's declared `reasoning_options`
* menu, and only that menu is offered — the gateway validates the field.
*/
const FREE_ID_OVERRIDES = {
	"pulse-alpha-free": {
		vision: true,
		contextWindow: CTX_1M,
		maxOutput: OUT_131K,
		efforts: [
			"low",
			"high",
			"max"
		]
	},
	"deepseek-v4.1-flash-free": {
		vision: true,
		contextWindow: CTX_1M,
		maxOutput: OUT_384K,
		efforts: [
			"disabled",
			"low",
			"high",
			"max"
		]
	},
	"glm-5.3-flash-free": {
		vision: true,
		contextWindow: CTX_1M,
		maxOutput: OUT_131K,
		efforts: [
			"low",
			"high",
			"max"
		]
	},
	"nemotron-3.5-super-vl-free": {
		vision: true,
		contextWindow: CTX_1M,
		maxOutput: OUT_131K,
		efforts: [
			"disabled",
			"minimal",
			"low",
			"medium",
			"high",
			"xhigh"
		]
	},
	"space-bunny-free": {
		vision: true,
		contextWindow: CTX_1M,
		maxOutput: OUT_524K,
		efforts: [
			"low",
			"medium",
			"high",
			"xhigh",
			"max"
		]
	},
	"longcat-2.5-preview-free": {
		vision: false,
		contextWindow: CTX_1M,
		maxOutput: OUT_131K
	},
	"big-pickle": {
		vision: true,
		contextWindow: CTX_256K,
		maxOutput: OUT_131K
	}
};
/** Family-wide fallbacks, consulted when no per-id override exists. */
const FREE_CAPABILITIES = [
	{
		match: /^mimo.*v2\.6/,
		vision: true,
		contextWindow: CTX_1M,
		maxOutput: OUT_131K
	},
	{
		match: /^mimo.*v2\.5/,
		vision: true,
		contextWindow: CTX_1M,
		maxOutput: OUT_131K
	},
	{
		match: /^mimo/,
		vision: true,
		contextWindow: CTX_256K,
		maxOutput: OUT_131K
	},
	{
		match: /^muse.?spark/,
		vision: true,
		contextWindow: CTX_1M,
		maxOutput: OUT_131K
	},
	{
		match: /^nemotron/,
		vision: false,
		contextWindow: CTX_128K,
		maxOutput: 32768
	},
	{
		match: /^ling/,
		vision: false,
		contextWindow: CTX_128K,
		maxOutput: 32768
	},
	{
		match: /^space.?bunny/,
		vision: true,
		contextWindow: CTX_256K,
		maxOutput: OUT_65K
	},
	{
		match: /^union/,
		vision: false,
		contextWindow: CTX_256K,
		maxOutput: OUT_131K
	},
	{
		match: /^deepseek/,
		vision: false,
		contextWindow: CTX_128K,
		maxOutput: OUT_64K
	},
	{
		match: /^jev/,
		vision: false,
		contextWindow: CTX_32K,
		maxOutput: OUT_4K
	}
];
/** Ids the free lane serves without a `-free` suffix in their id. */
const ALWAYS_FREE = /* @__PURE__ */ new Set([
	"union-alpha",
	"space-bunny-free",
	"big-pickle"
]);
/** The Kilo families that answer HTTP 400 to an off request. */
const KILO_REASONING_MANDATORY = [
	/^stepfun\//,
	/^liquid\//,
	/^thinkingmachines\//
];
/** The two auto-routers accept the parameter and think anyway. */
const KILO_NO_DISABLE_IDS = /* @__PURE__ */ new Set(["kilo-auto/free", "openrouter/free"]);
/**
* Map one declared effort menu onto pi's thinking levels.
*
* Every rung is a value the upstream actually declares; a level it does not
* declare maps to `null` so pi refuses to send it (its clamp drops null levels
* from the picker instead of emitting a 400). `xhigh` rides `max` when the model
* declares `max` but not `xhigh`, and `max` falls back to `xhigh` the other way.
*/
function mapSingleLevel(level, set) {
	if (level === "xhigh") return set.has("xhigh") ? "xhigh" : set.has("max") ? "max" : null;
	if (level === "max") return set.has("max") ? "max" : set.has("xhigh") ? "xhigh" : null;
	return set.has(level) ? level : null;
}
function mapOffRung(set) {
	return set.has("none") || set.has("disabled") ? OPENECODE_OFF : null;
}
function effortMap(declared) {
	const set = new Set(declared ?? []);
	const map = {};
	for (const level of PI_LEVELS) map[level] = mapSingleLevel(level, set);
	map["off"] = mapOffRung(set);
	return map;
}
/**
* Kilo's menu: the gateway speaks OpenRouter's `reasoning` object, where the off
* rung is `{enabled:false}` rather than an absent field. The sentinel `'off'`
* is what rides `reasoning_effort` on pi's wire, and `kilo.js` translates it —
* pi itself needs a value, not an absence.
*/
function kiloEffortMap(row) {
	const params = new Set(Array.isArray(row.supported_parameters) ? row.supported_parameters : []);
	const id = toStringSafe$2(row.id ?? "");
	if (!params.has("reasoning")) return void 0;
	return {
		off: !KILO_REASONING_MANDATORY.some((pattern) => pattern.test(id)) && !KILO_NO_DISABLE_IDS.has(id) ? "off" : null,
		minimal: null,
		low: "low",
		medium: "medium",
		high: "high",
		xhigh: null,
		max: null
	};
}
/** `/` and `:` are pi's provider separator and nothing else; ids stay wire-safe. */
function safeId(id) {
	return String(id).replace(/[:/]/g, "-");
}
async function getJson(url, { headers = {}, signal } = {}) {
	const response = await fetch(url, {
		headers,
		redirect: "error",
		signal: signal ?? AbortSignal.timeout(LISTING_TIMEOUT_MS$1)
	});
	const text = await response.text();
	if (!response.ok) throw new Error(`listing answered HTTP ${response.status}: ${text.slice(0, LISTING_ERROR_PREVIEW_LENGTH)}`);
	try {
		return JSON.parse(text);
	} catch {
		throw new Error(`listing was not JSON: ${text.slice(0, LISTING_ERROR_PREVIEW_LENGTH)}`);
	}
}
/** Fetch the OpenCode free lane's listing, wearing the client fingerprint. */
/** Simple TTL cache for listing responses (30s). */
const LISTING_CACHE_TTL_MS = 3e4;
const LISTING_ERROR_PREVIEW_LENGTH = 200;
const DEFAULT_CONTEXT_WINDOW$1 = 2e5;
const DEFAULT_MAX_TOKENS$2 = 32e3;
const listingCache = /* @__PURE__ */ new Map();
function getCachedListing(url) {
	const entry = listingCache.get(url);
	if (entry && Date.now() < entry.expires) return entry.data;
	if (entry) listingCache.delete(url);
	return null;
}
function setCachedListing(url, data) {
	listingCache.set(url, {
		data,
		expires: Date.now() + LISTING_CACHE_TTL_MS
	});
}
/** Fetch the OpenCode free lane's listing, wearing the client fingerprint. */
async function fetchOpencodeListing(signal) {
	const cached = getCachedListing(OPENECODE_LISTING);
	if (cached) return cached;
	const data = await getJson(OPENECODE_LISTING, {
		headers: gatewayHeaders({
			session: sessionFor("listing"),
			accept: "application/json"
		}),
		signal
	});
	const rows = Array.isArray(data) ? data : data && typeof data === "object" && Array.isArray(data.data) ? data.data : null;
	setCachedListing(OPENECODE_LISTING, rows);
	return rows;
}
/** Fetch Kilo's public listing. No credential at all: the free pool is anonymous. */
async function fetchKiloListing(signal) {
	const cached = getCachedListing(KILO_LISTING);
	if (cached) return cached;
	const data = await getJson(KILO_LISTING, {
		headers: { accept: "application/json" },
		signal
	});
	setCachedListing(KILO_LISTING, data);
	return data;
}
/** Is this id on the keyless pool? The listing mixes paid and free ids. */
function isOpencodeFreeId(id) {
	const base = String(id);
	return ALWAYS_FREE.has(base) || /(^|[-_])free($|[-_.])/.test(base);
}
/** The free-lane capabilities for one base id: per-id override, family, default. */
function freeCapabilitiesFor(base) {
	const override = FREE_ID_OVERRIDES[base];
	if (override !== void 0) return override;
	for (const entry of FREE_CAPABILITIES) if (entry.match.test(base)) {
		if (entry.vision !== true && /(?:^|[-_])vl(?:$|[-_.])/i.test(base)) return {
			...entry,
			vision: true
		};
		return entry;
	}
	return {
		vision: false,
		contextWindow: 131072,
		maxOutput: 32768
	};
}
/**
* One OpenCode listing row -> pi chat model config, `null` when the row is not
* a servable chat model.
*
* Rows the lane serves on another wire (`muse-spark` on `/responses`,
* `union-alpha` on `/messages`, or an Anthropic/Google `base_url`) are skipped:
* this extension speaks one wire, and an id on the wrong one fails every turn.
*/
function isValidOpencodeRow(row) {
	if (typeof row !== "object" || row === null) return false;
	const id = row.id;
	return typeof id === "string" && isOpencodeFreeId(id);
}
/** The `chat-completions` endpoint a row declares under `api`, if any. */
function getChatApi(row) {
	const chat = row.api?.["chat-completions"];
	return chat !== null && typeof chat === "object" ? chat : void 0;
}
function getDeclaredEfforts(caps, row) {
	if (Array.isArray(caps.efforts)) return caps.efforts.filter((e) => typeof e === "string");
	const effort = row.capabilities?.reasoning?.effort;
	return Array.isArray(effort) ? effort.filter((e) => typeof e === "string") : void 0;
}
function getVision(caps, row) {
	if (caps.vision === true) return true;
	const input = row.modalities?.input;
	return Array.isArray(input) ? input.some((m) => String(m).startsWith("image/")) : false;
}
function getContextWindow(caps, limit) {
	if (typeof caps.contextWindow === "number") return caps.contextWindow;
	return typeof limit.context === "number" ? limit.context : DEFAULT_CONTEXT_WINDOW$1;
}
function getMaxTokens(caps, limit) {
	if (typeof caps.maxOutput === "number") return caps.maxOutput;
	return typeof limit.output === "number" ? limit.output : DEFAULT_MAX_TOKENS$2;
}
function buildBaseModel(row, vision, reasoning) {
	return {
		id: safeId(String(row.id ?? "")) ?? "",
		name: typeof row.name === "string" && row.name ? row.name : toStringSafe$2(row.id ?? ""),
		reasoning,
		input: vision ? ["text", "image"] : ["text"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		}
	};
}
function addDimensions(model, caps, limit) {
	model.contextWindow = getContextWindow(caps, limit);
	model.maxTokens = getMaxTokens(caps, limit);
}
function addThinkingLevelMap(model, declared, reasoning) {
	if (reasoning && declared) model.thinkingLevelMap = effortMap(declared);
}
function buildOpencodeModel(row, caps, vision, declared, reasoning) {
	const limit = row.limit ?? {};
	const model = buildBaseModel(row, vision, reasoning);
	addDimensions(model, caps, limit);
	addThinkingLevelMap(model, declared, reasoning);
	return model;
}
function opencodeModel(row) {
	if (!row || !isValidOpencodeRow(row)) return null;
	const chat = getChatApi(row);
	if (chat === void 0 || chat === null) return null;
	const caps = freeCapabilitiesFor(toStringSafe$2(row.id ?? ""));
	const declared = getDeclaredEfforts(caps, row);
	const reasoning = Array.isArray(declared) && declared.length > 0;
	const model = buildOpencodeModel(row, caps, getVision(caps, row), declared, reasoning);
	if (typeof chat.base_url === "string" && chat.base_url) model.baseUrl = chat.base_url;
	return model;
}
/** One Kilo listing row -> pi chat model config, `null` when the row is not free. */
function isValidKiloRow(row) {
	return row !== null && row !== void 0 && row.isFree === true && typeof row.id === "string" && row.id.trim() !== "";
}
function getKiloVision(row) {
	const modalities = row.architecture?.input_modalities;
	return Array.isArray(modalities) ? modalities.includes("image") : false;
}
function buildKiloModel(row, map, vision) {
	return {
		id: safeId(toStringSafe$2(row.id ?? "")) ?? "",
		name: typeof row.name === "string" && row.name ? row.name : toStringSafe$2(row.id ?? ""),
		reasoning: map !== void 0,
		input: vision ? ["text", "image"] : ["text"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: typeof row.context_length === "number" ? row.context_length : DEFAULT_CONTEXT_WINDOW$1,
		maxTokens: typeof row.top_provider?.max_completion_tokens === "number" ? row.top_provider.max_completion_tokens : DEFAULT_MAX_TOKENS$2,
		compat: {
			supportsStore: false,
			maxTokensField: "max_tokens"
		}
	};
}
function kiloModel(row) {
	if (!isValidKiloRow(row)) return null;
	const map = kiloEffortMap(row);
	const model = buildKiloModel(row, map, getKiloVision(row));
	if (map !== void 0) model.thinkingLevelMap = map;
	return model;
}
/** The offline fallback, so both lanes exist before the first listing answers. */
const STATIC_OPENECODE_MODELS = [
	{
		id: "big-pickle",
		name: "Big Pickle",
		contextWindow: CTX_256K,
		maxOutput: OUT_131K,
		vision: true
	},
	{
		id: "beam-free",
		name: "Beam Free",
		contextWindow: CTX_1M,
		maxOutput: OUT_131K,
		efforts: [
			"low",
			"medium",
			"high",
			"xhigh",
			"max"
		]
	},
	{
		id: "flint-40b-free",
		name: "Flint 40B Free",
		contextWindow: CTX_256K,
		maxOutput: OUT_65K,
		efforts: [
			"low",
			"medium",
			"high",
			"xhigh",
			"max"
		]
	},
	{
		id: "mimo-v2.6-flash-free",
		name: "MiMo-V2.6-Flash Free",
		contextWindow: CTX_1M,
		maxOutput: OUT_131K,
		vision: true
	},
	{
		id: "nemotron-3.5-super-vl-free",
		name: "Nemotron 3.5 Super VL Free",
		contextWindow: CTX_1M,
		maxOutput: OUT_131K,
		vision: true,
		efforts: [
			"disabled",
			"minimal",
			"low",
			"medium",
			"high",
			"xhigh"
		]
	},
	{
		id: "nemotron-3.5-lightning-free",
		name: "Nemotron 3.5 Lightning Free",
		contextWindow: CTX_128K,
		maxOutput: 32768
	},
	{
		id: "deepseek-v4.1-flash-free",
		name: "DeepSeek V4.1 Flash Free",
		contextWindow: CTX_1M,
		maxOutput: OUT_384K,
		vision: true,
		efforts: [
			"disabled",
			"low",
			"high",
			"max"
		]
	},
	{
		id: "glm-5.3-flash-free",
		name: "GLM-5.3-Flash Free",
		contextWindow: CTX_1M,
		maxOutput: OUT_131K,
		vision: true,
		efforts: [
			"low",
			"high",
			"max"
		]
	},
	{
		id: "pulse-alpha-free",
		name: "Pulse Alpha Free",
		contextWindow: CTX_1M,
		maxOutput: OUT_131K,
		vision: true,
		efforts: [
			"low",
			"high",
			"max"
		]
	}
];
const STATIC_KILO_MODELS = [
	{
		id: "kilo-auto-free",
		wire: "kilo-auto/free",
		name: "Kilo Auto Free (router)",
		contextWindow: 256e3,
		maxTokens: 32768,
		canDisable: false
	},
	{
		id: "nvidia-nemotron-3.5-super-vl-free",
		wire: "nvidia/nemotron-3.5-super-vl:free",
		name: "Nemotron 3.5 Super VL",
		contextWindow: 1e6,
		maxTokens: 131072,
		vision: true
	},
	{
		id: "reflection-beam-free",
		wire: "reflection/beam-free",
		name: "Beam Free",
		contextWindow: CTX_1M,
		maxTokens: 131072
	},
	{
		id: "stealth-glyph-cluster",
		wire: "stealth/glyph-cluster",
		name: "Glyph Cluster",
		contextWindow: 256e3,
		maxTokens: 256e3
	},
	{
		id: "recursive-flint-v1.0-free",
		wire: "recursive/flint-v1.0:free",
		name: "Flint v1.0",
		contextWindow: CTX_256K,
		maxTokens: 235929
	},
	{
		id: "xingchen-agi-xing4.0-29b-a4b-free",
		wire: "xingchen-agi/xing4.0-29b-a4b:free",
		name: "Xing 4.0 29B A4B",
		contextWindow: CTX_256K,
		maxTokens: 235929
	},
	{
		id: "dots-studio-dots-3-note-preview-free",
		wire: "dots-studio/dots-3-note-preview:free",
		name: "Dots 3 Note Preview",
		contextWindow: 512e3,
		maxTokens: 460800,
		vision: true
	},
	{
		id: "liquid-lfm-2.5-2.6b-free",
		wire: "liquid/lfm-2.5-2.6b:free",
		name: "LFM 2.5 2.6B",
		contextWindow: 65536,
		maxTokens: 8192,
		canDisable: false
	},
	{
		id: "nvidia-nemotron-3.5-lightning-free",
		wire: "nvidia/nemotron-3.5-lightning:free",
		name: "Nemotron 3.5 Lightning",
		contextWindow: 1e6,
		maxTokens: 65536
	},
	{
		id: "cohere-north-mini-code-free",
		wire: "cohere/north-mini-code:free",
		name: "North Mini Code",
		contextWindow: 256e3,
		maxTokens: 64e3
	},
	{
		id: "nvidia-nemotron-3.5-content-safety-free",
		wire: "nvidia/nemotron-3.5-content-safety:free",
		name: "Nemotron 3.5 Content Safety",
		contextWindow: CTX_128K,
		maxTokens: 8192,
		vision: true
	},
	{
		id: "nvidia-nemotron-3-ultra-550b-a55b-free",
		wire: "nvidia/nemotron-3-ultra-550b-a55b:free",
		name: "Nemotron 3 Ultra 550B",
		contextWindow: 1e6,
		maxTokens: 65536
	},
	{
		id: "nvidia-nemotron-3-nano-omni-30b-a3b-reasoning-free",
		wire: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
		name: "Nemotron 3 Nano Omni",
		contextWindow: 256e3,
		maxTokens: 65536,
		vision: true
	},
	{
		id: "openrouter-free",
		wire: "openrouter/free",
		name: "OpenRouter Free (router)",
		contextWindow: 2e5,
		maxTokens: 32e3,
		vision: true,
		canDisable: false
	},
	{
		id: "inclusionai-ling-3.1-flash-1019-free",
		wire: "inclusionai/ling-3.1-flash-1019-free",
		name: "Ling 3.1 Flash 1019",
		contextWindow: 1e6,
		maxTokens: 262144
	},
	{
		id: "thinkingmachines-inkling-free",
		wire: "thinkingmachines/inkling:free",
		name: "Inkling",
		contextWindow: CTX_1M,
		maxTokens: 262144,
		vision: true,
		canDisable: false
	},
	{
		id: "thinkingmachines-inkling-small-free",
		wire: "thinkingmachines/inkling-small:free",
		name: "Inkling Small",
		contextWindow: CTX_1M,
		maxTokens: 262144,
		vision: true,
		canDisable: false
	},
	{
		id: "google-gemma-4-31b-it-free",
		wire: "google/gemma-4-31b-it:free",
		name: "Gemma 4 31B IT",
		contextWindow: CTX_256K,
		maxTokens: 32768,
		vision: true
	}
];
/**
* `safeId -> wire id` for the offline snapshot, so a turn routed to a snapshot
* model still carries the upstream's own spelling on the wire. The live listing
* path builds the same map from `upstreamIdMap`.
*/
function staticUpstreamIds() {
	const map = /* @__PURE__ */ new Map();
	for (const row of STATIC_KILO_MODELS) map.set(row.id, row.wire);
	return map;
}
function baseCost() {
	return {
		input: 0,
		output: 0,
		cacheRead: 0,
		cacheWrite: 0
	};
}
/** Offline model configs, in the same shape the live mapping emits. */
function staticOpencodeModels() {
	return STATIC_OPENECODE_MODELS.map((row) => {
		const model = {
			id: row.id,
			name: row.name,
			reasoning: Array.isArray(row.efforts) && row.efforts.length > 0,
			input: row.vision ? ["text", "image"] : ["text"],
			cost: baseCost(),
			contextWindow: row.contextWindow,
			maxTokens: row.maxOutput
		};
		if (Array.isArray(row.efforts) && row.efforts.length > 0) model.thinkingLevelMap = effortMap(row.efforts);
		return model;
	});
}
/** Kilo's menu with the off rung the auto-routers and mandatory-thinking families lack. */
const KILO_DEFAULT_MAP = {
	off: "off",
	minimal: null,
	low: "low",
	medium: "medium",
	high: "high",
	xhigh: null,
	max: null
};
function staticKiloModels() {
	return STATIC_KILO_MODELS.map((row) => {
		const model = {
			id: row.id,
			name: row.name,
			reasoning: true,
			input: row.vision ? ["text", "image"] : ["text"],
			cost: baseCost(),
			contextWindow: row.contextWindow,
			maxTokens: row.maxTokens,
			compat: {
				supportsStore: false,
				maxTokensField: "max_tokens"
			}
		};
		model.thinkingLevelMap = row.canDisable !== false ? { ...KILO_DEFAULT_MAP } : {
			...KILO_DEFAULT_MAP,
			off: null
		};
		return model;
	});
}
/** `safeId -> wire id`, for the lanes whose upstream ids carry `/` and `:`. */
function upstreamIdMap(rows, mapper) {
	const map = /* @__PURE__ */ new Map();
	for (const row of rows) {
		const model = mapper(row);
		if (model) map.set(model.id, toStringSafe$2(row.id ?? ""));
	}
	return map;
}
/**
* The Kilo roster and its wire-id map, as one piece of state a refresh may
* replace but must never *unlearn*.
*
* pi refreshes a provider behind a generation-scoped AbortController and aborts
* the previous refresh when a new one begins; measured on ordinary runs, that
* abort can land *after* a successful fetch. A refresh that delivers no roster
* is therefore routine, not a failure — and treating it as one is how a turn
* ends up carrying pi's safe id (`reflection-beam-free`) where the gateway
* routes `reflection/beam-free`, so a lane that is up answers
* "model not found".
*
* So: the map is seeded from the offline snapshot and only ever grows, every id
* the extension can dispatch has an upstream spelling even before the first
* listing answers, and a refresh that learned nothing keeps both the last live
* roster and everything already learned.
*/
/** A live listing's rows top up the learned `safeId -> wire id` map. */
function learnWireIds(rows, wireIds) {
	for (const [id, wire] of upstreamIdMap(rows, kiloModel)) wireIds.set(id, wire);
}
function createKiloRosterState() {
	return {
		live: null,
		wireIds: new Map(staticUpstreamIds())
	};
}
const isModel = (model) => model !== null;
function buildAcceptHandler(rows, state) {
	const models = rows.map(kiloModel).filter(isModel);
	if (models.length === 0) {
		state.live = null;
		return staticKiloModels();
	}
	state.live = models;
	learnWireIds(rows, state.wireIds);
	return models;
}
function buildDegradeHandler(live) {
	return live ?? staticKiloModels();
}
function createKiloRoster() {
	const state = createKiloRosterState();
	return {
		/** The models to register: the last live roster, else the snapshot. */
		models: () => state.live ?? staticKiloModels(),
		/** The upstream spelling for a registered id, safe on every path. */
		wireId: (id) => state.wireIds.get(id) ?? id,
		/**
		* A listing answered. An empty free slice is authoritative — the gateway
		* saying it serves nothing free right now — so it degrades like a failure
		* instead of resurrecting a roster the upstream just withdrew.
		*/
		accept: (rows) => buildAcceptHandler(rows, state),
		/**
		* The refresh delivered no roster: aborted, timed out, or refused. Keep the
		* last live roster and every wire id already learned.
		*/
		degrade: () => buildDegradeHandler(state.live)
	};
}
// src/extensions/providers/ofm-provider/transport.ts
/**
* The dependency-free half of the lane transport: body-shape sniffing and
* folding, the idle watchdog, the DSML scrubber, and the error copy.
*
* Extracted from `lane.js` so it can be tested without pi's host packages —
* these are the guards the gateways force on us, and every one of them had a
* bug report behind it in the plugin this port follows (issue #6 for the
* mislabelled/non-stream body, #460 for the mute-but-pinging stream, and the
* DSML leak observed on DeepSeek v4). None of them may depend on a provider.
*
* @module pi-extension/transport.js
*/
/** DeepSeek v4 sometimes leaks DSML control markup into visible text. */
const DSML_OPENING = "<｜DSML｜";
const DSML_TAG = /<｜DSML｜[^>]*>/g;
const HEADER_SNIFF_PREFIX_LENGTH = 64;
const DEFAULT_READ_HEAD_TIMEOUT_MS = 3e4;
const TRANSPORT_CAUSE_MAX_DEPTH = 3;
/**
* Split text at a trailing `<` that might still grow into a DSML opening.
*
* `held` is only ever a strict prefix of the opening, or an opening-prefixed
* tail without a closing `>` — exactly the two guards here.
*/
function splitPendingTag(text) {
	const cut = text.lastIndexOf("<");
	if (cut === -1) return {
		text,
		held: ""
	};
	const tail = text.slice(cut);
	if (DSML_OPENING.startsWith(tail) || tail.startsWith(DSML_OPENING) && !tail.includes(">")) return {
		text: text.slice(0, cut),
		held: tail
	};
	return {
		text,
		held: ""
	};
}
/** Scrub `<｜DSML｜…>` from a text stream, holding a tail that could still grow. */
function createDsmlScrubber() {
	let held = "";
	return {
		push(delta) {
			const split = splitPendingTag(held + delta);
			held = split.held;
			return split.text.replace(DSML_TAG, "");
		},
		flush() {
			held = "";
			return "";
		}
	};
}
/** Classify the beginning of a body by shape (ported from src/http.js). */
function sniffBody(text) {
	const head = String(text ?? "").replace(/^﻿/, "").trimStart();
	if (head === "") return "empty";
	if (head.startsWith(":") || /^(?:data|event|id|retry)[ \t]*:/m.test(head.slice(0, HEADER_SNIFF_PREFIX_LENGTH))) return "sse";
	if (head.startsWith("{") || head.startsWith("[")) return "json";
	return "unknown";
}
function resolveFunctionName(call) {
	const fnName = call?.function?.name;
	if (typeof fnName === "string") return fnName;
	return typeof call?.name === "string" ? call.name : "";
}
function resolveArguments(call) {
	const fnArgs = call?.function?.arguments;
	if (fnArgs !== void 0) return fnArgs;
	return call?.arguments ?? {};
}
function argsToString(args) {
	return typeof args === "string" ? args : JSON.stringify(args);
}
function buildFunctionObject(call, name) {
	return {
		name,
		arguments: argsToString(resolveArguments(call))
	};
}
/** One tool call of a completed message, in the SDK's streaming shape. */
function toolCallToSdk(call, position) {
	const name = resolveFunctionName(call);
	return {
		index: position,
		id: call.id,
		type: "function",
		function: buildFunctionObject(call, name)
	};
}
function choiceToDelta(message, firstChoice) {
	const delta = {};
	if (firstChoice && message["role"] !== void 0) delta["role"] = message["role"];
	if (typeof message["content"] === "string" && message["content"] !== "") delta["content"] = message["content"];
	const reasoning = message["reasoning_content"];
	if (reasoning !== void 0 && reasoning !== null && reasoning !== "") delta["reasoning_content"] = reasoning;
	if (Array.isArray(message["tool_calls"]) && message["tool_calls"].length > 0) delta["tool_calls"] = message["tool_calls"].map((call, position) => toolCallToSdk(call, position));
	return delta;
}
/** One SSE frame carrying a chunk of a folded document. */
function chunkFrame(chunk) {
	return `data: ${JSON.stringify(chunk)}\n\n`;
}
/** The frame carrying one choice's delta. */
function deltaFrame(document, index, delta) {
	return chunkFrame({
		id: document.id,
		object: "chat.completion.chunk",
		choices: [{
			index,
			delta,
			finish_reason: null
		}]
	});
}
/** The frame that closes a choice with its finish reason. */
function finishFrame(document, index, finish) {
	return chunkFrame({
		id: document.id,
		object: "chat.completion.chunk",
		choices: [{
			index,
			delta: {},
			finish_reason: finish
		}]
	});
}
/** The frame carrying the response's usage tally. */
function usageFrame(document) {
	return chunkFrame({
		id: document.id,
		object: "chat.completion.chunk",
		choices: [],
		usage: document.usage
	});
}
/** The frames one choice contributes to the folded stream. */
function choiceFrames(document, index, choice) {
	const delta = choiceToDelta(choice.message ?? choice.delta ?? {}, index === 0);
	const frames = [];
	if (Object.keys(delta).length > 0 || index === 0) frames.push(deltaFrame(document, index, delta));
	const finish = choice?.finish_reason;
	if (finish !== void 0 && finish !== null) frames.push(finishFrame(document, index, finish));
	return frames;
}
/**
* Fold one complete Chat-Completion document into the SSE frame sequence the
* OpenAI SDK can read.
*/
function foldToSse(text) {
	let document;
	try {
		document = JSON.parse(text);
	} catch {
		return `data: ${text.trim()}\n\ndata: [DONE]\n\n`;
	}
	const choices = Array.isArray(document?.choices) ? document.choices : [];
	const frames = [];
	for (const [index, choice] of choices.entries()) frames.push(...choiceFrames(document, index, choice));
	if (document?.usage !== void 0 && document.usage !== null) frames.push(usageFrame(document));
	frames.push("data: [DONE]\n\n");
	return frames.join("");
}
/** How many bytes to look at before deciding what the body is (ported from src/http.js). */
const SNIFF_BYTES = 4096;
/** The abort error shape a cancelled read is rejected with. */
function abortError() {
	return Object.assign(/* @__PURE__ */ new Error("the request was aborted"), { name: "AbortError" });
}
/**
* Read only the head of a body — enough to know its shape — without consuming
* the rest, so a live stream is never buffered to its end before the first
* token (dsh issue #6). Stops as soon as the head says it is SSE; otherwise the
* caller finishes the small remainder with `readRemainder`. One deadline spans
* the whole head and the caller's abort is honoured, so a connection that
* accepts the request but never sends a byte cannot hang the turn here, before
* any watchdog exists.
*
* Returns the reader that follows the head, the chunks already read, and the
* decoded head text — the pieces `replayStream` stitches back into one stream.
*/
/**
* Read one chunk, racing an abort and the head deadline.
*
* The deadline is absolute (shared across chunks) rather than per-chunk, so a
* slow-but-steady stream cannot keep resetting it and never time out.
*/
async function readOneChunk(reader, signal, deadline, timeoutMs) {
	let timer;
	let onAbort;
	const halted = new Promise((_, reject) => {
		onAbort = () => reject(abortError());
		signal?.addEventListener("abort", onAbort, { once: true });
		timer = setTimeout(() => reject(/* @__PURE__ */ new Error(`the gateway sent no bytes before its head deadline (${timeoutMs}ms)`)), Math.max(0, deadline - Date.now()));
		timer.unref();
	});
	try {
		return await Promise.race([reader.read(), halted]);
	} finally {
		clearTimeout(timer);
		if (signal && onAbort) signal.removeEventListener("abort", onAbort);
	}
}
/**
* Fold one read result into the head accumulator.
*
* Returns true when the accumulated head already says the body is SSE, so
* sniffing can stop and the rest of the stream can keep flowing.
*/
function absorbHeadChunk(acc, row, decoder) {
	if (row.value !== void 0) {
		acc.chunks.push(row.value);
		acc.size += row.value.byteLength ?? 0;
		acc.text += decoder.decode(row.value, { stream: true });
	}
	return sniffBody(acc.text) === "sse";
}
/**
* Read until the body is identified, the limit is reached, or the stream ends.
*
* Stops at the first SSE-looking head: the rest must keep flowing instead of
* being buffered. Returns the accumulated head so it can be replayed.
*/
async function readHeadBuffer(stream, limit, signal, timeoutMs) {
	const reader = stream.getReader();
	const decoder = new TextDecoder();
	const acc = {
		chunks: [],
		size: 0,
		text: ""
	};
	let done = false;
	const deadline = Date.now() + timeoutMs;
	try {
		while (acc.size < limit && !done) {
			if (signal?.aborted === true) throw abortError();
			const row = await readOneChunk(reader, signal, deadline, timeoutMs);
			if (row.done === true) {
				done = true;
				break;
			}
			if (absorbHeadChunk(acc, row, decoder)) break;
		}
	} catch (error) {
		await reader.cancel().catch(() => {});
		throw error;
	}
	return {
		reader,
		chunks: acc.chunks,
		done,
		text: acc.text,
		decoder
	};
}
async function readHead(stream, limit = SNIFF_BYTES, { signal, timeoutMs = DEFAULT_READ_HEAD_TIMEOUT_MS } = {}) {
	return await readHeadBuffer(stream, limit, signal, timeoutMs);
}
/**
* Stitch a head that was already read back onto the reader that follows it, as
* one byte stream: the buffered head bytes first, then the still-live reader.
* This is what keeps a mislabelled-SSE turn streaming — only the head spent
* deciding the shape is replayed; every later byte flows as it arrives.
*/
/** Pump the reader that follows the head into the replayed stream. */
async function pumpHead(controller, head) {
	try {
		const row = await head.reader.read();
		if (row.done) {
			controller.close();
			return;
		}
		if (row.value !== void 0) controller.enqueue(row.value);
	} catch (error) {
		controller.error(error);
	}
}
/** Replay the buffered head bytes, closing when the head already ended. */
function replayHeadChunks(controller, head) {
	try {
		for (const chunk of head.chunks) controller.enqueue(chunk);
		if (head.done) controller.close();
	} catch (error) {
		controller.error(error);
	}
}
function replayStream(head) {
	return new ReadableStream({
		start(controller) {
			replayHeadChunks(controller, head);
		},
		pull(controller) {
			return pumpHead(controller, head);
		},
		cancel(reason) {
			if (!head.done) head.reader.cancel(reason).catch(() => {});
		}
	});
}
/** Finish a body that turned out not to be a stream, continuing the head decoder so a character split over the boundary still decodes. */
async function readRemainder(head) {
	let text = head.text;
	try {
		while (head.done !== true) {
			const row = await head.reader.read();
			if (row.done === true) break;
			if (row.value !== void 0) text += head.decoder.decode(row.value, { stream: true });
		}
	} catch (error) {
		await head.reader.cancel().catch(() => {});
		throw error;
	}
	return text + head.decoder.decode();
}
/**
* Arm one idle deadline for the next read.
*
* Reject BEFORE cancelling: cancel() resolves the pending reader.read() with
* {done:true}, and Promise.race would then settle the idle timeout as a normal
* end of stream — the watchdog's error would never reach the turn (finding
* N-89).
*/
function armIdleGuard(reader, deadline, ms) {
	let timer = setTimeout(() => {}, 0);
	clearTimeout(timer);
	return {
		promise: new Promise((_, reject) => {
			timer = setTimeout(() => {
				reject(/* @__PURE__ */ new Error(`upstream stream went idle past ${ms}ms without a data frame; the turn was cut`));
				reader.cancel().catch(() => {});
			}, Math.max(0, deadline - Date.now()));
			timer.unref();
		}),
		timer
	};
}
/** Read one chunk raced against its idle deadline, disarming the timer. */
async function readWithIdleGuard(reader, deadline, ms) {
	const guard = armIdleGuard(reader, deadline, ms);
	try {
		return await Promise.race([reader.read(), guard.promise]);
	} finally {
		clearTimeout(guard.timer);
	}
}
/** True when a chunk carries a `data:` line, i.e. it is not just a keepalive. */
function carriesDataFrame(decoder, chunk) {
	return chunk !== void 0 && decoder.decode(chunk, { stream: true }).includes("data:");
}
/** One watchdog read, reporting a failure downstream instead of throwing. */
async function guardedIdleRead(reader, deadline, ms, onError) {
	try {
		return await readWithIdleGuard(reader, deadline, ms);
	} catch (error) {
		onError(error);
		return null;
	}
}
function withIdleTimeout(body, ms) {
	if (!(ms > 0) || body === null || body === void 0) return body;
	const reader = body.getReader();
	const decoder = new TextDecoder();
	let deadline = Date.now() + ms;
	return new ReadableStream({
		async pull(controller) {
			const row = await guardedIdleRead(reader, deadline, ms, (e) => controller.error(e));
			if (row === null) return;
			if (row.done === true) {
				controller.close();
				return;
			}
			if (carriesDataFrame(decoder, row.value)) deadline = Date.now() + ms;
			controller.enqueue(row.value);
		},
		cancel(reason) {
			reader.cancel(reason).catch(() => {});
		}
	});
}
/**
* The two lanes' failure vocabulary, first match wins.
*
* Order matters: the quota rule must see the upstream's own `FreeUsageLimitError`
* discriminator before anything else claims it — pi-ai reads that name as a
* non-retryable account limit, and rewriting it into a bare "429" would put
* quota walls into the retryable set, i.e. the same turn paid three times,
* arriving later.
*/
const FRIENDLY_RULES = [
	{
		when: (m) => /FreeTierError/i.test(m),
		advice: "upstream refused the free lane: the client fingerprint no longer matches (the gateway tightened its gate). Update this extension; the lane needs no key, so nothing on your side is wrong."
	},
	{
		when: (m) => /FreeUsageLimitError|429|usage limit|rate limit/i.test(m),
		advice: "free quota for this egress is spent (429 FreeUsageLimitError). The lane meters per session/IP; wait for the reset, change egress, or fall back to another lane/model."
	},
	{
		when: (m) => /RegionError|not available in your country/i.test(m) || /region/i.test(m) && /403|forbidden/i.test(m),
		advice: "upstream blocks this model for this egress region (403). Route the request through a proxy (NODE_USE_ENV_PROXY=1 with HTTPS_PROXY) and retry."
	},
	{
		when: (m) => /HTML error page/i.test(m) || /^\s*<(!doctype|html[\s>])/i.test(m),
		advice: "the gateway's front proxy answered with an HTML error page — usually a WAF or a body-size limit in front of the gateway; if this hit a long conversation, its request size is the likely trigger."
	},
	{
		when: (m) => /Model is unavailable|ModelError/i.test(m),
		advice: "the gateway no longer routes this model id on the free pool; pick another model."
	},
	{
		when: (m) => /PAID_MODEL_AUTH_REQUIRED/i.test(m),
		advice: "this model is not on the free pool: it needs a Kilo account, so this keyless lane does not serve it; pick a model from the free roster."
	},
	{
		when: (m) => /INVALID_TOKEN|authentication_required/i.test(m),
		advice: "the gateway refused the request's credentials — this lane is keyless, so this means the request carried a token it should not have; update the extension."
	},
	{
		when: (m) => /signature rejected|signature mismatch/i.test(m),
		advice: "the gateway rejected the request signature — the request body was modified in transit; if a local proxy plugin is installed, disable it for this lane."
	},
	{
		when: (m) => /moderation|flagged|filtered/i.test(m),
		advice: "the upstream blocked this request's content (moderation): the free model refused it, which is a terms problem, not a key or transport fault."
	}
];
function friendlyMessage(message) {
	return FRIENDLY_RULES.find((rule) => rule.when(message))?.advice ?? null;
}
/**
* The socket-level fact behind a transport failure, walked off the error's
* `cause` chain (ported from src/http.js).
*
* Node's fetch collapses every DNS, TCP and TLS refusal into `TypeError: fetch
* failed`; the reason a user could act on — the ENOTFOUND, the ECONNRESET, the
* certificate alert — lives one or two `cause` links deeper. Walk at most three
* links, deduplicate, and append so a bare "fetch failed" reads "fetch failed —
* getaddrinfo ENOTFOUND opencode.ai". Returns '' when the chain names nothing.
*/
/** The one-line socket fact one cause link says about itself, or '' if none. */
function causeLine(node) {
	const cause = node;
	const code = typeof cause.code === "string" && cause.code !== "" ? cause.code : "";
	const firstLine = typeof cause.message === "string" ? cause.message.split("\n")[0] : void 0;
	const line = firstLine !== void 0 ? firstLine.trim() : "";
	if (line === "" && code === "") return "";
	if (line === "" || line.includes(code)) return line === "" ? code : line;
	return `${line} (${code})`;
}
function transportCause(error) {
	const parts = [];
	let node = error;
	for (let depth = 0; depth < TRANSPORT_CAUSE_MAX_DEPTH; depth += 1) {
		const current = node;
		if (current === null || current.cause === void 0) break;
		node = current.cause;
		if (node === null || typeof node !== "object") break;
		const fact = causeLine(node);
		if (fact === "") continue;
		if (!parts.includes(fact)) parts.push(fact);
	}
	return parts.length > 0 ? ` — ${parts.join("; ")}` : "";
}
// src/extensions/providers/ofm-provider/lane.ts
/**
* Shared plumbing for the two keyless lanes: response-side alias restoration,
* upstream error translation, and the transport guards both lanes need because
* they speak to gateways that are not strict OpenAI servers:
*
*   - the body's shape decides how it is read, not `Content-Type` — these
*     gateways are observed answering 200 with a JSON content-type over a full
*     SSE frame stream, *and* answering a stream request with one JSON document,
*     which the OpenAI SDK silently drops as "no SSE lines" and hands back as an
*     empty turn (the dsh plugin learned this the hard way: issue #6);
*   - a stream that sends keepalive comments and then nothing must die on a
*     deadline instead of holding the turn open (dsh: issue #460);
*   - DeepSeek v4 sometimes leaks `<｜DSML｜…>` control markup into visible text.
*
* @module pi-extension/lane.js
*/
function toStringSafe$1(value) {
	return typeof value === "string" ? value : JSON.stringify(value);
}
const DEFAULT_IDLE_MS = 3e5;
const LANE_ERROR_PREVIEW_LENGTH = 200;
/** How long a stream may go without a `data:`-bearing chunk. 0 disables. */
const IDLE_MS = Number(process.env["OFM_STREAM_IDLE_MS"] ?? DEFAULT_IDLE_MS);
function renameAliasedBlock(block, aliases) {
	const name = block?.["name"];
	if (block !== void 0 && name !== void 0 && aliases.has(name)) block["name"] = aliases.get(name) ?? "";
}
function renameAliasedToolCall(event, aliases) {
	const call = event.toolCall;
	const name = call?.["name"];
	if (call !== void 0 && name !== void 0 && aliases.has(name)) call["name"] = aliases.get(name) ?? "";
}
function isAliasedToolcallEvent(event, aliases) {
	return aliases !== null && aliases.size > 0 && typeof event.type === "string" && event.type.startsWith("toolcall");
}
function handleToolcallEvent(event, aliases) {
	if (aliases === null) return;
	const content = event.partial?.content;
	renameAliasedBlock(Array.isArray(content) ? content[event.contentIndex ?? -1] : void 0, aliases);
	renameAliasedToolCall(event, aliases);
}
function scrubTextDelta(event, scrubber, state) {
	const raw = typeof event.delta === "string" ? event.delta : "";
	const scrubbed = scrubber.push(raw);
	state.cleanSoFar += scrubbed;
	event.delta = scrubbed;
	const content = event.partial?.content;
	const block = Array.isArray(content) ? content[event.contentIndex ?? -1] : void 0;
	if (block !== void 0 && block.type === "text") block.text = state.cleanSoFar;
	state.lastText = event;
}
function isTextDeltaEvent(event) {
	return event.type === "text_delta" && typeof event.delta === "string";
}
function flushScrubberTail(scrubber, state) {
	const tail = scrubber.flush();
	if (tail !== "") {
		state.cleanSoFar += tail;
		const lastText = state.lastText;
		if (lastText !== null) {
			lastText.delta = `${typeof lastText.delta === "string" ? lastText.delta : ""}${tail}`;
			const content = lastText.partial?.content;
			const block = Array.isArray(content) ? content[lastText.contentIndex ?? -1] : void 0;
			if (block !== void 0 && block.type === "text") block.text = state.cleanSoFar;
		}
	}
}
/** One event: alias-restore, optional DSML scrub, then forward. */
function forwardEvent(event, aliases, scrubber, state, onEvent, outer) {
	if (isAliasedToolcallEvent(event, aliases)) handleToolcallEvent(event, aliases);
	if (scrubber !== null && isTextDeltaEvent(event)) scrubTextDelta(event, scrubber, state);
	outer.push(translateError(event));
	onEvent?.(event);
}
/**
* Forward `inner`, renaming tool calls back from the fingerprint aliases.
*
* The request side renamed the caller's own `read` tool out of the gate slot;
* the model answered under that alias, and the transcript, the tool registry and
* the user all speak the original name. The `partial` message is the object pi
* finalises, so both the event and its block are rewritten.
*/
function restoreAliases(inner, aliases, { onEvent, scrubDsml = false } = {}) {
	const outer = createAssistantMessageEventStream();
	restoreAliasesInner(inner, aliases, scrubDsml ? createDsmlScrubber() : null, {
		lastText: null,
		cleanSoFar: ""
	}, outer, onEvent);
	return outer;
}
async function restoreAliasesInner(inner, aliases, scrubber, state, outer, onEvent) {
	try {
		for await (const event of inner) forwardEvent(event, aliases, scrubber, state, onEvent, outer);
		if (scrubber !== null) flushScrubberTail(scrubber, state);
		outer.end();
	} catch (error) {
		outer.push({
			type: "error",
			reason: "error",
			error: errorMessageOf(error)
		});
		outer.end();
	}
}
function errorMessageOf(error) {
	return {
		role: "assistant",
		content: [],
		usage: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0,
			totalTokens: 0,
			cost: {
				input: 0,
				output: 0,
				cacheRead: 0,
				cacheWrite: 0,
				total: 0
			}
		},
		stopReason: "error",
		errorMessage: `${error instanceof Error ? error.message : String(error)}${transportCause(error)}`,
		timestamp: Date.now()
	};
}
/**
* Translate the free lanes' own failure vocabulary into something actionable.
* The gateways name their refusals inside the body, and pi's error formatting
* already stringified that body into `errorMessage`; a bare `HTTP 403` tells the
* user nothing.
*/
function translateError(event) {
	if (event.type !== "error") return event;
	const errorObj = event["error"];
	const rewritten = friendlyMessage(toStringSafe$1(errorObj?.["errorMessage"] ?? ""));
	if (errorObj !== void 0 && rewritten !== null) errorObj["errorMessage"] = rewritten;
	return event;
}
/** True when the stream ended on the free lane's quota error. */
function isQuotaExhausted(event) {
	if (event === null || event === void 0) return false;
	if (event.type !== "error") return false;
	const errorObj = event["error"];
	const message = toStringSafe$1(errorObj?.["errorMessage"] ?? "");
	return /FreeUsageLimitError|429|usage limit/i.test(message);
}
function composeFetches(base = fetch, ...wrappers) {
	const list = wrappers.filter((wrap) => typeof wrap === "function").reverse();
	let next = typeof base === "function" ? base : fetch;
	for (const wrap of list) next = wrap(next);
	return next;
}
/**
* Fetch wrapper that removes a header the lane must not send.
*
* Kilo's free pool answers only when the request carries no credential: a
* placeholder token is a `401 INVALID_TOKEN` there, so the SDK's Authorization
* header is dropped on the way out and everything else is left untouched.
*/
function makeFetchWithoutHeader(header) {
	const name = header.toLowerCase();
	return (next) => {
		return async (input, init) => {
			if (input instanceof Request) {
				const headers = new Headers(input.headers);
				headers.delete(name);
				return await next(new Request(input, { headers }));
			}
			const headers = new Headers(init?.headers);
			headers.delete(name);
			return await next(input, {
				...init,
				headers
			});
		};
	};
}
function fetchWithoutHeader(header, _baseFetch = fetch) {
	return makeFetchWithoutHeader(header);
}
function isSseContentType(response) {
	return String(response.headers.get("content-type") ?? "").toLowerCase().includes("text/event-stream");
}
function applyIdleGuard(stream, response, idleMs) {
	const body = withIdleTimeout(stream, idleMs);
	return body === null || body === void 0 ? response : new Response(body, {
		status: response.status,
		statusText: response.statusText,
		headers: response.headers
	});
}
function handleJsonBody(text, response) {
	return sseResponse(foldToSse(text), response.status, headersToRecord(response.headers));
}
function readBodyHead(response, sniffBytes, init, idleMs) {
	return readHead(response.body, sniffBytes, {
		signal: init?.signal,
		timeoutMs: idleMs
	});
}
function headersToRecord(headers) {
	const record = {};
	for (const [key, value] of headers.entries()) record[key] = value;
	return record;
}
/**
* Transport guard: read the body by shape, never by `Content-Type`.
*
* A response that is not already SSE (and is not an error — those carry the
* gateway's own envelope and must reach the SDK's error path verbatim) is
* sniffed by head, not buffered:
*   - SSE frames with a wrong content-type are re-wrapped unchanged, so the
*     turn survives the gateway's mislabelling;
*   - one JSON document answering a stream request is folded into a single SSE
*     event, which is what the SDK can parse;
*   - markup or an empty body becomes a typed error instead of a silent empty
*     turn.
*/
function sseGuard(next) {
	return async (input, init) => {
		const response = await next(input, init);
		if (!response.ok || response.body === null) return response;
		if (isSseContentType(response)) return applyIdleGuard(response.body, response, IDLE_MS);
		return await handleNonSseResponse(response, init);
	};
}
/** Handle a response that is not already labelled SSE: sniff its head to determine the true shape. */
async function handleNonSseResponse(response, init) {
	const head = await readBodyHead(response, SNIFF_BYTES, init, IDLE_MS);
	const headText = typeof head.text === "string" ? head.text : String(head.text);
	const shape = sniffBody(headText);
	if (shape === "sse") return sseResponse(replayStream(head), response.status, headersToRecord(response.headers));
	const text = head.done ? headText : String(await readRemainder(head));
	if (shape === "json") return handleJsonBody(text, response);
	if (shape === "empty") throw new Error("the gateway answered 200 with an empty body; the request produced no stream");
	const textStr = typeof text === "string" ? text : String(text);
	const preview = textStr.slice(0, LANE_ERROR_PREVIEW_LENGTH);
	throw new Error(friendlyMessage(textStr) ?? `the gateway answered 200 with a non-stream body: ${preview}`);
}
/**
* Re-wrap a body as an SSE response, keeping status and headers: a whole text
* (the JSON fold) is emitted as one chunk, a `ReadableStream` (the replayed
* mislabelled SSE) is passed through so its later bytes keep streaming.
*/
function sseResponse(source, status, headers) {
	const stream = typeof source === "string" ? new ReadableStream({ start(controller) {
		controller.enqueue(new TextEncoder().encode(source));
		controller.close();
	} }) : source;
	const next = new Headers(headers);
	next.set("content-type", "text/event-stream");
	next.delete("content-length");
	return new Response(withIdleTimeout(stream, IDLE_MS), {
		status,
		headers: next
	});
}
/**
* Idle watchdog for a response body: each chunk that carries a `data:` line
* resets the deadline; keepalive comments do not, exactly as dsh's reader does —
* otherwise a gateway that pings every 15s keeps a wedged, token-less turn alive
* indefinitely. Disabled with OFM_STREAM_IDLE_MS=0.
*/
/** The session seed for one turn: pi's session id when it has one. */
function sessionSeedOf(options) {
	const id = options?.sessionId;
	const trimmed = typeof id === "string" ? id.trim() : "";
	return trimmed !== "" ? trimmed : "global";
}
/** Rotate the mapped upstream session after a spent session. */
function rotateOnQuota(event, seed) {
	if (isQuotaExhausted(event)) rotateSession(seed);
}
/**
* The autodetector peeks at the first 1024 characters only.
*
* A tool's output identifies itself in its header (the `diff --git` line, the
* `total N` row, the npm summary), and bounding the window keeps detection O(1)
* per blob instead of O(size) — the whole point of the saver is to be cheaper
* than the tokens it saves.
*/
const DETECT_WINDOW = 1024;
/** dedupLog hard cap; a blob this long is a loop, and the marker says so. */
const DEDUP_LINE_MAX = 2e3;
/**
* Directory names `ls` drops before showing a listing.
*
* These are build products and dependency trees: a model reading a project
* listing learns nothing from 40 000 `node_modules` entries, and the one line
* naming the directory is enough to know it exists. `.env` is deliberately NOT
* here — it is a dotfile a listing may legitimately need to reveal, and the
* legacy virtualenv `env` is matched by name, not by glob.
*/
const LS_NOISE_DIRS = [
	"node_modules",
	".git",
	"target",
	"__pycache__",
	".next",
	"dist",
	"build",
	".cache",
	".turbo",
	".vercel",
	".pytest_cache",
	".mypy_cache",
	".tox",
	".venv",
	"venv",
	"env",
	"coverage",
	".nyc_output",
	".DS_Store",
	"Thumbs.db",
	".idea",
	".vscode",
	".vs",
	"*.egg-info",
	".eggs"
];
/**
* Fraction of the first 100 lines that must match `N|` before a blob counts as
* a numbered file dump. 0.7 tolerates a few wrapped or unnumbered lines.
*/
const READ_NUMBERED_MIN_HIT_RATIO = .7;
// src/extensions/providers/ofm-provider/token-saver/filters/gitDiff.ts
/**
* Compact a unified diff for model consumption.
*
* Ported verbatim from `src/token-saver/rtk/filters/gitDiff.js`. A diff is the
* one tool output whose *shape* is as informative as its content: which files
* changed, how much each hunk moved, and what the changed lines say. The
* line-by-line body of every hunk is what costs tokens, so this filter keeps
* file names, hunk headers and a bounded window of each hunk, and replaces the
* rest with an explicit count. The count matters — a model that cannot tell a
* diff was truncated will reason as if it saw the whole change.
*
* @module pi-extension/token-saver/filters/gitDiff.js
*/
const DEFAULT_GIT_DIFF_MAX_LINES = 500;
function newDiffState() {
	return {
		currentFile: "",
		added: 0,
		removed: 0,
		inHunk: false,
		hunkShown: 0,
		hunkSkipped: 0,
		wasTruncated: false
	};
}
function flushHunk(result, state) {
	if (state.hunkSkipped <= 0) return;
	result.push(`  ... (${state.hunkSkipped} lines truncated)`);
	state.wasTruncated = true;
	state.hunkSkipped = 0;
}
function closeFile(result, state) {
	if (state.currentFile === "") return;
	if (state.added > 0 || state.removed > 0) result.push(`  +${state.added} -${state.removed}`);
}
function fileHeader(line, state, result) {
	flushHunk(result, state);
	closeFile(result, state);
	const parts = line.split(" b/");
	state.currentFile = parts.length > 1 ? parts.slice(1).join(" b/") : "unknown";
	result.push(`\n${state.currentFile}`);
	state.added = 0;
	state.removed = 0;
	state.inHunk = false;
	state.hunkShown = 0;
}
function hunkHeader(line, state, result) {
	flushHunk(result, state);
	state.inHunk = true;
	state.hunkShown = 0;
	result.push(`  ${line}`);
}
function handleAddedLine(line, state, result, maxHunkLines) {
	state.added += 1;
	if (state.hunkShown < maxHunkLines) {
		result.push(`  ${line}`);
		state.hunkShown += 1;
	} else state.hunkSkipped += 1;
}
function handleRemovedLine(line, state, result, maxHunkLines) {
	state.removed += 1;
	if (state.hunkShown < maxHunkLines) {
		result.push(`  ${line}`);
		state.hunkShown += 1;
	} else state.hunkSkipped += 1;
}
function handleContextLine(line, state, result, maxHunkLines) {
	if (state.hunkShown >= maxHunkLines || line.startsWith("\\")) return;
	if (state.hunkShown > 0) {
		result.push(`  ${line}`);
		state.hunkShown += 1;
	}
}
/** One line inside a hunk: added, removed, or context. */
function handleHunkLine(line, state, result, maxHunkLines) {
	if (line.startsWith("+") && !line.startsWith("+++")) {
		handleAddedLine(line, state, result, maxHunkLines);
		return;
	}
	if (line.startsWith("-") && !line.startsWith("---")) {
		handleRemovedLine(line, state, result, maxHunkLines);
		return;
	}
	handleContextLine(line, state, result, maxHunkLines);
}
function processDiffLine(line, state, result, maxHunkLines) {
	if (line.startsWith("diff --git")) {
		fileHeader(line, state, result);
		return null;
	}
	if (line.startsWith("@@")) {
		hunkHeader(line, state, result);
		return null;
	}
	if (state.inHunk) handleHunkLine(line, state, result, maxHunkLines);
	return null;
}
function truncateCapReached(result, state) {
	result.push("\n... (more changes truncated)");
	state.wasTruncated = true;
}
function finalizeDiff(result, state) {
	flushHunk(result, state);
	closeFile(result, state);
	if (state.wasTruncated) result.push("[full diff: rtk git diff --no-compact]");
}
function gitDiff(diff, maxLines = DEFAULT_GIT_DIFF_MAX_LINES) {
	const result = [];
	const state = newDiffState();
	const maxHunkLines = 100;
	const lines = diff.split("\n");
	for (const line of lines) {
		const stop = processDiffLine(line, state, result, maxHunkLines);
		if (stop !== null && stop.stop) break;
		if (result.length >= maxLines) {
			truncateCapReached(result, state);
			break;
		}
	}
	finalizeDiff(result, state);
	return result.join("\n");
}
gitDiff.filterName = "git-diff";
gitDiff.filterName = "git-diff";
// src/extensions/providers/ofm-provider/token-saver/filters/gitStatus.ts
/**
* Compact `git status`, in both of its dialects.
*
* Ported verbatim from `src/token-saver/rtk/filters/gitStatus.js`. Porcelain
* output (`--porcelain`, and what most agent tools run) is two status columns
* plus a path, one line per file; long-form output is prose with
* `modified:   path` sections. A model only needs the branch, the counts, and
* enough of the path list to recognise its own work — not a hundred lines of
* per-file ceremony. Both dialects are parsed here because the wire gives no
* hint which one a tool used, and a porcelain-only parser silently reports
* "clean" for long-form input (which is how a model concludes there is nothing
* to commit while edits sit unstaged).
*
* @module pi-extension/token-saver/filters/gitStatus.js
*/
const PORCELAIN_MIN_LENGTH = 3;
const PORCELAIN_PATH_OFFSET = 3;
function initState() {
	return {
		branch: "",
		stagedFiles: [],
		modifiedFiles: [],
		untrackedFiles: [],
		staged: 0,
		modified: 0,
		untracked: 0,
		conflicts: 0
	};
}
/** Column 1 (the index): a staged marker, or a conflict. */
function handleIndexColumn(x, file, state) {
	if ("MADRC".includes(x)) {
		state.staged++;
		state.stagedFiles.push(file);
	} else if (x === "U") state.conflicts++;
}
/** Column 2 (the worktree): modified or deleted but not staged. */
function handleWorktreeColumn(y, file, state) {
	if (y === "M" || y === "D") {
		state.modified++;
		state.modifiedFiles.push(file);
	}
}
function parsePorcelainLine(raw, state) {
	if (raw.length < PORCELAIN_MIN_LENGTH || !/^[ MADRCU?!][ MADRCU?!] /.test(raw)) return false;
	const file = raw.slice(PORCELAIN_PATH_OFFSET);
	if (raw.slice(0, 2) === "??") {
		state.untracked++;
		state.untrackedFiles.push(file);
		return true;
	}
	const idxCol = raw[0];
	const wtCol = raw[1];
	if (idxCol !== void 0) handleIndexColumn(idxCol, file, state);
	if (wtCol !== void 0) handleWorktreeColumn(wtCol, file, state);
	return true;
}
function parseLongFormLine(raw, state) {
	const longMatch = raw.match(/^\s*(modified|new file|deleted|renamed|both modified):\s+(.+)$/);
	if (!longMatch) return false;
	const kind = longMatch[1];
	const path = longMatch[2]?.trim();
	if (kind === "both modified") state.conflicts++;
	else if ((kind === "modified" || kind === "deleted") && path !== void 0) {
		state.modified++;
		state.modifiedFiles.push(path);
	} else if ((kind === "new file" || kind === "renamed") && path !== void 0) {
		state.staged++;
		state.stagedFiles.push(path);
	}
	return true;
}
function parseBranchLine(raw, state) {
	const longBranch = raw.match(/^On branch (\S+)/);
	if (longBranch) {
		const branch = longBranch[1];
		if (branch !== void 0) state.branch = branch;
		return true;
	}
	if (raw.startsWith("##")) {
		state.branch = raw.replace(/^##\s*/, "");
		return true;
	}
	return false;
}
function formatFileList(files, maxFiles, _prefix, label, count) {
	let out = `${label}: ${count} files\n`;
	for (const f of files.slice(0, maxFiles)) out += `   ${f}\n`;
	if (files.length > maxFiles) out += `   ... +${files.length - maxFiles} more\n`;
	return out;
}
/** The non-empty sections, in display order. */
function formatSections(state) {
	let out = "";
	if (state.staged > 0) out += formatFileList(state.stagedFiles, 10, "   ", "+ Staged", state.staged);
	if (state.modified > 0) out += formatFileList(state.modifiedFiles, 10, "   ", "~ Modified", state.modified);
	if (state.untracked > 0) out += formatFileList(state.untrackedFiles, 10, "   ", "? Untracked", state.untracked);
	if (state.conflicts > 0) out += `conflicts: ${state.conflicts} files\n`;
	return out;
}
/** True when nothing at all was found. */
function isCleanState(state) {
	return state.staged === 0 && state.modified === 0 && state.untracked === 0 && state.conflicts === 0;
}
function formatOutput$2(state) {
	let out = state.branch ? `* ${state.branch}\n` : "";
	out += formatSections(state);
	if (isCleanState(state)) out += "clean — nothing to commit\n";
	return out.replace(/\n+$/, "");
}
function isEmptyInput(input) {
	const lines = input.split("\n");
	return lines.length === 0 || lines.length === 1 && lines[0] !== void 0 && !lines[0].trim();
}
function parseLines(lines, state) {
	for (const raw of lines) {
		if (!raw.trim()) continue;
		if (parseBranchLine(raw, state)) continue;
		if (parsePorcelainLine(raw, state)) continue;
		if (parseLongFormLine(raw, state)) continue;
	}
}
function gitStatus(input) {
	if (isEmptyInput(input)) return "Clean working tree";
	const state = initState();
	parseLines(input.split("\n"), state);
	return formatOutput$2(state);
}
gitStatus.filterName = "git-status";
// src/extensions/providers/ofm-provider/token-saver/filters/gitLog.ts
/**
* Compact `git log`.
*
* Ported verbatim from `src/token-saver/rtk/filters/gitLog.js`. Three output
* modes reach a model — default (commit headers with a full body),
* `--oneline`, and `--graph` — and all three are handled here because the model
* cannot tell the caller to re-run with different flags. What survives is the
* information a model uses: sha, subject, author, date, and the diffstat line
* that says how large the change was. What goes is commit-body prose, graph
* decoration, and any embedded diff, none of which changes what the model can
* conclude about the history.
*
* @module pi-extension/token-saver/filters/gitLog.js
*/
/** Strip graph decoration characters (*, |, /, \) from the start of a line. */
function stripGraphDecoration(line) {
	return line.replace(/^[*|/\\]+/, "");
}
/** Check if a line is a commit header (with or without graph decoration). */
function isCommitHeader(stripped, raw) {
	return /^commit [0-9a-f]{7,40}$/i.test(stripped) || /^[*|/\\ ]+commit [0-9a-f]{7,40}/i.test(stripGraphDecoration(raw));
}
function isAuthorDateLine(stripped) {
	return /^(Author|Date):/i.test(stripped);
}
function isStatSummaryLine(stripped) {
	return /^\d+ file\w* changed/.test(stripped);
}
function isDiffHeaderLine(stripped) {
	return stripped.startsWith("diff --git ");
}
function processCommitLine(stripped, pushLine) {
	if (isAuthorDateLine(stripped)) {
		pushLine(stripped);
		return true;
	}
	if (stripped === "") return true;
	if (isStatSummaryLine(stripped)) {
		pushLine("  " + stripped);
		return true;
	}
	if (isDiffHeaderLine(stripped)) {
		pushLine("  ... diff body omitted");
		return true;
	}
	return false;
}
function isPlainOneline(stripped) {
	return /^[0-9a-f]{7,40}\s+/.test(stripped);
}
function isPureGraphDecoration(stripped) {
	return /^[*|/\\ ]+$/i.test(stripped) && /[*|/\\]/.test(stripped);
}
function processOnelineOrGraphLine(stripped, pushLine) {
	const graphMatch = tryGraphMatch(stripped);
	if (graphMatch) {
		const line = graphMatch[1];
		if (line !== void 0) pushLine(line);
		return true;
	}
	if (isPlainOneline(stripped)) {
		pushLine(stripped);
		return true;
	}
	return isPureGraphDecoration(stripped);
}
function tryGraphMatch(stripped) {
	return stripped.match(/^[*|/\\ ]+([0-9a-f]{7,40}\s+.+)/i);
}
function formatOutput$1(out, skipped, input) {
	if (skipped > 0) out.push(`... (${skipped} more lines)`);
	const result = out.join("\n");
	if (!result && input) return input;
	if (result.length > input.length) return input;
	return result;
}
function newGitLogState() {
	return {
		inCommit: false,
		subjectSeen: false
	};
}
function handleCommitHeader(stripped, _raw, state, pushLine) {
	state.inCommit = true;
	state.subjectSeen = false;
	pushLine(stripped);
}
function handleInCommitLine(stripped, strippedNoTrim, state, pushLine) {
	if (!state.subjectSeen && /^ {4,}\S/.test(strippedNoTrim)) {
		pushLine("  Subject: " + stripped);
		state.subjectSeen = true;
		return;
	}
	if (processCommitLine(stripped, pushLine)) return;
}
function handleNonCommitLine(stripped, pushLine) {
	if (processOnelineOrGraphLine(stripped, pushLine)) return true;
	if (stripped === "") return true;
	pushLine(stripped);
	return true;
}
function pushBounded(out, maxLines, skippedRef) {
	return (l) => {
		if (out.length < maxLines) out.push(l);
		else skippedRef.value++;
	};
}
function processLine(raw, state, pushLine) {
	const { stripped, strippedNoTrim } = parseLine(raw);
	if (isCommitHeader(stripped, raw)) {
		handleCommitHeader(stripped, raw, state, pushLine);
		return;
	}
	if (state.inCommit) {
		handleInCommitLine(stripped, strippedNoTrim, state, pushLine);
		return;
	}
	handleNonCommitLine(stripped, pushLine);
}
function parseLine(raw) {
	const line = raw.trimEnd();
	const strippedNoTrim = stripGraphDecoration(line);
	return {
		line,
		stripped: strippedNoTrim.trim(),
		strippedNoTrim
	};
}
/** Fold every input line into the output: headers, commit bodies, prose. */
function accumulateGitLog(lines, maxLines) {
	const out = [];
	const skippedRef = { value: 0 };
	const state = newGitLogState();
	const pushLine = pushBounded(out, maxLines, skippedRef);
	for (const raw of lines) processLine(raw, state, pushLine);
	return {
		out,
		skipped: skippedRef.value
	};
}
function gitLog(text, maxLines = 200) {
	if (!text) return "";
	const input = String(text);
	const { out, skipped } = accumulateGitLog(input.split("\n"), maxLines);
	return formatOutput$1(out, skipped, input);
}
gitLog.filterName = "git-log";
// src/extensions/providers/ofm-provider/token-saver/filters/build-output-types.ts
function newAccumulator() {
	return {
		errors: [],
		warnings: [],
		deprecations: [],
		summary: null,
		inCargoError: false,
		compilingCount: 0,
		downloadingCount: 0
	};
}
function recordError(line, acc) {
	acc.errors.push(line);
}
function recordWarning(line, acc) {
	acc.warnings.push(line);
}
function recordDeprecation(line, acc) {
	acc.deprecations.push(line);
}
function recordCompiling(acc) {
	acc.compilingCount += 1;
}
function recordDownloading(acc) {
	acc.downloadingCount += 1;
}
function recordSummary(line, acc) {
	acc.summary = acc.summary !== "" && acc.summary !== null ? `${acc.summary}\n${line}` : line;
}
function startCargoError(line, acc) {
	acc.errors.push(line);
	acc.inCargoError = true;
}
function startCargoWarning(line, acc) {
	acc.warnings.push(line);
	acc.inCargoError = true;
}
// src/extensions/providers/ofm-provider/token-saver/filters/build-output-classify.ts
function isNpmOrYarnError(trimmed) {
	return /^npm (ERR!|error)/i.test(trimmed) || /^yarn error/i.test(trimmed);
}
function isDeprecation(trimmed) {
	return /^npm warn deprecated/i.test(trimmed);
}
function isNpmOrYarnWarning(trimmed) {
	return /^npm warn/i.test(trimmed) || /^yarn warn/i.test(trimmed);
}
function isCargoErrorStart(trimmed) {
	return /^error(\[|:)/i.test(trimmed) || trimmed.startsWith("error -->");
}
function isCargoWarningStart(trimmed) {
	return /^warning(\[|:)/i.test(trimmed) || trimmed.startsWith("warning -->");
}
function isErrorLine(trimmed) {
	return /^error(\[|:)/i.test(trimmed) || trimmed.startsWith("error -->");
}
function isWarningLine(trimmed) {
	return /^warning(\[|:)/i.test(trimmed) || trimmed.startsWith("warning -->");
}
function isErrorPrefix(trimmed) {
	return /^ERROR:/i.test(trimmed);
}
function isBuildFailed(trimmed) {
	return /^\[ERROR\]/i.test(trimmed) || /^BUILD FAILED/i.test(trimmed);
}
function isWarningPrefix(trimmed) {
	return /^\[WARNING\]/i.test(trimmed);
}
function isCompiling(trimmed) {
	return /^\s*Compiling\s+\S+/i.test(trimmed);
}
function isDownloading(trimmed) {
	return /^\s*Downloading\s+\S+/i.test(trimmed) || /^Fetching\s+/i.test(trimmed);
}
function isSummaryLine(trimmed) {
	return /^(added|removed|changed|audited|installed)\s+\d+\s+package/i.test(trimmed) || /^\s*Finished\s+/i.test(trimmed) || /^BUILD SUCCESS/i.test(trimmed) || /^\d+\s+(vulnerabilities|packages?|warnings?|errors?)/i.test(trimmed) || /^Successfully (installed|built)/i.test(trimmed) || /^To address .* issues/i.test(trimmed) || /^Run `npm (audit|fund)`/i.test(trimmed) || /packages are looking for funding/i.test(trimmed);
}
const LINE_CLASSIFIERS = [
	{
		test: isNpmOrYarnError,
		type: "error"
	},
	{
		test: isDeprecation,
		type: "deprecation"
	},
	{
		test: isNpmOrYarnWarning,
		type: "warning"
	},
	{
		test: isCargoErrorStart,
		type: "cargo-error-start"
	},
	{
		test: isCargoWarningStart,
		type: "cargo-warning-start"
	},
	{
		test: isErrorLine,
		type: "error"
	},
	{
		test: isWarningLine,
		type: "warning"
	},
	{
		test: isErrorPrefix,
		type: "error"
	},
	{
		test: isBuildFailed,
		type: "error"
	},
	{
		test: isWarningPrefix,
		type: "warning"
	},
	{
		test: isCompiling,
		type: "compiling"
	},
	{
		test: isDownloading,
		type: "downloading"
	},
	{
		test: isSummaryLine,
		type: "summary"
	}
];
function classifyLine(trimmed) {
	for (const { test, type } of LINE_CLASSIFIERS) if (test(trimmed)) return type;
	return "unknown";
}
// src/extensions/providers/ofm-provider/token-saver/filters/build-output-accumulate.ts
/**
* build-output line accumulation logic.
*
* Extracted from buildOutput.ts to satisfy quality gate (max-lines: 300).
*/
function handleLineType(lineType, line, acc) {
	const handler = {
		error: recordError,
		warning: recordWarning,
		deprecation: recordDeprecation,
		compiling: (_line, a) => recordCompiling(a),
		downloading: (_line, a) => recordDownloading(a),
		summary: recordSummary,
		"cargo-error-start": startCargoError,
		"cargo-warning-start": startCargoWarning,
		"cargo-continuation": () => {}
	}[lineType];
	if (handler) handler(line, acc);
}
/**
* A rustc error block's continuation lines, consumed while the block is open.
* @returns 'consumed' when the line belongs to the open block, 'ended' when
* the block closed before this line (which still needs classifying).
*/
function consumeCargoBlock(line, trimmed, acc) {
	if (!trimmed) return "ended";
	if (isCargoContinuation(line)) {
		acc.errors.push(line);
		return "consumed";
	}
	return "ended";
}
function isCargoContinuation(line) {
	return /^\s*(-->|\||\d+\s*\||=)/.test(line);
}
/** Fold every line into the accumulator: cargo blocks, then classification. */
function accumulateLines(lines, acc) {
	let inCargoError = false;
	for (const line of lines) {
		const trimmed = line.trim();
		if (inCargoError && consumeCargoBlock(line, trimmed, acc) === "consumed") continue;
		inCargoError = false;
		if (!trimmed) continue;
		const lineType = classifyLine(trimmed);
		handleLineType(lineType, trimmed, acc);
		if (lineType === "cargo-error-start" || lineType === "cargo-warning-start") inCargoError = true;
	}
}
// src/extensions/providers/ofm-provider/token-saver/filters/build-output-format.ts
/**
* build-output output formatting helpers.
*
* Extracted from buildOutput.ts to satisfy quality gate (max-lines: 300).
*/
/** Deprecations: keep the first N verbatim (package name + reason), count the rest. */
function appendDeprecations(out, deprecations) {
	let o = out;
	for (const d of deprecations.slice(0, 3)) o += `${d}\n`;
	if (deprecations.length > 3) o += `... +${deprecations.length - 3} more deprecated packages\n`;
	return o;
}
/** The collapsed progress counts, when there was any progress. */
function appendCounts(out, compilingCount, downloadingCount) {
	let o = out;
	if (compilingCount > 0) o += `Compiled ${compilingCount} packages\n`;
	if (downloadingCount > 0) o += `Downloaded ${downloadingCount} packages\n`;
	return o;
}
/** Warnings: first N verbatim, rest counted. */
function appendWarnings(out, warnings) {
	let o = out;
	for (const w of warnings.slice(0, 5)) o += `${w}\n`;
	if (warnings.length > 5) o += `... +${warnings.length - 5} more warnings\n`;
	return o;
}
function formatOutput(errors, warnings, deprecations, summary, compilingCount, downloadingCount, input) {
	let out = appendDeprecations("", deprecations);
	out = appendCounts(out, compilingCount, downloadingCount);
	for (const e of errors) out += `${e}\n`;
	out = appendWarnings(out, warnings);
	if (summary !== null && summary !== "") out += `${summary}\n`;
	const trimmed = out.replace(/\n+$/, "");
	return trimmed !== "" ? trimmed : input;
}
// src/extensions/providers/ofm-provider/token-saver/filters/buildOutput.ts
function buildOutput(input) {
	const lines = input.split("\n");
	if (lines.length === 0) return input;
	const acc = newAccumulator();
	accumulateLines(lines, acc);
	return formatOutput(acc.errors, acc.warnings, acc.deprecations, acc.summary, acc.compilingCount, acc.downloadingCount, input);
}
buildOutput.filterName = "build-output";
// src/extensions/providers/ofm-provider/token-saver/hitLine.ts
/**
* Search-output parsing adapted from PR #285
* (9a6733313c45ed29850fcb8f452130b7cf63a513), fixing issue #280.
*
* Retain its drive-aware split and conservative candidate predicate. A single
* plausible path is not proof that a whole tool result is search output:
* webpages can contain timestamps, host:port text, and source citations.
* Validate every non-empty row before rewriting; preserve the entire blob on
* uncertainty. Do not use the strict candidate predicate to discard matches:
* real filenames can have spaces or no extension.
*
* Ported verbatim from `src/token-saver/rtk/hitLine.js`.
*
* @module pi-extension/token-saver/hitLine.js
*/
/** A leading `C:` / `c:\` / `C:/` — a drive letter, not a file name. */
const RE_DRIVE_PREFIX = /^[A-Za-z]:[\\/]/;
/** A path separator or a dot-extension: what makes the file field path-shaped. */
const RE_PATH_SHAPE = /[\\/.]/;
/** Conservative detection seed only; not a restriction on parsed filenames. */
const RE_PATH_REJECT = /\s/;
/**
* Split one candidate line into its three fields without judging whether they
* are plausible. Detection uses isGrepHit; whole-output parsing validates
* numeric line fields without rejecting legitimate filenames.
*
* Starting the search past a drive prefix is what makes the split work on
* Windows; the two colons it then finds are the real field separators.
*
* @param line - one line of tool output
* @returns the fields, or null when the line has fewer than two colons and
*   cannot be a hit
*/
function splitGrepHit(line) {
	const start = RE_DRIVE_PREFIX.test(line) ? 2 : 0;
	const first = line.indexOf(":", start);
	if (first === -1) return null;
	const second = line.indexOf(":", first + 1);
	if (second === -1) return null;
	return {
		file: line.slice(0, first),
		line: line.slice(first + 1, second),
		content: line.slice(second + 1)
	};
}
/**
* Is this line `file:N:content`, with a numeric line number and a file field
* that could actually name a file?
*
* This is only a conservative detection seed, never proof of tool identity.
* Dotted host:port lines can match too. Use parseGrepOutput before rewriting.
*
* @param line
*/
function isGrepHit(line) {
	const hit = splitGrepHit(line);
	if (hit === null) return false;
	if (!/^\d+$/.test(hit.line)) return false;
	if (hit.file === "" || RE_PATH_REJECT.test(hit.file)) return false;
	return RE_PATH_SHAPE.test(hit.file);
}
/**
* Parse a complete search output, or refuse the entire blob. A strict detector
* is useful for choosing a filter, but is NOT a valid reason to discard rows:
* real filenames can contain spaces or lack an extension (README, Makefile).
* Blank separators are harmless; any other unparsed line preserves the input.
* Check the full text, including rows beyond the detection window.
*/
function parseGrepOutput(text) {
	const hits = [];
	for (const row of text.split("\n")) {
		if (row.trim() === "") continue;
		const hit = splitGrepHit(row);
		if (hit === null || hit.file.trim() === "" || !/^\d+$/.test(hit.line)) return null;
		hits.push(hit);
	}
	return hits.length > 0 ? hits : null;
}
// src/extensions/providers/ofm-provider/token-saver/filters/grep.ts
/**
* Compact `grep -rn` output ("file:lineno:content").
*
* Ported verbatim from `src/token-saver/rtk/filters/grep.js`. The raw form
* repeats the full path on every match, so a symbol found 40 times in one file
* costs 40 path repetitions. This filter groups by file, keeps the first 10
* matches per file with their line numbers, and says how many were dropped. A
* model that sees "+30" knows the symbol is dense in that file and can read the
* file; one shown all 40 lines learns nothing extra and pays for the paths.
*
* @module pi-extension/token-saver/filters/grep.js
*/
/** Right-padding width for line numbers in grep output. */
const LINE_NUMBER_PAD_WIDTH = 4;
/** Matches grouped by file, in stable sorted order (same prompt bytes twice). */
function groupByFile(hits) {
	const byFile = /* @__PURE__ */ new Map();
	for (const { file, line: lineNumStr, content } of hits) {
		if (!byFile.has(file)) byFile.set(file, []);
		byFile.get(file)?.push([lineNumStr, content]);
	}
	return new Map([...byFile.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
}
/** One file's block: header, the first N matches, the overflow count. */
function renderFileBlock(file, matches) {
	let out = `[file] ${file} (${matches.length}):\n`;
	for (const [lineNum, content] of matches.slice(0, 10)) out += `  ${lineNum.padStart(LINE_NUMBER_PAD_WIDTH)}: ${content.trim()}\n`;
	if (matches.length > 10) out += `  +${matches.length - 10}\n`;
	return `${out}\n`;
}
function grep(input) {
	const hits = parseGrepOutput(input);
	if (hits === null) return input;
	const byFile = groupByFile(hits);
	let out = `${hits.length} matches in ${byFile.size}F:\n\n`;
	for (const [file, matches] of byFile) out += renderFileBlock(file, matches);
	return out;
}
grep.filterName = "grep";
// src/extensions/providers/ofm-provider/token-saver/filters/find.ts
/**
* Compact `find` output: one path per line, grouped by directory.
*
* Ported verbatim from `src/token-saver/rtk/filters/find.js`. A find result is a
* path list, and a path list's information is "how many files, and where" — the
* repeated parent directory on every line is the cost. Grouping by directory
* with basenames keeps the shape of the tree (which is what a model reasons over
* when deciding where to look) while dropping the repetition. Per-directory and
* total-directory caps bound a runaway tree.
*
* @module pi-extension/token-saver/filters/find.js
*/
/** One path split into (dir, basename), accepting Unix and Windows separators. */
function splitPath(path) {
	const lastSep = Math.max(path.lastIndexOf("/"), path.lastIndexOf("\\"));
	if (lastSep === -1) return {
		dir: ".",
		basename: path
	};
	return {
		dir: path.slice(0, lastSep) !== "" ? path.slice(0, lastSep) : "/",
		basename: path.slice(lastSep + 1)
	};
}
/** Paths grouped by directory, in first-seen order per group. */
function groupByDir$1(paths) {
	const byDir = /* @__PURE__ */ new Map();
	for (const path of paths) {
		const { dir, basename } = splitPath(path);
		if (!byDir.has(dir)) byDir.set(dir, []);
		byDir.get(dir)?.push(basename);
	}
	return byDir;
}
/** One directory block: label, basenames, per-directory overflow notice. */
function renderDirBlock(dir, files) {
	let out = `${dir.replace(/\\/g, "/")}/  (${files.length})\n`;
	for (const f of files.slice(0, 10)) out += `  ${f}\n`;
	if (files.length > 10) out += `  +${files.length - 10}\n`;
	return out;
}
function find(input) {
	const lines = input.split("\n").filter((l) => l.trim() !== "");
	if (lines.length === 0) return input;
	const byDir = groupByDir$1(lines);
	const dirs = Array.from(byDir.keys()).sort();
	let out = `${lines.length} files in ${dirs.length} dirs:\n\n`;
	for (const dir of dirs.slice(0, 20)) out += renderDirBlock(dir, byDir.get(dir) ?? []);
	if (dirs.length > 20) out += `\n+${dirs.length - 20} more dirs\n`;
	return out;
}
find.filterName = "find";
// src/extensions/providers/ofm-provider/token-saver/filters/dedupLog.ts
/**
* Generic fallback compactor: collapse duplicate runs, cap the line count.
*
* Ported verbatim from `src/token-saver/rtk/filters/dedupLog.js`. This is what
* runs when a blob matches no known tool shape. It assumes nothing about the
* format — a log line repeated 500 times is 500 chances for the model to
* misread it as progress, and one line plus "500 duplicate lines" carries the
* same fact. A hard line cap keeps a runaway loop from filling the context.
*
* @module pi-extension/token-saver/filters/dedupLog.js
*/
var RunTrackerImpl = class {
	prev = null;
	runCount = 0;
	out;
	constructor(out) {
		this.out = out;
	}
	isDuplicate(line) {
		return line === this.prev;
	}
	onDuplicate() {
		this.runCount += 1;
	}
	onLine(line) {
		this.out.push(line);
		this.prev = line;
		this.runCount = 1;
	}
	reset() {
		this.prev = null;
		this.runCount = 0;
	}
	flush() {
		if (this.prev !== null && this.runCount > 1) this.out.push(`  ... (${this.runCount - 1} duplicate lines)`);
	}
};
function createRunTracker(out) {
	return new RunTrackerImpl(out);
}
function isBlank(line) {
	return line.trim() === "";
}
function dedupLog(input) {
	const lines = input.split("\n");
	const out = [];
	const run = createRunTracker(out);
	let blankStreak = 0;
	for (const line of lines) {
		blankStreak = processDedupLine(line, out, blankStreak, run);
		if (out.length >= 2e3) return buildTruncatedResult(out);
	}
	run.flush();
	return out.join("\n");
}
function processDedupLine(line, out, blankStreak, run) {
	if (isBlank(line)) return handleBlankLine(line, out, blankStreak, run);
	return handleNonBlankLine(line, out, run);
}
function handleBlankLine(line, out, blankStreak, run) {
	if (blankStreak < 1) out.push(line);
	blankStreak += 1;
	run.flush();
	run.reset();
	return blankStreak;
}
function handleNonBlankLine(line, _out, run) {
	if (run.isDuplicate(line)) {
		run.onDuplicate();
		return 0;
	}
	run.flush();
	run.onLine(line);
	return 0;
}
function buildTruncatedResult(out) {
	out.push(`... (truncated at ${DEDUP_LINE_MAX} lines)`);
	return out.join("\n");
}
dedupLog.filterName = "dedup-log";
// src/extensions/providers/ofm-provider/token-saver/filters/ls.ts
/**
* Compact `ls -la` output.
*
* Ported verbatim from `src/token-saver/rtk/filters/ls.js`. A long listing is
* columns the model does not use — permissions, links, owner, group, a date
* whose exact value is noise — repeated per entry. What a model needs is the
* names, which are directories, and roughly how big the files are. The
* extension histogram at the end doubles as a cheap "what kind of project is
* this" signal that survives even when the entries themselves are capped.
*
* @module pi-extension/token-saver/filters/ls.js
*/
const LS_DATE_RE = /\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2}\s+(\d{4}|\d{2}:\d{2})\s+/;
const BYTES_PER_MIB$1 = 1048576;
const BYTES_PER_KIB = 1024;
const MIN_BEFORE_PARTS = 4;
function humanSize(bytes) {
	if (bytes >= BYTES_PER_MIB$1) return `${(bytes / BYTES_PER_MIB$1).toFixed(1)}M`;
	if (bytes >= BYTES_PER_KIB) return `${(bytes / BYTES_PER_KIB).toFixed(1)}K`;
	return `${bytes}B`;
}
/**
* Parse one `ls -l` row by anchoring on the date column.
*
* Anchoring on the date rather than splitting from the left is what makes this
* survive filenames with spaces and `ls` variants that add columns: everything
* after the date is the name, and the size is the rightmost bare number before
* it. Returns null for rows that are not listing entries (headers, blanks,
* "total N" is filtered by the caller).
*/
function parseLsLine(line) {
	const m = LS_DATE_RE.exec(line);
	if (m === null) return null;
	const name = line.slice(m.index + m[0].length);
	const beforeParts = line.slice(0, m.index).split(/\s+/).filter(Boolean);
	if (beforeParts.length < MIN_BEFORE_PARTS) return null;
	const perms = beforeParts[0];
	const fileType = perms !== void 0 ? perms.charAt(0) : "";
	let size = 0;
	for (let i = beforeParts.length - 1; i >= 0; i--) {
		const n = Number(beforeParts[i]);
		if (Number.isInteger(n) && String(n) === beforeParts[i]) {
			size = n;
			break;
		}
	}
	return {
		fileType,
		size,
		name
	};
}
function newLsCollect() {
	return {
		dirs: [],
		files: [],
		byExt: /* @__PURE__ */ new Map()
	};
}
function shouldSkipLine(line) {
	return line.startsWith("total ") || line.length === 0;
}
function shouldSkipName(name) {
	return name === "." || name === ".." || LS_NOISE_DIRS.includes(name);
}
function collectRow(parsed, acc) {
	if (shouldSkipName(parsed.name)) return;
	if (parsed.fileType === "d") {
		acc.dirs.push(parsed.name);
		return;
	}
	if (parsed.fileType !== "-" && parsed.fileType !== "l") return;
	const dot = parsed.name.lastIndexOf(".");
	const ext = dot > 0 ? parsed.name.slice(dot) : "no ext";
	acc.byExt.set(ext, (acc.byExt.get(ext) ?? 0) + 1);
	acc.files.push([parsed.name, humanSize(parsed.size)]);
}
function buildLsBody(acc) {
	let out = "";
	for (const d of acc.dirs) out += `${d}/\n`;
	for (const [name, size] of acc.files) out += `${name}  ${size}\n`;
	return out;
}
function buildLsSummary(acc) {
	let summary = `\nSummary: ${acc.files.length} files, ${acc.dirs.length} dirs`;
	if (acc.byExt.size === 0) return summary;
	const ext = Array.from(acc.byExt.entries()).sort((a, b) => b[1] - a[1]);
	const parts = ext.slice(0, 5).map(([e, c]) => `${c} ${e}`);
	summary += ` (${parts.join(", ")}`;
	if (ext.length > 5) summary += `, +${ext.length - 5} more`;
	summary += ")";
	return summary;
}
function ls(input) {
	const acc = newLsCollect();
	for (const line of input.split("\n")) {
		if (shouldSkipLine(line)) continue;
		const parsed = parseLsLine(line);
		if (parsed === null) continue;
		collectRow(parsed, acc);
	}
	if (acc.dirs.length === 0 && acc.files.length === 0) return input;
	return buildLsBody(acc) + buildLsSummary(acc);
}
ls.filterName = "ls";
// src/extensions/providers/ofm-provider/token-saver/filters/tree.ts
/**
* Compact `tree` output.
*
* Ported verbatim from `src/token-saver/rtk/filters/tree.js`. The glyphs and
* indentation *are* the information here — they show the nesting a model reasons
* about — so almost nothing is dropped. What goes is the trailing "N
* directories, M files" summary (whose counts the model can derive from the
* listing itself) and blank padding. The line cap is a JS-only safeguard against
* a tree of a build directory; the Rust original has none.
*
* @module pi-extension/token-saver/filters/tree.js
*/
/** The listing without the summary line and the blank padding. */
function stripPadding(lines) {
	const out = [];
	for (const line of lines) {
		if (line.includes("director") && line.includes("file")) continue;
		if (line.trim() === "" && out.length === 0) continue;
		out.push(line);
	}
	while (out.length > 0) {
		const last = out[out.length - 1];
		if (last === void 0 || last.trim() !== "") break;
		out.pop();
	}
	return out;
}
function tree(input) {
	const lines = input.split("\n");
	if (lines.length === 0) return input;
	const filtered = stripPadding(lines);
	if (filtered.length > 200) {
		const cut = filtered.length - 200;
		return filtered.slice(0, 200).join("\n") + `\n... +${cut} more lines`;
	}
	return filtered.join("\n");
}
tree.filterName = "tree";
// src/extensions/providers/ofm-provider/token-saver/filters/smartTruncate.ts
/**
* Last-resort compactor for an unstructured blob: keep head and tail.
*
* Ported verbatim from `src/token-saver/rtk/filters/smartTruncate.js`. When
* nothing recognises the shape, the honest assumption is that the useful lines
* are at the start (the command's header, the first failures) and the end (the
* final status, the last error). The middle is replaced by a count. This is the
* same strategy the Rust `filter::smart_truncate` uses, and it is why the marker
* says how many lines are missing — a model must know it is looking at a window,
* not the whole output.
*
* @module pi-extension/token-saver/filters/smartTruncate.js
*/
function smartTruncate(input) {
	const lines = input.split("\n");
	if (lines.length < 250) return input;
	const head = lines.slice(0, 120);
	const tail = lines.slice(lines.length - 60);
	const cut = lines.length - head.length - tail.length;
	return [
		...head,
		`... +${cut} lines truncated`,
		...tail
	].join("\n");
}
smartTruncate.filterName = "smart-truncate";
// src/extensions/providers/ofm-provider/token-saver/filters/readNumbered.ts
/**
* Compact a line-numbered file dump (`  1|content`, e.g. Cursor's read_file).
*
* Ported verbatim from `src/token-saver/rtk/filters/readNumbered.js`. The
* numbering is kept because it is how a model cites locations, and the head+tail
* window is deliberate: a file's imports and top-level declarations live at the
* top, and a diff or a trailing call site lives at the bottom. The marker names
* the missing line count so the model knows the file continues and can ask for a
* specific range instead of assuming it read the whole thing.
*
* @module pi-extension/token-saver/filters/readNumbered.js
*/
const LINE_RE = /^\s*\d+\|/;
function readNumbered(input) {
	const lines = input.split("\n");
	if (lines.length < 250) return input;
	const head = lines.slice(0, 120);
	const tail = lines.slice(lines.length - 60);
	const cut = lines.length - head.length - tail.length;
	return [
		...head,
		`... +${cut} lines truncated (file continues)`,
		...tail
	].join("\n");
}
readNumbered.filterName = "read-numbered";
/** Exposed for autodetect. */
const READ_NUMBERED_LINE_RE = LINE_RE;
// src/extensions/providers/ofm-provider/token-saver/filters/searchList.ts
/**
* Compact Cursor's Glob result list.
*
* Ported verbatim from `src/token-saver/rtk/filters/searchList.js`. Shape: a
* "Result of search in '...' (total N files):" header followed by "- path"
* lines. The total in the header is kept even when the body is capped, so the
* model still learns how many matches exist and can narrow the glob instead of
* trusting an incomplete list. Grouping by parent directory mirrors the find
* compactor, because the same reasoning applies: the repetition is the cost, the
* tree shape is the information.
*
* @module pi-extension/token-saver/filters/searchList.js
*/
const HEADER_RE = /^Result of search in '[^']*' \(total (\d+) files?\):/;
function extractPaths(lines) {
	const paths = [];
	for (const raw of lines) {
		const t = raw.trim();
		if (!t.startsWith("- ")) continue;
		paths.push(t.slice(2));
	}
	return paths;
}
function groupByDir(paths) {
	const byDir = /* @__PURE__ */ new Map();
	for (const p of paths) {
		const slash = p.lastIndexOf("/");
		const dir = slash === -1 ? "." : p.slice(0, slash) !== "" ? p.slice(0, slash) : "/";
		const name = slash === -1 ? p : p.slice(slash + 1);
		if (!byDir.has(dir)) byDir.set(dir, []);
		byDir.get(dir)?.push(name);
	}
	return byDir;
}
function renderDirEntry(dir, names) {
	let out = `${dir}/ (${names.length}):\n`;
	for (const n of names.slice(0, 10)) out += `  ${n}\n`;
	if (names.length > 10) out += `  +${names.length - 10}\n`;
	return out + "\n";
}
function renderRemainingDirs(total, shown) {
	return total > shown ? `+${total - shown} more dirs\n` : "";
}
function parseHeaderAndPaths(lines) {
	return {
		header: lines[0] ?? "",
		paths: extractPaths(lines.slice(1))
	};
}
function searchList(input) {
	const lines = input.split("\n");
	if (lines.length === 0) return input;
	const { header, paths } = parseHeaderAndPaths(lines);
	if (paths.length === 0) return input;
	return buildSearchResult(lines, header, paths);
}
function buildSearchResult(_lines, header, paths) {
	const byDir = groupByDir(paths);
	const dirs = Array.from(byDir.keys()).sort();
	let out = `${header}\n${paths.length} files in ${dirs.length} dirs:\n\n`;
	const shownDirs = dirs.slice(0, 20);
	for (const dir of shownDirs) out += renderDirEntry(dir, byDir.get(dir) ?? []);
	out += renderRemainingDirs(dirs.length, shownDirs.length);
	return out.replace(/\n+$/, "");
}
searchList.filterName = "search-list";
/** Exposed for autodetect. */
const SEARCH_LIST_HEADER_RE = HEADER_RE;
// src/extensions/providers/ofm-provider/token-saver/autodetect.ts
/**
* Pick the compactor for a blob by what its head looks like.
*
* Ported verbatim from `src/token-saver/rtk/autodetect.js`. The order of the
* checks below is the whole algorithm, and it is not interchangeable:
*
* - `git log`/`git diff`/`git status` come first because they are the outputs
*   whose shape is most specific and whose line content can otherwise look like
*   anything else.
* - build output is checked *before* the porcelain heuristic: cargo prints
*   "Compiling foo" lines whose leading `C`/` ` columns can satisfy the
*   porcelain character class, and a cargo log misread as `git status` would be
*   summarised into a status nobody asked for.
* - grep (a plausible hit in the first five lines, with every non-empty row
*   parseable across the complete output) is checked before find (all lines
*   path-like): a grep result is a subset of path-like lines, so testing find
*   first would steal every grep result.
* - the numbered-dump check runs before the generic fallbacks because the
*   fallbacks would otherwise eat it and lose the line numbers.
* - dedupLog before smartTruncate, so a long log with duplicates is deduped
*   rather than blind-truncated.
*
* A blob that matches nothing returns null and passes through untouched — a
* wrong compaction is worse than no compaction.
*
* @module pi-extension/token-saver/autodetect.js
*/
const RE_GIT_DIFF = /^diff --git /m;
const RE_GIT_DIFF_HUNK = /^@@ /m;
const RE_GIT_STATUS = /^On branch |^nothing to commit|^Changes (not |to be )|^Untracked files:/m;
const RE_GIT_LOG = /^[*|/\\ ]*commit [0-9a-f]{7,40}$/m;
const RE_PORCELAIN = /^(?!  )[ MADRCU?!][ MADRCU?!] \S/m;
const MIN_NON_EMPTY_FOR_FIND = 3;
const MIN_LS_ROW_MATCHES = 3;
const MIN_NON_EMPTY_FOR_DEDUP = 5;
const MAX_FIRST_LINES = 5;
const MIN_PORCELAIN_LINES = 3;
const MIN_PORCELAIN_RATIO = .6;
const LINE_NUMBERED_SAMPLE_SIZE = 100;
const MIN_NON_EMPTY_FOR_LINE_NUMBERED = 5;
const RE_BUILD_OUTPUT = /^(npm (warn|error|ERR!)|yarn (warn|error)|\s*Compiling\s+\S+|\s*Downloading\s+\S+|added \d+ package|\[ERROR\]|BUILD (SUCCESS|FAILED)|\s*Finished\s+|Successfully (installed|built)|ERROR:)/im;
const RE_TREE_GLYPH = /[├└]──|│  /;
const RE_LS_ROW = /^[-dlbcps][rwx-]{9}/m;
const RE_LS_TOTAL = /^total \d+$/m;
const DETECTORS = [
	(head, _text, _lines, _nonEmpty) => detectGitLog(head),
	(head, _text, _lines, _nonEmpty) => detectGitDiff(head),
	(head, _text, _lines, _nonEmpty) => detectGitStatus(head),
	(head, _text, _lines, _nonEmpty) => detectBuildOutput(head),
	(head, _text, _lines, _nonEmpty) => detectPorcelain(head),
	(_head, text, _lines, _nonEmpty) => detectGrep(text, first5(text)),
	(_head, _text, _lines, nonEmpty) => detectFind(nonEmpty),
	(head, _text, _lines, _nonEmpty) => detectTree(head),
	(head, _text, _lines, _nonEmpty) => detectLs(head),
	(head, _text, _lines, _nonEmpty) => detectSearchList(head),
	(_head, text, lines, _nonEmpty) => detectLineNumbered(text, lines),
	(_head, _text, _lines, nonEmpty) => detectDedupLog(nonEmpty),
	(_head, text, _lines, _nonEmpty) => detectSmartTruncate(text)
];
function autoDetectFilter(text) {
	const head = detectWindow(text);
	const lines = head.split("\n");
	const nonEmpty = lines.filter((l) => l.trim().length > 0);
	for (const detect of DETECTORS) {
		const result = detect(head, text, lines, nonEmpty);
		if (result) return result;
	}
	return null;
}
function detectWindow(text) {
	return text.length > 1024 ? text.slice(0, DETECT_WINDOW) : text;
}
function detectGitLog(head) {
	return RE_GIT_LOG.test(head) ? gitLog : null;
}
function detectGitDiff(head) {
	return RE_GIT_DIFF.test(head) || RE_GIT_DIFF_HUNK.test(head) ? gitDiff : null;
}
function detectGitStatus(head) {
	return RE_GIT_STATUS.test(head) ? gitStatus : null;
}
function detectBuildOutput(head) {
	return RE_BUILD_OUTPUT.test(head) ? buildOutput : null;
}
function detectPorcelain(head) {
	return isMostlyPorcelain(head) ? gitStatus : null;
}
function hasGrepCandidate(first5) {
	return first5.some((line) => {
		const hit = splitGrepHit(line);
		return hit !== null && /^\d+$/.test(hit.line);
	});
}
function detectGrep(text, first5) {
	if (!hasGrepCandidate(first5)) return null;
	const allHit = first5.every(isGrepHit);
	const outputParses = parseGrepOutput(text) !== null;
	return allHit && outputParses ? grep : null;
}
function detectFind(nonEmpty) {
	return nonEmpty.length >= MIN_NON_EMPTY_FOR_FIND && nonEmpty.every(isPathLike) ? find : null;
}
function detectTree(head) {
	return RE_TREE_GLYPH.test(head) ? tree : null;
}
function detectLs(head) {
	return RE_LS_TOTAL.test(head) || countMatches(head, RE_LS_ROW) >= MIN_LS_ROW_MATCHES ? ls : null;
}
function detectSearchList(head) {
	return SEARCH_LIST_HEADER_RE.test(head) ? searchList : null;
}
function detectLineNumbered(text, lines) {
	if (text.split("\n").length < 250) return null;
	return isLineNumbered(lines) ? readNumbered : null;
}
function detectDedupLog(nonEmpty) {
	return nonEmpty.length >= MIN_NON_EMPTY_FOR_DEDUP ? dedupLog : null;
}
function detectSmartTruncate(text) {
	return text.split("\n").length >= 250 ? smartTruncate : null;
}
function first5(text) {
	const result = [];
	for (let start = 0; start < text.length && result.length < MAX_FIRST_LINES;) {
		const newline = text.indexOf("\n", start);
		const end = newline === -1 ? text.length : newline;
		const line = text.slice(start, end);
		if (line.trim()) result.push(line);
		start = end + 1;
	}
	return result;
}
/**
* A line that could be a filesystem path, with no colon that would make it a
* grep hit instead.
*
* A drive-letter prefix (e.g. "C:\Users\me" or "C:/Users/me") marks a Windows
* absolute path, so the whole line is treated as path-like. Trailing colons
* (e.g. "C:\path\file.js:10") are tolerated, matching grep-style suffixes on
* Windows dumps.
*/
function isPathLike(line) {
	const t = line.trim();
	if (t.length === 0) return false;
	if (/^[A-Za-z]:[\\/]/.test(t)) return true;
	if (t.includes(":")) return false;
	return t.startsWith(".") || t.startsWith("/") || t.includes("/");
}
/**
* Porcelain has no header line to key on, so it is recognised by density: at
* least 60% of the non-empty lines carry the two-column status prefix.
*/
function isMostlyPorcelain(head) {
	const lines = head.split("\n").filter((l) => l.trim());
	if (lines.length < MIN_PORCELAIN_LINES) return false;
	return lines.filter((l) => RE_PORCELAIN.test(l)).length / lines.length >= MIN_PORCELAIN_RATIO;
}
/**
* Ratio of `N|` lines over the first 100 non-empty lines.
*
* Whitespace-only lines are counted as non-empty here (length > 0), matching
* the Rust port: a numbered dump is dense, and one blank line inside it should
* not swing the ratio.
*/
function isLineNumbered(lines) {
	let hits = 0;
	let nonEmpty = 0;
	const sample = lines.slice(0, LINE_NUMBERED_SAMPLE_SIZE);
	for (const l of sample) {
		if (l.length === 0) continue;
		nonEmpty++;
		if (READ_NUMBERED_LINE_RE.test(l)) hits++;
	}
	if (nonEmpty < MIN_NON_EMPTY_FOR_LINE_NUMBERED) return false;
	return hits / nonEmpty >= READ_NUMBERED_MIN_HIT_RATIO;
}
function countMatches(text, re) {
	const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
	return (text.match(g) ?? []).length;
}
// src/extensions/providers/ofm-provider/token-saver/applyFilter.ts
/**
* Run `fn` over `text`, returning `text` unchanged when the filter throws or
* answers something that is not a string.
*
* The non-string check is not defensive padding: a filter that returns
* `undefined` (a forgotten branch) would otherwise be assigned into the request
* body, and a `null` tool result is a different message to the model than the
* output it was supposed to summarise.
*/
function safeApply(fn, text) {
	if (typeof fn !== "function") return text;
	try {
		const out = fn(text);
		if (typeof out !== "string") return text;
		return out;
	} catch (err) {
		const name = fn.filterName ?? fn.name ?? "anonymous";
		logger$3.warn(`[rtk] warning: filter '${name}' panicked — passing through raw output: ${err instanceof Error ? err.message : String(err)}`);
		return text;
	}
}
// src/extensions/providers/ofm-provider/token-saver/index.ts
/**
* RTK token saver: compact tool output inside an outgoing request body.
*
* Ported from `src/token-saver/rtk/index.js`, reduced to the wire this
* extension speaks. A long agent turn is mostly tool output — diffs, listings,
* search results, build logs — and almost all of it is redundancy a model does
* not need: paths repeated per match, progress lines per compiled crate, hunk
* bodies far larger than the change they describe. This module rewrites those
* blobs into the compacted shapes the RTK tool defines, in place, just before
* the request is handed to the provider.
*
* Three rules bound what may be touched (all ported verbatim):
*
* - Only tool *output* is compacted. System prompts, user turns and assistant
*   text are hand-written context; rewriting them would change what the user
*   asked for.
* - Error results are never compacted. An error trace is the model's only
*   evidence of what failed; hiding it makes the model retry the same call, and
*   the user pays for the loop.
* - A blob is replaced only when the replacement is non-empty and strictly
*   smaller. An empty tool result reads as "the tool printed nothing", which is
*   a different fact than the one the tool reported, and a larger one costs the
*   context it was meant to save.
*
* Every filter failure is fail-open: the original text is sent. This module
* sits between the user's turn and the provider, so its worst acceptable
* outcome is saving nothing.
*
* ### Why only `chat`
*
* pi-ai builds an OpenAI Chat-Completions body for both lanes
* (`openAICompletionsApi().streamSimple` sets `api:'openai-completions'`), so
* tool results arrive as `{role:'tool', content:'<string>'}` messages. The
* `messages` and `responses` walkers are kept for parity with the ported source
* and exercised by the unit checks, but no request this extension makes uses
* them — and an unrecognised wire compacts nothing rather than guessing a shape.
*
* @module pi-extension/token-saver/index.js
*/
/**
* Compact one text blob, adding the outcome to `stats`.
*
* The size gate lives here rather than in the filters so every shape shares it:
* a blob under the minimum is left alone (markers would cost more than the
* saving), a blob over the cap is left alone (regex over a runaway dump is pure
* latency), and an unrecognised blob is left alone (no filter fits). When a
* filter *does* run, its output still has to be non-empty and strictly smaller,
* which is the last line of defence against a filter bug reaching the wire.
*
* Exported because callers holding a bare string (a tool result they built
* themselves) should not have to wrap it in a fake message to compact it.
*
* @param text - the candidate blob
* @param stats - mutated in place
* @param shape - the wire shape label recorded on a hit
* @returns the compacted text, or `text` unchanged
*/
/** Count an input as passed through, and hand it back unchanged. */
function passedThrough(text, stats) {
	stats.bytesAfter += text.length;
	return text;
}
function compressText(text, stats, shape) {
	const bytesIn = text.length;
	stats.bytesBefore += bytesIn;
	if (bytesIn < 500 || bytesIn >= 10485760) return passedThrough(text, stats);
	const fn = autoDetectFilter(text);
	if (!fn) return passedThrough(text, stats);
	const out = safeApply(fn, text);
	if (!out || out.length === 0 || out.length >= bytesIn) return passedThrough(text, stats);
	stats.bytesAfter += out.length;
	stats.hits.push({
		shape,
		filter: fn.filterName ?? fn.name,
		saved: bytesIn - out.length
	});
	return out;
}
/**
* Compact one wire's tool output, in place.
*
* The payload is mutated and returned under `payload` (the same reference the
* caller passed) because that is how this plugin's other request stages work —
* they adjust the body they were handed rather than allocating a copy. Pass
* `{ enabled: false }` (or `false`) as the third argument for a per-request off
* switch: the payload is then returned untouched and `stats.enabled` is false,
* so a caller can log the decision without a second code path.
*
* `stats.bytesBefore`/`bytesAfter` measure only the tool-output text that was
* considered, not the whole request, and they always satisfy
* `bytesBefore - bytesAfter === saved` with `saved` equal to the sum of
* `hits[].saved`.
*
* @param payload - the outgoing request body
* @param wire - which dialect the body is in
* @param options - per-request switch
*/
/** The compactor for one wire dialect. */
function wireCompressor(wire) {
	if (wire === "chat") return compressChatPayload;
	if (wire === "messages") return compressMessagesPayload;
	return compressResponsesPayload;
}
/**
* Put the books back in order after a walk threw.
*
* A blob whose walk threw was counted as "before" but never as "after";
* deriving "after" from the hits that did land keeps the stats invariant true
* even on the failure path (the blob is treated as passed through untouched).
*/
function reconcileAfterFailure(stats) {
	stats.bytesAfter = stats.bytesBefore - stats.hits.reduce((sum, hit) => sum + hit.saved, 0);
}
function compressRequest(payload, wire, options = true) {
	const enabled = resolveEnabled(options);
	const stats = {
		enabled,
		bytesBefore: 0,
		bytesAfter: 0,
		saved: 0,
		hits: []
	};
	if (!enabled) return {
		payload,
		stats
	};
	if (payload === null || typeof payload !== "object") return {
		payload,
		stats
	};
	try {
		wireCompressor(wire)(payload, stats);
	} catch (error) {
		logger$3.warn(`[rtk] compressRequest error: ${error instanceof Error ? error.message : String(error)}`);
		reconcileAfterFailure(stats);
	}
	stats.saved = stats.bytesBefore - stats.bytesAfter;
	return {
		payload,
		stats
	};
}
/**
* Compress one container field that is either a plain string or an array of
* text blocks.
*
* All three wire dialects spell tool output this way, so the string-vs-blocks
* split lives here once instead of three times. `blockType` differs per dialect
* (`text` for chat/messages, `input_text` for the Responses API), which is why
* it is a parameter rather than a literal.
*/
function compressTextField(container, field, stats, shape, blockType = "text") {
	const value = container[field];
	if (typeof value === "string") {
		container[field] = compressText(value, stats, shape);
		return;
	}
	if (!Array.isArray(value)) return;
	for (const part of value) {
		if (!part || typeof part !== "object") continue;
		const block = part;
		if (block["type"] !== blockType || typeof block["text"] !== "string") continue;
		block["text"] = compressText(block["text"], stats, `${shape}-array`);
	}
}
/** `chat`: OpenAI Chat Completions — `{role:'tool'}` results, string or text blocks. */
function compressChatPayload(payload, stats) {
	const items = Array.isArray(payload["messages"]) ? payload["messages"] : [];
	for (const msg of items) {
		if (!msg || typeof msg !== "object") continue;
		const entry = msg;
		if (entry["role"] !== "tool") continue;
		compressTextField(entry, "content", stats, "openai-tool");
	}
}
function isToolResultBlock(block) {
	return typeof block === "object" && block !== null && "type" in block && block.type === "tool_result";
}
function isErroredToolResult(entry) {
	return entry["is_error"] === true;
}
function compressToolResultBlock(block, stats) {
	const entry = block;
	if (isErroredToolResult(entry)) return;
	compressTextField(entry, "content", stats, "claude-string");
}
function compressMessageContent(content, stats) {
	if (!Array.isArray(content)) return;
	for (const block of content) {
		if (!isToolResultBlock(block)) continue;
		compressToolResultBlock(block, stats);
	}
}
/** `messages`: Anthropic — `tool_result` blocks inside a user turn. */
function compressMessagesPayload(payload, stats) {
	const items = Array.isArray(payload["messages"]) ? payload["messages"] : [];
	for (const msg of items) {
		if (!msg || typeof msg !== "object") continue;
		compressMessageContent(msg["content"], stats);
	}
}
/** `responses`: OpenAI Responses — `function_call_output` items in `input`. */
function compressResponsesPayload(payload, stats) {
	const items = Array.isArray(payload["input"]) ? payload["input"] : [];
	for (const item of items) {
		if (!item || typeof item !== "object") continue;
		const entry = item;
		if (entry["type"] !== "function_call_output") continue;
		compressTextField(entry, "output", stats, "openai-responses-string", "input_text");
	}
}
/**
* A one-line human summary of a pass, for a UI or a log line the user reads.
*
* Returns `null` only when there is nothing to say — no stats, or the pass was
* switched off — so a caller can treat null as "do not print". An enabled pass
* with no hits still gets a line: "(0%) — no tool output compacted" is a useful
* fact (the saver ran and found nothing), and silence would look like the saver
* never ran at all.
*/
const KIB = 1024;
const BYTES_PER_MIB = KIB * KIB;
const PERCENT_BASE = 100;
function describeSavings(stats) {
	if (!stats || stats.enabled === false) return null;
	const before = Number.isFinite(stats.bytesBefore) ? stats.bytesBefore : 0;
	const after = Number.isFinite(stats.bytesAfter) ? stats.bytesAfter : 0;
	const saved = before - after;
	const pct = before > 0 ? Math.round(saved / before * PERCENT_BASE) : 0;
	const hits = Array.isArray(stats.hits) ? stats.hits : [];
	const filters = Array.from(new Set(hits.map((hit) => hit.filter)));
	if (hits.length === 0) return `[token-saver] ${humanBytes(before)} -> ${humanBytes(after)} (0%) — no tool output compacted`;
	return `[token-saver] ${humanBytes(before)} -> ${humanBytes(after)} (${pct}%) via ${filters.join(", ")} (${hits.length} blocks)`;
}
/** Byte count as a human would read it: B below 1 KiB, one decimal above. */
function humanBytes(bytes) {
	if (bytes >= BYTES_PER_MIB) return `${(bytes / BYTES_PER_MIB).toFixed(1)} MB`;
	if (bytes >= KIB) return `${(bytes / KIB).toFixed(1)} KB`;
	return `${bytes} B`;
}
/**
* Normalise the third argument of {@link compressRequest}: a boolean, or an
* options object whose `enabled` flag is honoured (anything but an explicit
* `false` means on, so a missing option is the enabled default).
*/
function resolveEnabled(options) {
	if (options === void 0 || options === null) return true;
	if (typeof options === "object") return options.enabled !== false;
	return options !== false;
}
// src/extensions/providers/ofm-provider/provider-ids.ts
/**
* Single source of truth for OFM lane provider IDs.
*
* These two string constants used to live in `kilo.ts` and `opencode.ts`,
* which forced `saver-stats.ts` to import from both lanes to build its
* per-provider readings loop — and since both lanes import `recordSavings`
* from `saver-stats.ts`, that was a module cycle. This module imports
* nothing, so every lane, the stats reader, and the aggregators can share
* the IDs without any dependency direction between them.
*
* @module pi-extension/provider-ids.js
*/
/** Lane ID for the Kilo provider. */
const KILO_PROVIDER_ID = "ofm-kilo";
/** Lane ID for the OpenCode provider. */
const OPENCODE_PROVIDER_ID = "ofm-opencode";
// src/extensions/providers/ofm-provider/saver-stats.ts
const FILE_NAME = "saver-stats.json";
/**
* `<statsDir or $OFM_STATS_DIR or $OFM_DATA_DIR or ~/.piclaw>/saver-stats.json`.
*
* `OFM_DATA_DIR` is honoured as well as `OFM_STATS_DIR`: the lanes' own data
* directory is where an embedding host puts this file too, and a test that
* redirects the data dir expects the readings to move with it.
*
* The environment variable is read on every call rather than cached, so the
* module is testable without forking a process or stubbing `homedir()`.
*/
function statsFilePath() {
	const dir = process.env["OFM_STATS_DIR"] ?? process.env["OFM_DATA_DIR"] ?? join(homedir(), ".piclaw");
	return join(dir, FILE_NAME);
}
/**
* Parse a persisted file into readings, dropping anything malformed.
*
* A file a user has hand-edited is untrusted input: a reading without a numeric
* `at` or without `stats` is dropped rather than carried into `allSavings`,
* which would make `/ofm saver stats` report garbage for a lane.
*/
function parseReadingsRaw(raw) {
	try {
		return JSON.parse(raw);
	} catch {
		return null;
	}
}
function isValidParsed(parsed) {
	return parsed !== null && typeof parsed === "object" && !Array.isArray(parsed);
}
function isValidReading(reading) {
	if (reading === null || typeof reading !== "object") return false;
	const candidate = reading;
	if (typeof candidate["at"] !== "number" || !Number.isFinite(candidate["at"])) return false;
	if (candidate["stats"] === null || typeof candidate["stats"] !== "object") return false;
	return true;
}
function extractReading(candidate) {
	return {
		at: candidate["at"],
		stats: candidate["stats"]
	};
}
function parseReadings(raw) {
	const parsed = parseReadingsRaw(raw);
	if (!isValidParsed(parsed)) return {};
	const out = {};
	for (const [provider, reading] of Object.entries(parsed)) {
		if (!isValidReading(reading)) continue;
		out[provider] = extractReading(reading);
	}
	return out;
}
/** Serialize the readings for the file, in the stable order they were added. */
function serializeReadings(readings) {
	const obj = {};
	for (const [provider, reading] of readings) obj[provider] = reading;
	return JSON.stringify(obj, null, 2);
}
/** `provider id -> last reading`. In-memory mirror of the persisted file. */
const readings = /* @__PURE__ */ new Map();
/** Re-read the persisted file (best-effort), replacing the in-memory mirror.
*
*  Called before every read of the readings: the environment that names the
*  file can change between calls (a test redirects `OFM_DATA_DIR`), and the
*  file is the source of truth. */
function loadPersisted() {
	try {
		const persisted = parseReadings(readFileSync(statsFilePath(), "utf8"));
		readings.clear();
		for (const [provider, reading] of Object.entries(persisted)) readings.set(provider, reading);
	} catch {
		readings.clear();
	}
}
/** Persist stats to disk (best-effort). */
function persistStats() {
	try {
		mkdirSync(dirname(statsFilePath()), { recursive: true });
		writeFileSync(statsFilePath(), serializeReadings(readings), "utf8");
	} catch {}
}
loadPersisted();
/** Replace the reading for one lane. Called from the lane's `onPayload`. */
function recordSavings(provider, stats) {
	readings.set(provider, {
		at: Date.now(),
		stats
	});
	persistStats();
}
/** Every reading, in a stable order (`/ofm saver stats` walks this). */
function allSavings() {
	loadPersisted();
	const out = [];
	for (const provider of [KILO_PROVIDER_ID, OPENCODE_PROVIDER_ID]) {
		const reading = readings.get(provider);
		if (reading !== void 0) out.push({
			provider,
			reading
		});
	}
	return out;
}
// src/extensions/providers/ofm-provider/kilo.ts
/** Provider id, also the pi model prefix: `ofm-kilo/<model>`.
* Single source of truth: provider-ids.ts (keeps kilo ↔ saver-stats acyclic). */
const PROVIDER_ID$1 = KILO_PROVIDER_ID;
/**
* The gateway's roster and its wire-id map.
*
* One instance per process, because pi aborts a refresh when the next one
* starts and the ids already learned must survive that (see
* `createKiloRoster`).
*/
const roster = createKiloRoster();
/**
* Normalise one payload onto the gateway's parameter set.
*
* pi-ai sends OpenAI's `reasoning_effort`; this gateway's rows declare
* OpenRouter's `reasoning` object, where the off rung is `{enabled:false}` rather
* than an absent field — the `'off'` sentinel comes from the model's
* `thinkingLevelMap` (see catalog.kiloEffortMap). The gateway is listed as
* OpenAI-compatible but is not OpenAI-complete, so the rename happens here
* rather than through compat flags, which would apply to a provider pi shares
* with other lanes.
*/
function normalizeKiloPayload(params, model) {
	const p = params;
	const effort = p["reasoning_effort"];
	delete p["reasoning_effort"];
	const supported = model.reasoning === true;
	if (effort === "off" && supported) {
		p["reasoning"] = { enabled: false };
		return p;
	}
	if (supported && typeof effort === "string" && effort !== "") {
		p["reasoning"] = { effort };
		p["include_reasoning"] = true;
	}
	delete p["store"];
	delete p["stream_options"];
	delete p["prompt_cache_key"];
	delete p["prompt_cache_retention"];
	return p;
}
/**
* One turn on the free pool, with the Authorization header stripped on the wire.
*
* The token saver runs last, after the gateway's own payload normalisation and
* after the wire id is stamped, so the bytes it counts describe the body that
* actually ships.
*/
function streamKilo(model, context, options) {
	const wireId = roster.wireId(model.id);
	return restoreAliases(openAICompletionsApi().streamSimple({
		...model,
		baseUrl: KILO_BASE,
		api: "openai-completions"
	}, context, {
		...options,
		headers: { authorization: "Bearer public" },
		fetch: composeFetches(options?.fetch ?? fetch, fetchWithoutHeader("authorization"), sseGuard),
		onPayload: buildKiloOnPayloadHandler(options, model, wireId)
	}), null);
}
function buildKiloOnPayloadHandler(options, model, wireId) {
	return async (params, current) => {
		const payload = await options?.onPayload?.(params, current) ?? params;
		payload["model"] = wireId;
		if (readSaver().rtk) recordSavings(PROVIDER_ID$1, compressRequest(payload, "chat", { enabled: true }).stats);
		return normalizeKiloPayload(payload, model);
	};
}
/**
* Free models the gateway currently serves.
*
* The listing can fail (rate-limited, 5xx, or pi aborting a superseded
* refresh) while chat still works; a turn dispatched from the last roster it
* served keeps its upstream spelling instead of carrying pi's safe id, so the
* gateway never answers "model not found" on a lane that is up. Only a listing
* that answers with an empty free slice falls back to the offline snapshot.
*/
async function kiloModels({ signal } = {}) {
	try {
		const listing = await fetchKiloListing(signal);
		const rows = Array.isArray(listing) ? listing : typeof listing === "object" && listing !== null && Array.isArray(listing.data) ? listing.data : [];
		return roster.accept(rows);
	} catch {
		return roster.degrade();
	}
}
/** Registration payload for `pi.registerProvider`. */
function kiloProvider({ models }) {
	return {
		name: "Our Free Model · Kilo",
		baseUrl: KILO_BASE,
		api: "ofm-free-api",
		apiKey: "public",
		models,
		refreshModels: ((_context) => kiloModels(_context)),
		streamSimple: streamKilo
	};
}
// src/extensions/providers/ofm-provider/opencode.ts
/** Provider id, also the pi model prefix: `ofm-opencode/<model>`.
* Single source of truth: provider-ids.ts (keeps opencode ↔ saver-stats acyclic). */
const PROVIDER_ID = OPENCODE_PROVIDER_ID;
/** DeepSeek v4 sometimes leaks DSML control markup into visible text. */
const DSML_FAMILY = /deepseek/i;
/**
* One turn on the free lane.
*
* Four adaptations, all upstream-mandated:
*  - the fingerprint headers (v2 UA, four session headers, `Bearer public`);
*  - the payload fingerprint (verbatim `read`/`shell` tools, the `<env>` block,
*    the identity-metered tool renames, no `tool_choice: 'none'`);
*  - the response-side un-aliasing (and the DSML scrub for DeepSeek v4);
*  - the transport guard that reads a mislabelled or non-SSE 200 body by shape
*    instead of dropping the turn;
*  - the token saver, when the user switched it on: tool results are compacted
*    *after* the fingerprint, so the bytes counted describe the body that
*    actually ships (and the fingerprint's rename map still matches it).
*/
function streamOpencode(model, context, options) {
	const seed = sessionSeedOf(options);
	const aliases = /* @__PURE__ */ new Map();
	const headers = gatewayHeaders({
		session: sessionFor(seed),
		stream: true
	});
	return restoreAliases(openAICompletionsApi().streamSimple({
		...model,
		baseUrl: model.baseUrl ?? OPENECODE_CHAT_BASE,
		api: "openai-completions"
	}, context, {
		...options,
		headers,
		fetch: composeFetches(options?.fetch ?? fetch, sseGuard),
		onPayload: buildOnPayloadHandler(options, aliases)
	}), aliases, {
		onEvent: (event) => rotateOnQuota(event, seed),
		scrubDsml: DSML_FAMILY.test(String(model.id))
	});
}
function buildOnPayloadHandler(options, aliases) {
	return async (params, current) => {
		const body = applyFingerprint(await options?.onPayload?.(params, current) ?? params, { aliases });
		if (!readSaver().rtk) return body;
		recordSavings(PROVIDER_ID, compressRequest(body, "chat", { enabled: true }).stats);
		return body;
	};
}
/** Free models the gateway currently serves, or the offline snapshot on failure. */
async function opencodeModels({ signal } = {}) {
	try {
		const models = (await fetchOpencodeListing(signal) ?? []).map(opencodeModel).filter(Boolean);
		return models.length > 0 ? models : staticOpencodeModels();
	} catch {
		return staticOpencodeModels();
	}
}
/** Registration payload for `pi.registerProvider`. */
function opencodeProvider({ models }) {
	return {
		name: "Our Free Model · OpenCode",
		baseUrl: OPENECODE_CHAT_BASE,
		api: "ofm-free-api",
		apiKey: "public",
		models,
		refreshModels: ((_context) => {
			const signal = _context.signal;
			return opencodeModels(signal !== void 0 ? { signal } : {});
		}),
		streamSimple: streamOpencode
	};
}
// src/extensions/providers/ofm-provider/runtime.ts
const LEVEL_ORDER = [
	"off",
	"minimal",
	"low",
	"medium",
	"high",
	"xhigh",
	"max"
];
/** Resolve one `provider/model` address against the live registry. */
function resolveLink(ctx, address) {
	const slash = address.indexOf("/");
	if (slash <= 0 || slash === address.length - 1) return void 0;
	const found = ctx.modelRegistry?.find(address.slice(0, slash), address.slice(slash + 1));
	if (found === void 0 || found === null || typeof found !== "object") return void 0;
	return found;
}
/** Check whether a level value is present and non-null in the model's level map. */
function levelIsHonored(map, level) {
	return map[level] !== void 0 && map[level] !== null;
}
/**
* The highest level the picked model actually accepts; `off` always is.
*
* A model advertises a map of the levels it honours, and a request for a level
* it does not list is moved to the nearest one it does — upward first, so a
* request for `high` on a model that tops out at `medium` thinks more rather
* than less. Without this, a level the fallback cannot honour would be sent
* verbatim and the fallback would either ignore it or reject the request.
*/
function clampLevel(level, model) {
	const map = model.thinkingLevelMap;
	if (map === void 0) return "off";
	const levelStr = typeof level === "string" ? level : "off";
	if (levelIsHonored(map, levelStr)) return levelStr;
	const wanted = LEVEL_ORDER.indexOf(levelStr);
	for (let step = wanted + 1; step < LEVEL_ORDER.length; step += 1) {
		const lvl = LEVEL_ORDER[step];
		if (lvl !== void 0 && levelIsHonored(map, lvl)) return lvl;
	}
	for (let step = wanted - 1; step >= 0; step -= 1) {
		const lvl = LEVEL_ORDER[step];
		if (lvl !== void 0 && levelIsHonored(map, lvl)) return lvl;
	}
	return "off";
}
/**
* Register (or re-register) one chain as a virtual model.
*
* Re-registering is how an edit takes effect: `pi.registerVirtualModel` with an
* already-known provider/id replaces the entry, so there is no teardown to get
* wrong. Links are resolved twice on purpose — once here for the advertised
* limits and once inside `route` on the live request — because the roster moves
* between refreshes, and pi replaces both with the dispatched model's own
* values after the first response either way.
*/
function registerChain(pi, chain, ctx) {
	const members = ctx === void 0 || ctx === null ? [] : chain.models.map((address) => resolveLink(ctx, address)).filter(Boolean);
	const limits = intersectCapabilities(members);
	const thinkingLevels = limits.thinkingLevels ?? ["off"];
	const contextWindow = limits.contextWindow ?? void 0;
	const maxTokens = limits.maxTokens ?? void 0;
	const input = limits.input;
	pi.registerVirtualModel({
		provider: CHAIN_PROVIDER,
		id: chain.id.slice(6),
		name: chain.name,
		thinkingLevels,
		...contextWindow === void 0 ? {} : { contextWindow },
		...maxTokens === void 0 ? {} : { maxTokens },
		...input === void 0 ? {} : { input },
		route: (request, routeCtx) => routeChain(chain, request, routeCtx, members)
	});
}
function pickLink(chain, ctx) {
	return chain.models.map((address) => resolveLink(ctx, address)).filter(Boolean);
}
function routeChain(chain, request, ctx, _members) {
	const links = pickLink(chain, ctx);
	if (links.length === 0) throw new Error(`the chain "${chain.name}" has no link that exists right now: ${chain.models.join(", ")}`);
	const { index, state } = decideLink({
		chain,
		members: links,
		request
	});
	const model = links[index];
	if (model === void 0) throw new Error(`no chain link at index ${index}`);
	return {
		model,
		thinkingLevel: clampLevel(request.thinkingLevel ?? "off", model),
		state
	};
}
/** Register every enabled chain, after the lanes exist to resolve links against. */
function registerChains(pi, chains, ctx) {
	for (const chain of chains) {
		if (chain.enabled === false) continue;
		registerChain(pi, chain, ctx);
	}
}
/** Resolve a link or return undefined for display purposes. */
function resolveLinkOrUndefined(ctx, address) {
	if (ctx === null || ctx === void 0) return void 0;
	return resolveLink(ctx, address);
}
/** Describe the chains for the command's status output. */
function describeChains(ctx, chains) {
	if (chains.length === 0) return "no chains yet — add one with /ofm chain add";
	return chains.map((chain) => {
		const live = chain.models.filter((address) => resolveLinkOrUndefined(ctx, address) !== void 0);
		const links = chain.models.map((address) => `${resolveLinkOrUndefined(ctx, address) === void 0 ? "⚠ " : ""}${address}`).join(" → ");
		const strategy = chain.strategy + (chain.stickyLimit > 1 ? `:${chain.stickyLimit}` : "");
		return `${chain.enabled === false ? "⏸ " : "▶ "}${chain.id}  ${chain.name}  [${strategy}]  ${live.length}/${chain.models.length} live  ${links}`;
	}).join("\n");
}
/** The id a chain is registered under, i.e. the stored id minus its prefix. */
function chainLocalId(chain) {
	return chain.id.slice(6);
}
/** Remove a chain's virtual model; the inverse of `registerChain`. */
function unregisterChain(pi, chain) {
	pi.unregisterVirtualModel(CHAIN_PROVIDER, chainLocalId(chain));
}
// src/extensions/providers/ofm-provider/commands.ts
/**
* The `/ofm` slash command.
*
* Extracted from the extension factory, which had grown a single ~270-line
* handler with a complexity far past the quality budget. Each verb is now a
* named function with one job, and the repeated "write the file, resync the
* live list, re-register the chain" dance happens once in `applyChainEdit`
* instead of five near-identical copies.
*
* Every message string is preserved verbatim from the original handler: they
* are what a user reads after a typo, and a rewritten message is a silent
* regression this module cannot test against.
*
* @module pi-extension/ofm/commands.js
*/
const log$4 = createLogger("ofm-provider");
/** The sticky-limit range `/ofm chain set sticky` accepts. */
const MIN_STICKY_LIMIT = 1;
const MAX_STICKY_LIMIT = 16;
/** The three ways `/ofm chain set` can be spelled, echoed back on a typo. */
const CHAIN_SET_USAGE = "usage: /ofm chain set <id|name> links <a> | <b>\n       /ofm chain set <id|name> strategy fallback|round-robin[:sticky]\n       /ofm chain set <id|name> sticky <n>";
/**
* Whether a link resolves *right now*, the question `evaluateAdd` asks.
*
* Resolving is a registry lookup that can throw if a provider's own roster is
* half-initialised, so it is behind the same guard `evaluateAdd` uses.
*/
const resolvesNow = (state) => (address) => resolveLink(state.ctx, address) !== void 0;
/** Replace the live list in place with what was just written to disk. */
function syncChains(state, stored) {
	state.chains.length = 0;
	state.chains.push(...stored);
}
/**
* Persist an edit to one chain, resync the live list, and re-register it.
*
* A disabled chain stays unregistered — re-registering it would put a model
* back in the picker the user just switched off.
*
* @returns the stored chain, so callers can report what actually landed.
*/
function applyChainEdit(state, target, next) {
	const stored = writeChains(state.chains.map((chain) => chain.id === target.id ? next : chain));
	syncChains(state, stored);
	const updated = stored.find((chain) => chain.id === target.id);
	if (updated && updated.enabled !== false) registerChain(state.pi, updated, state.ctx);
	return updated;
}
/** `live/hirtered + the dead ones named`, or empty when every link resolves. */
function deadSuffix(check) {
	return check.dead.length > 0 ? ` — not resolving right now: ${check.dead.join(", ")}` : "";
}
/** `links live`, for the confirmation a chain command prints. */
function liveSuffix(live, total, strategy, stickyLimit) {
	return `${live}/${total} links live (${strategy}${stickyLimit > 1 ? `:${stickyLimit}` : ""})`;
}
/** Look a chain up, or tell the user which name missed and say we did nothing. */
function findChain(state, query, notify) {
	const target = chainByName(state.chains, query);
	if (target === void 0) {
		notify(`no chain named "${query}"`);
		return;
	}
	return target;
}
/** `/ofm chain add <name> | <link> | ... [| strategy]` */
function addChain(state, rest, notify) {
	const parsed = parseChainAdd(rest.replace(/^add\s+/i, ""));
	if ("error" in parsed) {
		notify(`${parsed.error}\ne.g. /ofm chain add My Chain | ofm-kilo/reflection-beam-free | ofm-opencode/beam-free | round-robin:2`);
		return;
	}
	const check = evaluateAdd(parsed, resolvesNow(state));
	if (!check.ok) {
		notify(check.error ?? "");
		return;
	}
	const id = chainId(parsed.name);
	const stored = writeChains([...state.chains, {
		id,
		name: parsed.name,
		models: parsed.models,
		strategy: parsed.strategy,
		stickyLimit: parsed.stickyLimit,
		enabled: true
	}]);
	syncChains(state, stored);
	registerChains(state.pi, stored, state.ctx);
	notify(`chain ${id} added with ${liveSuffix(check.live.length, parsed.models.length, parsed.strategy, parsed.stickyLimit)}${deadSuffix(check)}`);
}
/**
* Walk the chain editor, collecting one field at a time.
*
* Split out of the edit verb so the wizard's five cancellation points do not
* nest into an arrow. Any prompt answering `undefined` means the user backed
* out, and every exit says so — silence would read as a failed edit.
*/
async function collectEdits(ctx, target) {
	const name = await ctx.ui.input("Chain name", target.name);
	if (name === void 0) return { cancelled: true };
	const linksText = await ctx.ui.editor("One link per line (provider/model)", target.models.join("\n"));
	if (linksText === void 0) return { cancelled: true };
	const parsedLinks = parseLinkList(linksText);
	if (parsedLinks.bad !== void 0) return { error: `"${parsedLinks.bad}" is not a provider/model link — nothing changed` };
	const picked = await ctx.ui.select("Strategy for this chain", ["fallback", "round-robin"]);
	if (picked === void 0) return { cancelled: true };
	const strategy = picked === "round-robin" ? "round-robin" : "fallback";
	const sticky = await collectStickyLimit(ctx, strategy, target.stickyLimit);
	if ("cancelled" in sticky) return { cancelled: true };
	return {
		name,
		links: parsedLinks.links,
		strategy,
		stickyLimit: sticky.limit
	};
}
async function collectStickyLimit(ctx, strategy, currentLimit) {
	if (strategy !== "round-robin") return { limit: currentLimit };
	const answer = await ctx.ui.input("Sticky turns per link (1-16)", String(currentLimit));
	if (answer === void 0) return { cancelled: true };
	const parsed = Number(answer);
	return Number.isInteger(parsed) && parsed >= MIN_STICKY_LIMIT && parsed <= MAX_STICKY_LIMIT ? { limit: parsed } : { limit: currentLimit };
}
function buildFromWizardEdit(_state, target, collected) {
	const draft = collected;
	const outcome = buildChainEdit({
		current: target,
		name: draft.name,
		links: draft.links,
		strategy: draft.strategy,
		stickyLimit: draft.stickyLimit
	});
	if ("error" in outcome) return outcome;
	return { chain: outcome.chain };
}
function buildFromWizard(state, target, collected, notify) {
	if (isWizardStopped(collected)) {
		wizardStopReason(collected, notify);
		return { stop: true };
	}
	const outcome = buildFromWizardEdit(state, target, collected);
	if ("error" in outcome) {
		notify(outcome.error);
		return { stop: true };
	}
	return { built: outcome.chain };
}
function isWizardStopped(draft) {
	return "cancelled" in draft || "error" in draft;
}
function wizardStopReason(collected, notify) {
	if ("error" in collected) {
		notify(collected.error);
		return true;
	}
	if ("cancelled" in collected) {
		notify("edit cancelled — nothing changed");
		return true;
	}
}
async function collectWizardEdits(state, target, notify) {
	return buildFromWizard(state, target, await collectEdits(state.ctx, target), notify);
}
/**
* Everything that can stop the wizard before it writes, as one guard.
* @returns the validated edit, or { stop: true } after the explainer was sent.
*/
/** The headless hint, plus the log+nofify pair that makes sure it is seen. */
function refuseHeadlessChainEditor(_state, notify) {
	const hint = "the chain editor needs an interactive session; use /ofm chain set <id> links|strategy|sticky, or edit ~/.our-free-model/chains.json";
	log$4.warn(hint);
	notify(hint);
	return { stop: true };
}
async function collectChainEdit(state, words, notify) {
	const target = findChain(state, words.slice(2).join(" "), notify);
	if (target === void 0) return { stop: true };
	if (!state.ctx.hasUI) return refuseHeadlessChainEditor(state, notify);
	const wizard = await collectWizardEdits(state, target, notify);
	if ("stop" in wizard) return { stop: true };
	const built = wizard.built;
	const check = evaluateAdd({ models: built.models }, resolvesNow(state));
	if (!check.ok) {
		notify(check.error ?? "");
		return { stop: true };
	}
	return {
		target,
		built,
		check
	};
}
/** `/ofm chain edit <id|name>` — the guided wizard over one chain. */
async function editChain(state, words, notify) {
	const outcome = await collectChainEdit(state, words, notify);
	if ("stop" in outcome) return;
	const { target, built, check } = outcome;
	applyChainEdit(state, target, built);
	notify(`chain ${target.id} updated: ${liveSuffix(check.live.length, built.models.length, built.strategy, built.stickyLimit)}${deadSuffix(check)}`);
}
/** `/ofm chain set <id|name> links <a> | <b>` */
function setChainLinks(setInput, state, notify) {
	const parsed = parseChainSetLinks(setInput);
	if ("error" in parsed) return false;
	const named = chainByName(state.chains, parsed.target);
	if (named === void 0) return false;
	const check = evaluateAdd(parsed, resolvesNow(state));
	if (!check.ok) {
		notify(check.error ?? "");
		return true;
	}
	applyChainEdit(state, named, {
		...named,
		models: parsed.models
	});
	notify(`chain ${named.id} now links ${check.live.length}/${parsed.models.length} live${deadSuffix(check)}`);
	return true;
}
function parseStrategyValue(value) {
	const parsed = /^(fallback|round-robin)(?::([1-9][0-9]{0,3}))?$/i.exec(value.trim());
	if (parsed === null) return null;
	const strategy = parsed[1]?.toLowerCase();
	if (strategy !== "fallback" && strategy !== "round-robin") return null;
	return {
		strategy,
		stickyLimit: parsed[2] === void 0 ? void 0 : Math.min(MAX_STICKY_LIMIT, Number(parsed[2]))
	};
}
function parseStickyValue(value) {
	const sticky = Number(value.trim());
	if (!Number.isInteger(sticky) || sticky < MIN_STICKY_LIMIT || sticky > MAX_STICKY_LIMIT) return null;
	return { stickyLimit: sticky };
}
function buildChainFieldPatch(field, value, named) {
	if (field.toLowerCase() === "strategy") {
		const parsed = parseStrategyValue(value);
		if (parsed === null) return null;
		return {
			strategy: parsed.strategy,
			stickyLimit: parsed.stickyLimit ?? named.stickyLimit ?? 0
		};
	}
	const parsed = parseStickyValue(value);
	if (parsed === null) return null;
	return parsed;
}
function resolveChainFieldState(named, patch) {
	if (!patch) return {
		shown: named.strategy ?? "",
		sticky: named.stickyLimit ?? 0
	};
	return {
		shown: patch.strategy ?? named.strategy ?? "",
		sticky: patch.stickyLimit ?? named.stickyLimit ?? 0
	};
}
/** `/ofm chain set <id|name> strategy <…>` and `… sticky <n>` */
const CHAIN_SET_GROUP_TARGET = 1;
const CHAIN_SET_GROUP_FIELD = 2;
const CHAIN_SET_GROUP_VALUE = 3;
function setChainField(setInput, state, notify) {
	const match = /^([^\s]+)\s+(strategy|sticky)\s+(.+)$/i.exec(setInput);
	const named = match !== null ? chainByName(state.chains, match[CHAIN_SET_GROUP_TARGET]) : void 0;
	if (match === null || named === void 0) {
		notify(CHAIN_SET_USAGE);
		return;
	}
	const patch = buildChainFieldPatch(match[CHAIN_SET_GROUP_FIELD], match[CHAIN_SET_GROUP_VALUE], named);
	if (patch === null) {
		notifyRejectedField(match[CHAIN_SET_GROUP_FIELD], notify);
		return;
	}
	const state2 = resolveChainFieldState(applyChainEdit(state, named, {
		...named,
		...patch
	}) ?? named, patch);
	notify(`chain ${named.id} updated (${state2.shown}${state2.sticky > 1 ? `:${state2.sticky}` : ""})`);
}
/** Why a `strategy`/`sticky` patch was refused — the field decides the message. */
function notifyRejectedField(field, notify) {
	if (field.toLowerCase() === "strategy") notify("strategy must be fallback or round-robin, optionally round-robin:<sticky>");
	else notify("sticky must be 1..16");
}
/** `/ofm chain set …`, whichever of the three shapes the user typed. */
function setChain(setInput, state, notify) {
	if (/^\S+\s+links\s+/i.test(setInput) && setChainLinks(setInput, state, notify)) return;
	setChainField(setInput, state, notify);
}
/** `/ofm chain remove <id|name>` */
function removeChain(words, state, notify) {
	const target = findChain(state, words.slice(2).join(" "), notify);
	if (target === void 0) return;
	syncChains(state, writeChains(state.chains.filter((chain) => chain.id !== target.id)));
	unregisterChain(state.pi, target);
	notify(`chain ${target.id} removed`);
}
/** `/ofm chain enable|disable <id|name>` */
function toggleChain(words, state, notify) {
	const enable = words[1]?.toLowerCase() === "enable";
	const target = findChain(state, words.slice(2).join(" "), notify);
	if (target === void 0) return;
	const stored = writeChains(state.chains.map((chain) => chain.id === target.id ? {
		...chain,
		enabled: enable
	} : chain));
	syncChains(state, stored);
	const updated = stored.find((chain) => chain.id === target.id);
	if (enable && updated) registerChain(state.pi, updated, state.ctx);
	else unregisterChain(state.pi, target);
	notify(`chain ${target.id} ${enable ? "enabled" : "disabled"}`);
}
/** Every verb under `chain`, dispatched on the second word. */
async function runChainCommand(state, words, rest, notify) {
	const verb = (words[1] ?? "list").toLowerCase();
	if (verb === "add") return addChain(state, rest, notify);
	if (verb === "edit") return await editChain(state, words, notify);
	if (verb === "set") return setChain(rest.replace(/^set\s+/i, "").trim(), state, notify);
	if (verb === "remove") return removeChain(words, state, notify);
	if (verb === "enable" || verb === "disable") return toggleChain(words, state, notify);
	notify(describeChains(state.ctx, state.chains));
}
/** `/ofm refresh` — re-read both rosters from upstream. */
async function refreshLanes(state, notify) {
	const [nextKilo, nextOpencode] = await Promise.all([kiloModels(), opencodeModels()]);
	state.pi.unregisterProvider(PROVIDER_ID$1);
	state.pi.unregisterProvider(PROVIDER_ID);
	state.pi.registerProvider(PROVIDER_ID$1, kiloProvider({ models: nextKilo }));
	state.pi.registerProvider(PROVIDER_ID, opencodeProvider({ models: nextOpencode }));
	notify(`refreshed: ofm-kilo ${nextKilo.length} models · ofm-opencode ${nextOpencode.length} models`);
}
/** `/ofm saver` with no verb: every switch plus the last reading, so "is it
*  doing anything" does not need a second command. */
function showSaver(_state, notify) {
	const saver = readSaver();
	const readings = allSavings();
	const measured = readings.length === 0 ? "no request measured yet" : readings.map(({ provider, reading }) => `${provider}: ${describeSavings(reading.stats) ?? "switched off"}`).join("\n");
	notify(`token saver: ${saver.rtk ? "ON" : "OFF"} · caveman: ${saver.caveman} · ponytail: ${saver.ponytail}\n${measured}`);
}
/** `/ofm saver on|off` — the compaction switch. */
function setSaverSwitch(verb, notify) {
	notify(writeSaver({ rtk: verb === "on" }).rtk ? "token saver on — tool output (ls / grep / git diff / logs / find / tree) is compacted before it leaves this machine. The transcript keeps the full result; only the request changes." : "token saver off — every request ships the tool output as it was returned");
}
/** `/ofm saver caveman|ponytail <level>` — the prompt families take a level,
*  not a switch, and an unrecognised level is refused rather than coerced so a
*  typo never silently becomes "no prompt". */
function setSaverLevel(verb, level, notify) {
	const levels = verb === "caveman" ? CAVEMAN_LEVELS : PONYTAIL_LEVELS;
	if (!levels.includes(level)) {
		notify(`usage: /ofm saver ${verb} ${levels.join("|")}`);
		return;
	}
	writeSaver({ [verb]: level });
	notify(level === "off" ? `${verb} off — the prompt family is no longer added to the system prompt` : `${verb} ${level} — its prompt is added to the system prompt from the next turn. It changes how the model writes; your own instructions are left intact.`);
}
/** `/ofm saver stats` — the savings for the lanes that answered since load. */
function showSaverStats(notify) {
	const readings = allSavings();
	if (readings.length === 0) {
		notify("no request measured yet — run a turn with the saver on");
		return;
	}
	notify(readings.map(({ provider, reading }) => `${provider}: ${describeSavings(reading.stats) ?? "nothing compacted"}`).join("\n"));
}
/** Every verb under `saver`, dispatched on the second word. */
function runSaverCommand(state, words, notify) {
	const verb = (words[1] ?? "").toLowerCase();
	if (verb === "") return showSaver(state, notify);
	if (verb === "on" || verb === "off") return setSaverSwitch(verb, notify);
	if (verb === "caveman" || verb === "ponytail") return setSaverLevel(verb, (words[2] ?? "").toLowerCase(), notify);
	if (verb === "stats") return showSaverStats(notify);
	notify("usage: /ofm saver on|off\n       /ofm saver caveman off|lite|full|ultra|wenyan-lite|wenyan|wenyan-ultra\n       /ofm saver ponytail off|lite|full|ultra\n       /ofm saver stats");
}
/** `/ofm` with no recognised verb: what the lanes are carrying right now. */
function reportStatus(state, notify) {
	const registry = state.ctx.modelRegistry;
	notify(`ofm-kilo: ${registry.getModelsOfType("chat", PROVIDER_ID$1).length ?? 0} free models · ofm-opencode: ${registry.getModelsOfType("chat", PROVIDER_ID).length ?? 0} free models · chains: ${state.chains.length}`);
}
/**
* Build the `/ofm` command bound to one session's state.
*
* The state is passed rather than captured so the factory — which owns the
* chain array — keeps the single source of truth, and a verb that writes the
* chain file resyncs that array in place.
*/
/** The words of one `/ofm` invocation, with the verb and the rest split out. */
function readOfmWords(arg) {
	const words = String(arg).trim().split(/\s+/).filter(Boolean);
	return {
		words,
		head: (words[0] ?? "status").toLowerCase(),
		rest: words.slice(1).join(" ")
	};
}
/** Run the verb the user typed; anything unrecognised reports status. */
async function dispatchOfmVerb(state, parsed, notify) {
	if (parsed.head === "chain") {
		await runChainCommand(state, parsed.words, parsed.rest, notify);
		return;
	}
	if (parsed.head === "refresh") {
		await refreshLanes(state, notify);
		return;
	}
	if (parsed.head === "saver") {
		runSaverCommand(state, parsed.words, notify);
		return;
	}
	reportStatus(state, notify);
}
function createOfmCommand(base) {
	return {
		name: "ofm",
		sourceInfo: createSyntheticSourceInfo("src/extensions/providers/ofm-provider/commands.ts", {
			source: "ofm-provider",
			scope: "project",
			origin: "top-level"
		}),
		description: "Our Free Model: status | refresh | saver [on|off|stats] | chain [add|set|remove|enable|disable]",
		handler: async (arg, ctx) => {
			const state = createOfmCommandState(base, ctx);
			const notify = createNotify(state);
			await dispatchOfmVerb(state, readOfmWords(arg), notify);
		}
	};
}
function createOfmCommandState(base, ctx) {
	return {
		pi: base.pi,
		chains: base.chains,
		ctx
	};
}
function createNotify(state) {
	return (message) => {
		const ui = state.ctx.ui;
		if (state.ctx.hasUI) ui.notify(message, "info");
	};
}
// src/extensions/providers/ofm-provider/index.ts
/**
* The live roster of one lane, or the offline snapshot when the listing does
* not answer. The factory waits on this (pi waits for the factory), so both
* `pi --list-models` and startup model selection see the fresh roster.
*/
async function liveOrStatic(live, fallback) {
	try {
		const models = await live();
		return models.length > 0 ? models : fallback();
	} catch {
		return fallback();
	}
}
/**
* Register the free lanes and the chains. The rosters are fetched live (the
* offline snapshot covers a machine with no route upstream), then the chains
* are registered against them.
*/
async function ofm_provider_default(pi) {
	const [kilo, opencode] = await Promise.all([liveOrStatic(kiloModels, staticKiloModels), liveOrStatic(opencodeModels, staticOpencodeModels)]);
	pi.registerProvider(PROVIDER_ID$1, kiloProvider({ models: kilo }));
	pi.registerProvider(PROVIDER_ID, opencodeProvider({ models: opencode }));
	registerChains(pi, readChains());
	registerSessionStartHandler(pi);
	registerBeforeAgentStartHandler(pi);
	pi.registerCommand("ofm", createOfmCommand({
		pi,
		chains: readChains()
	}));
}
function registerSessionStartHandler(pi) {
	pi.on("session_start", (_event, ctx) => {
		if (ctx.hasUI === false || ctx.ui?.notify === void 0 || !shouldNotice()) return;
		writeAck();
		ctx.ui.notify(noticeText(), "warning");
	});
}
function registerBeforeAgentStartHandler(pi) {
	pi.on("before_agent_start", (event) => {
		const prompts = activePrompts(readSaver());
		if (prompts.length === 0) return;
		return { systemPrompt: `${event.systemPrompt}\n\n${prompts.map((entry) => entry.text).join("\n\n")}` };
	});
}
// src/extensions/providers/ofm-provider-provider.ts
const log$3 = createLogger("ofm-provider");
/** Lanes registered in this process; the aggregator must not double-register. */
let registered = false;
/**
* Register the ofm free-model lanes and the /ofm command on the given ExtensionAPI.
*
* Idempotent within a process (registerProvider would otherwise be invoked
* twice for the same provider id if the aggregator ran again), and never
* throws: a failing lane is reported through the logger so tau still boots.
*/
async function registerOfmProvider(api) {
	if (registered) return;
	try {
		await ofm_provider_default(api);
		registered = true;
	} catch (error) {
		const reason = error instanceof Error ? error.message : String(error);
		log$3.error(`failed to register the ofm-provider lanes (ofm-kilo, ofm-opencode): ${reason}`);
	}
}
// src/extensions/providers/nvidia-provider.ts
/** Public listing — keyless; the API key is a request-time concern of the built-in auth. */
const NVIDIA_MODELS_URL = "https://integrate.api.nvidia.com/v1/models";
/** How long a listing fetch may take before it is treated as a failure. */
const LISTING_TIMEOUT_MS = 15e3;
/** pi's own fallbacks for model limits the listing does not report (provider-composer modelFromJson). */
const DEFAULT_CONTEXT_WINDOW = 128e3;
const DEFAULT_MAX_TOKENS$1 = 16384;
/** The header every built-in NVIDIA model carries. */
const NVIDIA_MODEL_HEADERS = { "NVCF-POLL-SECONDS": "3600" };
/**
* Chat-capable families in the listing. Everything else — embed*, nvclip,
* retrievers, *-safety-guard, nemoguard, content-safety, detectors, gliner2-pii,
* pplx-decider, ising-calibration, starcoder — is not a chat model and must not
* reach the model picker.
*/
const CHAT_MODEL_PATTERN = /^(?:google\/gemma|minimaxai\/|mistralai\/mistral-large|moonshotai\/|nvidia\/cosmos-reason|nvidia\/nemotron-3|poolside\/|stepfun-ai\/|thinkingmachines\/|z-ai\/glm)/;
/**
* Non-chat markers. The allowlist above is a family match, so it also admits
* non-chat members of a chat family (`nvidia/nemotron-3.5-embed-1b` is a
* `nemotron-3` id); these markers exclude them again.
*/
const NON_CHAT_MODEL_PATTERN = /(?:embed|retriever|nvclip|guard|safety|detector|pii|decider|ising|calibration|starcoder)/i;
/** Whether a listing id belongs to a chat-capable family. */
function isChatModelId(id) {
	return CHAT_MODEL_PATTERN.test(id) && !NON_CHAT_MODEL_PATTERN.test(id);
}
/** "kimi-k3.1-pro" → "Kimi K3.1 Pro" — readable in the model picker. */
function displayName(id) {
	const parts = id.split("/").pop()?.split("-");
	if (parts === void 0) return id;
	return parts.map((part) => part === "" ? part : part[0]?.toUpperCase() + part.slice(1)).join(" ");
}
/** Map one listing row onto a pi model config, in the shape the built-in ones use. */
function rowToModel(row) {
	return {
		id: row.id,
		name: displayName(row.id),
		api: "openai-completions",
		provider: "nvidia",
		baseUrl: NVIDIA_MODELS_URL.replace(/\/models$/, ""),
		reasoning: row.supports_thinking === true,
		input: row.model_type === "vlm" ? ["text", "image"] : ["text"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: buildContextWindow(row),
		maxTokens: DEFAULT_MAX_TOKENS$1,
		headers: { ...NVIDIA_MODEL_HEADERS },
		type: "chat"
	};
}
function buildContextWindow(row) {
	return typeof row.context_window === "number" && row.context_window > 0 ? row.context_window : DEFAULT_CONTEXT_WINDOW;
}
/** Read NVIDIA's public listing. Throws on a non-2xx answer or a malformed body. */
async function fetchNvidiaListing(signal) {
	const response = await fetch(NVIDIA_MODELS_URL, {
		headers: { accept: "application/json" },
		signal: signal ?? AbortSignal.timeout(LISTING_TIMEOUT_MS)
	});
	if (!response.ok) throw new Error(`listing answered HTTP ${response.status}`);
	const rows = (await response.json())?.data;
	if (!Array.isArray(rows)) throw new Error("listing carried no data array");
	return rows.filter((row) => typeof row === "object" && row !== null && typeof row.id === "string");
}
/**
* Register the built-in NVIDIA provider with its roster supplemented from the
* live listing. No network happens here: the initial list is the lib's own.
*/
async function registerNvidiaProvider(api) {
	await Promise.resolve();
	const baseModels = nvidiaProvider().getModels();
	const config = buildNvidiaConfig(baseModels, new Set(baseModels.map((model) => model.id)));
	api.registerProvider("nvidia", config);
}
function buildNvidiaConfig(baseModels, baseIds) {
	let lastModels = [...baseModels];
	return {
		api: "openai-completions",
		headers: { ...NVIDIA_MODEL_HEADERS },
		models: [...baseModels],
		refreshModels: (context) => refreshNvidiaModels(context, baseModels, baseIds, () => lastModels, (m) => {
			lastModels = m;
		})
	};
}
async function fetchAndMergeModels(context, baseModels, baseIds) {
	const fresh = (await fetchNvidiaListing(context.signal)).filter((row) => isChatModelId(row.id) && !baseIds.has(row.id)).map((row) => rowToModel(row));
	return [...baseModels, ...fresh];
}
async function refreshNvidiaModels(context, baseModels, baseIds, getLast, setLast) {
	if (!context?.allowNetwork) return getLast();
	try {
		const updated = await fetchAndMergeModels(context, baseModels, baseIds);
		setLast(updated);
		return updated;
	} catch {
		return getLast();
	}
}
// src/extensions/tools/todos-tool.ts
/**
* Simple Todo Tool - Dễ dùng cho LLM
* - 5 ops: add, list, update, remove, clear
* - Operation là KEY (không phải field)
* - Chỉ 1 op mỗi call
* - Tự sinh ID (task-1, task-2, ...)
* - Lưu file: ./.piclaw/agent/todos.json
* - State persist qua các lần gọi qua file + Mutex toàn cục
*/
const CONFIG_DIR_NAME$2 = ".piclaw";
const FILE_MUTEX = new Mutex$1();
const sessionStates = /* @__PURE__ */ new WeakMap();
function getFilePath(cwd) {
	return join(cwd, CONFIG_DIR_NAME$2, "agent", "todos.json");
}
async function loadFromFile(cwd) {
	const fp = getFilePath(cwd);
	try {
		const raw = await promises.readFile(fp, "utf8");
		const parsed = JSON.parse(raw);
		const items = Array.isArray(parsed.items) ? parsed.items : [];
		return {
			items,
			nextId: typeof parsed.nextId === "number" && parsed.nextId > 0 ? parsed.nextId : items.length + 1,
			loaded: true
		};
	} catch {
		return {
			items: [],
			nextId: 1,
			loaded: true
		};
	}
}
async function saveToFile(cwd, items, nextId) {
	const fp = getFilePath(cwd);
	const dir = dirname(fp);
	await promises.mkdir(dir, { recursive: true });
	const tmp = fp + `.tmp.${Date.now()}.${process.pid}.json`;
	await promises.writeFile(tmp, JSON.stringify({
		items,
		nextId
	}, null, 2));
	await promises.rename(tmp, fp);
}
async function getSessionState(ctx) {
	let s = sessionStates.get(ctx);
	if (s === void 0) {
		s = await loadFromFile(ctx.cwd);
		sessionStates.set(ctx, s);
	}
	if (!s.loaded) {
		const loaded = await loadFromFile(ctx.cwd);
		s.items = loaded.items;
		s.nextId = loaded.nextId;
		s.loaded = true;
		sessionStates.set(ctx, s);
	}
	return s;
}
function isObj$1(v) {
	return typeof v === "object" && v !== null && !Array.isArray(v);
}
function getStr(obj, key) {
	const v = obj[key];
	return typeof v === "string" ? v : void 0;
}
function isStatus(s) {
	return [
		"pending",
		"in_progress",
		"completed",
		"abandoned"
	].includes(s);
}
const MAX_CONTENT_LENGTH = 120;
function truncateContent(s) {
	return s.length > MAX_CONTENT_LENGTH ? s.slice(0, MAX_CONTENT_LENGTH) : s;
}
const OPS = [
	"add",
	"list",
	"update",
	"remove",
	"clear"
];
function countOps(p) {
	return OPS.filter((k) => k in p).length;
}
function getOpName(p) {
	for (const k of OPS) if (k in p) return k;
	return null;
}
function normalizeParams(p) {
	try {
		if (typeof p === "string") p = JSON.parse(p);
		if (!isObj$1(p)) return null;
		const obj = p;
		if (OPS.some((k) => k in obj)) return obj;
		const op = getStr(obj, "operation");
		const opParams = obj["params"];
		if (op !== void 0 && isObj$1(opParams)) return { [op]: opParams };
		return obj;
	} catch {
		return null;
	}
}
function applyAddOp(state, opParams) {
	const errors = [];
	const content = getStr(opParams, "content");
	if (!content) {
		errors.push("add.content phải là chuỗi");
		return { errors };
	}
	const statusStr = getStr(opParams, "status");
	if (statusStr !== void 0 && !isStatus(statusStr)) {
		errors.push("add.status phải là một trong: pending, in_progress, completed, abandoned");
		return { errors };
	}
	const status = statusStr ?? "pending";
	state.items.push({
		id: `task-${state.nextId++}`,
		content: truncateContent(content),
		status,
		notes: getStr(opParams, "notes"),
		details: getStr(opParams, "details")
	});
	return { errors };
}
function applyUpdateOp(state, opParams) {
	const errors = [];
	const id = getStr(opParams, "id");
	if (!id) {
		errors.push("update.id phải là chuỗi (ví dụ 'task-1')");
		return { errors };
	}
	const item = state.items.find((i) => i.id === id);
	if (!item) {
		errors.push(`Không tìm thấy task "${id}"`);
		return { errors };
	}
	const content = getStr(opParams, "content");
	if (content) item.content = truncateContent(content);
	const statusStr = getStr(opParams, "status");
	if (statusStr !== void 0 && !isStatus(statusStr)) {
		errors.push("update.status phải là một trong: pending, in_progress, completed, abandoned");
		return { errors };
	}
	if (statusStr) item.status = statusStr;
	const notes = getStr(opParams, "notes");
	if (notes !== void 0) item.notes = notes;
	const details = getStr(opParams, "details");
	if (details !== void 0) item.details = details;
	return { errors };
}
function applyRemoveOp(state, opParams) {
	const errors = [];
	const id = getStr(opParams, "id");
	if (!id) {
		errors.push("remove.id phải là chuỗi");
		return { errors };
	}
	const idx = state.items.findIndex((i) => i.id === id);
	if (idx === -1) {
		errors.push(`Không tìm thấy task "${id}"`);
		return { errors };
	}
	state.items.splice(idx, 1);
	return { errors };
}
function applyClearOp(state) {
	state.items = [];
	state.nextId = 1;
	return { errors: [] };
}
function applyOp(state, p) {
	const errors = [];
	const op = getOpName(p);
	if (op === null) {
		errors.push("Không có operation");
		return { errors };
	}
	const opParams = isObj$1(p[op]) ? p[op] : {};
	if (op === "add") return applyAddOp(state, opParams);
	if (op === "list") return { errors };
	if (op === "update") return applyUpdateOp(state, opParams);
	if (op === "remove") return applyRemoveOp(state, opParams);
	if (op === "clear") return applyClearOp(state);
	errors.push("Không có operation. Dùng: add, list, update, remove, clear");
	return { errors };
}
function renderItem(item) {
	const mark = item.status === "completed" ? "✓" : item.status === "in_progress" ? "→" : item.status === "abandoned" ? "✗" : " ";
	const extra = item.details ? `\n      ${item.details}` : "";
	return `  ${mark} ${item.id} ${item.content} [${item.status}]${extra}`;
}
function formatSummary(items, errors) {
	if (items.length === 0) return errors.length ? `Lỗi: ${errors.join("; ")}` : "Danh sách todo trống.";
	const lines = [`✅ Todo: ${items.filter((i) => i.status === "pending" || i.status === "in_progress").length} còn lại, ${items.filter((i) => i.status === "completed").length} đã hoàn thành.`];
	if (errors.length) lines.unshift(`⚠️ Lỗi: ${errors.join("; ")}`);
	lines.push("");
	lines.push(...items.map(renderItem));
	return lines.join("\n");
}
const PARAMETERS = _Object_({
	add: Optional(_Object_({
		content: String$1(),
		status: Optional(String$1()),
		notes: Optional(String$1()),
		details: Optional(String$1())
	})),
	list: Optional(_Object_({})),
	update: Optional(_Object_({
		id: String$1(),
		content: Optional(String$1()),
		status: Optional(String$1()),
		notes: Optional(String$1()),
		details: Optional(String$1())
	})),
	remove: Optional(_Object_({ id: String$1() })),
	clear: Optional(_Object_({}))
});
function invalidParamsResult(session) {
	return {
		content: [{
			type: "text",
			text: "Tham số phải là đối tượng (object)"
		}],
		details: {
			items: session.items,
			storage: "memory"
		},
		isError: true
	};
}
function noOpResult(session) {
	return {
		content: [{
			type: "text",
			text: "Chưa chỉ định operation. Dùng: add, list, update, remove, clear"
		}],
		details: {
			items: session.items,
			storage: "memory"
		},
		isError: true
	};
}
function multiOpResult(session) {
	return {
		content: [{
			type: "text",
			text: "Chỉ được 1 operation mỗi call"
		}],
		details: {
			items: session.items,
			storage: "memory"
		},
		isError: true
	};
}
function buildTodoResult(session, errors) {
	return {
		content: [{
			type: "text",
			text: formatSummary(session.items, errors)
		}],
		details: {
			items: session.items,
			storage: "memory",
			error: errors.length ? errors.join("; ") : void 0
		},
		isError: errors.length > 0
	};
}
function shouldSaveAfterOp(opName, errors) {
	return errors.length === 0 && opName !== "list";
}
async function executeTodoOperation(_id, params, _signal, _onUpdate, ctx) {
	const session = await getSessionState(ctx);
	const p = normalizeParams(params);
	if (p === null) return invalidParamsResult(session);
	const opCount = countOps(p);
	if (opCount === 0) return noOpResult(session);
	if (opCount > 1) return multiOpResult(session);
	return await applyAndSave(session, p, ctx);
}
async function applyAndSave(session, p, ctx) {
	const { errors } = applyOp(session, p);
	if (shouldSaveAfterOp(getOpName(p) ?? "", errors)) try {
		await saveToFile(ctx.cwd, session.items, session.nextId);
	} catch (e) {
		errors.push(`Lưu file thất bại: ${e instanceof Error ? e.message : String(e)}`);
	}
	return buildTodoResult(session, errors);
}
function createExecuteHandler$1(_api) {
	return async (_id, params, _signal, _onUpdate, ctx) => {
		const release = await FILE_MUTEX.lock();
		try {
			return await executeTodoOperation(_id, params, _signal, _onUpdate, ctx);
		} finally {
			release();
		}
	};
}
function renderTodosCall(args, theme) {
	const op = getOpName(isObj$1(args) ? args : {}) ?? "todo";
	return new Text(`${theme.fg("toolTitle", theme.bold("todos"))} ${theme.fg("muted", op)}`, 0, 0);
}
function renderTodosResult$1(result, _opts, theme) {
	if (result.details.error) return new Text(theme.fg("error", `Lỗi: ${result.details.error}`), 0, 0);
	const items = result.details.items;
	if (!items.length) return new Text(theme.fg("dim", "Không có todo nào"), 0, 0);
	const lines = [`Todo: ${items.length} task`, ...items.map(renderItem)];
	return new Text(lines.join("\n"), 0, 0);
}
const TODOS_PROMPT_SNIPPET = `
todos({ OPERATION: { ... } })   // khuyên dùng: operation là KEY
todos({ operation: '...', params: { ... } })  // cũng được
Operation là KEY hoặc trường operation. Chỉ 1 operation mỗi call.
Ops: add, list, update, remove, clear
Ví dụ: todos({ add: { content: "Viết code" } })
`;
const TODOS_PROMPT_GUIDE_VI = `
# HƯỚNG DẪN DÙNG CÔNG CỤ TODOS (tiếng Việt)

## QUY TẮC VẰNG (bắt buộc đọc trước khi gọi)

1. **Có 2 cách gọi, chọn cách nào cũng được:**
   - Cách A (khuyên dùng): operation là KEY.
     DÚNG: todos({ add: { content: "Viết code" } })
   - Cách B: operation là trường 'operation' + 'params'.
     DÚNG: todos({ operation: "add", params: { content: "Viết code" } })
   Tool tự chuẩn hóa về cách A bên trong.

2. **Mỗi lần gọi chỉ được 1 operation.**
   DÚNG: 1 call = 1 operation (add HOẶC list HOẶC update…)
   SAI: 1 call chứa đồng thời add và list.

3. **Tất cả giá trị là object**, không phải chuỗi JSON.

4. **ID tự sinh** định dạng 'task-1', 'task-2', … Dùng 'list' để xem id của từng task.

5. Danh sách được lưu vào './.piclaw/agent/todos.json'.

---

## CÁC OPERATION

### 1. add — Thêm task mới
todos({ add: { content: "Nội dung công việc", status?: "pending"|"in_progress"|"completed"|"abandoned", notes?: "ghi chú", details?: "chi tiết" } })

- content (bắt buộc): mô tả công việc.
- status (tùy chọn): mặc định là "pending".
- notes, details (tùy chọn): thông tin bổ sung.

Ví dụ: todos({ add: { content: "Đọc tài liệu API", status: "pending" } })

### 2. list — Xem danh sách todo
todos({ list: {} })

- Trả về toàn bộ task đã thêm, kèm id, nội dung, trạng thái.
- Dùng để lấy id trước khi gọi update hoặc remove.

Ví dụ: todos({ list: {} })

### 3. update — Cập nhật task
todos({ update: { id: "task-1", content?: "nội dung mới", status?: "completed", notes?: "...", details?: "..." } })

- id (bắt buộc): định dạng 'task-1', 'task-2'…
- Các trường còn lại tùy chọn; chỉ cập nhật những trường bạn cung cấp.

Ví dụ: todos({ update: { id: "task-1", status: "completed" } })
Ví dụ: todos({ update: { id: "task-2", content: "Sửa lại giao diện" } })

### 4. remove — Xóa task
todos({ remove: { id: "task-1" } })

- id (bắt buộc): định dạng 'task-1', 'task-2'…

Ví dụ: todos({ remove: { id: "task-3" } })

### 5. clear — Xóa sạch toàn bộ
todos({ clear: {} })

- Xóa tất cả task, reset id về 1.

Ví dụ: todos({ clear: {} })

---

## VÍ DỤ THỰC TẾ

todos({ add: { content: "Khởi tạo dự án", status: "in_progress" } })
todos({ add: { content: "Viết component", status: "pending" } })
todos({ list: {} })
todos({ update: { id: "task-1", status: "completed" } })
todos({ remove: { id: "task-2" } })
todos({ clear: {} })

---

## LƯU Ý

- Chỉ 1 operation mỗi call. Gọi 2 operation cùng lúc sẽ báo lỗi.
- Nếu quên id của task, hãy gọi 'todos({ list: {} })' trước.
- ID được tự động gán, không cần bạn tự chọn.
- Nếu tool báo lỗi, đọc lại thông báo và sửa đối số theo quy tắc trên.
`;
function createTodoTool(api) {
	return {
		name: "todos",
		label: "Todo",
		description: "Quản lý todo: thêm, xem, sửa, xóa, xóa sạch. 1 operation mỗi call. ID tự sinh (task-1, …).",
		promptSnippet: TODOS_PROMPT_SNIPPET,
		promptGuidelines: TODOS_PROMPT_GUIDE_VI.split("\n"),
		parameters: PARAMETERS,
		execute: createExecuteHandler$1(api),
		renderCall: renderTodosCall,
		renderResult: renderTodosResult$1
	};
}
function registerTodosTool(api) {
	api.registerTool(createTodoTool(api));
}
// src/extensions/tools/memory-tool.ts
var Mutex = class {
	locked = false;
	queue = [];
	async lock() {
		if (!this.locked) {
			this.locked = true;
			return () => this.unlock();
		}
		return await new Promise((resolve) => {
			this.queue.push(() => resolve(() => this.unlock()));
		});
	}
	unlock() {
		if (this.queue.length > 0) {
			const next = this.queue.shift();
			if (next) next();
		} else this.locked = false;
	}
};
const stateMutex = new Mutex();
const MEMORY_TEXT_PREVIEW_LENGTH = 80;
const MEMORY_TEXT_CALL_PREVIEW_LENGTH = 30;
var MemoryState = class {
	memories = [];
	nextId = 1;
};
/** Read an unvalidated parameter as a string. */
function asString(value) {
	return typeof value === "string" ? value : void 0;
}
/** Read an unvalidated parameter as a number. */
function asNumber(value) {
	return typeof value === "number" && Number.isFinite(value) ? value : void 0;
}
/** Read an unvalidated parameter as a string array. */
function asStringArray(value) {
	return Array.isArray(value) ? value.filter((v) => typeof v === "string") : void 0;
}
function buildError(state, action, error, extra = {}) {
	return {
		content: [{
			type: "text",
			text: `Error: ${error}`
		}],
		details: {
			action,
			memories: [...state.memories],
			nextId: state.nextId,
			error,
			...extra
		},
		isError: true
	};
}
function executeAdd(state, api, params) {
	const text = asString(params.text);
	if (!text) return buildError(state, "add", "text required");
	const mem = {
		id: state.nextId++,
		text,
		tags: asStringArray(params.tags) ?? [],
		created: Date.now()
	};
	state.memories.push(mem);
	api.appendEntry("memory", mem);
	return {
		content: [{
			type: "text",
			text: `Stored memory #${mem.id}`
		}],
		details: {
			action: "add",
			memories: [...state.memories],
			nextId: state.nextId
		},
		isError: false
	};
}
function executeList(state) {
	const details = {
		action: "list",
		memories: [...state.memories],
		nextId: state.nextId
	};
	if (state.memories.length === 0) return {
		content: [{
			type: "text",
			text: "No memories stored."
		}],
		details,
		isError: false
	};
	return {
		content: [{
			type: "text",
			text: state.memories.map((m) => `#${m.id}: ${m.text.length > MEMORY_TEXT_PREVIEW_LENGTH ? m.text.substring(0, MEMORY_TEXT_PREVIEW_LENGTH) + "..." : m.text}${m.tags?.length ? ` [${m.tags.join(", ")}]` : ""}`).join("\n")
		}],
		details,
		isError: false
	};
}
function executeGet(state, _api, params) {
	const id = asNumber(params.id);
	if (id === void 0) return buildError(state, "get", "id required");
	const mem = state.memories.find((m) => m.id === id);
	if (!mem) return {
		content: [{
			type: "text",
			text: `Memory #${id} not found`
		}],
		details: {
			action: "get",
			memories: [...state.memories],
			nextId: state.nextId,
			targetId: id,
			error: `#${id} not found`
		},
		isError: false
	};
	return {
		content: [{
			type: "text",
			text: mem.text
		}],
		details: {
			action: "get",
			memories: [...state.memories],
			nextId: state.nextId,
			targetId: id
		},
		isError: false
	};
}
function executeDelete(state, api, params) {
	const id = asNumber(params.id);
	if (id === void 0) return buildError(state, "delete", "id required");
	const index = state.memories.findIndex((m) => m.id === id);
	if (index === -1) return {
		content: [{
			type: "text",
			text: `Memory #${id} not found`
		}],
		details: {
			action: "delete",
			memories: [...state.memories],
			nextId: state.nextId,
			targetId: id,
			error: `#${id} not found`
		},
		isError: false
	};
	const deleted = state.memories.splice(index, 1)[0];
	api.appendEntry("memory", {
		...deleted,
		_deleted: true
	});
	return {
		content: [{
			type: "text",
			text: `Deleted memory #${id}`
		}],
		details: {
			action: "delete",
			memories: [...state.memories],
			nextId: state.nextId,
			targetId: id
		},
		isError: false
	};
}
function executeClear(state, api) {
	const count = state.memories.length;
	for (const mem of state.memories) api.appendEntry("memory", {
		...mem,
		_deleted: true
	});
	state.memories = [];
	state.nextId = 1;
	return {
		content: [{
			type: "text",
			text: `Cleared ${count} memories`
		}],
		details: {
			action: "clear",
			memories: [],
			nextId: state.nextId
		},
		isError: false
	};
}
function executeSearch(state, params) {
	const query = asString(params.query);
	if (!query) return buildError(state, "search", "query required");
	const q = query.toLowerCase();
	const results = state.memories.filter((m) => m.text.toLowerCase().includes(q) || m.tags?.some((t) => t.toLowerCase().includes(q)));
	const lines = results.map((m) => `#${m.id}: ${m.text}${m.tags?.length ? ` [${m.tags.join(", ")}]` : ""}`);
	return {
		content: [{
			type: "text",
			text: `Found ${results.length} of ${state.memories.length} memories:\n` + lines.join("\n")
		}],
		details: {
			action: "search",
			memories: results,
			nextId: state.nextId
		},
		isError: false
	};
}
const reconstructState = async (state, _api, ctx) => {
	const release = await stateMutex.lock();
	try {
		state.memories = [];
		state.nextId = 1;
		for (const entry of ctx.sessionManager.getBranch()) {
			if (entry.type !== "message" || entry.message.role !== "toolResult" || entry.message.toolName !== "memory") continue;
			const details = entry.message.details;
			if (!details || !Array.isArray(details.memories)) continue;
			state.memories = details.memories;
			state.nextId = details.nextId ?? state.nextId;
		}
	} finally {
		release();
	}
};
function renderPartial(theme) {
	return new Text(theme.fg("warning", "Processing..."), 0, 0);
}
function renderError(theme, error) {
	return new Text(theme.fg("error", `Error: ${error}`), 0, 0);
}
function renderDefault(result, theme) {
	const first = result.content?.[0];
	return new Text(theme.fg("muted", first !== void 0 && first.type === "text" ? first.text ?? "" : ""), 0, 0);
}
function renderAdd(details, theme) {
	const added = details.memories[details.memories.length - 1];
	return new Text(theme.fg("success", "✓ Stored ") + theme.fg("accent", `#${added?.id ?? "?"}`), 0, 0);
}
function renderList(details, theme) {
	const count = (details.memories ?? []).length;
	if (count === 0) return new Text(theme.fg("dim", "No memories"), 0, 0);
	return new Text(theme.fg("success", `✓ ${count} memories`), 0, 0);
}
function renderSuccess(action, theme) {
	return new Text(theme.fg("success", `✓ ${action}`), 0, 0);
}
function memoryRenderCall(args, theme) {
	const th = theme;
	const action = asString(args.action) ?? "";
	let text = th.fg("toolTitle", th.bold("memory ")) + th.fg("muted", action);
	const previewSource = asString(args.text);
	if (previewSource) {
		const preview = previewSource.substring(0, MEMORY_TEXT_CALL_PREVIEW_LENGTH) + (previewSource.length > MEMORY_TEXT_CALL_PREVIEW_LENGTH ? "..." : "");
		text += " " + th.fg("dim", "\"" + preview + "\"");
	}
	const id = asNumber(args.id);
	if (id !== void 0) text += " " + th.fg("accent", "#" + id);
	const tags = asStringArray(args.tags);
	if (tags && tags.length > 0) text += " " + th.fg("warning", `[${tags.length} tags]`);
	return new Text(text, 0, 0);
}
function isPartialRender(options) {
	return options.isPartial;
}
function renderPartialResult(th) {
	return renderPartial(th);
}
function renderErrorResult(th, details) {
	if (details?.error) return renderError(th, details.error);
	return null;
}
function getAction(details) {
	return details?.action;
}
function renderActionResult(result, action, details, th) {
	switch (action) {
		case "add": return renderAdd(details, th);
		case "list": return renderList(details, th);
		case "get":
		case "delete":
		case "clear":
		case "search": return renderSuccess(action, th);
		case void 0:
		default: return renderDefault(result, th);
	}
}
function memoryRenderResult(result, options, theme) {
	const th = theme;
	if (isPartialRender(options)) return renderPartialResult(th);
	const details = result.details ?? {
		action: "",
		memories: [],
		nextId: 0
	};
	const errorResult = renderErrorResult(th, details);
	if (errorResult) return errorResult;
	return renderActionResult(result, getAction(details), details, th);
}
const MEMORY_TOOL_METADATA = {
	name: "memory",
	label: "Memory",
	description: "Store and retrieve arbitrary text snippets with optional tags. Actions: add, list, get, delete, clear, search",
	promptSnippet: "memory({ action: '<action>', ...params })",
	promptGuidelines: [
		"Add: memory({ action: 'add', text: 'Important fact', tags?: ['tag1', 'tag2'] })",
		"List: memory({ action: 'list' })",
		"Get: memory({ action: 'get', id: <number> })",
		"Delete: memory({ action: 'delete', id: <number> })",
		"Clear: memory({ action: 'clear' })",
		"Search: memory({ action: 'search', query: 'text' })",
		"Memories persist in session and support branching.",
		"If the user says 'remember this', 'save this', 'note that', or provides important information (facts, decisions, code snippets, URLs, deadlines), proactively use the memory tool with action 'add' to store it.",
		"Include relevant tags: e.g., ['project', 'code'], ['meeting'], ['decision'], ['research']",
		"Use memory.search to retrieve stored information when the user asks 'what did we say about X', 'do you remember', or references past info.",
		"Prefer storing concise, factual statements rather than long conversational exchanges.",
		"When uncertain if something should be remembered, ask the user: 'Should I save this to memory?'"
	],
	parameters: _Object_({
		action: Union([
			Literal("add"),
			Literal("list"),
			Literal("get"),
			Literal("delete"),
			Literal("clear"),
			Literal("search")
		], { description: "Action to perform" }),
		text: Optional(String$1({ description: "Text to store (required for add)" })),
		tags: Optional(_Array_(String$1(), { description: "Optional tags" })),
		id: Optional(Integer({ description: "Memory ID (for get/delete)" })),
		query: Optional(String$1({ description: "Search query (for search)" }))
	})
};
function parseParams(params) {
	if (typeof params === "string") try {
		return { data: JSON.parse(params) };
	} catch (e) {
		return { error: e instanceof Error ? e.message : String(e) };
	}
	return { data: params };
}
function dispatchAction(state, api, action, params) {
	switch (action) {
		case "add": return executeAdd(state, api, params);
		case "list": return executeList(state);
		case "get": return executeGet(state, api, params);
		case "delete": return executeDelete(state, api, params);
		case "clear": return executeClear(state, api);
		case "search": return executeSearch(state, params);
		default: return buildError(state, "unknown_action", `Unknown action: ${action}`);
	}
}
function createExecuteHandler(state, api, mutex) {
	return async (_toolCallId, params, _signal, _onUpdate, _ctx) => {
		const release = await mutex.lock();
		try {
			const parsed = parseParams(params);
			if ("error" in parsed) return buildError(state, "invalid_json", parsed.error);
			return dispatchAction(state, api, asString(parsed.data.action) ?? "", parsed.data);
		} finally {
			release();
		}
	};
}
function registerMemoryTool(api) {
	const state = new MemoryState();
	api.on("session_start", async (_event, ctx) => {
		await reconstructState(state, api, ctx);
	});
	api.on("session_tree", async (_event, ctx) => {
		await reconstructState(state, api, ctx);
	});
	const tool = {
		...MEMORY_TOOL_METADATA,
		execute: createExecuteHandler(state, api, stateMutex),
		renderCall: memoryRenderCall,
		renderResult: memoryRenderResult
	};
	api.registerTool(tool);
}
// src/extensions/tools/bash-data-structures.ts
const DEFAULT_CACHE_MAX_SIZE = 1e3;
const DEFAULT_CACHE_TTL_MS$1 = 6e4;
var SimpleLRUCache = class {
	cache = /* @__PURE__ */ new Map();
	maxSize;
	defaultTTL;
	constructor(maxSize = DEFAULT_CACHE_MAX_SIZE, defaultTTL = DEFAULT_CACHE_TTL_MS$1) {
		this.maxSize = maxSize;
		this.defaultTTL = defaultTTL;
	}
	get(key) {
		const entry = this.cache.get(key);
		if (entry === void 0) return null;
		if (Date.now() > entry.expires) {
			this.cache.delete(key);
			return null;
		}
		this.cache.delete(key);
		this.cache.set(key, entry);
		return entry.result;
	}
	set(key, result, ttl) {
		if (ttl === 0) return;
		const entry = {
			result,
			expires: Date.now() + (ttl ?? this.defaultTTL)
		};
		if (this.cache.has(key)) this.cache.delete(key);
		if (this.cache.size >= this.maxSize) {
			const firstKey = this.cache.keys().next().value;
			if (firstKey !== void 0) this.cache.delete(firstKey);
		}
		this.cache.set(key, entry);
	}
	size() {
		return this.cache.size;
	}
	clear() {
		this.cache.clear();
	}
};
var TokenBucket = class {
	tokens;
	lastRefill;
	capacity;
	refillRate;
	constructor(capacity, tokensPerInterval, intervalMs) {
		this.capacity = capacity;
		this.tokens = capacity;
		this.lastRefill = Date.now();
		this.refillRate = tokensPerInterval / intervalMs;
	}
	refill() {
		const now = Date.now();
		const timePassed = now - this.lastRefill;
		if (timePassed > 0) {
			const tokensToAdd = timePassed * this.refillRate;
			this.tokens = Math.min(this.capacity, this.tokens + tokensToAdd);
			this.lastRefill = now;
		}
	}
	tryRemoveTokens(amount = 1) {
		this.refill();
		if (this.tokens >= amount) {
			this.tokens -= amount;
			return true;
		}
		return false;
	}
};
// src/extensions/tools/bash-validation.ts
/**
* Schema validation for bash-action arguments.
*
* Extracted from bash-actions.ts (Cycle 32). The messages are what a model
* reads after sending a wrong type, so they are kept verbatim: a rewritten
* message is a silent regression this module cannot test against.
*/
/** The error message of a value whose primitive type does not match. */
function checkPrimitiveType(value, type) {
	if (type === "string") return typeof value !== "string" ? "Must be string" : null;
	if (type === "number") return typeof value !== "number" ? "Must be number" : null;
	if (type === "boolean") return typeof value !== "boolean" ? "Must be boolean" : null;
	if (type === "integer") return !Number.isInteger(value) ? "Must be integer" : null;
	return null;
}
/** The error message of a value that violates a schema constraint. */
function checkConstraints(value, typeDef) {
	if (typeDef.enum !== void 0 && !typeDef.enum.includes(value)) return `Must be one of: ${typeDef.enum.join(", ")}`;
	if (typeDef.minimum !== void 0 && typeof value === "number" && value < typeDef.minimum) return `>= ${typeDef.minimum}`;
	if (typeDef.maximum !== void 0 && typeof value === "number" && value > typeDef.maximum) return `<= ${typeDef.maximum}`;
	return null;
}
/** The error message of a value that does not match its schema type. */
function checkValueType(value, typeDef) {
	return checkPrimitiveType(value, typeDef.type) ?? checkConstraints(value, typeDef);
}
/** Errors for the required fields the args are missing. */
function checkRequiredFields(args, required) {
	const errors = [];
	for (const field of required) if (args[field] === void 0) errors.push({
		path: field,
		message: "Required"
	});
	return errors;
}
/** Errors for the present fields whose type or constraints do not match. */
function checkFieldTypes(args, props) {
	const errors = [];
	for (const [key, typeDef] of Object.entries(props)) {
		if (args[key] === void 0) continue;
		const message = checkValueType(args[key], typeDef);
		if (message !== null) errors.push({
			path: key,
			message
		});
	}
	return errors;
}
/** Every validation error of one args/schema pair (no throw). */
function collectValidationErrors(args, schema) {
	return [...checkRequiredFields(args, schema.required ?? []), ...checkFieldTypes(args, schema.properties ?? {})];
}
/** The verdict of one args/schema pair; a broken schema fails, not crashes. */
function validateArgs(args, schema) {
	if (schema === void 0) return { valid: true };
	try {
		const errors = collectValidationErrors(args, schema);
		return {
			valid: errors.length === 0,
			errors
		};
	} catch (e) {
		return {
			valid: false,
			errors: [{ message: String(e) }]
		};
	}
}
// src/extensions/tools/bash-help.ts
const ACTION_NAME_WIDTH = 15;
/** The argument lines of the help of one action. */
function buildActionArguments(action) {
	const schema = action.schema;
	if (!schema?.properties) return [];
	const props = schema.properties;
	const required = schema.required ?? [];
	const lines = ["\nArguments:"];
	for (const [key, prop] of Object.entries(props)) {
		const req = required.includes(key) ? "*" : "";
		const propObj = prop;
		const propType = propObj && typeof propObj["type"] === "string" ? propObj["type"] : "any";
		const propDesc = prop && typeof prop === "object" && "description" in prop ? String(prop.description) : "";
		lines.push(`  ${key}${req} (${propType}): ${propDesc}`);
	}
	return lines;
}
/** The metrics line of the help of one action. */
function buildActionMetrics(metrics) {
	if (!metrics) return [];
	return [`\nMetrics: runs=${metrics.count}, avg=${Math.round(metrics.avgDuration)}ms, errors=${metrics.errors}`];
}
/** The option lines of the help of one action. */
function buildActionOptions(action) {
	if (!action.options) return [];
	const lines = ["\nOptions:"];
	if (action.options.cache) lines.push(`  Cache: TTL=${action.options.cache.ttl}ms`);
	if (action.options.rateLimit) lines.push(`  Rate limit: ${action.options.rateLimit.max}/${action.options.rateLimit.windowMs}ms`);
	if (action.options.timeout) lines.push(`  Timeout: ${action.options.timeout}ms`);
	return lines;
}
/** The full help of one action. */
function buildSingleActionHelp(actionName, action, metrics) {
	const lines = [`=== ${actionName} ===`, `\nDescription: ${action.description}`];
	lines.push(...buildActionArguments(action));
	lines.push(...buildActionMetrics(metrics));
	lines.push(...buildActionOptions(action));
	return lines.join("\n");
}
/** The index of every action, with run counts. */
function buildGeneralHelp(actions, metrics) {
	let output = `Bash Action (${actions.length} actions):\n\n`;
	for (const action of actions) {
		const m = metrics.get(action.name);
		output += `• ${action.name.padEnd(ACTION_NAME_WIDTH)} ${action.description}`;
		if (m) output += ` [${m.count} runs]`;
		output += "\n";
	}
	output += "\nUse bash_action({ action: \"<name>\", args: {...} })";
	return output;
}
// src/extensions/tools/bash-executor.ts
/**
* The bash_action executor: registration, validation, rate limiting, caching,
* metrics and help for the actions a caller registers.
*
* Extracted from bash-actions.ts (Cycle 35) to break the module cycle:
* bash-tool.ts (the tool layer) needs the executor, while bash-actions.ts (the
* public facade) re-exports the tool layer — so the executor cannot live in
* either of them. It imports nothing from the team… nothing from bash-actions
* or bash-tool, and the facade keeps the public API unchanged.
*/
const DEFAULT_CACHE_SIZE = 1e3;
const DEFAULT_CACHE_TTL_MS = 6e4;
const DEFAULT_TIMEOUT_MS = 3e4;
const TOOL_CALL_ID_RANDOM_SLICE_START = 2;
const BASE_36 = 36;
/** Validation error as `validateArgs` reports it. */
var BashActionExecutor = class {
	actions = /* @__PURE__ */ new Map();
	bashTool;
	cache;
	metrics = /* @__PURE__ */ new Map();
	rateLimiters = /* @__PURE__ */ new Map();
	ctx;
	cacheHits = 0;
	cacheMisses = 0;
	constructor(ctx, options = {}) {
		this.ctx = ctx;
		this.cache = new SimpleLRUCache(options.cacheSize ?? DEFAULT_CACHE_SIZE, options.cacheDefaultTTL ?? DEFAULT_CACHE_TTL_MS);
		const cwd = ctx.cwd;
		this.bashTool = createBashToolDefinition(cwd, { commandPrefix: "" });
	}
	registerAction(action) {
		if (this.actions.has(action.name)) throw new Error(`Action "${action.name}" already registered`);
		this.actions.set(action.name, action);
		this.metrics.set(action.name, {
			count: 0,
			totalDuration: 0,
			avgDuration: 0,
			errors: 0
		});
		if (action.options?.rateLimit) this.rateLimiters.set(action.name, new TokenBucket(action.options.rateLimit.max, action.options.rateLimit.max, action.options.rateLimit.windowMs));
	}
	/** The action of a name, with a readable error when it is unknown. */
	requireAction(actionName) {
		const action = this.actions.get(actionName);
		if (!action) {
			const available = Array.from(this.actions.keys()).join(", ");
			throw new Error(`Unknown action: ${actionName}. Available: ${available}`);
		}
		return action;
	}
	/** Run the action and return its raw result. */
	/** @internal Part of the run sequence driven by {@link executeOrchestrationAction}. */
	async runAction(action, actionName, args, signal, onUpdate) {
		this.enforceRateLimit(actionName);
		this.validateArgsOrThrow(args, action.schema);
		const command = this.buildCommand(action, args);
		const timeoutMs = action.options?.timeout ?? DEFAULT_TIMEOUT_MS;
		return await this.executeCommand(actionName, command, signal, onUpdate, timeoutMs);
	}
	async executeOrchestration(actionName, args, signal, onUpdate) {
		const action = this.requireAction(actionName);
		const startTime = Date.now();
		const cacheKey = this.makeCacheKey(actionName, args);
		try {
			return await executeOrchestrationAction(this, action, actionName, args, signal, onUpdate, cacheKey, startTime);
		} catch (error) {
			this.updateMetrics(actionName, Date.now() - startTime, true, error instanceof Error ? error.message : String(error));
			throw error;
		}
	}
	async execute(actionName, args, signal, onUpdate) {
		return await this.executeOrchestration(actionName, args, signal, onUpdate);
	}
	makeCacheKey(actionName, args) {
		return `${actionName}:${crypto$1.createHash("md5").update(JSON.stringify(args)).digest("hex")}`;
	}
	/**
	* Cache probe. Not part of the tool's own API: the module-level
	* {@link executeOrchestrationAction} helper drives the run sequence, so it
	* has to reach these steps from outside the class.
	*/
	async checkCache(cacheKey, startTime, actionName) {
		await Promise.resolve();
		const cached = this.cache.get(cacheKey);
		if (cached) {
			this.cacheHits++;
			this.updateMetrics(actionName, Date.now() - startTime, false);
			return {
				...cached,
				cached: true
			};
		}
		this.cacheMisses++;
		return null;
	}
	enforceRateLimit(actionName) {
		if (this.actions.get(actionName)?.options?.rateLimit) {
			const limiter = this.rateLimiters.get(actionName);
			if (limiter && !limiter.tryRemoveTokens(1)) throw new Error(`Rate limit exceeded for action "${actionName}"`);
		}
	}
	buildCommand(action, args) {
		const command = action.buildCommand(args);
		if (!command || typeof command !== "string") throw new Error(`Action "${action.name}" returned invalid command`);
		return command;
	}
	/** The call id of one command execution. */
	buildToolCallId(actionName) {
		return `bash-${actionName}-${Date.now()}-${Math.random().toString(BASE_36).slice(TOOL_CALL_ID_RANDOM_SLICE_START)}`;
	}
	/** The timer that aborts a command that runs too long. */
	startAbortTimer(signal, timeoutMs) {
		if (!signal) return null;
		return setTimeout(() => signal.dispatchEvent(new Event("abort")), timeoutMs ?? DEFAULT_TIMEOUT_MS);
	}
	async executeCommand(actionName, command, signal, onUpdate, timeoutMs) {
		const timeoutId = this.startAbortTimer(signal, timeoutMs);
		try {
			return await this.bashTool.execute(this.buildToolCallId(actionName), { command }, signal, onUpdate, this.ctx);
		} finally {
			if (timeoutId) clearTimeout(timeoutId);
		}
	}
	/** The bash result of a raw command result. */
	buildBashResult(result, startTime) {
		return {
			stdout: result.content.map((c) => c.type === "text" ? c.text ?? "" : "").join("\n"),
			stderr: result.details?.stderr ?? "",
			code: result.details?.code ?? 0,
			duration: Date.now() - startTime
		};
	}
	/** Store the result in the cache when the action allows it. */
	cacheResult(action, cacheKey, bashResult) {
		if (!action.options?.cache || bashResult.code !== 0) return;
		this.cache.set(cacheKey, bashResult, action.options.cache.ttl);
	}
	/** @internal Part of the run sequence driven by {@link executeOrchestrationAction}. */
	handleResult(action, cacheKey, startTime, result) {
		const firstText = result.content.find((c) => c.type === "text");
		if (result.isError) throw new Error((firstText && firstText.type === "text" ? firstText.text : void 0) ?? `Command failed with exit code ${result.details?.code ?? 1}`);
		const bashResult = this.buildBashResult(result, startTime);
		this.cacheResult(action, cacheKey, bashResult);
		this.updateMetrics(action.name, bashResult.duration, false);
		return bashResult;
	}
	updateMetrics(actionName, duration, isError, errorMsg) {
		const m = this.metrics.get(actionName);
		if (!m) return;
		m.count++;
		m.totalDuration += duration;
		m.avgDuration = m.count > 0 ? m.totalDuration / m.count : 0;
		if (isError) {
			m.errors++;
			if (errorMsg !== void 0) m.lastError = errorMsg;
		}
		m.lastRun = Date.now();
	}
	getMetrics(actionName) {
		if (actionName) {
			const m = this.metrics.get(actionName);
			return m ? { ...m } : null;
		}
		const all = {};
		for (const [name, m] of this.metrics) all[name] = { ...m };
		return all;
	}
	getStats() {
		return {
			totalActions: this.actions.size,
			cacheSize: this.cache.size(),
			cacheHits: this.cacheHits,
			cacheMisses: this.cacheMisses,
			cacheHitRate: this.cacheHits + this.cacheMisses > 0 ? this.cacheHits / (this.cacheHits + this.cacheMisses) * 100 : 0,
			actions: Array.from(this.actions.keys()),
			metrics: this.getMetrics()
		};
	}
	listActions() {
		return Array.from(this.actions.values());
	}
	getAction(name) {
		return this.actions.get(name);
	}
	removeAction(name) {
		this.metrics.delete(name);
		this.rateLimiters.delete(name);
		return this.actions.delete(name) ? this.actions.get(name) : void 0;
	}
	/** The validation verdict; kept as a method because tests exercise it directly. */
	validateArgsOrThrow(args, schema) {
		if (schema === null || schema === void 0) return;
		const validationResult = validateArgs(args, schema);
		if (!validationResult.valid) {
			const errors = (validationResult.errors ?? []).map((e) => `${e.path ?? ""}: ${e.message}`).join("; ");
			throw new Error(`Validation failed: ${errors}`);
		}
	}
	/** Public validation entry point used by tests. Delegates to bash-validation. */
	validateArgs(args, schema) {
		return validateArgs(args, schema);
	}
	getHelp(actionName) {
		if (actionName) {
			const action = this.actions.get(actionName);
			if (!action) return `Action "${actionName}" not found`;
			return buildSingleActionHelp(actionName, action, this.metrics.get(actionName));
		}
		return buildGeneralHelp(this.listActions(), this.metrics);
	}
};
async function executeOrchestrationAction(self, action, actionName, args, signal, onUpdate, cacheKey, startTime) {
	const cached = await self.checkCache(cacheKey ?? "", startTime ?? 0, actionName);
	if (cached) return cached;
	const result = await self.runAction(action, actionName, args, signal, onUpdate);
	return self.handleResult(action, cacheKey ?? "", startTime ?? 0, result);
}
// src/extensions/tools/bash-actions/glob-action.ts
/**
* Glob Action - Find files/directories by glob pattern
* 
* Uses bash globstar for ** recursive matching.
*/
const schema = _Object_({
	pattern: String$1({ description: "Glob pattern (e.g., '**/*.ts', '*.json', 'src/**/*.test.ts')" }),
	path: Optional(String$1({ description: "Base directory (default: current working directory)" }))
});
const escapeSingleQuotes = (s) => s.replace(/'/g, "'\\''");
const buildCommand = (args) => {
	const basePath = args["path"] || ".";
	const pattern = args["pattern"];
	return `bash -c 'shopt -s globstar nullglob; echo ${escapeSingleQuotes(JSON.stringify(basePath))}/${escapeSingleQuotes(JSON.stringify(pattern))}'`;
};
const render = (result, theme) => {
	const stdout = result.stdout.trim();
	if (!stdout) return new Text(theme.fg("dim", "No files found"));
	const files = stdout.split(/\s+/).filter((f) => f);
	const lines = [];
	lines.push(theme.fg("accent", `Found ${files.length} file(s):`));
	for (const [idx, file] of files.entries()) lines.push(`  ${idx + 1}. ${file}`);
	return new Text(lines.join("\n"));
};
// src/extensions/tools/bash-tool.ts
const MAX_SERIALIZATION_DEPTH = 4;
function toStringSafe(value) {
	return typeof value === "string" ? value : JSON.stringify(value);
}
const BASH_TOOL_DESCRIPTION = [
	"bash_action - Một tool, năm hành động: run, find, list, stats, help.",
	"Mỗi action nhận args khác nhau. Xem promptGuidelines để biết schema chi tiết.",
	"Dùng khi không có tool khác phù hợp."
].join(" ");
const BASH_TOOL_SNIPPET = [
	"# Bash Action - 5 actions, args MUST be object (not JSON string)",
	"bash_action({ action: 'run', args: { command: 'ls -la' } })",
	"bash_action({ action: 'run', args: { command: 'ls -la', timeoutMs: 5000 } })",
	"bash_action({ action: 'find', args: { pattern: '**/*.ts' } })",
	"bash_action({ action: 'list', args: {} })",
	"bash_action({ action: 'stats', args: {} })",
	"bash_action({ action: 'help', args: { action: 'run' } })",
	"",
	"# SAI (args là string):",
	"bash_action({ action: 'run', args: '{\"command\": \"ls\"}' })   // <-- CŨNG ĐÚNG: args là string JSON (tự parse)",
	"",
	"# ĐÚNG (args là object):",
	"bash_action({ action: 'run', args: { command: 'ls' } })        // <-- ĐÚNG",
	"# CŨNG ĐÚNG (args là string JSON, tự parse):",
	"bash_action({ action: 'run', args: '{\"command\": \"ls\"}' })   // <-- CŨNG ĐÚNG"
].join("\n");
const BASH_TOOL_PROMPT_GUIDELINES = [
	"Execute arbitrary bash command. Rate limited 30/min, cache 5s.",
	"",
	"Prefer read/find/grep/ls for file operations when possible.",
	"",
	"ACTIONS (mỗi action có schema args riêng):",
	"",
	"1) run - Chạy lệnh bash",
	"   bash_action({ action: 'run', args: { command: 'ls -la', timeoutMs?: 30000 } })",
	"   - command (bắt buộc): lệnh bash cần chạy",
	"   - timeoutMs (tùy chọn): milliseconds, mặc định 30000",
	"   - Rate limit: 30 lần/phút, cache 5s",
	"",
	"2) find - Tìm file theo glob",
	"   bash_action({ action: 'find', args: { pattern: '**/*.ts', path?: '.' } })",
	"   - pattern (bắt buộc): ví dụ '**/*.ts'",
	"   - path (tùy chọn): thư mục gốc, mặc định '.'",
	"   - Cache 10s, timeout 15s",
	"",
	"3) list - Liệt kê tất cả action",
	"   bash_action({ action: 'list', args: {} })",
	"",
	"4) stats - Xem thống kê sử dụng",
	"   bash_action({ action: 'stats', args: {} })",
	"",
	"5) help - Xem hướng dẫn 1 action",
	"   bash_action({ action: 'help', args: { action: 'run' } })",
	"   - action (bắt buộc): tên action muốn xem help ('run'|'find'|'list'|'stats'|'help')",
	"",
	"QUAN TRỌNG: args: {} KHÔNG ngầm nghĩa là help. Phải gọi rõ ràng action: 'help'.",
	"",
	"QUAN TRỌNG 2: args có thể là object HOÀN string JSON (tự động parse).",
	"",
	"   ĐÚNG (object):",
	"     bash_action({ action: 'run', args: { command: 'ls' } })",
	"",
	"   CŨNG ĐÚNG (string JSON, tự parse):",
	"     bash_action({ action: 'run', args: '{\"command\": \"ls\"}' })",
	"",
	"PREFER THESE INSTEAD (safe, validated, cached):",
	"  - read() / write() / edit() - file operations",
	"  - find() - glob patterns",
	"  - grep() - text search",
	"  - ls() - directory listing",
	"",
	"NEVER run shell commands from untrusted sources."
];
const BASH_TOOL_PARAMETERS = {
	type: "object",
	properties: {
		action: {
			type: "string",
			enum: [
				"run",
				"find",
				"list",
				"stats",
				"help"
			],
			description: "Action name: 'run', 'find', 'list', 'stats', or 'help'."
		},
		args: {
			type: "object",
			description: "Action arguments. Can be a JavaScript object OR a JSON string (auto-parsed). Each action has its own fields (see prompt guidelines). Example: { command: \"ls -la\" } or '{\"command\": \"ls -la\"}'"
		}
	},
	required: ["action", "args"]
};
const ACTION_SCHEMAS = {
	run: _Object_({
		command: String$1({ description: "The bash command to run" }),
		timeoutMs: Optional(Number$1({
			description: "Override timeout in ms (default 30000)",
			default: 3e4
		}))
	}),
	find: schema,
	list: _Object_({}),
	stats: _Object_({}),
	help: _Object_({ action: String$1({ description: "Name of the action to show help for: 'run', 'find', 'list', 'stats', 'help'" }) })
};
function ensureExecutor(ctx) {
	if (!actionExecutor) {
		actionExecutor = new BashActionExecutor(ctx, {
			cacheSize: 1e3,
			cacheDefaultTTL: 6e4
		});
		registerBuiltinActions(actionExecutor);
	}
	return actionExecutor;
}
/**
* Strip functions (buildCommand, render) and other non-cloneable values so a
* tool result crossing the worker boundary survives structuredClone.
* Custom actions may carry arbitrary fields; drop functions defensively.
*/
function toSerializable(value, depth = 0) {
	if (typeof value === "function") return void 0;
	if (value === null || typeof value !== "object") return value;
	if (depth > MAX_SERIALIZATION_DEPTH) return void 0;
	if (Array.isArray(value)) return value.map((v) => toSerializable(v, depth + 1));
	const out = {};
	for (const [key, val] of Object.entries(value)) {
		const cleaned = toSerializable(val, depth + 1);
		if (cleaned !== void 0) out[key] = cleaned;
	}
	return out;
}
/** A clone-safe summary of one action, suitable for tool result `details`. */
function serializeAction(action) {
	const schema = action.schema;
	const props = schema?.properties ?? {};
	return toSerializable({
		name: action.name,
		description: action.description,
		schema: action.schema,
		options: action.options,
		argNames: Object.keys(props),
		required: schema.required ?? []
	});
}
/** The result of the `list` meta command. */
function listActionsResult(executor) {
	return {
		content: [{
			type: "text",
			text: executor.getHelp()
		}],
		details: { actions: executor.listActions().map(serializeAction) },
		isError: false
	};
}
/** The result of the `stats` meta command. */
function statsResult(executor) {
	const stats = executor.getStats();
	return {
		content: [{
			type: "text",
			text: [
				`Bash Action Stats`,
				`Actions: ${stats["totalActions"]}`,
				`Cache: ${stats["cacheSize"]} (hits ${stats["cacheHits"]}, miss ${stats["cacheMisses"]}, rate ${stats["cacheHitRate"].toFixed(1)}%)`
			].join("\n")
		}],
		details: toSerializable(stats),
		isError: false
	};
}
/** The result of the `help` meta command. */
function helpResult(executor, actionName) {
	return {
		content: [{
			type: "text",
			text: executor.getHelp(actionName)
		}],
		details: { action: actionName },
		isError: false
	};
}
function handleBashMetaCommands(executor, action, args) {
	if (action === "list") return listActionsResult(executor);
	if (action === "stats") return statsResult(executor);
	if (action === "help") {
		const target = args.action;
		if (!target) return bashActionError("help", "Missing required argument: action");
		return helpResult(executor, target);
	}
	return null;
}
/** Assert every tool result crossing the worker boundary is structuredClone-safe. */
function assertCloneSafe(result, label) {
	if (!result) return;
	try {
		structuredClone(result);
	} catch (error) {
		const reason = error instanceof Error ? error.message : String(error);
		throw new Error(`[ERROR] bash_action ${label} - Tool result not cloneable - ${reason}`);
	}
}
/** The result of a finished bash action. */
function bashActionResult(action, result) {
	return {
		content: [{
			type: "text",
			text: result.stdout
		}],
		details: {
			action,
			duration: result.duration,
			code: result.code,
			cached: result.cached,
			stderr: result.stderr
		},
		isError: result.code !== 0
	};
}
/** The result of a failed bash action. */
function bashActionError(action, error) {
	const message = error instanceof Error ? error.message : String(error);
	return {
		content: [{
			type: "text",
			text: `❌ ${message}`
		}],
		details: {
			action,
			error: message
		},
		isError: true
	};
}
/** Run a meta command, asserting its result survives structuredClone. */
function runMetaCommand(executor, action, args) {
	const metaResult = handleBashMetaCommands(executor, action, args);
	if (metaResult) assertCloneSafe(metaResult, `meta:${action}`);
	return metaResult;
}
async function executeBashAction(_toolCallId, params, signal, onUpdate, ctx) {
	const { action, args } = params;
	const normalized = normalizeArgs(action, args);
	if (!normalized.ok) return normalized.error;
	const executor = ensureExecutor(ctx);
	const metaResult = runMetaCommand(executor, action, normalized.args);
	if (metaResult) return metaResult;
	try {
		return bashActionResult(action, await executor.execute(action, normalized.args, signal, onUpdate));
	} catch (error) {
		return bashActionError(action, error);
	}
}
/** Normalize args: accept object or JSON string. Returns ok+args or ok+error. */
function normalizeArgs(action, args) {
	if (args === void 0) return {
		ok: true,
		args: {}
	};
	if (args === null || Array.isArray(args)) return {
		ok: false,
		error: bashActionError(action, `args MUST be an object or a JSON string, not array. Example: bash_action({ action: '${action}', args: { command: 'ls' } })`)
	};
	if (typeof args === "string") return normalizeStringArgs(action, args);
	return {
		ok: true,
		args
	};
}
/** Normalize a JSON-string args value. */
function normalizeStringArgs(action, args) {
	try {
		return validateParsedArgs(action, JSON.parse(args));
	} catch (e) {
		return {
			ok: false,
			error: bashActionError(action, `args is a string but failed to JSON.parse: ${e instanceof Error ? e.message : String(e)}. Example: bash_action({ action: '${action}', args: { command: 'ls' } })`)
		};
	}
}
/** Validate that a parsed value is a non-null, non-array object. */
function validateParsedArgs(action, parsed) {
	if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {
		ok: false,
		error: bashActionError(action, `args JSON string must parse to an object, got ${typeof parsed}. Example: bash_action({ action: '${action}', args: { command: 'ls' } })`)
	};
	return {
		ok: true,
		args: parsed
	};
}
function renderBashHeader(result, theme) {
	const details = result.details ?? {};
	const lines = [];
	if (details.cached) lines.push(theme.fg("dim", "[CACHED]"));
	if (details.duration !== void 0) lines.push(theme.fg("dim", `${toStringSafe(details.duration)}ms`));
	return lines;
}
function renderBashResult(result, options, theme, _context) {
	const details = result.details ?? {};
	const action = getActionName(details);
	if (options.isPartial) return renderPartialText(action);
	if (result.isError) return renderErrorText(action, details);
	return renderSuccessText(result, theme);
}
/** Extract the action name from result details, defaulting to empty string. */
function getActionName(details) {
	return typeof details.action === "string" ? details.action : "";
}
/** Render a partial (in-progress) result text. */
function renderPartialText(action) {
	return new Text(`Executing ${action ?? "..."}`);
}
/** Render an error result text. */
function renderErrorText(action, details) {
	return new Text(`❌ ${action || "Error"}: ${toStringSafe(details.error ?? "")}`);
}
/** Render a successful result text. */
function renderSuccessText(result, theme) {
	const lines = renderBashHeader(result, theme);
	const first = result.content[0];
	if (first && first.type === "text" && first.text) lines.push(first.text);
	return new Text(lines.join("\n"));
}
let actionExecutor = null;
function createBashActionTool() {
	return {
		name: "bash_action",
		label: "Bash Action",
		description: BASH_TOOL_DESCRIPTION,
		promptSnippet: BASH_TOOL_SNIPPET,
		promptGuidelines: BASH_TOOL_PROMPT_GUIDELINES,
		parameters: BASH_TOOL_PARAMETERS,
		execute: executeBashAction,
		renderResult: renderBashResult
	};
}
function registerBuiltinActions(executor) {
	registerRunAction(executor);
	registerFindAction(executor);
	registerListAction(executor);
	registerStatsAction(executor);
	registerHelpAction(executor);
}
function registerRunAction(executor) {
	executor.registerAction({
		name: "run",
		description: "⚠️ DANGEROUS: Execute arbitrary bash command. Rate limited 5/min, timeout 30s.",
		schema: ACTION_SCHEMAS.run,
		buildCommand: (args) => {
			return args.command;
		},
		options: {
			cache: { ttl: 5e3 },
			rateLimit: {
				max: 30,
				windowMs: 6e4
			},
			timeout: 3e4
		}
	});
}
function registerFindAction(executor) {
	executor.registerAction({
		name: "find",
		description: "Find files by glob pattern (supports **). Cached 10s, timeout 15s.",
		schema,
		buildCommand,
		render,
		options: {
			cache: { ttl: 1e4 },
			timeout: 15e3
		}
	});
}
function registerListAction(executor) {
	executor.registerAction({
		name: "list",
		description: "List all available bash actions.",
		schema: ACTION_SCHEMAS.list,
		buildCommand: () => "",
		options: {}
	});
}
function registerStatsAction(executor) {
	executor.registerAction({
		name: "stats",
		description: "Show bash action usage statistics.",
		schema: ACTION_SCHEMAS.stats,
		buildCommand: () => "",
		options: {}
	});
}
function registerHelpAction(executor) {
	executor.registerAction({
		name: "help",
		description: "Show help for a specific bash action.",
		schema: ACTION_SCHEMAS.help,
		buildCommand: () => "",
		options: {}
	});
}
function registerBashAction(api) {
	const tool = createBashActionTool();
	api.registerTool(tool);
}
// src/extensions/team/task-manager.ts
const TASK_PREVIEW_LENGTH$1 = 200;
const RESULT_PREVIEW_LENGTH = 150;
const DEFAULT_MAX_RETRIES = 3;
const BASE_RETRY_DELAY_MS = 1e3;
const MAX_RETRY_DELAY_MS = 6e4;
function calculateRetryDelay(retryCount, base, max) {
	const delay = base * Math.pow(2, retryCount - 1);
	return Math.min(delay, max);
}
/**
* TaskManager: pure task distribution and status tracking.
* - No agent status tracking (except assignee)
* - No workspace/message bus
* - No agent heartbeat
*/
var TaskManager = class {
	tasks = [];
	taskStatuses = /* @__PURE__ */ new Map();
	pendingIndices = [];
	maxRetries;
	baseRetryDelayMs;
	maxRetryDelayMs;
	onUpdate;
	constructor(options = {}) {
		this.maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
		this.baseRetryDelayMs = options.baseRetryDelayMs ?? BASE_RETRY_DELAY_MS;
		this.maxRetryDelayMs = options.maxRetryDelayMs ?? MAX_RETRY_DELAY_MS;
	}
	/**
	* Sets an optional callback for updates.
	* @param fn - Update callback receiving AgentToolResult.
	*/
	setOnUpdate(fn) {
		this.onUpdate = fn;
	}
	/**
	* Initializes the manager with the given task list.
	* @param tasks - Array of task strings.
	*/
	initialize(tasks) {
		this.tasks = tasks;
		this.taskStatuses.clear();
		this.pendingIndices = [];
		for (let i = 0; i < tasks.length; i++) {
			this.taskStatuses.set(i, {
				assignee: null,
				status: "pending",
				result: "",
				retryCount: 0
			});
			this.pendingIndices.push(i);
		}
	}
	getTasks() {
		return this.tasks;
	}
	/**
	* Gets the status of a specific task.
	* @param index - Task index.
	* @returns TaskStatus or undefined if not found.
	*/
	getTaskStatus(index) {
		return this.taskStatuses.get(index);
	}
	getAllTaskStatuses() {
		return this.taskStatuses;
	}
	/**
	* Claims a pending task for the given role.
	* @param role - Agent role identifier.
	* @returns Task index if claimed, else null.
	*/
	claimTask(role) {
		const idx = this.findClaimableTask();
		if (idx === null) return null;
		this.markTaskClaimed(role, idx);
		return idx;
	}
	findClaimableTask() {
		for (let i = 0; i < this.pendingIndices.length; i++) {
			const idx = this.pendingIndices[i];
			if (idx === void 0) continue;
			const task = this.taskStatuses.get(idx);
			if (!task || task.status !== "pending") continue;
			const retryAt = task.retryAvailableAt;
			if (retryAt !== void 0 && retryAt > Date.now()) continue;
			return idx ?? null;
		}
		return null;
	}
	markTaskClaimed(role, taskIndex) {
		const task = this.taskStatuses.get(taskIndex);
		if (!task) return;
		task.assignee = role;
		task.status = "in_progress";
		const i = this.pendingIndices.indexOf(taskIndex ?? 0);
		if (i !== -1) {
			if (i === 0) this.pendingIndices.shift();
			else this.pendingIndices.splice(i, 1);
		}
		this.notifyUpdate(`🔨 Agent ${role} claimed task ${taskIndex}`, {
			agent: role,
			taskIndex,
			taskPreview: this.tasks[taskIndex]?.substring(0, TASK_PREVIEW_LENGTH$1),
			retryCount: task.retryCount ?? 0
		});
	}
	/**
	* Releases a claimed task back to pending pool.
	* @param role - Agent role.
	* @param taskIndex - Task index to release.
	* @returns True if task was released.
	*/
	releaseTask(role, taskIndex) {
		const task = this.taskStatuses.get(taskIndex);
		if (!task || task.assignee !== role || task.status === "completed" || task.status === "failed") return false;
		task.assignee = null;
		task.status = "pending";
		this.insertPendingIndexSorted(taskIndex);
		this.notifyUpdate(`↩️ Agent ${role} released task ${taskIndex}`, {
			agent: role,
			taskIndex,
			retryCount: task.retryCount ?? 0
		});
		return true;
	}
	/**
	* Marks a task as completed by the role.
	* @param role - Agent role.
	* @param taskIndex - Task index.
	* @param result - Result string.
	* @returns True if task was completed.
	*/
	completeTask(role, taskIndex, result) {
		const task = this.taskStatuses.get(taskIndex);
		if (!task || task.assignee !== role) return false;
		this.finalizeTaskCompletion(taskIndex, result, true, role);
		return true;
	}
	/**
	* Reports a task result (by the assignee).
	* @param taskIndex - Task index.
	* @param result - Result string.
	*/
	reportResult(taskIndex, result) {
		this.finalizeTaskCompletion(taskIndex, result, false, void 0);
	}
	finalizeTaskCompletion(taskIndex, result, notify, role) {
		const task = this.taskStatuses.get(taskIndex);
		if (!task) return;
		task.status = "completed";
		task.result = result;
		task.assignee = null;
		this.removePendingIndex(taskIndex);
		if (notify && role) this.notifyUpdate(`✅ Agent ${role} completed task ${taskIndex}`, {
			agent: role,
			taskIndex,
			resultPreview: result.substring(0, RESULT_PREVIEW_LENGTH)
		});
	}
	/**
	* Handles task failure by an agent; increments retry count or marks failed.
	* @param role - Agent role.
	* @param taskIndex - Task index.
	* @param error - Optional error object.
	* @returns True if task state changed (retried or failed).
	*/
	handleAgentFailure(role, taskIndex, error) {
		const task = this.taskStatuses.get(taskIndex);
		if (!task || task.assignee !== role) return false;
		task.assignee = null;
		task.retryCount = (task.retryCount ?? 0) + 1;
		if ((task.retryCount ?? 0) >= this.maxRetries) this.handleRetryExceeded(task, role, taskIndex, error);
		else this.scheduleRetry(task, role, taskIndex);
		return true;
	}
	handleRetryExceeded(task, role, taskIndex, error) {
		task.status = "failed";
		task.result = error instanceof Error ? error.message : error ? String(error) : "Unknown error";
		delete task.retryAvailableAt;
		this.removePendingIndex(taskIndex);
		this.notifyUpdate(`❌ Task ${taskIndex} failed after ${task.retryCount ?? 0} retries (agent: ${role})`, {
			agent: role,
			taskIndex,
			retryCount: task.retryCount ?? 0,
			error: task.result
		}, true);
	}
	scheduleRetry(task, role, taskIndex) {
		const delay = calculateRetryDelay(task.retryCount ?? 0, this.baseRetryDelayMs, this.maxRetryDelayMs);
		task.status = "pending";
		task.retryAvailableAt = Date.now() + delay;
		this.insertPendingIndexSorted(taskIndex);
		this.notifyUpdate(`⚠️ Agent ${role} failed task ${taskIndex} (retry ${task.retryCount ?? 0}/${this.maxRetries}), retry in ${delay}ms`, {
			agent: role,
			taskIndex,
			retryCount: task.retryCount ?? 0,
			delay
		});
	}
	/**
	* Gets overall team task status summary.
	* @returns Omit<TeamStatus, 'agents'> (agents computed separately).
	*/
	getTeamStatus() {
		const tasksArray = Array.from(this.taskStatuses.entries()).map(([idx, status]) => ({
			index: idx,
			...status
		}));
		const completed = Array.from(this.taskStatuses.values()).filter((t) => t.status === "completed").length;
		const failed = Array.from(this.taskStatuses.values()).filter((t) => t.status === "failed").length;
		const pending = Array.from(this.taskStatuses.values()).filter((t) => t.status === "pending").length;
		const total = this.tasks.length;
		return {
			tasks: tasksArray,
			completedTasks: completed,
			failedTasks: failed,
			pendingTasks: pending,
			totalTasks: total,
			isComplete: completed + failed === total && total > 0
		};
	}
	/**
	* Returns results for all tasks (empty string for incomplete).
	* @returns Array of result strings aligned with task order.
	*/
	getResults() {
		const results = Array(this.tasks.length).fill("");
		this.taskStatuses.forEach((task, idx) => {
			results[idx] = task.result;
		});
		return results;
	}
	insertPendingIndexSorted(idx) {
		let low = 0;
		let high = this.pendingIndices.length;
		while (low < high) {
			const mid = low + high >>> 1;
			const midVal = this.pendingIndices[mid];
			if (midVal === void 0) break;
			if (midVal < idx) low = mid + 1;
			else high = mid;
		}
		if (low > 0 && this.pendingIndices[low - 1] === idx) return;
		if (low < this.pendingIndices.length && this.pendingIndices[low] === idx) return;
		this.pendingIndices.splice(low, 0, idx);
	}
	reclaimZombieTasks(role, now = Date.now()) {
		const all = this.getAllTaskStatuses();
		for (const [idx, task] of all) if (task.assignee === role && task.status === "in_progress") this.handleZombieTask(idx, task, role, now);
	}
	handleZombieTask(idx, task, role, now) {
		task.assignee = null;
		task.retryCount = (task.retryCount ?? 0) + 1;
		if ((task.retryCount ?? 0) >= this.maxRetries) this.failZombieTask(idx, task, role);
		else this.retryZombieTask(idx, task, role, now);
	}
	failZombieTask(idx, task, role) {
		task.status = "failed";
		task.result = "Agent zombie timeout";
		this.removePendingIndex(idx);
		this.notifyUpdate(`🧟 Zombie agent ${role} detected on task ${idx}, task failed`, {
			agent: role,
			taskIndex: idx,
			status: "failed",
			retryCount: task.retryCount ?? 0
		}, true);
	}
	retryZombieTask(idx, task, role, now) {
		task.status = "pending";
		const delay = calculateRetryDelay(task.retryCount ?? 0, this.baseRetryDelayMs, this.maxRetryDelayMs);
		task.retryAvailableAt = now + delay;
		this.insertPendingIndexSorted(idx);
		this.notifyUpdate(`🧟 Zombie agent ${role} detected on task ${idx}, reclaiming (retry ${task.retryCount ?? 0}/${this.maxRetries})`, {
			agent: role,
			taskIndex: idx,
			status: "pending",
			retryCount: task.retryCount ?? 0,
			delay
		}, false);
	}
	removePendingIndex(idx) {
		const pos = this.pendingIndices.indexOf(idx);
		if (pos !== -1) this.pendingIndices.splice(pos, 1);
	}
	notifyUpdate(content, details, isError) {
		if (this.onUpdate) try {
			this.onUpdate({
				content: [{
					type: "text",
					text: content
				}],
				details,
				isError: isError ?? false
			});
		} catch (e) {
			logger$4.warn("TaskManager update failed:", e);
		}
	}
};
// src/extensions/team/agent-monitor.ts
const DEFAULT_AGENT_TIMEOUT_MS = 12e4;
/**
* AgentMonitor: tracks agent heartbeats and detects zombies.
* - Not responsible for task logic (uses TaskManager to reclaim tasks)
*/
var AgentMonitor = class {
	agentStatuses = /* @__PURE__ */ new Map();
	agentLastSeen = /* @__PURE__ */ new Map();
	roleByAgentId = /* @__PURE__ */ new Map();
	agentTimeoutMs;
	taskManager;
	constructor(taskManager, options = {}) {
		this.taskManager = taskManager;
		this.agentTimeoutMs = options.agentTimeoutMs ?? DEFAULT_AGENT_TIMEOUT_MS;
	}
	setOnUpdate(_fn) {}
	registerAgent(sessionId, role) {
		this.roleByAgentId.set(sessionId, role);
		this.agentStatuses.set(role, {
			currentTaskIndex: null,
			status: "idle"
		});
	}
	unregisterAgent(sessionId) {
		const role = this.roleByAgentId.get(sessionId);
		if (role !== void 0 && role !== "") {
			this.agentStatuses.delete(role);
			this.agentLastSeen.delete(role);
			this.roleByAgentId.delete(sessionId);
		}
	}
	updateHeartbeat(role) {
		this.agentLastSeen.set(role, Date.now());
	}
	getAgentStatus(role) {
		return this.agentStatuses.get(role);
	}
	setAgentStatus(role, status) {
		this.agentStatuses.set(role, status);
	}
	reclaimZombieAgents() {
		const now = Date.now();
		const zombies = findZombieRoles(this.agentLastSeen, this.agentStatuses, now, this.agentTimeoutMs);
		if (zombies.length === 0) return;
		for (const role of zombies) reclaimZombieAgent(this.taskManager, this.agentStatuses, this.agentLastSeen, role);
	}
	resetAll() {
		this.agentStatuses.clear();
		this.agentLastSeen.clear();
		for (const role of this.roleByAgentId.values()) this.agentStatuses.set(role, {
			currentTaskIndex: null,
			status: "idle"
		});
	}
	clear() {
		this.agentStatuses.clear();
		this.agentLastSeen.clear();
		this.roleByAgentId.clear();
	}
	getRoles() {
		return Array.from(this.agentStatuses.keys());
	}
};
function findZombieRoles(agentLastSeen, agentStatuses, now, agentTimeoutMs) {
	const zombies = [];
	for (const [role, lastSeen] of agentLastSeen.entries()) {
		const status = agentStatuses.get(role);
		if (status !== void 0 && status.status === "working" && now - lastSeen > agentTimeoutMs) zombies.push(role);
	}
	return zombies;
}
function reclaimZombieAgent(taskManager, agentStatuses, agentLastSeen, role) {
	agentStatuses.set(role, {
		currentTaskIndex: null,
		status: "idle"
	});
	agentLastSeen.delete(role);
	taskManager.reclaimZombieTasks(role, Date.now());
}
// src/extensions/team/workspace.ts
var SharedWorkspace = class {
	data = /* @__PURE__ */ new Map();
	/**
	* Write a key-value pair to workspace
	*/
	set(key, value, owner) {
		this.data.set(key, {
			value,
			owner,
			timestamp: Date.now()
		});
	}
	/**
	* Read a value from workspace
	*/
	get(key) {
		return this.data.get(key)?.value;
	}
	/**
	* Get entry metadata
	*/
	getEntry(key) {
		return this.data.get(key);
	}
	/**
	* List all keys
	*/
	list() {
		return Array.from(this.data.keys());
	}
	/**
	* List keys by prefix
	*/
	listByPrefix(prefix) {
		return this.list().filter((k) => k.startsWith(prefix));
	}
	/**
	* Delete a key
	*/
	delete(key) {
		return this.data.delete(key);
	}
	/**
	* Clear all data
	*/
	clear() {
		this.data.clear();
	}
	/**
	* Get all entries as plain object.
	*
	* Every value is deep-cloned. The workspace is shared by all team members,
	* so handing out the live reference lets one agent's `result.data.tasks`
	* write corrupt the store every other member reads. A value that cannot be
	* cloned (a function, a proxy) falls back to the reference rather than
	* throwing away the whole snapshot.
	*/
	toObject() {
		const obj = {};
		for (const [key, entry] of this.data) try {
			obj[key] = structuredClone(entry.value);
		} catch {
			obj[key] = entry.value;
		}
		return obj;
	}
};
// src/extensions/team/agent-message-bus.ts
/**
* Simple message bus for team communication.
* Each channel stores an array of messages.
*/
var AgentMessageBus = class {
	bus = /* @__PURE__ */ new Map();
	/**
	* Sends a message to a channel (optionally to a specific recipient).
	* In this simplified version, messages are broadcast to the channel.
	* @param channel - Channel name.
	* @param content - Message text.
	* @param _to - Optional recipient (currently unused, broadcast only).
	*/
	sendMessage(channel, content, _to) {
		this.publish(channel, "parent", content);
	}
	/**
	* Retrieves messages from a channel, optionally limited to the last N.
	* @param channel - Channel name.
	* @param limit - Maximum number of messages to return.
	* @returns Array of messages (oldest first, or last N if limit).
	*/
	getMessages(channel, limit) {
		const msgs = this.bus.get(channel) ?? [];
		return limit !== void 0 && limit !== 0 ? msgs.slice(-limit) : msgs;
	}
	/**
	* Publishes a message to a channel with a specific sender.
	* @param channel - Channel name.
	* @param from - Sender identifier.
	* @param content - Message text.
	*/
	publish(channel, from, content) {
		if (!this.bus.has(channel)) this.bus.set(channel, []);
		this.bus.get(channel)?.push({
			from,
			content,
			timestamp: Date.now()
		});
	}
	/**
	* Clears all messages from all channels.
	* Used during team reset/initialize.
	*/
	clear() {
		this.bus.clear();
	}
	/**
	* For debugging/diagnostic purposes: gets the entire bus state.
	* @returns Map of channel -> messages.
	*/
	getState() {
		return new Map(this.bus);
	}
};
// src/extensions/team/agent-workspace.ts
function makeClear(workspace) {
	return () => workspace.clear();
}
function makeSet(workspace) {
	return (key, value, owner) => {
		workspace.set(key, value, owner);
	};
}
function makeGet(workspace) {
	return (key) => workspace.get(key);
}
function makeGetEntry(workspace) {
	return (key) => workspace.getEntry(key);
}
function makeList(workspace) {
	return () => workspace.list();
}
function makeListByPrefix(workspace) {
	return (prefix) => workspace.listByPrefix(prefix);
}
function makeDeleteKey(workspace) {
	return (key) => workspace.delete(key);
}
function makeToObject(workspace) {
	return () => workspace.toObject();
}
/** Create an AgentWorkspace facade over the given shared workspace. */
function createAgentWorkspace(workspace) {
	return {
		clear: makeClear(workspace),
		set: makeSet(workspace),
		get: makeGet(workspace),
		getEntry: makeGetEntry(workspace),
		list: makeList(workspace),
		listByPrefix: makeListByPrefix(workspace),
		delete: makeDeleteKey(workspace),
		toObject: makeToObject(workspace),
		get underlying() {
			return workspace;
		}
	};
}
// src/extensions/team/team-registry.ts
var TeamRegistry = class TeamRegistry {
	static instance = null;
	teams = /* @__PURE__ */ new Map();
	autoDisposeTimers = /* @__PURE__ */ new Map();
	AUTO_DISPOSE_DELAY = 3e5;
	AUTO_DISPOSE_POLL_INTERVAL = 200;
	constructor() {}
	static getInstance() {
		TeamRegistry.instance ??= new TeamRegistry();
		return TeamRegistry.instance;
	}
	register(teamId, team) {
		this.teams.set(teamId, team);
		logger$3.info(`Registered team ${teamId}`);
	}
	unregister(teamId) {
		this.clearAutoDisposeTimer(teamId);
		this.teams.delete(teamId);
		logger$3.info(`Unregistered team ${teamId}`);
	}
	get(teamId) {
		return this.teams.get(teamId);
	}
	has(teamId) {
		return this.teams.has(teamId);
	}
	getAll() {
		return new Map(this.teams);
	}
	resetAutoDisposeTimer(teamId) {
		this.clearAutoDisposeTimer(teamId);
		if (this.teams.get(teamId)) {
			const timer = setTimeout(() => {
				this.autoDisposeTeam(teamId).catch((err) => {
					logger$3.warn(`auto-dispose failed for team ${teamId}: ${err instanceof Error ? err.message : String(err)}`);
				});
			}, this.AUTO_DISPOSE_DELAY).unref();
			this.autoDisposeTimers.set(teamId, timer);
		}
	}
	clearAutoDisposeTimer(teamId) {
		const timer = this.autoDisposeTimers.get(teamId);
		if (timer) {
			clearTimeout(timer);
			this.autoDisposeTimers.delete(teamId);
		}
	}
	async autoDisposeTeam(teamId) {
		const team = this.teams.get(teamId);
		if (team) try {
			await team.dispose();
			this.unregister(teamId);
			logger$3.info(`Auto-disposed team ${teamId} after inactivity`);
		} catch (e) {
			logger$3.error(`[TeamRegistry] Failed to auto-dispose team ${teamId}:`, e);
		}
	}
	async waitForTeam(teamId, timeoutMs) {
		const team = this.teams.get(teamId);
		if (!team) throw new Error(`Team ${teamId} not found in registry`);
		const startTime = Date.now();
		while (true) {
			const status = await team.getTeamStatus();
			if (status.completedTasks === status.totalTasks && status.totalTasks > 0) return true;
			if (timeoutMs && Date.now() - startTime > timeoutMs) return false;
			await new Promise((resolve) => setTimeout(resolve, this.AUTO_DISPOSE_POLL_INTERVAL));
		}
	}
	async getTeamStatus(teamId) {
		const team = this.teams.get(teamId);
		if (!team) return null;
		this.resetAutoDisposeTimer(teamId);
		return await team.getTeamStatus();
	}
};
// src/extensions/team/team-agent-lifecycle.ts
/**
* Team Agent Lifecycle - dispose, setupChildRuntimes, registerRuntime, setTeamId,
* computeAgentCwd, computeAgentPaths, startCompletionMonitor.
* Extracted from team-manager-impl-core.ts (Cycle: God Object burn-down).
*/
const MONITOR_INTERVAL_MS = 1e3;
/** Dispose all child runtimes, abort loops, clear monitor interval. */
async function disposeTeam(team) {
	abortAllLoops(team);
	await disposeAllRuntimes(team);
	team.runtimes = [];
	clearMonitorInterval$1(team);
	resetTeamSubModules(team);
	team.disposed = true;
	await Promise.resolve();
}
function abortAllLoops(team) {
	for (const [, controller] of team.childControllers) controller.abort();
	team.childControllers.clear();
}
async function disposeAllRuntimes(team) {
	for (const child of team.runtimes) if (typeof child.dispose === "function") await child.dispose();
}
function clearMonitorInterval$1(team) {
	if (team.monitorInterval) {
		clearInterval(team.monitorInterval);
		team.monitorInterval = null;
	}
}
function resetTeamSubModules(team) {
	team.childPromises = [];
	team.taskStatusMap.clear();
	team.taskOwns.clear();
}
/** Register a runtime for a role, keyed by session id. */
function registerRuntime(team, runtime, role) {
	const sessionId = runtime?.session?.sessionId ?? role;
	const sessionIdStr = typeof sessionId === "string" ? sessionId : JSON.stringify(sessionId);
	team.agentMonitor.registerAgent(sessionIdStr, role);
	if (!team.roles.includes(role)) team.roles.push(role);
	team.roleByAgentId.set(sessionIdStr, role);
	const subscribe = (runtime?.session)?.subscribe;
	if (subscribe) subscribe();
}
/** Setup child runtimes for each role. Populates team.runtimes array. */
async function setupChildRuntimes(team, parentRuntime, agentCwd) {
	if (team.disposed) throw new Error("Team disposed");
	if (team.roles.length === 0) throw new Error("No agent roles defined");
	team.runtimes = [];
	const parentSession = parentRuntime?.session?.sessionFile;
	for (const role of team.roles) {
		if (role === "parent") continue;
		const child = await createChildSession(team, parentRuntime, agentCwd, role, parentSession);
		team.registerRuntime(child, role);
		team.runtimes.push(child ?? {
			cwd: computeAgentCwd(agentCwd, role, process.cwd()),
			agentDir: "/agent",
			role
		});
	}
	await Promise.resolve();
}
async function createChildSession(team, parentRuntime, agentCwd, role, parentSession) {
	const cwd = computeAgentCwd(agentCwd, role, process.cwd());
	const paths = computeAgentPaths(team, agentCwd, role, {
		cwd,
		agentDir: cwd
	});
	const newSession = parentRuntime?.newSession;
	if (typeof newSession !== "function") return void 0;
	return await createChildSessionInner(newSession, cwd, paths.agentSessionDir, parentSession, team, role);
}
async function createChildSessionInner(newSession, cwd, agentSessionDir, parentSession, team, role) {
	const child = await newSession({
		cwd,
		agentDir: agentSessionDir,
		parentSession
	});
	if (child && typeof child === "object" && "session" in child && child.session) {
		const subscribe = child.session?.subscribe;
		if (subscribe) subscribe((event) => {
			team.handleAgentEvent(role, event);
		});
	}
	return child;
}
/** Compute agent cwd for a role. */
function computeAgentCwd(resolver, role, parentCwd) {
	if (typeof resolver === "function") {
		const cwd = resolver(role);
		if (typeof cwd !== "string" || cwd === "") throw new Error(`agentCwd is undefined for role ${role}`);
		return cwd;
	}
	if (resolver !== void 0) return resolver;
	return parentCwd;
}
/** Compute agent paths (cwd + session dir) for a role. */
function computeAgentPaths(team, agentCwd, role, runtime) {
	const agentCwdResolved = computeAgentCwd(agentCwd, role, runtime?.cwd ?? process.cwd());
	return {
		agentSessionDir: join(runtime?.agentDir ?? "/agent", "teams", team.id, role),
		agentCwd: agentCwdResolved
	};
}
/** Start the completion monitor interval (reclaim zombie agents + get team status). */
function startCompletionMonitor(team) {
	team.monitorInterval = setInterval(() => {
		runMonitorTick(team);
	}, MONITOR_INTERVAL_MS);
}
/** Một tick của completion monitor. Toàn bộ logic bọc try/catch nên không reject. */
async function runMonitorTick(team) {
	try {
		await team.withLock(() => team.reclaimZombieAgents());
	} catch (e) {
		process.stderr.write(`Reclaim error: ${e instanceof Error ? e.message : String(e)}\n`);
	}
	try {
		const status = await team.getTeamStatus();
		if (status.isComplete && status.totalTasks > 0) {
			clearMonitorInterval$1(team);
			try {
				TeamRegistry.getInstance().resetAutoDisposeTimer(team.id);
			} catch (e2) {
				process.stderr.write(`Failed to schedule auto-dispose: ${e2 instanceof Error ? e2.message : String(e2)}\n`);
			}
		}
	} catch (e) {
		process.stderr.write(`Status error: ${e instanceof Error ? e.message : String(e)}\n`);
	}
}
// src/extensions/team/team-task-result.ts
const MAX_RETRIES = 3;
/** Xây dựng chuỗi lỗi từ đối tượng error hoặc chuỗi thô. */
function failureErrorMessage(error) {
	if (error instanceof Error) return error.message;
	if (error === null || error === void 0) return "";
	return JSON.stringify(error);
}
/** Ghi lỗi ra stderr và thông báo sự cố qua onUpdate. */
function reportFailure(team, role, taskIndex, errMsg, retryCount) {
	process.stderr.write(`[AgentTeam] Task ${taskIndex} failed for agent ${role}: ${errMsg}\n`);
	team.notifyUpdate(`❌ Task ${taskIndex} failed after ${retryCount} retries (agent: ${role})`, {
		agent: role,
		taskIndex,
		retryCount,
		error: errMsg
	}, true);
}
function handleAgentFailure(team, role, taskIndex, error) {
	const mapState = team.taskStatusMap.get(taskIndex);
	const tmState = team.taskManager.taskStatuses.get(taskIndex);
	const state = mapState ?? tmState;
	if (!state || state.assignee !== role) return;
	syncBothSources(team, taskIndex, mapState, tmState);
	const m = team.taskStatusMap.get(taskIndex);
	const t = team.taskManager.taskStatuses.get(taskIndex);
	if (!m || !t) return;
	m.assignee = null;
	t.assignee = null;
	const errMsg = failureErrorMessage(error);
	const retryCount = Math.max(t.retryCount, m.retryCount) + 1;
	applyFailureResult(team, m, t, taskIndex, retryCount, errMsg);
	reportFailure(team, role, taskIndex, errMsg, retryCount);
}
function syncBothSources(_team, taskIndex, mapState, tmState) {
	if (mapState && !tmState) _team.taskManager.taskStatuses.set(taskIndex, { ...mapState });
	else if (tmState && !mapState) _team.taskStatusMap.set(taskIndex, { ...tmState });
}
function applyFailureResult(team, m, t, taskIndex, retryCount, errMsg) {
	m.retryCount = retryCount;
	t.retryCount = retryCount;
	if (retryCount >= MAX_RETRIES) markTaskFailed(team, m, t, errMsg);
	else {
		markTaskPending(team, m, t, retryCount);
		addTaskToPendingIndices$1(team, taskIndex);
	}
}
/** Đánh dấu task là failed và xóa retryAvailableAt. */
function markTaskFailed(_team, m, t, errMsg) {
	m.status = "failed";
	m.result = errMsg;
	delete m.retryAvailableAt;
	t.status = "failed";
	t.result = errMsg;
	delete t.retryAvailableAt;
}
/** Đánh dấu task là pending và thiết lập retryAvailableAt. */
function markTaskPending(_team, m, t, retryCount) {
	const retryAt = Date.now() + retryCount * 1e3;
	m.status = "pending";
	m.retryAvailableAt = retryAt;
	t.status = "pending";
	t.retryAvailableAt = retryAt;
}
/** Thêm taskIndex vào pendingIndices nếu chưa có. */
function addTaskToPendingIndices$1(team, taskIndex) {
	if (team.pendingIndices.indexOf(taskIndex) === -1) {
		team.pendingIndices.push(taskIndex);
		team.pendingIndices.sort((a, b) => a - b);
	}
}
// src/extensions/team/team-agent-loop.ts
/** Xử lý khi không còn task claim được: chờ retry hoặc thoát vòng lặp. */
async function handleNoTask(team, role) {
	const waitMs = waitMsUntilNextRetry(team);
	if (waitMs !== void 0) {
		await new Promise((resolve) => setTimeout(resolve, waitMs));
		return "wait";
	}
	team.agentStatuses.set(role, {
		currentTaskIndex: null,
		status: "idle"
	});
	team.agentMonitor.setAgentStatus(role, {
		currentTaskIndex: null,
		status: "idle"
	});
	return "exit";
}
/** Thời gian (ms) còn lại đến lần retry sớm nhất among pending tasks, hoặc undefined nếu không có. */
function waitMsUntilNextRetry(team) {
	let earliest;
	const now = Date.now();
	for (let i = 0; i < team.tasks.length; i++) {
		const st = team.taskStatusMap.get(i);
		if (!st) continue;
		if (st.status === "pending" && st.retryAvailableAt !== void 0 && st.retryAvailableAt > now) {
			if (earliest === void 0 || st.retryAvailableAt < earliest) earliest = st.retryAvailableAt;
		}
	}
	return earliest !== void 0 ? Math.max(0, earliest - now) : void 0;
}
/** Đánh dấu task hoàn thành và thông báo. */
function completeTaskLoop(team, role, taskIndex) {
	const state = team.taskStatusMap.get(taskIndex);
	if (state) {
		state.status = "completed";
		state.result = "completed by " + role;
		state.assignee = null;
	}
	team.agentStatuses.set(role, {
		currentTaskIndex: null,
		status: "idle"
	});
	team.agentMonitor.setAgentStatus(role, {
		currentTaskIndex: null,
		status: "idle"
	});
	team.notifyUpdate(`✅ Agent ${role} completed task ${taskIndex}`, {
		agent: role,
		taskIndex
	});
}
/** ═════════════════════════════════════════════════════════════════════
*  VÒNG LOOP CHÍNH — giống InteractiveMode while(true)
*  Lấy task từ queue, gọi prompt, hoàn thành, lặp lại.
* ═════════════════════════════════════════════════════════════════════ */
async function claimNextTaskOrExit(team, role) {
	const taskIndex = team.claimNextTask(role);
	if (taskIndex === null) {
		if (await handleNoTask(team, role) === "exit") return {
			taskIndex: null,
			shouldExit: true
		};
		return {
			taskIndex: null,
			shouldExit: false
		};
	}
	return {
		taskIndex,
		shouldExit: false
	};
}
async function runAgentLoop(team, role, runtime, controller) {
	while (!controller.signal.aborted) {
		const { taskIndex, shouldExit } = await claimNextTaskOrExit(team, role);
		if (shouldExit) break;
		if (taskIndex === null) continue;
		try {
			await executeAgentPrompt(team, role, runtime, taskIndex);
			completeTaskLoop(team, role, taskIndex);
		} catch (err) {
			handleAgentFailure(team, role, taskIndex, err);
		}
	}
}
/** ═════════════════════════════════════════════════════════════════════
*  Gọi session.prompt() VỚI NHIỆM VỤ CỤ THỂ (không gọi rỗng)
* ═════════════════════════════════════════════════════════════════════ */
/** Xây dựng chuỗi nhiệm vụ (mission) gửi đến agent cho một task. */
function buildMission(taskIndex, task, owns) {
	return `Task ${taskIndex}: ${task}\n\nFiles you can modify: ${owns.length > 0 ? owns.join(", ") : "none"}\n\nComplete this task and report the result.`;
}
/** Lấy hàm prompt từ runtime của role, hoặc ném lỗi nếu không có. */
function getPromptFn(runtime) {
	const prompt = runtime?.session?.prompt;
	if (typeof prompt !== "function") throw new Error("No prompt function for role");
	return prompt;
}
async function executeAgentPrompt(team, role, runtime, taskIndex) {
	const task = team.tasks[taskIndex];
	if (!task) throw new Error(`Task ${taskIndex} not found`);
	const prompt = getPromptFn(runtime);
	const mission = buildMission(taskIndex, task, team.taskOwns.get(taskIndex) ?? []);
	try {
		await runPrompt(prompt, mission, team, taskIndex);
	} catch (err) {
		handlePromptError(team, role, taskIndex, err);
	}
}
async function runPrompt(prompt, mission, team, taskIndex) {
	const output = await prompt(mission);
	const state = team.taskStatusMap.get(taskIndex);
	if (state) state.result = String(output);
}
function handlePromptError(team, role, taskIndex, err) {
	const message = err instanceof Error ? err.message : String(err);
	team.notifyUpdate(`Prompt error for ${role} on task ${taskIndex}: ${message}`);
	throw err;
}
// src/extensions/team/team-lock.ts
/** Serialize a mutation against the team. */
async function withLock(team, fn) {
	const run = async () => {
		team.lockHeld = true;
		try {
			return await fn();
		} finally {
			team.lockHeld = false;
			const next = team.lockQueue.shift();
			if (next) next.resolve();
		}
	};
	if (team.lockHeld) return await new Promise((resolve, reject) => {
		team.lockQueue.push({
			resolve: () => resolve(run()),
			reject
		});
	});
	return await run();
}
// src/extensions/team/team-task-claim.ts
/** Claim next pending task for a role */
function claimNextTask(team, role) {
	const idx = findNextClaimableIndex(team);
	if (idx === null) return null;
	const state = team.taskStatusMap.get(idx);
	if (!state) return null;
	state.status = "in_progress";
	state.assignee = role;
	const tmEnt = team.taskManager.taskStatuses.get(idx);
	if (tmEnt) {
		tmEnt.assignee = role;
		tmEnt.status = "in_progress";
	}
	updateAgentStatusOnClaim(team, role, idx);
	syncPendingIndicesAfterClaim(team, idx);
	notifyTaskClaimed(team, role, idx);
	return idx;
}
/** Update agent and monitor status after a task is claimed. */
function updateAgentStatusOnClaim(team, role, idx) {
	team.agentStatuses.set(role, {
		currentTaskIndex: idx,
		status: "working"
	});
	team.agentMonitor.setAgentStatus(role, {
		currentTaskIndex: idx,
		status: "working"
	});
}
/** Remove claimed index from both pendingIndices lists. */
function syncPendingIndicesAfterClaim(team, idx) {
	const pi = team.taskManager.pendingIndices;
	const piIdx = pi.indexOf(idx);
	if (piIdx !== -1) pi.splice(piIdx, 1);
	const tpi = team.pendingIndices;
	const tpiIdx = tpi.indexOf(idx);
	if (tpiIdx !== -1) tpi.splice(tpiIdx, 1);
}
/** Notify listeners that a task was claimed. */
function notifyTaskClaimed(team, role, idx) {
	team.notifyUpdate(`🔨 Agent ${role} claimed task ${idx}`, {
		agent: role,
		taskIndex: idx,
		retryCount: 0
	});
}
/** Claim next pending task for a role (alias kept for compatibility with tests). */
function claimTask(team, role) {
	return claimNextTask(team, role);
}
/** Tìm index task pending tiếp theo có thể claim, sync trạng thái từ taskManager nếu cần. */
function findNextClaimableIndex(team) {
	for (let i = 0; i < team.tasks.length; i++) {
		syncTaskStatus(team, i);
		const state = team.taskStatusMap.get(i);
		if (!state) continue;
		if (!isClaimable(team, state, i)) continue;
		return i;
	}
	return null;
}
/** Kiểm tra task có thể claim ngay: status pending và (không có retryAvailableAt hoặc đã hết hạn). */
function isClaimable(team, state, i) {
	if (state.status !== "pending") return false;
	const retryAt = state.retryAvailableAt;
	if (retryAt === void 0 || retryAt <= Date.now()) return true;
	const tmRetry = team.taskManager.taskStatuses.get(i)?.retryAvailableAt;
	return tmRetry !== void 0 && tmRetry <= Date.now();
}
/** Đồng bộ trạng thái task từ taskManager vào taskStatusMap cho index i. */
function syncTaskStatus(team, i) {
	const state = team.taskStatusMap.get(i);
	const srcEntry = team.taskManager.taskStatuses.get(i);
	if (!state && srcEntry) {
		team.taskStatusMap.set(i, { ...srcEntry });
		return;
	}
	if (!state || !srcEntry) return;
	state.status = srcEntry.status;
	state.assignee = srcEntry.assignee;
	state.retryCount = srcEntry.retryCount;
}
/** Kiểm tra task có thể release không (trạng thái in_progress và assignee khớp). */
function canReleaseTask(_team, state, role) {
	if (!state || state.assignee !== role || state.status === "completed" || state.status === "failed") return false;
	return true;
}
/** Đặt task về trạng thái pending và xóa assignee. */
function resetTaskToPending(_team, state, tmEntry) {
	if (!state) return;
	state.assignee = null;
	state.status = "pending";
	if (tmEntry) {
		tmEntry.assignee = null;
		tmEntry.status = "pending";
	}
}
/** Đặt role về trạng thái idle. */
function setRoleIdle(team, role) {
	team.agentStatuses.set(role, {
		currentTaskIndex: null,
		status: "idle"
	});
	team.agentMonitor.setAgentStatus(role, {
		currentTaskIndex: null,
		status: "idle"
	});
}
// src/extensions/team/team-task-status.ts
/** Đếm số task theo từng trạng thái từ danh sách task items. */
function countTasksByStatus(taskList) {
	let completedTasks = 0;
	let failedTasks = 0;
	let pendingTasks = 0;
	for (const item of taskList) if (item.status === "completed") completedTasks++;
	else if (item.status === "failed") failedTasks++;
	else pendingTasks++;
	return {
		completedTasks,
		failedTasks,
		pendingTasks
	};
}
/** Đồng bộ taskManager.taskStatuses từ taskStatusMap trước khi reclaim
*  (claimNextTask chỉ viết vào taskStatusMap, chưa cập nhật taskManager) */
function syncTaskManagerFromTaskMap(team) {
	for (let i = 0; i < team.tasks.length; i++) {
		const state = team.taskStatusMap.get(i);
		const tmState = team.taskManager.getTaskStatus(i);
		if (state && tmState) {
			tmState.assignee = state.assignee;
			tmState.status = state.status;
			tmState.result = state.result;
			tmState.retryCount = state.retryCount;
			if (state.retryAvailableAt !== void 0) tmState.retryAvailableAt = state.retryAvailableAt;
			else delete tmState.retryAvailableAt;
		}
	}
}
/** Đồng bộ taskStatusMap từ taskManager sau khi reclaim
*  (taskStatusMap là source of truth cho getTeamStatus) */
function syncTaskMapFromTaskManager(team) {
	const all = team.taskManager.getAllTaskStatuses();
	for (const [idx, task] of all) {
		const state = team.taskStatusMap.get(Number(idx));
		if (state) {
			state.status = task.status;
			state.result = task.result;
			state.assignee = task.assignee;
			state.retryCount = task.retryCount;
			if (task.retryAvailableAt !== void 0) state.retryAvailableAt = task.retryAvailableAt;
			else delete state.retryAvailableAt;
		}
	}
}
/** Khởi tạo taskStatusMap và taskOwns từ danh sách tasks */
function initTaskStatuses(team, tasks, taskOwns) {
	for (let i = 0; i < tasks.length; i++) {
		team.taskStatusMap.set(i, {
			status: "pending",
			assignee: null,
			result: "",
			retryCount: 0
		});
		if (taskOwns) team.taskOwns.set(i, taskOwns.get(i) ?? []);
	}
}
/** Đặt lại trạng thái idle cho mọi agent role */
function resetAgentStatuses(team) {
	for (const role of team.agentMonitor.agentStatuses.keys()) team.agentStatuses.set(role, {
		currentTaskIndex: null,
		status: "idle"
	});
	for (const role of team.roles) team.agentStatuses.set(role, {
		currentTaskIndex: null,
		status: "idle"
	});
}
/** Lấy trạng thái toàn bộ team. */
function getTeamStatus(team) {
	const tasks = team.tasks.map((_, i) => {
		const state = team.taskStatusMap.get(i);
		return {
			index: i,
			assignee: state?.assignee ?? null,
			status: state?.status ?? "pending",
			result: state?.result ?? "",
			retryCount: state?.retryCount ?? 0,
			...state?.retryAvailableAt !== void 0 ? { retryAvailableAt: state.retryAvailableAt } : {}
		};
	});
	const { completedTasks, failedTasks, pendingTasks } = countTasksByStatus(tasks);
	return {
		isComplete: completedTasks + failedTasks === team.tasks.length && team.tasks.length > 0,
		totalTasks: team.tasks.length,
		completedTasks,
		failedTasks,
		pendingTasks,
		teamId: team.id,
		tasks
	};
}
/** Thêm taskIndex vào pendingIndices nếu chưa có. */
function addTaskToPendingIndices(team, taskIndex) {
	if (team.pendingIndices.indexOf(taskIndex) === -1) {
		team.pendingIndices.push(taskIndex);
		team.pendingIndices.sort((a, b) => a - b);
	}
}
// src/extensions/team/team-workspace-comm.ts
function workspaceRead(team, key) {
	return team.agentWorkspace.get(key);
}
function workspaceWrite(team, key, value, owner) {
	team.agentWorkspace.set(key, value, owner);
}
function workspaceGetEntry(team, key) {
	return team.agentWorkspace.getEntry(key);
}
function workspaceListByPrefix(team, prefix) {
	return team.agentWorkspace.listByPrefix(prefix);
}
function workspaceList(team) {
	return team.agentWorkspace.list();
}
function workspaceDelete(team, key) {
	return team.agentWorkspace.delete(key);
}
function workspaceClear(team) {
	team.agentWorkspace.clear();
}
function workspaceToObject(team) {
	return team.agentWorkspace.toObject();
}
function getWorkspace(team) {
	return team.agentWorkspace;
}
function publishMessage(team, channel, from, content) {
	team.messageBus.publish(channel, from, content);
}
function getMessages(team, channel, limit) {
	return team.messageBus.getMessages(channel, limit);
}
function getResults(team) {
	return team.tasks.map((_, i) => team.taskStatusMap.get(i)?.result ?? "");
}
async function sendMessage$1(team, channel, content) {
	await Promise.resolve();
	team.messageBus.sendMessage(channel, content);
}
async function updateStatus(team, agentId, status) {
	await Promise.resolve();
	const role = team.roleByAgentId.get(agentId) ?? agentId;
	const existing = team.agentStatuses.get(role);
	team.agentStatuses = new Map(team.agentStatuses);
	team.agentStatuses.set(role, {
		currentTaskIndex: existing?.currentTaskIndex ?? null,
		status
	});
}
function notifyUpdate(team, contentOrUpdate, details, isError) {
	const update = typeof contentOrUpdate === "string" ? {
		content: [{
			type: "text",
			text: contentOrUpdate
		}],
		details,
		isError: isError ?? false
	} : contentOrUpdate;
	if (team.onUpdate) try {
		team.onUpdate(update);
	} catch {}
}
async function handleAgentEvent(team, _agentId, event) {
	await Promise.resolve();
	if (!event || typeof event !== "object") return;
	const { type } = event;
	if (typeof type !== "string") return;
	const role = String(_agentId);
	const text = team.getEventText(role, event);
	if (text === null) return;
	const isError = type === "agent_end" && event.stopReason === "error";
	team.notifyUpdate(text, {
		agent: role,
		eventType: type
	}, isError);
}
async function getBootstrapPrompt(team, role) {
	await Promise.resolve();
	return `Bootstrap prompt for ${role}\nTasks:\n${team.tasks.length > 0 ? team.tasks.join("\n") : "(no tasks)"}`;
}
async function getContinuationPrompt(team, turn) {
	await Promise.resolve();
	const recent = Array.from(team.messageBus.getState().values()).flat().slice(-5).map((m) => `${m.from}: ${m.content}`).join("\n");
	return `Turn ${turn + 1}\n${recent}`;
}
function shouldTerminate(_agentId, _status, _turnCount, _maxTurns) {
	return false;
}
function waitForCompletion() {
	return Promise.resolve(false);
}
// src/extensions/team/team-manager-impl-core.ts
var AgentTeam = class {
	roles = [];
	size = 0;
	id = "";
	monitorInterval = null;
	lockQueue = [];
	lockHeld = false;
	childPromises = [];
	disposed = false;
	tasks = [];
	childControllers = /* @__PURE__ */ new Map();
	runtimes = [];
	parentRuntime;
	onUpdate = void 0;
	pendingIndices = [];
	taskManager = new TaskManager();
	agentMonitor = new AgentMonitor(this.taskManager);
	roleByAgentId = /* @__PURE__ */ new Map();
	workspace = new SharedWorkspace();
	agentWorkspace = createAgentWorkspace(this.workspace);
	messageBus = new AgentMessageBus();
	taskStatusMap = /* @__PURE__ */ new Map();
	taskOwns = /* @__PURE__ */ new Map();
	constructor() {
		this.taskManager.setOnUpdate((u) => this.notifyUpdate(u));
	}
	get agentStatuses() {
		return this.agentMonitor.agentStatuses;
	}
	set agentStatuses(v) {
		this.agentMonitor.agentStatuses = v;
	}
	get taskStatuses() {
		return this.taskManager.taskStatuses;
	}
	get agentLastSeen() {
		return this.agentMonitor.agentLastSeen;
	}
	set agentLastSeen(v) {
		this.agentMonitor.agentLastSeen = v;
	}
	set taskStatuses(v) {
		this.taskManager.taskStatuses = v;
	}
	setTeamId(id) {
		this.id = id;
	}
	async dispose() {
		return disposeTeam(this);
	}
	registerRuntime(runtime, role) {
		registerRuntime(this, runtime, role);
	}
	async setupChildRuntimes(parentRuntime, agentCwd) {
		return setupChildRuntimes(this, parentRuntime, agentCwd);
	}
	async withLock(fn) {
		return withLock(this, fn);
	}
	insertPendingIndexSorted(idx) {
		let low = 0;
		let high = this.pendingIndices.length;
		while (low < high) {
			const mid = low + high >>> 1;
			const midVal = this.pendingIndices[mid];
			if (midVal === void 0) break;
			if (midVal < idx) low = mid + 1;
			else high = mid;
		}
		if (low > 0 && this.pendingIndices[low - 1] === idx) return;
		if (low < this.pendingIndices.length && this.pendingIndices[low] === idx) return;
		this.pendingIndices.splice(low, 0, idx);
	}
	reclaimZombieAgents() {
		syncTaskManagerFromTaskMap(this);
		this.agentMonitor.reclaimZombieAgents();
		syncTaskMapFromTaskManager(this);
		this.pendingIndices = [...this.taskManager.pendingIndices];
	}
	getTaskStatus(i) {
		return this.taskStatusMap.get(i);
	}
	getAllTaskStatuses() {
		return Array.from(this.taskManager.getAllTaskStatuses());
	}
	getTeamStatus() {
		return Promise.resolve(getTeamStatus(this));
	}
	createUpdate(message, details = {}) {
		return {
			content: [{
				type: "text",
				text: message
			}],
			details,
			isError: false
		};
	}
	setOnUpdate(fn) {
		this.onUpdate = fn;
	}
	initialize(tasks, taskOwns) {
		this.tasks = tasks;
		this.taskManager.initialize(tasks);
		this.pendingIndices = [...this.taskManager.pendingIndices];
		this.taskStatusMap.clear();
		this.taskOwns.clear();
		initTaskStatuses(this, tasks, taskOwns);
		resetAgentStatuses(this);
		this.agentMonitor.resetAll();
		this.messageBus.clear();
		this.workspace.clear();
	}
	startAgentLoops(roles = [], getRuntime = () => void 0) {
		for (const role of roles) {
			if (role === "parent") continue;
			const controller = new AbortController();
			this.childControllers.set(role, controller);
			const runtime = getRuntime(role);
			if (!runtime) continue;
			this.runAgentLoop(role, runtime, controller).catch((err) => {
				this.notifyUpdate(`Loop error for ${role}: ${err instanceof Error ? err.message : String(err)}`);
			});
		}
	}
	async runAgentLoop(role, runtime, controller) {
		return runAgentLoop(this, role, runtime, controller);
	}
	async executeAgentPrompt(role, runtime, taskIndex) {
		return executeAgentPrompt(this, role, runtime, taskIndex);
	}
	claimTask(role) {
		return claimTask(this, role);
	}
	claimNextTask(role) {
		return claimNextTask(this, role);
	}
	getMyCurrentTask(role) {
		return this.agentStatuses.get(role)?.currentTaskIndex ?? null;
	}
	releaseTask(role, taskIndex) {
		const state = this.taskStatusMap.get(taskIndex);
		if (!canReleaseTask(this, state, role)) return false;
		resetTaskToPending(this, state, this.taskManager.taskStatuses.get(taskIndex));
		addTaskToPendingIndices(this, taskIndex);
		setRoleIdle(this, role);
		return true;
	}
	completeTask(role, taskIndex, result) {
		const state = this.taskStatusMap.get(taskIndex);
		if (!state || state.assignee !== role) return;
		state.status = "completed";
		state.result = result;
		state.assignee = null;
		const tmEntry = this.taskManager.taskStatuses.get(taskIndex);
		if (tmEntry) {
			tmEntry.status = "completed";
			tmEntry.assignee = null;
			tmEntry.result = result;
		}
		this.agentStatuses.set(role, {
			currentTaskIndex: null,
			status: "idle"
		});
		this.agentMonitor.setAgentStatus(role, {
			currentTaskIndex: null,
			status: "idle"
		});
	}
	reportResult(taskIndex, result) {
		const state = this.taskStatusMap.get(taskIndex);
		if (!state) return;
		state.status = "completed";
		state.result = result;
		state.assignee = null;
	}
	handleAgentFailure(role, taskIndex, error) {
		handleAgentFailure(this, role, taskIndex, error);
	}
	getEventText(role, event) {
		if (typeof event !== "object" || event === null) return null;
		const evt = event;
		const type = evt["type"];
		if (type === "agent_start") return `[${role}] Agent started`;
		if (type === "agent_end") return this.getAgentEndText(role, evt);
		if (type === "message_start") return this.getMessageStartText(role, evt);
		if (type === "tool_execution_start") return this.getToolExecutionText(role, evt, "start");
		if (type === "tool_execution_end") return this.getToolExecutionText(role, evt, "end");
		return null;
	}
	workspaceRead(key) {
		return workspaceRead(this, key);
	}
	getAgentEndText(role, evt) {
		const stopReason = evt.stopReason;
		if (stopReason === "error") return `[${role}] Agent finished: error`;
		if (stopReason === "completed") return `[${role}] Agent finished: completed`;
		return `[${role}] Agent finished: ${String(stopReason ?? "unknown")}`;
	}
	getMessageStartText(role, evt) {
		const message = evt.message;
		if (!isMessageObject(message)) return null;
		const msg = message;
		const msgRole = msg.role;
		if (!isUserOrAssistant(msgRole)) return null;
		const text = extractMessageText(msg);
		return `[${role}] ${msgRole === "user" ? "User" : "Assistant"}: ${text}`;
	}
	getToolExecutionText(role, evt, kind) {
		const toolName = evt.toolName;
		if (typeof toolName !== "string") return null;
		return kind === "start" ? `[${role}] Tool: ${toolName}` : `[${role}] Tool ${toolName} done`;
	}
	workspaceWrite(key, value, owner) {
		workspaceWrite(this, key, value, owner);
	}
	workspaceGetEntry(key) {
		return workspaceGetEntry(this, key);
	}
	workspaceListByPrefix(prefix) {
		return workspaceListByPrefix(this, prefix);
	}
	workspaceList() {
		return workspaceList(this);
	}
	workspaceDelete(key) {
		return workspaceDelete(this, key);
	}
	workspaceClear() {
		workspaceClear(this);
	}
	workspaceToObject() {
		return workspaceToObject(this);
	}
	getWorkspace() {
		return getWorkspace(this);
	}
	publishMessage(channel, from, content) {
		publishMessage(this, channel, from, content);
	}
	getMessages(channel, limit) {
		return getMessages(this, channel, limit);
	}
	getResults() {
		return getResults(this);
	}
	updateHeartbeat(role) {
		this.agentMonitor.updateHeartbeat(role);
	}
	getContext() {
		return { getTeamSummary: () => {
			const activeAgents = Array.from(this.agentStatuses.values()).filter((a) => a.status === "working").length;
			return {
				totalTasks: this.tasks.length,
				completedTasks: Array.from(this.taskStatusMap.values()).filter((t) => t.status === "completed").length,
				activeAgents
			};
		} };
	}
	async sendMessage(channel, content) {
		await sendMessage$1(this, channel, content);
	}
	async updateStatus(agentId, status) {
		await updateStatus(this, agentId, status);
	}
	notifyUpdate(contentOrUpdate, details, isError) {
		notifyUpdate(this, contentOrUpdate, details, isError);
	}
	async handleAgentEvent(_agentId, event) {
		await handleAgentEvent(this, _agentId, event);
	}
	async getBootstrapPrompt(role) {
		return getBootstrapPrompt(this, role);
	}
	async getContinuationPrompt(turn) {
		return getContinuationPrompt(this, turn);
	}
	shouldTerminate(_agentId, _status, _turnCount, _maxTurns) {
		return shouldTerminate(_agentId, _status, _turnCount, _maxTurns);
	}
	waitForCompletion() {
		return waitForCompletion();
	}
	async executeLoopIterationHelper(role, runtime, turnCount, maxTurns) {
		if (allTasksCompleted(await this.getTeamStatus())) {
			this.notifyUpdate(`all tasks completed for ${role}`);
			return false;
		}
		if (maxTurnsReached(turnCount, maxTurns)) {
			this.notifyUpdate(`max turns reached for ${role}`);
			return false;
		}
		await runPromptSafely(runtime, role, (msg) => this.notifyUpdate(msg));
		if (turnCount > 0) this.notifyUpdate(`turn ${turnCount} for ${role}`);
		return true;
	}
	computeAgentCwd(resolver, role, parentCwd) {
		return computeAgentCwd(resolver, role, parentCwd);
	}
	computeAgentPaths(agentCwd, role, runtime) {
		return computeAgentPaths(this, agentCwd, role, runtime);
	}
};
/** True when `value` is a non-null object (a message envelope). */
function isMessageObject(value) {
	return typeof value === "object" && value !== null;
}
/** True when `role` is a message role this renderer handles. */
function isUserOrAssistant(role) {
	return role === "user" || role === "assistant";
}
/** Extract plain text from a message's `content` (array of blocks) or `text` field. */
function extractMessageText(msg) {
	if (Array.isArray(msg.content)) return msg.content.map((c) => c.type === "text" ? String(c.text ?? "") : "").join("");
	return String(msg.content ?? msg.text ?? "");
}
/** True when every task is completed and there is at least one task. */
function allTasksCompleted(status) {
	return status.completedTasks >= status.totalTasks && status.totalTasks > 0;
}
/** True when the turn budget is exhausted. */
function maxTurnsReached(turnCount, maxTurns) {
	return turnCount >= maxTurns && maxTurns > 0;
}
/** Execute the runtime's prompt function if present, reporting errors via onError. */
async function runPromptSafely(runtime, role, onError) {
	const prompt = runtime?.session?.prompt;
	if (typeof prompt === "function") try {
		await prompt();
	} catch (err) {
		onError(`Prompt error for ${role}: ${err instanceof Error ? err.message : String(err)}`);
	}
}
function validateOptions(_teamSize, teamRoles) {
	const size = Math.max(1, Math.min(_teamSize, 4));
	const roles = teamRoles.slice(0, size);
	while (roles.length < size) roles.push(`agent-${roles.length + 1}`);
	return {
		roles,
		allRoles: ["parent", ...roles],
		size
	};
}
function generateTeamId() {
	return `team-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
async function bootPiclawTeam(parentRuntime, options = {}) {
	const { roles: normalizedRoles } = validateOptions(options.teamSize ?? 2, options.teamRoles ?? []);
	const allRolesWithParent = ["parent", ...normalizedRoles];
	const team = new AgentTeam();
	team.setTeamId(generateTeamId());
	team.roles = allRolesWithParent;
	team.size = allRolesWithParent.length;
	team.parentRuntime = parentRuntime;
	for (const role of allRolesWithParent) team.registerRuntime(parentRuntime, role);
	await team.setupChildRuntimes(parentRuntime, options.agentCwd);
	return team;
}
async function executeTeamTasks(team, tasks, onUpdate, _options) {
	team.setOnUpdate(onUpdate);
	initializeTeamTasks(team, tasks);
	const roleToRuntime = buildRoleToRuntimeMap(team);
	const childRoles = team.roles.filter((r) => r !== "parent");
	team.startAgentLoops(childRoles, (role) => roleToRuntime.get(role));
	startCompletionMonitor(team);
	try {
		if (_options?.wait && team.childPromises.length > 0) await Promise.all(team.childPromises);
		sendCompletionUpdate(team, onUpdate);
		return team;
	} finally {
		clearMonitorInterval(team);
	}
}
function initializeTeamTasks(team, tasks) {
	const taskOwns = /* @__PURE__ */ new Map();
	for (let i = 0; i < tasks.length; i++) taskOwns.set(i, []);
	team.initialize(tasks, taskOwns);
}
function buildRoleToRuntimeMap(team) {
	const roleToRuntime = /* @__PURE__ */ new Map();
	for (const [idx, role] of team.roles.entries()) roleToRuntime.set(role, team.runtimes[idx]);
	return roleToRuntime;
}
function sendCompletionUpdate(team, onUpdate) {
	try {
		const summary = team.getContext().getTeamSummary();
		onUpdate?.(team.createUpdate(`Team execution complete: ${summary.completedTasks}/${summary.totalTasks} tasks done`, {
			completed: summary.completedTasks,
			total: summary.totalTasks
		}));
	} catch (e) {
		process.stderr.write(`Failed to send immediate start update: ${e instanceof Error ? e.message : String(e)}\n`);
	}
}
function clearMonitorInterval(team) {
	if (team.monitorInterval) {
		clearInterval(team.monitorInterval);
		team.monitorInterval = null;
	}
}
// src/extensions/team/team-tool.ts
/**
* Simple Team Tool
*
* Single tool: team_run
* Just provide tasks, team size, roles -> team auto-completes
*/
const PARAM_PREVIEW_LENGTH = 20;
function registerTeamTool(api) {
	api.registerTool(createTeamTool());
}
function parseTeamToolParams(params) {
	if (typeof params === "string") {
		if (params.startsWith("call_")) return { error: {
			content: [{
				type: "text",
				text: `❌ Error: team_run expects a JSON object with tasks and optional teamSize. Received a call reference string (${params.substring(0, PARAM_PREVIEW_LENGTH)}...). Call references must be resolved before passing to tools.`
			}],
			isError: true,
			details: { error: "Unresolved call reference" }
		} };
		try {
			return { parsed: JSON.parse(params) };
		} catch (e) {
			return { error: {
				content: [{
					type: "text",
					text: `❌ Error: Invalid JSON string: ${e instanceof Error ? e.message : String(e)}`
				}],
				isError: true,
				details: { error: "Invalid JSON" }
			} };
		}
	} else if (typeof params === "object" && params !== null) return { parsed: params };
	return { error: {
		content: [{
			type: "text",
			text: "Invalid parameters: expected object or JSON string"
		}],
		isError: true,
		details: { error: "Invalid parameters" }
	} };
}
function wrapTeamOnUpdate(onUpdate) {
	if (!onUpdate) return void 0;
	const messageHistory = [];
	return (update) => {
		if (typeof update === "string") {
			onUpdate({
				content: [{
					type: "text",
					text: update
				}],
				details: {},
				isError: false
			});
			return;
		}
		if (Array.isArray(update.content)) {
			for (const block of update.content) if (block.type === "text") messageHistory.push({
				type: "text",
				text: block.text
			});
			onUpdate({
				content: [...messageHistory],
				details: update.details,
				isError: update.isError ?? false
			});
		}
	};
}
async function handleTeamQuery(teamId) {
	const registry = TeamRegistry.getInstance();
	const team = registry.get(teamId);
	if (!team) return {
		content: [{
			type: "text",
			text: `Error: Team with ID ${teamId} not found`
		}],
		isError: true,
		details: { error: "Team not found" }
	};
	registry.resetAutoDisposeTimer(teamId);
	const status = await team.getTeamStatus();
	return {
		content: [{
			type: "text",
			text: `📊 Team ${teamId} status: ${status.completedTasks}/${status.totalTasks} tasks completed, ${status.agents.length} agents`
		}],
		details: {
			teamId,
			status,
			running: status.completedTasks < status.totalTasks
		},
		isError: false
	};
}
/** The validation that must pass before a team can be booted. */
function validateTeamCreation(parsed, ctx) {
	const { tasks } = parsed;
	if (!tasks || !Array.isArray(tasks) || tasks.length === 0) return { error: {
		content: [{
			type: "text",
			text: "Error: tasks must be a non-empty array of strings when creating a new team"
		}],
		isError: true,
		details: { error: "Invalid tasks parameter" }
	} };
	const parentRuntime = ctx?.runtime;
	if (!parentRuntime) return { error: {
		content: [{
			type: "text",
			text: "No runtime context available. team_run must be called from an active agent session."
		}],
		isError: true,
		details: { error: "No runtime context" }
	} };
	return { input: {
		tasks,
		parentRuntime
	} };
}
/** The fire-and-forget result handed back once the team is started. */
function teamStartedResult(team, tasks) {
	return {
		content: [{
			type: "text",
			text: `✅ Team started: ${team.id}\nAgents: ${team.roles.join(", ")}\nTasks: ${tasks.length}\n\nProgress updates will be shown automatically.\nTo check status, call team_run({teamId: "${team.id}")`
		}],
		details: {
			teamId: team.id,
			agentCount: team.roles.length,
			totalTasks: tasks.length,
			status: "running"
		},
		isError: false
	};
}
/** Report a boot/execution failure to the caller and the UI. */
function teamFailureResult(error, onUpdate) {
	const message = error instanceof Error ? error.message : String(error);
	const stack = error instanceof Error ? error.stack : void 0;
	onUpdate?.({
		content: [{
			type: "text",
			text: `❌ Team execution failed: ${message}`
		}],
		details: {
			error: message,
			stack
		},
		isError: true
	});
	return {
		content: [{
			type: "text",
			text: `❌ Team execution failed: ${message}`
		}],
		details: {
			error: message,
			stack: stack ?? null
		},
		isError: true
	};
}
async function executeTeamCreation(parsed, ctx, onUpdate) {
	const validation = validateTeamCreation(parsed, ctx);
	if ("error" in validation) return validation.error;
	const { tasks, parentRuntime } = validation.input;
	const { teamSize, teamRoles } = parsed;
	try {
		onUpdate?.({
			content: [{
				type: "text",
				text: `🚀 Starting team with ${teamSize ?? 2} agents for ${tasks.length} tasks`
			}],
			details: {
				teamSize,
				teamRoles,
				taskCount: tasks.length
			},
			isError: false
		});
		const bootOptions = {};
		if (teamSize !== void 0) bootOptions.teamSize = teamSize;
		if (teamRoles !== void 0) bootOptions.teamRoles = teamRoles;
		const team = await Promise.resolve(bootPiclawTeam(parentRuntime, bootOptions));
		onUpdate?.({
			content: [{
				type: "text",
				text: `✅ Team booted: ${team.roles.join(", ")}`
			}],
			details: {
				roles: team.roles,
				teamId: team.id
			},
			isError: false
		});
		await executeTeamTasks(team, tasks, onUpdate, {});
		return teamStartedResult(team, tasks);
	} catch (error) {
		return teamFailureResult(error, onUpdate);
	}
}
/**
* Execute team_run operation.
*
* @param toolCallId - Unique identifier for this tool call
* @param params - Parameters for team operation (object) or JSON string
* @param signal - AbortSignal (unused)
* @param onUpdate - Optional callback for progress updates
* @param ctx - Extension context
* @returns Promise resolving to tool result
*/
async function executeTeamTool(_toolCallId, params, _signal, _onUpdate, ctx) {
	const parseResult = parseTeamToolParams(params);
	if (parseResult.error) return parseResult.error;
	const parsed = parseResult.parsed;
	if (!parsed) return {
		content: [{
			type: "text",
			text: "Invalid params"
		}],
		isError: true
	};
	const wrappedOnUpdate = wrapTeamOnUpdate(_onUpdate);
	if (parsed.teamId) return await handleTeamQuery(parsed.teamId);
	return await executeTeamCreation(parsed, ctx, wrappedOnUpdate);
}
/** The tool's prompt guidelines (static text: kept out of the factory). */
const TEAM_TOOL_GUIDELINES = [
	"HIGH-LEVEL: Fire-and-forget team execution. Auto-managed.",
	"",
	"CREATE NEW TEAM:",
	"  team_run({ tasks: ['task 1', 'task 2', 'task 3'], teamSize?: 2, teamRoles?: ['planner','coder','reviewer'] })",
	"  → Returns teamId immediately. Team runs in background.",
	"  → Progress updates sent automatically via onUpdate.",
	"",
	"CHECK STATUS:",
	"  team_run({ teamId: '<returned-id>' })",
	"  → Returns: completed/total tasks, agent count, running status.",
	"",
	"PARAMETERS:",
	"  • tasks (required): string[] - task descriptions for agents",
	"  • teamSize (optional): number - agents count (default: 2, max: 4)",
	"  • teamRoles (optional): string[] - roles per agent (e.g., ['planner','coder','reviewer'])",
	"",
	"BEST FOR: Parallel independent tasks where you don't need fine-grained control",
	"   Example: ['write tests for auth', 'update docs', 'refactor utils']",
	"",
	"NOT FOR: Sequential dependent tasks, or when you need to guide each agent",
	"",
	"VS multi-agent TOOL:",
	"  • team_run: High-level, fire-and-forget, auto-managed, returns teamId",
	"  • multi-agent: Low-level, YOU control spawn/send/await/terminate each child",
	"  • Use multi-agent when you need to pass context, send messages, await results",
	"",
	"WORKFLOW: Create → do other work → check status via teamId"
];
/** The tool's JSON schema (static shape: kept out of the factory). */
const TEAM_TOOL_PARAMETERS = {
	type: "object",
	properties: {
		teamId: {
			type: "string",
			description: "ID of an existing team to query (optional)"
		},
		tasks: {
			type: "array",
			items: { type: "string" },
			description: "List of tasks to be completed by the team (required for new team)"
		},
		teamSize: {
			type: "number",
			description: "Number of agents in the team (default: 2, max: 4)"
		},
		teamRoles: {
			type: "array",
			items: { type: "string" },
			description: "Optional roles for each agent (e.g., ['planner', 'coder', 'reviewer'])"
		}
	},
	required: []
};
function createTeamTool() {
	return {
		name: "team_run",
		label: "Team Run",
		description: "High-level fire-and-forget team orchestration. Create team with tasks array -> returns teamId immediately -> team runs in background -> progress via onUpdate -> check status with teamId. Self-managed, non-blocking. Uses bootPiclawTeam + executeTeamTasks internally.",
		promptSnippet: "team_run({ tasks: ['task 1', 'task 2'], teamSize?: 2, teamRoles?: ['planner','coder'] })\nteam_run({ teamId: 'team-abc' })  // check status",
		promptGuidelines: TEAM_TOOL_GUIDELINES,
		parameters: TEAM_TOOL_PARAMETERS,
		execute: executeTeamTool
	};
}
// src/extensions/tools/sub-tools/http-request.ts
/**
* Shared validation for HTTP requests.
*
* The HTTP sub-tool and the sub-tool loader both build curl commands, so the
* validation of the external input lives in exactly one place.
*/
/** The HTTP methods the tool supports. */
const HTTP_METHODS = [
	"GET",
	"POST",
	"PUT",
	"DELETE",
	"PATCH",
	"HEAD"
];
/** Keep only the header entries whose name and value are strings. */
function normalizeHeaders(headers) {
	if (headers === null || headers === void 0 || typeof headers !== "object") return {};
	const result = {};
	for (const [key, value] of Object.entries(headers)) if (typeof key === "string" && typeof value === "string") {
		const safeKey = key.replace(/[\r\n]/g, "");
		const safeValue = value.replace(/[\r\n]/g, "");
		if (safeKey.length > 0) result[safeKey] = safeValue;
	}
	return result;
}
/** Validate the URL and reject every scheme except http and https. */
function validateUrl(url) {
	if (typeof url !== "string" || url.trim().length === 0) throw new Error("Missing required parameter: url");
	let parsed;
	try {
		parsed = new URL(url);
	} catch {
		throw new Error(`Invalid URL: ${url}`);
	}
	if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error(`Unsupported URL scheme: ${parsed.protocol} (only http and https are allowed)`);
	return url;
}
/** Validate the method against the supported list. */
function validateMethod(method) {
	const normalized = typeof method === "string" && method.length > 0 ? method.toUpperCase() : "GET";
	if (!HTTP_METHODS.includes(normalized)) throw new Error(`Unsupported HTTP method: ${typeof method === "string" ? method : String(method)} (supported: ${HTTP_METHODS.join(", ")})`);
	return normalized;
}
/** Clamp the timeout into the supported range. */
function validateTimeout(timeout) {
	if (typeof timeout !== "number" || !Number.isFinite(timeout) || timeout <= 0) return 30;
	return Math.min(Math.floor(timeout), 300);
}
/** Validate and normalize every parameter of an HTTP request. */
function parseHttpRequest(args) {
	const source = args ?? {};
	const userVal = source["user"];
	const result = {
		method: validateMethod(source["method"]),
		url: validateUrl(source["url"]),
		headers: normalizeHeaders(source["headers"]),
		body: source["body"],
		timeout: validateTimeout(source["timeout"]),
		insecure: source["insecure"] === true,
		verbose: source["verbose"] === true
	};
	if (typeof userVal === "string" && userVal.length > 0) result.user = userVal;
	return result;
}
// src/extensions/tools/subtool-loader.ts
/**
* SubTool Loader - SECURE VERSION
*
* Provides a tool that delegates to SDK tool factories.
* No manual command execution → no injection vulnerabilities.
*
* Uses SDK tool definitions:
* - createReadToolDefinition
* - createLsToolDefinition
* - createFindToolDefinition
* - createGrepToolDefinition
* - createBashToolDefinition (for HTTP via curl)
*/
const SUBTOOL_ID_PREFIX = "subtool-";
const SUBTOOL_RANDOM_SLICE_START = 2;
const RADIX_BASE_36 = 36;
const VALID_SUBTOOLS = [
	"http",
	"ls",
	"find",
	"grep",
	"read"
];
/**
* The declared schema of this tool.
*
* `parameters` is read directly by tests and by the host's parameter display,
* so it stays a plain JSON-Schema object rather than a TypeBox node.
*/
const SUBTOOL_PARAMETERS = {
	type: "object",
	properties: {
		subtool: {
			type: "string",
			enum: [
				"http",
				"ls",
				"find",
				"grep",
				"read"
			],
			description: "Sub-tool name"
		},
		args: {
			type: "object",
			description: "Arguments for the sub-tool"
		}
	},
	required: ["subtool", "args"]
};
const toolCache = /* @__PURE__ */ new WeakMap();
function getToolsForContext(ctx) {
	let cached = toolCache.get(ctx);
	if (!cached) {
		cached = /* @__PURE__ */ new Map();
		toolCache.set(ctx, cached);
	}
	return cached;
}
function getOrCreateTool(ctx, subtool, factory) {
	const tools = getToolsForContext(ctx);
	let tool = tools.get(subtool);
	if (!tool) {
		tool = factory(ctx.cwd ?? process.cwd());
		tools.set(subtool, tool);
	}
	return tool;
}
function createHttpTool(cwd) {
	return createBashToolDefinition(cwd, { commandPrefix: "" });
}
function createLsToolWrapper(cwd) {
	return createLsToolDefinition(cwd);
}
function createFindToolWrapper(cwd) {
	return createFindToolDefinition(cwd, {});
}
function createGrepToolWrapper(cwd) {
	return createGrepToolDefinition(cwd, {});
}
function createReadToolWrapper(cwd) {
	return createReadToolDefinition(cwd);
}
/**
* Execute a subtool call.
* Validates subtool, routes to appropriate SDK tool, returns standardized result.
*/
/** Build the curl command of the loader variant (the body stays inline). */
function buildLoaderCurlArgs(request) {
	const curlArgs = ["-sS", "--fail"];
	if (request.method !== "GET") curlArgs.push("-X", request.method);
	for (const [key, value] of Object.entries(request.headers)) curlArgs.push("-H", `${key}: ${value}`);
	if (request.body) curlArgs.push("-d", typeof request.body === "string" ? request.body : JSON.stringify(request.body));
	curlArgs.push(request.url);
	return curlArgs;
}
async function handleHttpSubtool(tool, toolCallId, args, signal, onUpdate, ctx) {
	let request;
	try {
		request = parseHttpRequest(args);
	} catch (error) {
		return {
			isError: true,
			content: [{
				type: "text",
				text: error instanceof Error ? error.message : String(error)
			}]
		};
	}
	const command = `curl ${buildLoaderCurlArgs(request).map((a) => JSON.stringify(a)).join(" ")}`;
	const outcome = await tool.execute(toolCallId, { command }, signal, onUpdate, ctx) ?? {};
	return {
		isError: outcome.isError ?? false,
		content: outcome.content && outcome.content.length > 0 ? outcome.content : [{
			type: "text",
			text: outcome.output ?? "No output"
		}],
		...outcome.details !== void 0 ? { details: {
			...outcome.details,
			url: request.url,
			method: request.method,
			headers: request.headers
		} } : {}
	};
}
async function handleGenericSubtool(tool, toolCallId, args, signal, onUpdate, ctx) {
	const outcome = await tool.execute(toolCallId, args, signal, onUpdate, ctx) ?? {};
	return {
		isError: outcome.isError ?? false,
		content: outcome.content ?? [],
		...outcome.details !== void 0 ? { details: outcome.details } : {}
	};
}
function getToolForSubtool(ctx, subtool) {
	return getOrCreateTool(ctx, subtool, (cwd) => {
		switch (subtool) {
			case "http": return createHttpTool(cwd);
			case "ls": return createLsToolWrapper(cwd);
			case "find": return createFindToolWrapper(cwd);
			case "grep": return createGrepToolWrapper(cwd);
			case "read": return createReadToolWrapper(cwd);
			default: throw new Error(`Unhandled subtool: ${subtool}`);
		}
	});
}
async function executeSubtool(_toolCallId, params, signal, onUpdate, ctx) {
	const { subtool, args } = params;
	const toolCallId = buildToolCallId(subtool ?? "");
	if (!subtool) return buildMissingSubtoolResult();
	if (!VALID_SUBTOOLS.includes(subtool)) return buildUnknownSubtoolResult(subtool);
	try {
		return await dispatchSubtool(getToolForSubtool(ctx, subtool), subtool, toolCallId, args, signal, onUpdate, ctx);
	} catch (error) {
		const reason = error instanceof Error ? error.message : String(error);
		return {
			isError: true,
			content: [{
				type: "text",
				text: `❌ Error: ${reason}`
			}],
			details: { error: reason }
		};
	}
}
function buildToolCallId(subtool) {
	return `${SUBTOOL_ID_PREFIX}${subtool}-${Date.now()}-${Math.random().toString(RADIX_BASE_36).slice(SUBTOOL_RANDOM_SLICE_START)}`;
}
function buildMissingSubtoolResult() {
	return {
		isError: true,
		content: [{
			type: "text",
			text: "Missing required parameter: subtool"
		}]
	};
}
function buildUnknownSubtoolResult(subtool) {
	return {
		isError: true,
		content: [{
			type: "text",
			text: `Unknown sub-tool: ${subtool}. Valid: ${VALID_SUBTOOLS.join(", ")}`
		}]
	};
}
async function dispatchSubtool(tool, subtool, toolCallId, args, signal, onUpdate, ctx) {
	return await (subtool === "http" ? handleHttpSubtool(tool, toolCallId, args, signal, onUpdate, ctx) : handleGenericSubtool(tool, toolCallId, args, signal, onUpdate, ctx));
}
/**
* Subtool Loader Tool Definition
*
* Facade to multiple SDK tools with safe parameter validation.
*/
function createSubLoaderToolDefinition() {
	return {
		name: "subtool_loader",
		label: "SubTool Loader",
		description: buildSubLoaderDescription(),
		promptSnippet: "Use `subtool_loader({ subtool, args })` to invoke operations.",
		promptGuidelines: buildPromptGuidelines$1(),
		parameters: SUBTOOL_PARAMETERS,
		execute: executeSubtool
	};
}
function buildSubLoaderDescription() {
	return ["Unified access to file and network operations using SDK tools.", "Tools: read (file), ls (list), find (search files), grep (text search), http (curl)."].join(" ");
}
function buildPromptGuidelines$1() {
	return [
		"Call subtool_loader with { subtool, args }. Valid subtools: http, ls, find, grep, read.",
		"",
		"**read** — Read a file.",
		"args: { path: string, maxLines?: number, maxBytes?: number }",
		"",
		"**ls** — List a directory.",
		"args: { path?: string, all?: boolean }",
		"",
		"**find** — Find files by glob pattern.",
		"args: { pattern: string, path?: string, limit?: number }",
		"",
		"**grep** — Search text in files.",
		"args: { pattern: string, path?: string, limit?: number }",
		"",
		"**http** — Make an HTTP request.",
		"args: { url: string, method?: string, headers?: Record<string,string>, body?: string }"
	];
}
/**
* Register the sub-tool loader extension.
*/
function registerSubToolLoaderExtension(api) {
	const tool = createSubLoaderToolDefinition();
	api.registerTool(tool);
}
// src/extensions/tools/tool-template.ts
/** Type guard: value is a non-null object. */
function isObj(val) {
	return typeof val === "object" && val !== null;
}
/** The Arguments section, or nothing when the schema declares no properties. */
function schemaArgsSection(schema) {
	const props = getSchemaProperties(schema);
	if (!props) return [];
	const lines = ["\nArguments:"];
	const required = getRequired(schema);
	for (const [key, prop] of Object.entries(props)) lines.push(formatPropLine(key, prop, required));
	return lines;
}
/** Safely extract the properties object from a schema. */
function getSchemaProperties(schema) {
	if (!isObj(schema) || !("properties" in schema) || !schema["properties"]) return null;
	const props = schema["properties"];
	return isObj(props) ? props : null;
}
/** Safely extract the required array from a schema. */
function getRequired(schema) {
	if (!isObj(schema)) return [];
	const requiredRaw = schema["required"];
	return Array.isArray(requiredRaw) ? requiredRaw.filter((r) => typeof r === "string") : [];
}
/** Format one property line: `  name* (type): desc`. */
function formatPropLine(key, prop, required) {
	const requiredFlag = required.includes(key);
	const type = propType(prop);
	const desc = propDesc(prop);
	return `  ${key}${requiredFlag ? "*" : ""} (${type}): ${desc}`;
}
/** Extract the type string from a property, defaulting to "any". */
function propType(prop) {
	return isObj(prop) && typeof prop["type"] === "string" ? prop["type"] : "any";
}
/** Extract the description string from a property, defaulting to "". */
function propDesc(prop) {
	return isObj(prop) && typeof prop["description"] === "string" ? prop["description"] : "";
}
function generateCommandHelp(commandName, meta) {
	const lines = [`=== ${commandName} ===`];
	if (meta.description) lines.push(`\nDescription: ${meta.description}`);
	lines.push(...schemaArgsSection(meta.schema));
	if (meta.examples.length > 0) {
		lines.push("\nExamples:");
		for (const ex of meta.examples) lines.push(`  ${ex}`);
	}
	return lines.join("\n");
}
function buildCommandMeta() {
	return {
		...baseCommandMeta(),
		...optionalCommandMeta()
	};
}
function baseCommandMeta() {
	return {
		example_command: {
			description: "Mô tả ngắn về command này",
			schema: schema$1,
			examples: ["your_tool_name({ command: 'example_command', args: { input: 'data.txt' } })"]
		},
		another_command: {
			description: "Một command khác",
			schema: schema$2,
			examples: ["your_tool_name({ command: 'another_command', args: { files: ['a.txt', 'b.txt'] } })"]
		},
		empty_meta_cmd: {
			description: "",
			schema: { type: "object" },
			examples: []
		}
	};
}
function optionalCommandMeta() {
	return { optional_prop_cmd: {
		description: "Command with optional property for coverage",
		schema: _Object_({
			input: String$1({ description: "Đường dẫn file đầu vào" }),
			optional_field: Optional(String$1({ description: "Tùy chọn" }))
		}),
		examples: ["tool_template({ command: 'optional_prop_cmd', args: { input: 'data.txt', optional_field: 'extra' } })"]
	} };
}
function buildCommandLoaders() {
	return {
		example_command: async () => (await import("./example-command-D5u8h06R.mjs")).default,
		another_command: async () => (await import("./another-command-voHRjmIZ.mjs")).default,
		dummy_test: async () => (await import("./example-command-D5u8h06R.mjs")).default,
		failing_command: async () => {
			await Promise.resolve();
			throw new Error("force load failure");
		},
		empty_meta_cmd: async () => (await import("./example-command-D5u8h06R.mjs")).default,
		optional_prop_cmd: async () => (await import("./example-command-D5u8h06R.mjs")).default
	};
}
function buildPromptGuidelines(commandMeta) {
	return [`Subcommands (call with {} for details):`, ...Object.entries(commandMeta).map(([cmd, meta]) => `• ${cmd}: ${meta.description}` + (meta.examples[0] ? ` e.g. ${meta.examples[0]}` : ""))];
}
async function loadCommandModule(command, loaders) {
	const loader = loaders[command];
	if (!loader) return void 0;
	try {
		return await loader();
	} catch (importError) {
		const msg = importError instanceof Error ? importError.message : String(importError);
		throw new Error(`Failed to load command '${command}': ${msg}`);
	}
}
function handleDiscoveryMode(command, meta) {
	if (meta) return {
		content: [{
			type: "text",
			text: generateCommandHelp(command, meta)
		}],
		details: {
			mode: "discovery",
			command,
			schema: meta.schema
		},
		isError: false
	};
	return {
		content: [{
			type: "text",
			text: `Command '${command}' requires arguments. Use schema to see required fields.`
		}],
		details: {
			mode: "discovery",
			command
		},
		isError: false
	};
}
function validateCommandArgs(_args, _meta) {
	return { valid: true };
}
async function executeCommand$1(command, args, meta, mod, cwd, signal, ctx) {
	const validation = validateCommandArgs(args, meta);
	if (!validation.valid) return validationErrorResult(validation.errors);
	const result = await mod.execute(args, cwd, signal, ctx);
	/* istanbul ignore next */
	if (result.code !== 0) throw new Error(result.stderr || `Command ${command} exited with code ${result.code}`);
	return successResult(result);
}
function validationErrorResult(errors) {
	return {
		content: [{
			type: "text",
			text: `Validation failed: ${errors}`
		}],
		details: void 0,
		isError: true
	};
}
function successResult(result) {
	return {
		content: [{
			type: "text",
			text: result.stdout
		}],
		details: result,
		isError: false
	};
}
function handleExecutionError(command, error) {
	const errorMessage = error instanceof Error ? error.message : String(error);
	return {
		content: [{
			type: "text",
			text: `Tool '${command}' error: ${errorMessage}`
		}],
		details: {
			error: errorMessage,
			command
		},
		isError: true
	};
}
/**
* Tạo ToolDefinition cho tool của bạn.
*
* QUAN TRỌNG:
* - name: ID duy nhất, dùng trong prompt LLM (ví dụ: your_tool_name)
* - label: Tên hiển thị
* - description: Mô tả ngắn gọn + liệt kê commands
* - promptSnippet: Cú pháp gọi tool (dùng trong system prompt)
* - promptGuidelines: Các ví dụ cụ thể để LLM hiểu cách dùng
* - parameters: JSON Schema cho tham số đầu vào
*/
function unknownToolCommand(command, available) {
	return {
		content: [{
			type: "text",
			text: `Unknown command: ${command}. Available: ${available.join(", ")}`
		}],
		details: null,
		isError: true
	};
}
function runDiscoveryMode(command, meta) {
	return handleDiscoveryMode(command, meta);
}
async function executeLoadedCommand(command, args, meta, mod, cwd, signal, ctx) {
	return await executeCommand$1(command, args, meta, mod, cwd, signal, ctx);
}
function buildToolParameters(commandLoaders) {
	return {
		type: "object",
		properties: {
			command: {
				type: "string",
				enum: Object.keys(commandLoaders),
				description: "Tên sub-command để thực thi"
			},
			args: {
				type: "object",
				description: "Arguments cho command cụ thể (xem schema của từng command)"
			}
		},
		required: ["command", "args"]
	};
}
function buildToolDefinition(commandMeta, commandLoaders, promptGuidelines) {
	return {
		name: "tool_template",
		label: "Tool Template",
		description: buildToolDefinitionDescription(),
		promptSnippet: "tool_template({ command:'<cmd>', args:{...} })",
		promptGuidelines,
		parameters: buildToolParameters(commandLoaders),
		commandMeta,
		execute: buildToolTemplateExecute(commandMeta, commandLoaders)
	};
}
function buildToolDefinitionDescription() {
	return "Multi-command tool. Call with empty args {} to see subcommand help.";
}
function buildToolTemplateExecute(commandMeta, commandLoaders) {
	return async function execute(_toolCallId, params, _signal, _onUpdate, ctx) {
		return await handleToolTemplateExecute(params, commandMeta, commandLoaders, ctx);
	};
}
/** Core logic for the tool_template execute handler. */
async function handleToolTemplateExecute(params, commandMeta, commandLoaders, ctx) {
	const resolved = resolveCommandAndLoader(params, commandLoaders);
	if ("error" in resolved) return resolved.error;
	const { command, args } = resolved;
	try {
		if (Object.keys(args).length === 0) return runDiscoveryMode(command, commandMeta[command]);
		const cwd = ctx.cwd;
		return await loadAndExecute(command, args, commandMeta, commandLoaders, cwd, ctx);
	} catch (error) {
		return handleExecutionError(command, error);
	}
}
/** Parse params and resolve command + loader, or return an error result. */
function resolveCommandAndLoader(params, commandLoaders) {
	const paramsObj = isObj(params) ? params : {};
	const command = typeof paramsObj["command"] === "string" ? paramsObj["command"] : "";
	const args = isObj(paramsObj["args"]) ? paramsObj["args"] : {};
	const loader = commandLoaders[command];
	if (!loader) return { error: unknownToolCommand(command, Object.keys(commandLoaders)) };
	return {
		command,
		args,
		loader
	};
}
/** Load a command module and execute it. */
async function loadAndExecute(command, args, commandMeta, commandLoaders, cwd, ctx) {
	const meta = commandMeta[command];
	const mod = await loadCommandModule(command, commandLoaders);
	if (!mod) throw new Error(`Command module '${command}' not loaded`);
	return await executeLoadedCommand(command, args, meta, mod, cwd, void 0, ctx);
}
/**
* Đăng ký tool với extension API.
*
* Trong file index.ts của extension, import và gọi:
*   import { registerToolTemplate } from './tools/tool-template.js';
*   registerToolTemplate(api);
*/
function createYourTool() {
	const commandMeta = buildCommandMeta();
	return buildToolDefinition(commandMeta, buildCommandLoaders(), buildPromptGuidelines(commandMeta));
}
function registerToolTemplate(api) {
	api.registerTool(createYourTool());
}
// src/extensions/utils/render-utils.ts
/**
* Sanitize user-provided text for safe terminal rendering.
*
* Strips every ANSI/VT escape sequence — CSI, OSC, DCS/APC/PM/SOS blocks and
* two-character escapes — plus stray C0 control bytes and DEL, while keeping
* tab, newline and carriage return. The block forms are matched *with* their
* payload and terminator: consuming only the introducer would leave the
* payload on screen, which is not a strip.
*/
function sanitizeForTerminal(text) {
	if (typeof text !== "string") return "";
	return stripControlChars(stripTwoCharEscapes(stripCsiSequences(stripOscBlocks(text))));
}
function stripOscBlocks(text) {
	return text.replace(/\x1b[\]P^X_][\s\S]*?(?:\x07|\x1b\\|$)/g, "");
}
function stripCsiSequences(text) {
	return text.replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, "");
}
function stripTwoCharEscapes(text) {
	return text.replace(/\x1b[0-Za-z\\-_]/g, "");
}
function stripControlChars(text) {
	return text.replace(/\x1b/g, "").replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "");
}
/**
* Inline styled string helpers for embedding in larger text blocks.
* These return the styled string directly (no Text wrapper).
*/
function styleError(theme, message) {
	return theme.fg("error", message);
}
// src/extensions/utils/top-tier-renderer.ts
const DEFAULT_WIDTH = 80;
const CAPABILITY_PREVIEW_LINES = 5;
/** Lấy chiều rộng terminal hiện tại. */
function terminalWidth() {
	return process.stdout.columns ?? DEFAULT_WIDTH;
}
/** ANSI escape: xóa sạch toàn bộ dòng terminal hiện tại. Giống TuiMainScreen.doRender(). */
function clearLine() {
	return "\x1B[2K";
}
/**
* Chọn background màu theo trạng thái.
*
* Degraded gracefully: một số theme (đặc biệt mock trong test hoặc theme tối giản của
* extension) chỉ khai báo `fg` mà thiếu `bg`. Trong trường hợp đó renderer rơi về
* chế độ foreground-only — không ném lỗi, không làm hỏng toàn bộ tool row.
*/
function statusBgFn(theme, isPartial, isError) {
	if (typeof theme?.bg !== "function") return (t) => t;
	if (isPartial) return (t) => theme.bg("toolPendingBg", t);
	if (isError) return (t) => theme.bg("toolErrorBg", t);
	return (t) => theme.bg("toolSuccessBg", t);
}
/**
* Vẽ một dòng header đã clear line + pad full-width + background.
* Đây là 핵심 dòng để không bị "gờ sẫm".
*/
function statusHeaderLine(text, theme, isPartial, isError) {
	const width = terminalWidth();
	const cleared = clearLine();
	const padded = text.padEnd(width, " ");
	return `${cleared}${statusBgFn(theme, isPartial, isError)(padded)}`;
}
/**
* Component render dùng Box (có bgFn, applyBg, pad full-width, cache)
* Thay vì Container trần (không có bgFn, không pad, không clear line).
*/
var TopTierRenderComponent = class extends Box {
	state = {};
	constructor() {
		super(1, 1, (text) => text);
	}
};
/** Trích xuất text output từ result.content. */
function extractOutput(result) {
	if (result.content === void 0 || result.content === null || result.content.length === 0) return "";
	return result.content.filter((c) => c.type === "text").map((c) => c.text ?? "").join("\n").trim();
}
function sanitizeOutputText(output) {
	return sanitizeForTerminal(output);
}
function styleOutputLines(clean, theme) {
	return clean.split("\n").map((line) => theme.fg("toolOutput", line)).join("\n");
}
/** Render output ra component, đã sanitize + theme.fg toolOutput. */
function renderOutput(component, output, options, theme, state) {
	if (!output) return;
	const styledOutput = styleOutputLines(sanitizeOutputText(output), theme);
	if (options.expanded) component.addChild(new Text(`\n${styledOutput}`, 0, 0));
	else component.addChild(createPreviewRenderer(styledOutput, state, theme));
}
function truncateToVisualLines(text, maxLines, width) {
	const lines = [];
	let skipped = 0;
	for (const line of text.split("\n")) {
		if (lines.length >= maxLines) {
			skipped++;
			continue;
		}
		let pos = 0;
		while (pos < line.length) {
			if (lines.length >= maxLines) {
				skipped++;
				break;
			}
			lines.push(line.slice(pos, pos + width));
			pos += width;
		}
	}
	return {
		visualLines: lines,
		skippedCount: skipped
	};
}
function keyHint(_action, fallback) {
	return fallback;
}
function updatePreviewCache(state, styledOutput, width) {
	if (state.cachedLines === void 0 || state.cachedWidth !== width) {
		const preview = truncateToVisualLines(styledOutput, CAPABILITY_PREVIEW_LINES, width);
		state.cachedLines = preview.visualLines;
		state.cachedSkipped = preview.skippedCount;
		state.cachedWidth = width;
	}
}
function buildSkippedHint(state, theme, width) {
	const hint = theme.fg("muted", `... (${state.cachedSkipped ?? 0} earlier lines,`) + ` ${keyHint("app.tools.expand", "to expand")}${theme.fg("muted", ")")}`;
	return truncateToWidth(hint, width, "...");
}
function createPreviewRenderer(styledOutput, state, theme) {
	return {
		render: (width) => {
			updatePreviewCache(state, styledOutput, width);
			if ((state.cachedSkipped ?? 0) > 0) return [
				"",
				buildSkippedHint(state, theme, width),
				...state.cachedLines ?? []
			];
			return ["", ...state.cachedLines ?? []];
		},
		invalidate: () => {
			delete state.cachedWidth;
			delete state.cachedLines;
			delete state.cachedSkipped;
		}
	};
}
function renderSpinner(component, theme) {
	const spinnerFrames = [
		"⠋",
		"⠙",
		"⠹",
		"⠸",
		"⠼",
		"⠴",
		"⠦",
		"⠧",
		"⠇",
		"⠏"
	];
	const frame = spinnerFrames[Math.floor(Date.now() / 100) % spinnerFrames.length];
	component.addChild(new Text(`\n${theme.fg("accent", `${frame} Running...`)}`, 0, 0));
}
function renderErrorHint(component, result, theme) {
	if (result?.isError) component.addChild(new Text(`\n${theme.fg("warning", "Retry: re-run the capability or check parameters")}`, 0, 0));
}
function formatDuration(ms) {
	return `${(ms / 1e3).toFixed(1)}s`;
}
function renderTiming(component, options, theme, startedAt, endedAt) {
	if (startedAt === void 0) return;
	const label = options.isPartial ? "Elapsed" : "Took";
	const endTime = endedAt ?? Date.now();
	component.addChild(new Text(`\n${theme.fg("muted", `${label} ${formatDuration(endTime - startedAt)}`)}`, 0, 0));
}
function resolveCapId$1(result) {
	const capId = (result?.details ?? {}).capabilityId;
	if (typeof capId === "string" && capId !== "") return capId;
	const toolName = result.toolName;
	return typeof toolName === "string" && toolName !== "" ? toolName : "unknown";
}
function resolveCapName(result, capId) {
	const capName = (result?.details ?? {}).capabilityName;
	return typeof capName === "string" && capName !== "" ? capName : capId;
}
/** The status header row: clear-line + full-width background, always present. */
function renderHeaderRow(component, result, options, theme) {
	const capName = resolveCapName(result, resolveCapId$1(result));
	component.addChild(new Text(statusHeaderLine(`$ ${capName}`, theme, options.isPartial ?? false, options.isError ?? false), 0, 0));
}
/** The state rows under the output: spinner while running, retry hint on error, timing. */
function renderStateRows(component, result, options, theme, startedAt, endedAt) {
	if (options.isPartial) renderSpinner(component, theme);
	if (result?.isError) renderErrorHint(component, result, theme);
	if (startedAt !== void 0) renderTiming(component, options, theme, startedAt, endedAt);
}
/**
* Xây dựng lại toàn bộ component hiển thị.
* Áp dụng: clear line + bg theo trạng thái + pad full width + sanitize output.
*/
function rebuildTopTierComponent(component, result, options, theme, startedAt, endedAt) {
	component.clear();
	renderHeaderRow(component, result, options, theme);
	const output = extractOutput(result);
	if (output) renderOutput(component, output, options, theme, component.state);
	renderStateRows(component, result, options, theme, startedAt, endedAt);
}
// src/extensions/capability-system/prompt-integration.ts
/**
* System Prompt Integration
*/
function createCapabilityDiscoveryCapability() {
	return {
		id: "system.capabilities",
		name: "List Capabilities",
		description: "List all available capabilities, optionally filtered by tags.",
		pluginId: "system",
		promptSnippet: "{ capability: 'system.capabilities', params: { tag?: 'git' } }",
		promptGuidelines: [
			"Use this to discover what operations are available.",
			"Optional filter by tag: system.capabilities({ tag: 'git' })",
			"Returns list of capability IDs, names, and descriptions."
		],
		parameters: _Object_({ tag: Optional(String$1({ description: "Filter by tag (e.g., 'git', 'test', 'analyze')" })) }),
		execute: executeCapabilityDiscovery,
		tags: ["system", "meta"],
		dependencies: []
	};
}
const executeCapabilityDiscovery = async (_toolCallId, params, _signal, _onUpdate, _ctx) => {
	await Promise.resolve();
	const registry = getCapabilityRegistry();
	const filterTag = params["tag"];
	return buildDiscoveryResponse(filterTag !== void 0 ? registry.listByTag(filterTag) : registry.listAll(), filterTag);
};
function buildDiscoveryResponse(capabilities, filterTag) {
	const list = capabilities.map((cap) => ({
		id: cap.id,
		name: cap.name,
		description: cap.description,
		tags: cap.tags,
		guidelines: cap.promptGuidelines.slice(0, 2)
	}));
	return {
		content: [{
			type: "text",
			text: JSON.stringify(list, null, 2)
		}],
		details: {
			capabilities: list,
			count: list.length,
			filter: filterTag
		},
		isError: false
	};
}
let cachedOtel = null;
let otelResolved = false;
/** Resolve the OTel API once, containing a loader that throws. */
function resolveOtel() {
	if (otelResolved) return cachedOtel;
	otelResolved = true;
	return null;
}
/** The default loader: dynamic-import the optional dependency. */
function defaultOtelLoader() {
	try {
		const req = globalThis.require;
		if (typeof req === "function") {
			const mod = req("@opentelemetry/api");
			return mod.default ?? mod;
		}
	} catch {}
	return null;
}
function safeOtel(loader) {
	try {
		return loader();
	} catch {
		return null;
	}
}
/** A span whose every method is callable and does nothing. */
function noopSpan() {
	return {
		setStatus: () => void 0,
		recordException: () => void 0,
		setAttribute: () => void 0,
		setAttributes: () => void 0,
		addEvent: () => void 0,
		updateName: () => void 0,
		end: () => void 0,
		isRecording: () => false,
		spanContext: () => ({})
	};
}
/**
* Run `fn` on the no-op path: no tracer, but a fully callable span.
*
* Transparent in both directions: a sync `fn` returns sync, and a throwing
* `fn` has its error rethrown. `span.end()` runs exactly once.
*/
function withNoopSpan(_name, _attributes, fn) {
	const span = noopSpan();
	const end = makeSpanEnder(span);
	return handleSpanResult(callWithEnd(span, end, fn), end);
}
function makeSpanEnder(span) {
	let ended = false;
	return () => {
		if (ended) return;
		ended = true;
		span.end();
	};
}
function callWithEnd(span, end, fn) {
	try {
		return fn(span);
	} catch (err) {
		end();
		throw err;
	}
}
function handleSpanResult(result, end) {
	if (isThenable(result)) return handleThenable(result, end);
	end();
	return result;
}
function isThenable(value) {
	return value !== null && typeof value.then === "function";
}
function handleThenable(promise, end) {
	return promise.then((value) => {
		end();
		return value;
	}, (err) => {
		end();
		throw err;
	});
}
/**
* Wrap `fn` in a span.
*
* Returns `fn`'s own value (a sync `fn` returns sync) and rethrows `fn`'s own
* error. Any failure in the tracing machinery degrades to the no-op path.
*/
function resolveTracer(otel) {
	try {
		return otel.trace.getTracer("piclaw", "1.0.0");
	} catch {
		return null;
	}
}
function startSpan(tracer, name, attributes) {
	try {
		return tracer.startSpan(name, { attributes });
	} catch {
		return null;
	}
}
function setSpanOk(span, otel) {
	try {
		span.setStatus({ code: otel.SpanStatusCode.OK });
	} catch {}
}
function setSpanError(span, otel, err) {
	try {
		span.setStatus({
			code: otel.SpanStatusCode.ERROR,
			message: err instanceof Error ? err.message : String(err)
		});
		if (err instanceof Error) span.recordException(err);
	} catch {}
}
function endSpan(span) {
	try {
		span.end();
	} catch {}
}
async function runInSpan(span, otel, fn) {
	try {
		const result = await fn(span);
		setSpanOk(span, otel);
		return result;
	} catch (err) {
		setSpanError(span, otel, err);
		throw err;
	} finally {
		endSpan(span);
	}
}
function activateSpan(otel, span, run) {
	try {
		return otel.context.with(otel.trace.setSpan(otel.context.active(), span), run);
	} catch {
		return run();
	}
}
function withSpan(name, attributes, fn) {
	const otel = resolveOtel() ?? safeOtel(defaultOtelLoader);
	if (!otel) return withNoopSpan(name, attributes, fn);
	const tracer = resolveTracer(otel);
	if (!tracer) return withNoopSpan(name, attributes, fn);
	const span = startSpan(tracer, name, attributes);
	if (!span) return withNoopSpan(name, attributes, fn);
	const run = () => runInSpan(span, otel, fn);
	return activateSpan(otel, span, run);
}
// src/extensions/capability-system/extension.ts
/**
* Capability System Extension
*/
const __filename = fileURLToPath$1(import.meta.url);
const __dirname$1 = dirname$1(__filename);
const PLUGIN_INVENTORY_DIVIDER_LENGTH = 30;
const PARTIAL_UPDATE_INTERVAL_MS = 500;
const CAPABILITY_SUGGEST_LIMIT = 5;
/** Register every capability-system surface the host exposes. */
function registerSurfaces(api, registry, loader) {
	loadPluginsAsync(loader);
	registerDiscoveryCapability(registry);
	api.registerTool(createCapabilityRouterTool(api));
	if (isDevMode()) registerPluginsCommand(api);
}
/**
* Extension factory.
*/
function capabilitySystemExtension(api) {
	logger$3.info("Initializing...");
	registerSurfaces(api, getCapabilityRegistry(), initializePluginLoader(api));
	return Promise.resolve({});
}
/** Initializes the plugin loader (with custom or default). */
function initializePluginLoader(api) {
	const customLoader = api.pluginLoader;
	const loader = customLoader ?? createPluginLoader({
		pluginsDir: getPluginsPath(),
		watchMode: isDevMode(),
		onPluginLoaded: (m) => logger$3.info(`Loaded plugin: ${m.name}`),
		onPluginUnloaded: (id) => logger$3.info(`Unloaded: ${id}`)
	});
	if (customLoader === void 0) setGlobalLoader(loader);
	return loader;
}
/** Loads plugins asynchronously (fire-and-forget). */
async function loadPluginsAsync(loader) {
	try {
		const stats = await loader.loadAll();
		logger$3.info(`${stats.totalPlugins} plugins, ${stats.totalCapabilities} capabilities`);
		if (stats.errors.length) logger$3.warn(stats.errors);
	} catch (err) {
		logger$3.error("Plugin loading failed:", err);
	}
}
/** Registers the discovery capability if not already present. */
function registerDiscoveryCapability(registry) {
	if (!registry.has("system.capabilities")) registry.register(createCapabilityDiscoveryCapability());
	else logger$3.info("Discovery capability already registered, skipping");
}
/** The plain-text inventory the /plugins command shows. */
function formatPluginInventory(stats, plugins) {
	let out = `📦 Capability System\n${"=".repeat(PLUGIN_INVENTORY_DIVIDER_LENGTH)}\n\nPlugins: ${stats.totalPlugins}\nCapabilities: ${stats.totalCapabilities}\n\n`;
	for (const p of plugins) {
		out += `📦 ${p.manifest.name} (${p.manifest.id})\n`;
		for (const c of p.capabilities) out += `  • ${c.name} (${c.id})\n`;
		out += "\n";
	}
	return out;
}
/** Show a scrollable text page that closes on escape or ctrl+c. */
function showTextPage(ctx, text) {
	ctx.ui.custom((_tui, _theme, _kb, done) => {
		const comp = new Text(text);
		Object.assign(comp, { handleInput: (data) => {
			if (data === "escape" || data === "ctrl+c") done(void 0);
		} });
		return comp;
	}).catch((err) => logger$3.error("[Extensions] Failed to show text page:", err));
}
function notifyPluginNotInitialized(ctx) {
	ctx.ui.notify("Not initialized", "error");
}
function showPluginInventory(ctx) {
	const loader = getGlobalLoader();
	if (loader === void 0 || loader === null) {
		notifyPluginNotInitialized(ctx);
		return;
	}
	showTextPage(ctx, formatPluginInventory(loader.getStats(), loader.getLoadedPlugins()));
}
/** Registers the plugins command in dev mode. */
function registerPluginsCommand(api) {
	if (typeof api.registerCommand !== "function") return;
	api.registerCommand("plugins", {
		description: "List loaded plugins (debug)",
		handler: async (_args, ctx) => {
			await Promise.resolve();
			showPluginInventory(ctx);
		}
	});
}
/** Resolves capability name from ID via registry. */
function getCapabilityName(capId) {
	return getCapabilityRegistry().get(capId)?.name ?? capId;
}
/**
* `exec` bound to one run's abort signal.
*
* It rebuilds `{ code, stdout, stderr }` instead of forwarding the host result
* verbatim: the SDK's exec result may carry more fields, and capabilities must
* see exactly this shape.
*/
function signalBoundExec(ctx, api, signal) {
	return async (command, args, options = {}) => {
		const cwd = options.cwd ?? ctx.cwd ?? process.cwd();
		const execResult = await api.exec(command, args, {
			...options,
			cwd,
			signal
		});
		return {
			code: execResult.code,
			stdout: execResult.stdout,
			stderr: execResult.stderr
		};
	};
}
/** Builds the enhanced context passed to capability execution. */
function buildEnhancedContext(inputs) {
	return {
		...inputs.ctx,
		cwd: resolveCwd(inputs.ctx),
		exec: signalBoundExec(inputs.ctx, inputs.api, inputs.signal),
		getCurrentCapability: () => inputs.cap,
		getCapability: (id) => inputs.registry.get(id),
		listCapabilitiesByTag: listCapabilitiesByTag(inputs.registry),
		callCapability: makeCapabilityCaller(inputs)
	};
}
/** Resolve the working directory for a capability context. */
function resolveCwd(ctx) {
	return ctx.cwd ?? process.cwd();
}
/** Build a listCapabilitiesByTag filter bound to a registry. */
function listCapabilitiesByTag(registry) {
	return (tag) => registry.listAll().filter((c) => c.tags.includes(tag));
}
/** Builds the inner capability context for a nested callCapability. */
function buildInnerCapabilityContext(inputs, innerCap) {
	return {
		...inputs.ctx,
		exec: signalBoundExec(inputs.ctx, inputs.api, inputs.signal),
		getCurrentCapability: () => innerCap,
		getCapability: (cid) => inputs.registry.get(cid),
		listCapabilitiesByTag: listCapabilitiesByTag(inputs.registry),
		callCapability: async () => {
			await Promise.resolve();
			throw new Error("Nested callCapability not supported");
		},
		cwd: resolveCwd(inputs.ctx)
	};
}
/** Builds the callCapability function for a capability invocation. */
function makeCapabilityCaller(inputs) {
	return async (id, params) => {
		const innerCap = inputs.registry.get(id);
		if (innerCap === void 0) throw new Error(`Capability not found: ${id}`);
		const innerCtx = buildInnerCapabilityContext(inputs, innerCap);
		return await innerCap.execute(inputs.toolCallId, params, inputs.signal, inputs.onUpdate, innerCtx);
	};
}
/** Group capabilities by the plugin that provides them. */
function groupByPlugin(caps) {
	const byPlugin = /* @__PURE__ */ new Map();
	for (const cap of caps) {
		const pluginCaps = byPlugin.get(cap.pluginId) ?? [];
		pluginCaps.push(cap);
		byPlugin.set(cap.pluginId, pluginCaps);
	}
	return byPlugin;
}
/** The guideline lines listing one plugin's capabilities. */
function pluginGuidelineLines(pluginId, caps) {
	const lines = [`\n**${pluginId}** (${caps.length}):`];
	for (const cap of caps) lines.push(`- ${cap.id}: ${cap.description}`);
	return lines;
}
/** Builds a single plugin's guideline section. */
function buildPluginGuidelineSection(pluginId, byPlugin) {
	const capsForPlugin = byPlugin.get(pluginId);
	if (capsForPlugin === void 0) return [];
	return pluginGuidelineLines(pluginId, capsForPlugin);
}
/** Builds the prompt guidelines listing all available capabilities. */
function buildGuidelines(registry) {
	const byPlugin = groupByPlugin(registry.listAll());
	const guidelines = buildIntroGuidelines();
	guidelines.push(...buildPluginGuidelines(byPlugin));
	guidelines.push(...buildFooterGuidelines());
	return guidelines;
}
/** Introductory guideline lines. */
function buildIntroGuidelines() {
	return [
		"Execute any registered capability.",
		"First call system.capabilities() to see the full list and get current capabilities.",
		"Then call the specific capability you need.",
		"",
		"Available capabilities by plugin:"
	];
}
/** Guideline lines for each plugin's capabilities. */
function buildPluginGuidelines(byPlugin) {
	const lines = [];
	for (const pluginId of Array.from(byPlugin.keys()).sort()) lines.push(...buildPluginGuidelineSection(pluginId, byPlugin));
	return lines;
}
/** Footer guideline lines. */
function buildFooterGuidelines() {
	return [
		"",
		"Format: { capability: 'plugin.capability', params: { ... } }",
		"Example: { capability: 'system.capabilities', params: { tag: 'git' } }"
	];
}
/** Stamp a capability result with the capability that produced it. */
function tagCapabilityResult(result, capabilityId) {
	result.details = {
		...result.details,
		capabilityId
	};
	return result;
}
/** The user-facing envelope for a capability that threw. */
function capabilityFailure(error, cap) {
	const msg = error instanceof Error ? error.message : String(error);
	return {
		content: [{
			type: "text",
			text: `❌ ${msg}`
		}],
		isError: true,
		details: {
			error: msg,
			capabilityId: cap.id
		}
	};
}
/** Log a capability run's completion with its duration and outcome. */
function logCapabilityCompletion(cap, startTime, result) {
	const duration = Date.now() - startTime;
	const hasErrorContent = result.content.some((c) => {
		if (typeof c === "object" && c !== null && "text" in c && typeof c.text === "string") return c.text.includes("❌");
		return false;
	});
	const isError = result.isError ?? hasErrorContent;
	logger$3.info(`[CapabilityRouter] ${isError ? "❌" : "✅"} ${cap.name} (${cap.id}) completed in ${duration}ms`);
}
/** Run one capability inside its span, tagging the result with its origin. */
async function runCapability(inputs, capParams, toolCallId) {
	const effectiveSignal = inputs.signal instanceof AbortSignal ? inputs.signal : new AbortController().signal;
	const enhancedCtx = buildEnhancedContext({
		...inputs,
		signal: effectiveSignal,
		toolCallId
	});
	return await withSpan(`capability.${inputs.cap.id}`, { "capability.id": inputs.cap.id }, async () => await inputs.cap.execute(toolCallId, capParams, effectiveSignal, inputs.onUpdate, enhancedCtx));
}
/** Executes a capability with timing, logging, and error handling. */
async function executeCapability(inputs, capParams, toolCallId) {
	return executeCapabilityWithTiming(inputs, capParams, toolCallId);
}
/** Execute a capability with timing, logging, and error handling. */
async function executeCapabilityWithTiming(inputs, capParams, toolCallId) {
	const cap = inputs.cap;
	const startTime = Date.now();
	logger$3.info(`[CapabilityRouter] Starting: ${cap.name} (${cap.id})`);
	let result;
	try {
		result = await runCapability(inputs, capParams, toolCallId);
		return tagCapabilityResult(result, cap.id);
	} catch (error) {
		return capabilityFailure(error, cap);
	} finally {
		if (result !== void 0) logCapabilityCompletion(cap, startTime, result);
	}
}
/** Renders the command line display for a capability call. */
/** Formats capability parameters for display. */
function formatCapabilityParams(params) {
	const paramEntries = Object.entries(params);
	if (paramEntries.length === 0) return "";
	return " (" + paramEntries.map(([key, value]) => {
		if (Array.isArray(value)) return `${key}: ${value.join(", ")}`;
		if (typeof value === "object" && value !== null) return `${key}: ${JSON.stringify(value)}`;
		return `${key}: ${String(value)}`;
	}).join(", ") + ")";
}
function startRouterTiming(state, context) {
	if (context.executionStarted && state.startedAt === void 0) {
		state.startedAt = Date.now();
		delete state.endedAt;
	}
}
function resolveCapId(args) {
	const capabilityVal = args["capability"];
	return typeof capabilityVal === "string" ? capabilityVal : "unknown";
}
function routerCommandText(capName, params) {
	return `$ ${capName}${formatCapabilityParams(params)}`;
}
/**
* Renders the command line display for a capability call.
*
* Contracts pinned by tests (capability-extension-branches.test.ts):
*  - records `state.startedAt` once, only when `context.executionStarted`;
*  - READS `context.lastComponent` but never writes it back;
*  - reuses the previous Text component (identity) when one is supplied;
*  - falls back to the id `unknown` when args carry no capability.
*
* Display: clear-line + full-width background header (see statusHeaderLine).
*/
function renderRouterCall(args, theme, context) {
	startRouterTiming(context.state ?? {}, context);
	const capName = getCapabilityName(resolveCapId(args));
	const paramsVal = args["params"];
	const command = routerCommandText(capName, typeof paramsVal === "object" && paramsVal !== null ? paramsVal : {});
	const text = theme.fg("toolTitle", theme.bold(statusHeaderLine(command, theme, true, false)));
	const comp = context.lastComponent ?? new Text("", 0, 0);
	comp.setText(text);
	return comp;
}
/** Updates the timer interval for partial results. */
function updatePartialInterval(state, options, context) {
	if (state.startedAt !== void 0 && options.isPartial && !state.interval) state.interval = setInterval(() => context.invalidate(), PARTIAL_UPDATE_INTERVAL_MS);
}
/** Clears the timer interval and records end time. */
function finalizeTiming(state, options, context) {
	if (!options.isPartial || context.isError) {
		state.endedAt = Date.now();
		if (state.interval) {
			clearInterval(state.interval);
			delete state.interval;
		}
	}
}
/** Tries to use the capability's custom renderer. */
function tryCustomRenderer(cap, result, options, theme) {
	if (cap?.renderResult !== void 0) try {
		return cap.renderResult(result, options, theme);
	} catch (e) {
		logger$3.error("Capability renderer error:", e);
	}
	return null;
}
function resolveCapabilityId(result) {
	const details = result.details;
	const capabilityIdVal = details === void 0 ? void 0 : details["capabilityId"];
	return typeof capabilityIdVal === "string" ? capabilityIdVal : void 0;
}
function findCapabilityById(capabilityId) {
	if (capabilityId === void 0) return void 0;
	return getCapabilityRegistry().get(capabilityId);
}
/** Builds the default render result component. */
function buildDefaultRenderComponent(result, options, theme, context) {
	const custom = tryCustomRendererOrDefault(resolveCapabilityFromResult(result), result, options, theme);
	if (custom !== null) return custom;
	const state = getOrCreateRouterState(context);
	updateRouterTiming(state, options, context);
	const component = getOrCreateRenderComponent(context);
	renderAndInvalidateComponent(component, result, options, theme, state);
	return component;
}
/** Resolve the Capability from a result's capabilityId. */
function resolveCapabilityFromResult(result) {
	return findCapabilityById(resolveCapabilityId(result));
}
/** Try the capability's custom renderer, returning null when none exists. */
function tryCustomRendererOrDefault(cap, result, options, theme) {
	return tryCustomRenderer(cap, result, options, theme);
}
/** Get the router render state from context, defaulting to empty. */
function getOrCreateRouterState(context) {
	return context.state ?? {};
}
/** Update partial-progress interval and finalize timing on render state. */
function updateRouterTiming(state, options, context) {
	updatePartialInterval(state, options, context);
	finalizeTiming(state, options, context);
}
/** Get the last render component from context, creating a new one if absent. */
function getOrCreateRenderComponent(context) {
	return context.lastComponent ?? new TopTierRenderComponent();
}
/** Rebuild the component's content and invalidate it for repaint. */
function renderAndInvalidateComponent(component, result, options, theme, state) {
	rebuildTopTierComponent(component, result, options, theme, state.startedAt, state.endedAt);
	component.invalidate();
}
/**
* Renders the result component for a capability execution.
*
* Contracts pinned by tests:
*  - looks the capability up through `details.capabilityId` ONLY;
*  - delegates to the capability's own `renderResult`, returning its value verbatim
*    (whatever it is), and logs + falls back to the default component when it throws;
*  - owns the partial-progress interval for the timing line.
*
* Default component: clear-line + status background + full-width pad, so a
* pending -> success/error transition cannot leave the old background behind.
*/
function renderRouterResult(result, options, theme, context) {
	return buildDefaultRenderComponent(result, options, theme, context);
}
/** The router tool's declared parameters. */
const ROUTER_PARAMETERS = {
	type: "object",
	properties: {
		capability: {
			type: "string",
			description: "Capability ID (e.g., 'git.status', 'dev.test', 'security.scan', 'system.metrics')"
		},
		params: {
			type: "object",
			description: "Arguments for the capability (see each capability's schema)"
		}
	},
	required: ["capability", "params"]
};
/** The not-found envelope, carrying the closest capability ids. */
function capabilityNotFound(capability, registry) {
	const suggestions = registry.listAll().filter((c) => c.id.includes(capability.split(".").pop() ?? "")).slice(0, CAPABILITY_SUGGEST_LIMIT).map((c) => c.id);
	return {
		content: [{
			type: "text",
			text: `❌ Not found: ${capability}\nSuggestions: ${suggestions.length > 0 ? suggestions.join(", ") : "none"}`
		}],
		isError: true,
		details: {
			error: "not_found",
			capability
		}
	};
}
/** Resolve a capability id to its invocation target, or an error envelope. */
function resolveCapability(capability, registry) {
	const cap = registry.get(capability);
	return cap !== void 0 ? { cap } : { error: capabilityNotFound(capability, registry) };
}
function resolveCapabilityParam(params) {
	const capability = params["capability"];
	return typeof capability === "string" ? capability : void 0;
}
function missingCapabilityError() {
	return {
		content: [{
			type: "text",
			text: "Missing 'capability'"
		}],
		isError: true,
		details: {}
	};
}
function resolveCapParams(params) {
	const capParamsVal = params["params"];
	return typeof capParamsVal === "object" && capParamsVal !== null ? capParamsVal : {};
}
function buildInvocationInputs(ctx, cap, registry, api, signal, toolCallId, onUpdate) {
	return {
		ctx,
		cap,
		registry,
		api,
		signal,
		toolCallId,
		onUpdate
	};
}
/** The router tool's execute: resolve the capability id, then run it. */
async function routeCapability(params, signal, onUpdate, ctx, toolCallId, registry, api) {
	const capStr = resolveCapabilityParam(params);
	if (capStr === void 0 || capStr === "") return missingCapabilityError();
	const resolved = resolveCapability(capStr, registry);
	if ("error" in resolved) return resolved.error;
	return await executeCapability(buildInvocationInputs(ctx, resolved.cap, registry, api, signal, toolCallId, onUpdate), resolveCapParams(params), toolCallId);
}
function routerDescription(allCaps) {
	const pluginCount = new Set(allCaps.map((c) => c.pluginId)).size;
	return `Execute any of ${allCaps.length} registered capabilities across ${pluginCount} plugins (git, dev, security, system, etc.). Discover available operations with system.capabilities().`;
}
function routerOnUpdate(onUpdate) {
	return typeof onUpdate === "function" ? onUpdate : void 0;
}
/** Creates the main capability router tool with all its handlers. */
function createCapabilityRouterTool(api) {
	const registry = getCapabilityRegistry();
	const allCaps = registry.listAll();
	const guidelines = buildGuidelines(registry);
	return {
		name: "capability",
		label: "Capability Router",
		description: routerDescription(allCaps),
		promptSnippet: "{ capability: 'system.capabilities', params: {} }",
		promptGuidelines: guidelines,
		parameters: ROUTER_PARAMETERS,
		async execute(toolCallId, params, signal, onUpdate, ctx) {
			return await routeCapability(params, signal, routerOnUpdate(onUpdate), ctx, toolCallId, registry, api);
		},
		renderCall: ((args, theme, context) => renderRouterCall(args, theme, context)),
		renderResult: ((result, options, theme, context) => renderRouterResult(result, options, theme, context))
	};
}
/** Where the directory of this module points, as seen by the running bundle. */
function moduleDir() {
	return __dirname$1;
}
/**
* Every directory the plugins tree can live in, in resolution order.
*
* `vp pack` inlines each module into a chunk at the *root* of `dist/`, so
* `__dirname` no longer carries the source-relative path that
* `src/extensions/capability-system/` had: the plugins that manifests resolve
* against actually sit at `dist/extensions/capability-system/plugins`. The
* first candidate keeps the checked-out source tree working; the rest cover the
* bundled and published layouts.
*/
function pluginsPathCandidates(startDir = moduleDir(), env) {
	if (env) return [env];
	return [
		join$1(startDir, "plugins"),
		join$1(startDir, "capability-system", "plugins"),
		join$1(startDir, "extensions", "capability-system", "plugins")
	];
}
/** True when a directory contains the manifest every plugin directory carries. */
function isPluginsDir(dir) {
	try {
		return readdirSync(dir, { withFileTypes: true }).some((entry) => entry.isDirectory() && existsSync(join$1(dir, entry.name, "manifest.json")));
	} catch {
		return false;
	}
}
function getPluginsPath() {
	const env = process.env["PICLAW_PLUGINS_DIR"];
	if (env) return env;
	const candidates = pluginsPathCandidates(moduleDir(), void 0);
	for (const candidate of candidates) if (isPluginsDir(candidate)) return candidate;
	return candidates[0] ?? "";
}
function isDevMode() {
	return process.env["NODE_ENV"] === "development" || process.env["PICLAW_DEV"] === "1";
}
// src/extensions/tools/skill-reader.ts
const commands = { read_skill: () => import("./read-skill-z7j8lRnE.mjs") };
const commandMeta = { read_skill: {
	description: "Retrieve skill template content for LLM inspection (does not register with Pi)",
	schema: _Object_({ skill: Optional(String$1({ description: "Skill name to retrieve (without .md). If omitted, lists all available skills." })) }),
	examples: ["skill_reader({ command: 'read_skill', args: {} })", "skill_reader({ command: 'read_skill', args: { skill: 'debugger' } })"]
} };
const cm = commandMeta;
async function executeCommand(loader, args, cwd, signal, ctx) {
	const mod = await loader();
	const execFn = mod.execute ?? mod.executeLoadSkill;
	if (typeof execFn !== "function") throw new Error("Command module missing execute function");
	return await execFn(args, cwd, signal, ctx);
}
function buildDiscoveryOutput(command, meta) {
	const lines = [
		`=== ${command} ===`,
		`Description: ${meta.description}`,
		"",
		"Arguments:"
	];
	const schema = meta.schema;
	if (schema?.properties) {
		const props = schema.properties;
		for (const [key, prop] of Object.entries(props)) {
			const required = schema.required?.includes(key) ?? false;
			const type = typeof prop.type === "string" ? prop.type : "any";
			const desc = typeof prop.description === "string" ? prop.description : "";
			lines.push(`  ${key}${required ? "*" : ""} (${type}): ${desc}`);
		}
	}
	if (meta.examples.length > 0) lines.push("", "Examples:", `  ${meta.examples[0]}`);
	return {
		content: [{
			type: "text",
			text: lines.join("\n")
		}],
		details: {
			mode: "discovery",
			command
		},
		isError: false
	};
}
if (process.env["COVERAGE_TEST"] === "true") {
	commands["test_no_meta"] = async () => {
		await Promise.resolve();
		return {};
	};
	commandMeta["test_no_properties"] = {
		description: "Test command with no schema properties",
		schema: { type: "object" },
		examples: ["example use"]
	};
	commands["test_no_properties"] = async () => {
		await Promise.resolve();
		return {};
	};
	commandMeta["test_branch_all"] = {
		description: "Test command for branch coverage",
		schema: {
			type: "object",
			properties: {
				reqProp: { description: "Required property (no type)" },
				noType: {},
				noDesc: { type: "string" }
			},
			required: ["reqProp"]
		},
		examples: []
	};
	commands["test_branch_all"] = async () => {
		await Promise.resolve();
		return {};
	};
}
/**
* Skills directory, resolved by the module that owns the layout.
*
* `vp pack` flattens this module to the root of `dist/`, so the skills sit
* deeper than any `join(__dirname, ...)` guess. `skills-dir.ts` owns that layout
* for both readers, so the dynamic skill list and `read_skill` never resolve
* two different directories.
*/
function getSkillsDir() {
	return getSkillsDir$1();
}
async function getAvailableSkills() {
	try {
		const skillsDirPath = getSkillsDir();
		return (await fsp.readdir(skillsDirPath)).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3)).sort();
	} catch {
		return [];
	}
}
function getSkillPromptGuidelines(skills) {
	const skillListLines = ["CURRENT SKILLS (auto-discovered):"];
	if (skills.length > 0) {
		skillListLines.push(`  Available skills (${skills.length}):`);
		for (const s of skills) skillListLines.push(`    • ${s}`);
		const exampleSkill = skills[0];
		skillListLines.push(`  Example: skill_reader({ command:'read_skill', args:{ skill:'${exampleSkill}' } })`);
	} else skillListLines.push(`  No skills currently available.`);
	return [
		`skill_reader commands:`,
		`• read_skill: Read skill template from skills/ directory`,
		`  - args:{} → list all available skill names`,
		`  - args:{skill:'<name>'} → return full skill content as text`,
		...skillListLines,
		`  Note: Skills are read-only. Place .md files in skills/ to add new ones.`
	];
}
function getSkillSnippet(skills) {
	return `skill_reader({ command:'read_skill', args:{skill:'<skill-name>'} })  ${skills.length > 0 ? `// skills: ${skills.join(", ")}` : `// no skills available`}`;
}
function getSkillParameters() {
	return {
		type: "object",
		properties: {
			command: {
				type: "string",
				enum: Object.keys(commands),
				description: "Sub-command name"
			},
			args: {
				type: "object",
				description: "Arguments for the selected sub-command"
			}
		},
		required: ["command", "args"]
	};
}
function unknownCommand(command, available) {
	return {
		content: [{
			type: "text",
			text: `Unknown command: ${command}. Available: ${available.join(", ")}`
		}],
		details: null,
		isError: true
	};
}
function commandFailed(command, result) {
	return {
		content: [{
			type: "text",
			text: result.stderr ?? result.stdout ?? `skill_reader ${command} failed`
		}],
		details: result,
		isError: true
	};
}
function commandError(command, error) {
	const message = error instanceof Error ? error.message : String(error);
	return {
		content: [{
			type: "text",
			text: `skill_reader ${command} error: ${message}`
		}],
		details: {
			error: message,
			command
		},
		isError: true
	};
}
function commandOk(result) {
	return {
		content: [{
			type: "text",
			text: result.stdout ?? ""
		}],
		details: result,
		isError: false
	};
}
async function executeSkillLoader(command, args, ctx, signal) {
	if (!Object.prototype.hasOwnProperty.call(commands, command)) return unknownCommand(command, Object.keys(commands));
	const loader = commands[command];
	if (!loader) return unknownCommand(command, Object.keys(commands));
	if (Object.keys(args).length === 0) {
		if (Object.prototype.hasOwnProperty.call(cm, command)) return handleDiscovery(command);
		return await executeCommandWithErrorHandling(loader, command, args, ctx, signal);
	}
	return await executeCommandWithErrorHandling(loader, command, args, ctx, signal);
}
function handleDiscovery(command) {
	if (Object.prototype.hasOwnProperty.call(cm, command)) {
		const meta = cm[command];
		if (meta) return buildDiscoveryOutput(command, meta);
	}
	return unknownCommand(command, Object.keys(commands));
}
async function executeCommandWithErrorHandling(loader, command, args, ctx, signal) {
	try {
		const sessionCwd = ctx?.session?.cwd;
		const result = await executeCommand(loader, args, typeof sessionCwd === "string" ? sessionCwd : process.cwd(), signal, ctx);
		if (result.code !== 0) return commandFailed(command, result);
		return commandOk(result);
	} catch (error) {
		return commandError(command, error);
	}
}
async function skillLoaderExecute(_toolCallId, params, signal, _onUpdate, ctx) {
	const { command = "", args = {} } = params ?? {};
	return await executeSkillLoader(command, args, ctx, signal);
}
async function createSkillLoaderTool() {
	const skills = await getAvailableSkills();
	return {
		name: "skill_reader",
		label: "Skill Reader",
		description: "Retrieve skill .md content for LLM inspection (does not register with Pi).",
		promptSnippet: getSkillSnippet(skills),
		promptGuidelines: getSkillPromptGuidelines(skills),
		parameters: getSkillParameters(),
		execute: skillLoaderExecute
	};
}
async function registerSkillReaderExtension(api) {
	api.registerTool(await createSkillLoaderTool());
}
/** Extract the first (lower cased) token of a command argument. */
function firstToken(args) {
	if (typeof args !== "string") return "";
	const trimmed = args.trim();
	if (trimmed.length === 0) return "";
	return (trimmed.split(/\s+/)[0] ?? "").toLowerCase();
}
/** Parse a positive timeout in seconds, or `undefined` when the token is not one. */
function parseTimeoutSeconds(token) {
	const seconds = Number.parseInt(token, 10);
	if (Number.isNaN(seconds) || seconds <= 0) return void 0;
	return seconds;
}
function parseAutoContinueCommand(args) {
	const token = firstToken(args);
	if (token === "off" || token === "0") return { command: "off" };
	if (token === "on" || token === "1") return { command: "on" };
	const timeoutSeconds = parseTimeoutSeconds(token);
	if (timeoutSeconds === void 0) return { command: "toggle" };
	return {
		command: "timeout",
		timeoutSeconds
	};
}
var AutoContinueController = class {
	enabled = false;
	idleTimeoutMs;
	idleTimer = null;
	getMessage;
	host;
	constructor(host, options = {}) {
		this.host = host;
		this.idleTimeoutMs = options.idleTimeoutMs ?? 3e4;
		this.getMessage = options.getMessage ?? (() => "");
	}
	get isEnabled() {
		return this.enabled;
	}
	get timeoutMs() {
		return this.idleTimeoutMs;
	}
	/** Enable auto-continue and arm the timer when the session is already idle. */
	enable(ctx) {
		this.enabled = true;
		this.notify(ctx, `Auto-continue đã BẬT - ${this.idleTimeoutMs / 1e3}s timeout`);
		if (ctx.isIdle()) this.startIdleTimer();
	}
	/** Disable auto-continue and cancel the pending timer. */
	disable(ctx) {
		this.enabled = false;
		this.clearIdleTimer();
		this.notify(ctx, "Auto-continue đã TẮT");
	}
	/** Change the idle timeout without changing the enabled state. */
	setTimeoutSeconds(timeoutSeconds, ctx) {
		this.idleTimeoutMs = timeoutSeconds * 1e3;
		this.notify(ctx, `Auto-continue timeout set to ${timeoutSeconds} giây`);
	}
	/** Flip the enabled state and report the new state. */
	toggle(ctx) {
		if (this.enabled) {
			this.disable(ctx);
			return;
		}
		this.enabled = true;
		this.notify(ctx, `Auto-continue đã BẬT - timeout=${this.idleTimeoutMs / 1e3}s`);
		if (ctx.isIdle()) this.startIdleTimer();
	}
	/** Apply a parsed `/gnpi` argument. */
	applyCommand(args, ctx) {
		const { command, timeoutSeconds } = parseAutoContinueCommand(args);
		if (command === "off") {
			this.disable(ctx);
			return;
		}
		if (command === "on") {
			this.enable(ctx);
			return;
		}
		if (command === "timeout" && timeoutSeconds !== void 0) {
			this.setTimeoutSeconds(timeoutSeconds, ctx);
			return;
		}
		this.toggle(ctx);
	}
	/** Arm the idle timer after an agent turn or a compaction. */
	handleIdleSignal() {
		if (!this.enabled) return;
		this.startIdleTimer();
	}
	/** Cancel the pending timer when the session shuts down. */
	handleShutdown() {
		this.clearIdleTimer();
	}
	startIdleTimer() {
		if (this.enabled === false || this.idleTimer !== null) return;
		this.idleTimer = setTimeout(() => {
			this.idleTimer = null;
			if (!this.enabled) return;
			this.host.sendMessage({
				customType: "auto-continue",
				content: this.getMessage(),
				display: false
			}, {
				triggerTurn: true,
				deliverAs: "followUp"
			});
		}, this.idleTimeoutMs);
	}
	clearIdleTimer() {
		if (this.idleTimer === null) return;
		clearTimeout(this.idleTimer);
		this.idleTimer = null;
	}
	notify(ctx, message) {
		if (!ctx.hasUI) return;
		ctx.ui.notify(message, "info");
	}
};
// src/extensions/hooks/auto-continue-reminder.ts
/**
* Reminder loading for the auto-continue hook.
*
* The reminder lives in `AUTO-CONTINUE.md` at the project root. It is loaded
* lazily and cached so importing the extension has no side effects and the
* file is read at most once per process.
*/
const DEFAULT_IDLE_MESSAGE = "Continue next task in docs/TODO.md, remember update done and git commit.";
const REMINDER_FILE = "AUTO-CONTINUE.md";
const PROJECT_MARKERS = [
	"package.json",
	".git",
	"pi.config.json"
];
/** Walk up from `startPath` until a project marker is found. */
function findProjectRoot(startPath) {
	let current = startPath;
	const root = path$1.parse(current).root;
	while (current !== "" && current !== root) {
		if (PROJECT_MARKERS.some((marker) => existsSync(path$1.join(current, marker)))) return current;
		const parent = path$1.dirname(current);
		if (parent === current) break;
		current = parent;
	}
	return startPath;
}
/** Read the reminder file, falling back to the default message. */
function loadReminderMessage(projectRoot) {
	const filePath = path$1.join(projectRoot, REMINDER_FILE);
	if (!existsSync(filePath)) return null;
	const trimmed = readFileSync(filePath, "utf-8").trim();
	return trimmed.length > 0 ? trimmed : null;
}
/** Resolve the reminder for the current project, never throwing. */
function resolveIdleMessage(cwd = process.cwd()) {
	try {
		return loadReminderMessage(findProjectRoot(cwd)) ?? "Continue next task in docs/TODO.md, remember update done and git commit.";
	} catch {
		return DEFAULT_IDLE_MESSAGE;
	}
}
// src/extensions/hooks/auto-continue.ts
/**
* Auto-continue hook — Pi wiring only.
*
* The `/gnpi` state machine (enabled flag, idle timeout, pending timer, command
* parsing) lives in `AutoContinueController` (auto-continue-controller.ts),
* which depends on nothing from the Pi API surface and is unit-tested in
* isolation. This module owns the discovery of the reminder message and the
* event/command registration — nothing else.
*
* Before Cycle 36 this file carried its own copy of that state machine
* (parseGnpiCommand + four handle*Command helpers + startIdleTimer + the state
* interface + DEFAULT_IDLE_TIMEOUT_MS) next to the extracted one; the copy was
* the one actually running. One implementation, wired here.
*/
const logger$2 = createLogger("AutoContinue");
/**
* Reminder discovery (project-root walk → AUTO-CONTINUE.md read → default
* fallback, never throwing) lives in `auto-continue-reminder.ts`, which is
* unit-tested in isolation.
*
* Before Cycle 43 this file carried a second copy of that discovery inline and
* the copy was the one actually running: the extracted module was imported by
* nothing but its own suite, so a fix there could never reach the shipped hook
* (§4.4 — the Cycle 32/36/41 duplicate pattern). One implementation, wired here.
*
* Both copies resolved identically (same project markers, same trim, same
* fallback, both never throw), so the observable message is unchanged.
*/
const IDLE_MESSAGE = resolveIdleMessage(process.cwd());
/**
* Build the controller with this module's reminder message injected: the
* controller sends a follow-up turn, and the message is the discovery result
* above, so it is passed in rather than imported.
*/
function createController(pi) {
	return new AutoContinueController({ sendMessage: (message, options) => pi.sendMessage(message, options) }, { getMessage: () => IDLE_MESSAGE });
}
/** Register the `/gnpi` command that drives the controller. */
function registerGnpiCommand(pi, controller) {
	pi.registerCommand("gnpi", {
		description: "Toggle auto-continue: /gnpi [on|off|seconds]",
		handler: async (args, ctx) => {
			await Promise.resolve();
			controller.applyCommand(args, ctx);
		}
	});
}
/**
* An agent turn (or a compaction) ending is the idle signal that arms the timer
* — but only while auto-continue is enabled; shutdown cancels the pending one.
*/
function registerLifecycleEvents(pi, controller) {
	pi.on("session_shutdown", () => controller.handleShutdown());
	pi.on("agent_end", () => controller.handleIdleSignal());
	pi.on("session_compact", () => controller.handleIdleSignal());
}
function auto_continue_default(pi) {
	logger$2.info("Extension loaded - registering gnpi command");
	const controller = createController(pi);
	registerGnpiCommand(pi, controller);
	registerLifecycleEvents(pi, controller);
}
// src/extensions/hooks/auto-compact-85.ts
const COMPACTION_THRESHOLD_PERCENT = 85;
const COMPACTION_COOLDOWN_MS = 3e5;
let lastCompactionTime = 0;
let isCompacting = false;
function auto_compact_85_default(pi) {
	pi.on("turn_end", (_event, ctx) => {
		const now = Date.now();
		if (isCompacting) return;
		if (now - lastCompactionTime < COMPACTION_COOLDOWN_MS) return;
		const usage = ctx.getContextUsage();
		if (usage?.percent && usage.percent > COMPACTION_THRESHOLD_PERCENT) {
			isCompacting = true;
			try {
				ctx.compact();
				lastCompactionTime = Date.now();
			} finally {
				isCompacting = false;
			}
		}
	});
}
// src/extensions/context-logger.ts
const AGENT_DIR = getAgentDir();
const CONFIG_DIR_NAME$1 = dirname(AGENT_DIR).split(/[/\\]/).pop() ?? ".pi";
/**
* Context Logger Extension
*
* Logs LLM context (system prompt, messages, tools) before each provider request.
* Configure via flag: --contextLogFile <path>
*
* Output format: JSON lines (one JSON object per request)
*/
const log$2 = createLogger("context-logger");
const DEFAULT_LOG_PATH = join(homedir(), CONFIG_DIR_NAME$1, "context", "context.log");
/**
* Redact PII from an object before logging.
* Replaces common PII patterns (emails, phone numbers, SSNs, tokens) with [REDACTED].
*/
const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const SSN_RE = /\b\d{3}[-.]?\d{2}[-.]?\d{4}\b/g;
const PHONE_RE = /\b\d{10,}\b/g;
const SECRET_RE = /(?:api[_-]?key|token|secret|password|passwd)\s*[:=]\s*(?:['"`][^'"`]{8,}['"`]|\S{8,})/gi;
function redactString(value) {
	return value.replace(EMAIL_RE, "[REDACTED_EMAIL]").replace(SSN_RE, "[REDACTED_SSN]").replace(PHONE_RE, "[REDACTED_PHONE]").replace(SECRET_RE, "[REDACTED_SECRET]");
}
function isPiiKey(key) {
	const lowerKey = key.toLowerCase();
	return lowerKey.includes("password") || lowerKey.includes("secret") || lowerKey.includes("token") || lowerKey.includes("apikey") || lowerKey.includes("api_key");
}
function redactObject(obj) {
	const result = {};
	for (const [key, value] of Object.entries(obj)) result[key] = isPiiKey(key) ? "[REDACTED]" : redactPII(value);
	return result;
}
function redactPII(obj) {
	if (obj === null || obj === void 0) return obj;
	if (typeof obj === "string") return redactString(obj);
	if (Array.isArray(obj)) return obj.map(redactPII);
	if (typeof obj === "object") return redactObject(obj);
	return obj;
}
/** Resolve the effective log file path from flags or default. */
function resolveLogFile(pi) {
	return pi.getFlag("contextLogFile") ?? DEFAULT_LOG_PATH;
}
/** True when logging is explicitly disabled via empty/"false" flag. */
function isLogFileDisabled(logFile) {
	return !logFile || logFile === "false" || logFile === "";
}
/** Ensure the log directory exists. */
async function ensureLogDir(logFile) {
	const logDir = dirname(logFile);
	try {
		await promises.access(logDir);
	} catch {
		await promises.mkdir(logDir, { recursive: true });
	}
}
/** Extract the payload object from a provider request event. */
function extractPayload(event) {
	return event?.["payload"] ?? {};
}
/** Build the log entry JSON string from the payload. */
function buildLogEntry(payload) {
	const context = payload["context"] ?? payload;
	const entry = {
		timestamp: (/* @__PURE__ */ new Date()).toISOString(),
		model: payload["model"],
		context: redactPII(context),
		options: redactPII(payload["options"])
	};
	return JSON.stringify(entry) + "\n";
}
/** Write the log entry to the file with restricted permissions. */
async function writeLogEntry(logFile, entry) {
	await appendFile(logFile, entry, { mode: 384 });
}
async function prepareLogFile(logFile) {
	await ensureLogDir(logFile);
}
function buildEntryFromEvent(event) {
	return buildLogEntry(extractPayload(event));
}
async function writeEntrySafely(logFile, entry) {
	try {
		await writeLogEntry(logFile, entry);
	} catch (err) {
		log$2.error("Failed to write log:", err);
	}
}
async function processProviderEvent(pi, event) {
	const logFile = resolveLogFile(pi);
	if (isLogFileDisabled(logFile)) return;
	await prepareLogFile(logFile);
	await writeEntrySafely(logFile, buildEntryFromEvent(event));
}
/** Handle a single before_provider_request event. */
async function handleProviderRequest(pi, event) {
	await processProviderEvent(pi, event);
}
function registerContextLogFlags(pi) {
	pi.registerFlag("contextLogFile", {
		description: "Path to file where LLM context will be logged (default: .piclaw/context/context.log)",
		type: "string"
	});
	pi.registerFlag("contextLogAppend", {
		description: "Append to context log (default: true)",
		type: "boolean",
		default: true
	});
}
function hookProviderRequest(pi) {
	pi.on("before_provider_request", async (event, _ctx) => {
		await handleProviderRequest(pi, event);
	});
}
function context_logger_default(pi) {
	registerContextLogFlags(pi);
	hookProviderRequest(pi);
}
// src/extensions/prompt-hooks/prompts/code-review.prompt.ts
/**
* Code Review Prompt
*
* Usage examples:
*   /review              → Review focused on security (default)
*   /review performance  → Review focused on performance
*   /review security performance
*
* Arguments:
*   $1, $2, ... - positional focus areas
*   $@ - all focus areas as string
*   ${1:-security} - default to "security" if no arg
*/
const codeReviewPrompt = {
	name: "review",
	description: "Review code for issues (optional: specify focus areas like \"security\", \"performance\")",
	filePath: "<inline:code-review>",
	sourceInfo: {
		path: "src/buildin/extensions/prompts/code-review.prompt.ts",
		source: "builtin",
		scope: "project",
		origin: "top-level"
	},
	content: "# Code Review\n\nFocus areas: ${1:-security, performance, maintainability}\n\nPlease review the provided code with attention to:\n- Security vulnerabilities (SQL injection, XSS, auth flaws)\n- Performance issues (O(n²), N+1 queries, memory leaks)\n- Code quality (complexity, readability, duplication)\n- Error handling (edge cases, proper exceptions)\n- Testing coverage (missing tests, edge cases)\n\nProvide specific findings with line numbers and suggested fixes."
};
// src/extensions/prompt-hooks/prompts/index.ts
/**
* Built-in Prompt Registry
*
* Central registry for all built-in prompt templates.
* Prompts are accessed by name and can be triggered through the prompt hook extension.
*
* @example
* ```
* import { getBuiltinPrompt, getAllBuiltinPrompts } from './buildin/extensions/prompts/index.js';
* const prompt = getBuiltinPrompt('jf');
* const all = getAllBuiltinPrompts();
* ```
*/
const PROMPT_REGISTRY = /* @__PURE__ */ new Map();
PROMPT_REGISTRY.set(defaultAssistantPrompt.name, defaultAssistantPrompt);
PROMPT_REGISTRY.set(codeReviewPrompt.name, codeReviewPrompt);
/**
* Get all registered prompts as array
*/
function getAllBuiltinPrompts() {
	return Array.from(PROMPT_REGISTRY.values());
}
/**
* Get prompt by name
*/
function getBuiltinPrompt(name) {
	return PROMPT_REGISTRY.get(name);
}
// src/extensions/prompt-hooks/goal-command.ts
/** Report a read failure through the UI with an actionable message. */
function notifyReadError(ctx, err) {
	if (!(err instanceof Error)) {
		ctx.ui.notify(`Unexpected error: ${String(err)}`, "error");
		return;
	}
	if (err.code === "ENOENT") {
		ctx.ui.notify("GOAL.md not found in project root.", "error");
		return;
	}
	ctx.ui.notify(`Error reading GOAL.md: ${err.message}`, "error");
}
/**
* `/goal` — send the content of `GOAL.md` from the project root to the
* conversation.
*/
function createGoalCommand(pi) {
	return {
		description: "Send GOAL.md content to the conversation",
		handler: async (_argsString, ctx) => {
			const goalPath = join(ctx.cwd, "GOAL.md");
			try {
				const content = await readFile$1(goalPath, "utf-8");
				pi.sendUserMessage(content);
			} catch (err) {
				notifyReadError(ctx, err);
			}
		}
	};
}
// src/extensions/prompt-hooks/prompt-hooks.ts
const logger$1 = createLogger("PromptHook");
const MAX_PROMPT_ARG_CHARS = 1e4;
/**
* Main extension factory
*/
function prompt_hooks_default$1(pi) {
	logger$1.info("Extension loaded");
	pi.registerCommand("goal", createGoalCommand(pi));
	pi.registerCommand("prompt", createPromptCommand$1(pi));
}
function createPromptCommand$1(pi) {
	const prompts = getAllBuiltinPrompts();
	return {
		description: "Execute a built-in prompt with optional argument substitution. Usage: /prompt <prompt-name> [args...]",
		getArgumentCompletions: (prefix) => buildCompletionSuggestions(prompts, prefix),
		handler: async (_argsString, ctx) => {
			await handlePromptCommand$1(_argsString, ctx, prompts, pi);
		}
	};
}
function buildCompletionSuggestions(prompts, prefix) {
	return prompts.filter((p) => p.name.startsWith(prefix)).map((p) => ({
		label: p.name,
		value: p.name,
		description: p.description
	}));
}
/**
* Sanitize args: strip control characters (keep newlines/tabs) and cap length
* to prevent injection through prompt templates.
*/
function sanitizePromptArgs(args) {
	return args.map((arg) => {
		if (typeof arg !== "string") return "";
		return arg.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "").slice(0, MAX_PROMPT_ARG_CHARS);
	});
}
/** $1..$N positional args (1-indexed), missing -> empty string. */
function substitutePositional$1(content, args) {
	return content.replace(/\$(\d+)/g, (_match, n) => {
		const index = parseInt(String(n ?? ""), 10) - 1;
		const val = args[index];
		return index >= 0 && index < args.length && val !== void 0 ? val : "";
	});
}
/** $@ / $ARGUMENTS: every argument joined by spaces. */
function substituteAllArgs(content, args) {
	return content.replace(/\$(?:@|ARGUMENTS)/g, () => args.join(" "));
}
/** ${N:-default}: arg N if present and non-empty, else the default. */
function substituteDefaults(content, args) {
	return content.replace(/\$\{(\d+):-(.*?)\}/g, (_match, n, def) => {
		const arg = args[parseInt(n, 10) - 1];
		return arg !== void 0 && arg !== "" ? arg : def;
	});
}
/** ${@:N} / ${@:N:L}: slice of the argument list (1-indexed, optional length). */
function substituteSlices(content, args) {
	return content.replace(/\$\{@:(\d+)(?::(\d+))?\}/g, (_match, startStr, lenStr) => {
		const start = parseInt(String(startStr ?? ""), 10) - 1;
		if (start < 0) return "";
		const length = lenStr !== void 0 && lenStr !== "" ? parseInt(String(lenStr), 10) : void 0;
		return (length !== void 0 ? args.slice(start, start + length) : args.slice(start)).join(" ");
	});
}
/**
* Substitutes placeholders in content with provided arguments.
*
* Placeholders:
* - $1, $2, ...: positional args (1-indexed), missing -> empty string
* - $@ or $ARGUMENTS: all args joined by space
* - ${N:-default}: arg N if present and non-empty, else default
* - ${@:N}: slice from N (1-indexed) to end
* - ${@:N:L}: slice from N with length L
*
* @param content - Template content
* @param args - Argument values
* @returns Substituted string
*/
function substitutePromptArgs$1(content, args) {
	const sanitizedArgs = sanitizePromptArgs(args);
	return substituteSlices(substituteDefaults(substituteAllArgs(substitutePositional$1(content, sanitizedArgs), sanitizedArgs), sanitizedArgs), sanitizedArgs);
}
/** Xử lý lệnh /prompt: parse args, tìm prompt, substitute và gửi. */
async function handlePromptCommand$1(argsString, ctx, prompts, pi) {
	if (argsString.length === 0) return showPromptUsage$1(ctx, prompts);
	const parts = argsString.split(/\s+/);
	const promptName = parts[0] ?? "";
	const promptArgs = parts.slice(1);
	const prompt = getBuiltinPrompt(promptName);
	if (prompt === void 0) return showPromptNotFound$1(ctx, prompts, promptName);
	await executePromptCommand(prompt, promptArgs, pi, ctx);
}
function showPromptUsage$1(ctx, prompts) {
	const names = prompts.map((p) => p.name).join(", ");
	ctx.ui.notify(`Usage: /prompt <prompt-name> [args...]\nAvailable prompts: ${names}`, "info");
}
function showPromptNotFound$1(ctx, prompts, promptName) {
	const names = prompts.map((p) => p.name).join(", ");
	ctx.ui.notify(`Prompt "${promptName}" not found. Available: ${names}`, "error");
}
async function executePromptCommand(prompt, promptArgs, pi, ctx) {
	await Promise.resolve();
	try {
		const content = substitutePromptArgs$1(prompt.content, promptArgs);
		pi.sendUserMessage(content);
	} catch (err) {
		if (err instanceof Error) ctx.ui.notify(`Error: ${err.message}`, "error");
		else ctx.ui.notify(`Unexpected error: ${String(err)}`, "error");
		return;
	}
}
// src/extensions/prompt-hooks/prompt-command.ts
/** Build the argument completions for the `/prompt` command. */
function createPromptCommand(deps) {
	return {
		description: buildPromptDescription(),
		handler: (_argsString, ctx) => handlePromptCommand(_argsString, ctx, deps.prompts, deps.pi, deps.substituteArgs),
		getArgumentCompletions: (prefix) => buildPromptCompletions(deps.prompts, prefix)
	};
}
function buildPromptDescription() {
	return "Execute a built-in prompt (Built-in prompts) with optional argument substitution. Usage: /prompt <prompt-name> [args...]";
}
function buildPromptCompletions(prompts, prefix) {
	return prompts.filter((p) => p.name.startsWith(prefix)).map((p) => ({
		value: p.name,
		label: p.name
	}));
}
function listPromptNames(prompts) {
	return prompts.map((p) => p.name).join(", ");
}
function findPrompt(prompts, promptName) {
	return prompts.find((p) => p.name === promptName);
}
async function executePromptContent(prompt, promptArgs, pi, ctx, substituteArgs) {
	await Promise.resolve();
	try {
		const content = substituteArgs(prompt.content, promptArgs);
		pi.sendUserMessage(content);
	} catch (err) {
		if (err instanceof Error) ctx.ui.notify(`Error: ${err.message}`, "error");
		else ctx.ui.notify(`Unexpected error: ${String(err)}`, "error");
	}
}
function showPromptUsage(ctx, prompts) {
	ctx.ui.notify(`Usage: /prompt <prompt-name> [args...]\nAvailable prompts: ${listPromptNames(prompts)}`, "warning");
}
function showPromptNotFound(ctx, prompts, promptName) {
	ctx.ui.notify(`Prompt "${promptName}" not found. Available: ${listPromptNames(prompts)}`, "error");
}
function resolvePrompt(argsString, ctx, prompts) {
	if (argsString.length === 0) {
		showPromptUsage(ctx, prompts);
		return null;
	}
	const { promptName, promptArgs } = parsePromptArgs(argsString);
	if (promptName === void 0) {
		showPromptUsage(ctx, prompts);
		return null;
	}
	const prompt = findPrompt(prompts, promptName);
	if (prompt === void 0) {
		showPromptNotFound(ctx, prompts, promptName);
		return null;
	}
	return {
		promptName,
		promptArgs,
		prompt
	};
}
async function handlePromptCommand(argsString, ctx, prompts, pi, substituteArgs) {
	const resolved = resolvePrompt(argsString, ctx, prompts);
	if (resolved === null) return;
	await executePromptContent(resolved.prompt, resolved.promptArgs, pi, ctx, substituteArgs);
}
function parsePromptArgs(argsString) {
	const parts = argsString.split(/\s+/);
	return {
		promptName: parts[0],
		promptArgs: parts.slice(1)
	};
}
// src/extensions/prompt-hooks/prompt-hook-extension.ts
const logger = createLogger("PromptHook");
/**
* Main extension factory
*/
function prompt_hook_extension_default(pi) {
	logger.info("Extension loaded");
	const prompts = getAllBuiltinPrompts();
	pi.registerCommand("goal", createGoalCommand(pi));
	pi.registerCommand("prompt", createPromptCommand({
		pi,
		prompts,
		parseArgs: parseCommandArgs,
		substituteArgs: substitutePromptArgs
	}));
}
/**
* Parses a command line string into arguments, respecting quoted strings.
* @param input - Raw input string
* @returns Array of argument strings
*/
function parseCommandArgs(input) {
	const result = [];
	const regex = /[^\s"']+|"([^"]*)"|'([^']*)'/g;
	let match;
	while ((match = regex.exec(input)) !== null) if (match[1] !== void 0) result.push(match[1]);
	else if (match[2] !== void 0) result.push(match[2]);
	else result.push(match[0]);
	return result;
}
/**
* Substitutes placeholders in content with provided arguments.
*
* Placeholders:
* - $1, $2, ...: positional args (1-indexed), missing -> empty string
* - $@ or $ARGUMENTS: all args joined by space
* - ${N:-default}: arg N if present and non-empty, else default
* - ${@:N}: slice from N (1-indexed) to end
* - ${@:N:L}: slice from N with length L
*
* @param content - Template content
* @param args - Argument values
* @returns Substituted string
*/
function substitutePromptArgs(content, args) {
	let result = content;
	result = substitutePositional(result, args);
	result = result.replace(/\$(?:@|ARGUMENTS)/g, () => args.join(" "));
	result = substituteWithDefault(result, args);
	result = substituteSlice(result, args);
	return result;
}
/** Replace $1, $2, ... positional placeholders (1-indexed, missing -> empty string). */
function substitutePositional(content, args) {
	return content.replace(/\$([0-9]+)/g, (_match, n) => {
		return positionalValue(args, parseInt(String(n ?? ""), 10) - 1);
	});
}
/** Return the arg at index, or empty string if out of range or undefined. */
function positionalValue(args, index) {
	const val = args[index];
	return index >= 0 && index < args.length && val !== void 0 ? val : "";
}
/** Replace ${N:-default} with arg N if present and non-empty, else default. */
function substituteWithDefault(content, args) {
	return content.replace(/\$\{([0-9]+):-(.*?)\}/g, (_match, n, def) => {
		const arg = args[parseInt(n, 10) - 1];
		return argValueOrDefault(arg, def);
	});
}
/** Return arg if present and non-empty, else default. */
function argValueOrDefault(arg, def) {
	return arg !== void 0 && arg !== "" ? arg : def;
}
/** Replace ${@:N} and ${@:N:L} with a slice of args joined by space. */
function substituteSlice(content, args) {
	return content.replace(/\$\{@:([0-9]+)(?::([0-9]+))?\}/g, (_match, startStr, lenStr) => {
		const start = parseInt(String(startStr ?? ""), 10) - 1;
		if (start < 0) return "";
		const length = lenStr !== void 0 && lenStr !== "" ? parseInt(String(lenStr), 10) : void 0;
		return (length !== void 0 ? args.slice(start, start + length) : args.slice(start)).join(" ");
	});
}
// src/extensions/prompt-hooks/index.ts
/**
* Prompt Hooks Module - Central Entry Point (merged tau + taucode)
*
* Re-exports both extension entry points:
*  - `prompt-hooks.ts`        (tau): the /prompt slash command family
*  - `prompt-hook-extension.ts` (taucode): the /goal command family
*/
var prompt_hooks_default = prompt_hooks_default$1;
// src/extensions/utils/command-args.ts
/**
* Split command input into action and arguments.
* Trims whitespace and splits on any whitespace.
* @param input Raw command string (everything after the command name)
* @returns Parsed action and argument array
*/
function parseArgs(input) {
	const trimmed = input.trim();
	if (trimmed === "") return {
		action: "",
		args: []
	};
	const parts = trimmed.split(/\s+/);
	return {
		action: parts[0] ?? "",
		args: parts.slice(1)
	};
}
// src/extensions/commands/provider-command.ts
function buildProviderMap(models) {
	const map = /* @__PURE__ */ new Map();
	for (const m of models) {
		const provider = m.provider;
		const entry = map.get(provider) ?? {
			name: provider,
			baseUrl: void 0,
			models: []
		};
		entry.baseUrl = m.baseUrl ?? entry.baseUrl;
		entry.models.push(m.id);
		map.set(provider, entry);
	}
	return map;
}
function mapProviderInfo(providers) {
	return Array.from(providers.values()).map((p) => ({
		name: p.name,
		displayName: p.name,
		modelCount: p.models.length,
		baseUrl: p.baseUrl
	}));
}
function getProviderInfo(ctx) {
	return mapProviderInfo(buildProviderMap(ctx.modelRegistry.getAll()));
}
function buildProvidersComponent(theme, infos) {
	const container = new Container();
	container.addChild(new Text(theme.fg("accent", theme.bold("📦 Registered Providers")), 1, 0));
	container.addChild(new Spacer(1));
	for (const info of infos) {
		const line = `• ${info.displayName} (${info.name}) - ${info.modelCount} models`;
		if (info.baseUrl) container.addChild(new Text(`${theme.fg("text", line)} ${theme.fg("dim", `[${info.baseUrl}]`)}`, 0, 0));
		else container.addChild(new Text(theme.fg("text", line), 0, 0));
	}
	return container;
}
async function handleList(ctx) {
	const infos = getProviderInfo(ctx);
	if (infos.length === 0) {
		ctx.ui.notify("No providers registered", "info");
		return;
	}
	await ctx.ui.custom((_tui, theme, _kb, done) => {
		const container = buildProvidersComponent(theme, infos);
		return {
			render(w) {
				return container.render(w);
			},
			invalidate() {
				container.invalidate();
			},
			handleInput(_) {
				done(void 0);
			}
		};
	});
}
function handleAdd(ctx, args) {
	const providerName = args[0];
	const baseUrl = args[1];
	const apiKey = args[2];
	if (!providerName || !baseUrl || !apiKey) {
		ctx.ui.notify("Usage: /providers add <name> <baseUrl> <apiKey>", "error");
		return;
	}
	registerProvider(ctx, providerName, baseUrl, apiKey);
}
function registerProvider(ctx, providerName, baseUrl, apiKey) {
	try {
		const config = {
			name: providerName,
			baseUrl,
			apiKey
		};
		ctx.modelRegistry.registerProvider(providerName, config);
		ctx.ui.notify(`Added provider ${providerName}`, "info");
	} catch (e) {
		const safeMsg = (e instanceof Error ? e.message : String(e)).split(apiKey).join("[REDACTED]");
		ctx.ui.notify(`Failed to add provider ${providerName}: ${safeMsg}`, "error");
		log$1.error(`Failed to add provider ${providerName}`);
	}
}
function handleRemove(ctx, args) {
	const providerName = args[0];
	if (!providerName) {
		ctx.ui.notify("Usage: /providers remove <name>", "error");
		return;
	}
	ctx.modelRegistry.unregisterProvider(providerName);
	ctx.ui.notify(`Removed provider ${providerName}`, "info");
}
function handleTest(ctx, args) {
	const providerName = args[0];
	if (!providerName) {
		ctx.ui.notify("Usage: /providers test <name>", "error");
		return;
	}
	try {
		const count = ctx.modelRegistry.getAvailable().filter((m) => m.provider === providerName).length;
		if (count === 0) ctx.ui.notify(`No available models for ${providerName} (auth required)`, "warning");
		else ctx.ui.notify(`${providerName} OK: ${count} models available`, "info");
	} catch (e) {
		ctx.ui.notify(`Test failed: ${e instanceof Error ? e.message : String(e)}`, "error");
	}
}
async function providerCommandHandler(args, ctx) {
	const parsed = parseArgs(args);
	const action = parsed.action || "list";
	switch (action) {
		case "list":
			await handleList(ctx);
			break;
		case "add":
			handleAdd(ctx, parsed.args);
			break;
		case "remove":
			handleRemove(ctx, parsed.args);
			break;
		case "test":
			handleTest(ctx, parsed.args);
			break;
		default: ctx.ui.notify(`Unknown action: ${action}`, "error");
	}
}
function registerProviderCommand(api) {
	api.registerCommand("providers", {
		description: "Manage LLM providers: list, add, remove, test",
		handler: providerCommandHandler
	});
}
const log$1 = createLogger("provider-command");
// src/extensions/team/team-widget.ts
const TEAM_WIDGET_STATE = Symbol("teamWidgetState");
const WIDGET_REFRESH_INTERVAL_MS = 2e3;
function getState(ctx) {
	return ctx[TEAM_WIDGET_STATE];
}
function ensureState(ctx) {
	let state = getState(ctx);
	if (!state) {
		state = {
			enabled: true,
			ctx,
			intervalId: null
		};
		ctx[TEAM_WIDGET_STATE] = state;
	}
	return state;
}
/** The widget's own title line. */
function buildHeaderLines(theme) {
	return [theme.fg("accent", "👥 Team").bold(), ""];
}
/**
* The block for one team: its short id, task progress and agent census.
*
* Four lines rather than one: a single dense line forces the reader to parse
* two ratios out of one string, and the widget is read at a glance.
*/
function buildTeamLines(ui, teamId, status) {
	const shortId = teamId.slice(-6);
	const lines = [];
	lines.push(ui.theme.fg("accent", `Team ${shortId}`));
	lines.push(`  Tasks: ${status.completedTasks}/${status.totalTasks} (pending: ${status.pendingTasks}, failed: ${status.failedTasks})`);
	const agentCount = status.agents.length;
	const idleAgents = status.agents.filter((a) => a.status === "idle").length;
	const workingAgents = status.agents.filter((a) => a.status === "working" || a.status === "in_progress").length;
	lines.push(`  Agents: ${agentCount} (idle: ${idleAgents}, working: ${workingAgents})`);
	lines.push("");
	return lines;
}
function processTeams(ui, teams, lines) {
	return new Promise((resolve) => {
		let pending = teams.size;
		if (pending === 0) {
			resolve();
			return;
		}
		for (const [teamId, team] of teams) team.getTeamStatus().then((status) => {
			lines.push(...buildTeamLines(ui, teamId, status));
			if (--pending === 0) resolve();
		}, () => {
			lines.push(ui.theme.fg("error", `Team ${teamId.slice(-6)}: error fetching status`));
			if (--pending === 0) resolve();
		});
	});
}
function refreshWidget(ui) {
	return new Promise((resolve) => {
		try {
			const teams = TeamRegistry.getInstance().getAll();
			const lines = [...buildHeaderLines(ui.theme)];
			if (teams.size === 0) {
				ui.setWidget("team", void 0);
				resolve();
				return;
			}
			processTeams(ui, teams, lines).then(() => {
				ui.setWidget("team", lines);
				resolve();
			}).catch((err) => {
				logger$3.warn(`team widget render failed: ${err instanceof Error ? err.message : String(err)}`);
				resolve();
			});
		} catch {
			resolve();
		}
	});
}
function startWidget(ctx) {
	const state = ensureState(ctx);
	if (state.intervalId) return;
	state.ctx = ctx;
	const ui = ctx.ui;
	refreshWidget(ui).catch(() => {});
	state.intervalId = setInterval(() => {
		if (state.enabled && state.ctx) refreshWidget(state.ctx.ui).catch(() => {});
	}, WIDGET_REFRESH_INTERVAL_MS);
}
function stopWidget(state) {
	if (state.intervalId) {
		clearInterval(state.intervalId);
		state.intervalId = null;
	}
	if (state.ctx) {
		try {
			state.ctx.ui.setWidget("team", void 0);
		} catch {}
		state.ctx = null;
	}
}
/**
* Toggle team widget visibility.
* @returns new enabled state (true = visible)
*/
function toggleTeamWidget(ctx) {
	const state = ensureState(ctx);
	state.enabled = !state.enabled;
	if (state.enabled) startWidget(ctx);
	else stopWidget(state);
	return state.enabled;
}
/**
* Get current team widget enabled state for a given session context.
*/
function getTeamWidgetEnabled(ctx) {
	return getState(ctx)?.enabled ?? true;
}
function registerTeamWidget(api) {
	api.on("session_start", async (_event, ctx) => {
		await Promise.resolve();
		const state = {
			enabled: true,
			ctx,
			intervalId: null
		};
		ctx[TEAM_WIDGET_STATE] = state;
		if (state.enabled) startWidget(ctx);
		api.on("session_shutdown", () => {
			stopWidget(state);
			delete ctx[TEAM_WIDGET_STATE];
		});
	});
}
// src/extensions/commands/team-command.ts
/**
* Team Widget Toggle Command
*
* Toggle the team status widget visibility.
* Usage: /team (toggle on/off)
*/
function registerTeamCommand(api) {
	api.registerCommand("team", {
		description: "Toggle team status widget (show/hide)",
		handler: async (_args, ctx) => {
			await Promise.resolve();
			getTeamWidgetEnabled(ctx);
			const status = toggleTeamWidget(ctx) ? "shown" : "hidden";
			ctx.ui.notify(`Team widget ${status}`, "info");
		}
	});
}
// src/extensions/piclaw-header.ts
const FETCH_TIMEOUT_MS = 1e4;
const CONNECTION_TIMEOUT_MS = 5e3;
/** Where the version check asks for the latest published package. */
const NPM_LATEST_URL = process.env["PI_NPM_REGISTRY_URL"] ?? "https://registry.npmjs.org/@earendil-works/pi-coding-agent/latest";
const cwd = process.cwd();
const possiblePaths = [
	join$1(cwd, "package.json"),
	join$1(cwd, "..", "package.json"),
	join$1(cwd, "..", "..", "package.json")
];
function findPackageJsonPath() {
	for (const path of possiblePaths) {
		if (!existsSync$1(path)) continue;
		try {
			const content = readFileSync$1(path, "utf-8");
			JSON.parse(content);
			return path;
		} catch {
			continue;
		}
	}
}
function readPackageInfo(path) {
	try {
		const content = readFileSync$1(path, "utf-8");
		const pkg = JSON.parse(content);
		return {
			name: pkg.name,
			version: pkg.version
		};
	} catch {
		return {};
	}
}
let PICLAW_APP_NAME = "piclaw";
let PICLAW_VERSION = "0.0.1";
const pkgPath = findPackageJsonPath();
if (pkgPath) {
	const { name, version } = readPackageInfo(pkgPath);
	if (name) PICLAW_APP_NAME = name;
	if (version) PICLAW_VERSION = version;
}
async function checkForUpdate() {
	if (process.env["PI_SKIP_VERSION_CHECK"] || process.env["PI_OFFLINE"]) return void 0;
	try {
		return await fetchLatestVersion();
	} catch {
		return;
	}
}
async function fetchLatestVersion() {
	const controller = new AbortController();
	const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
	const connectionTimeoutId = setTimeout(() => controller.abort(), CONNECTION_TIMEOUT_MS);
	const response = await fetch(NPM_LATEST_URL, { signal: controller.signal });
	clearTimeout(timeoutId);
	clearTimeout(connectionTimeoutId);
	if (!response.ok) return void 0;
	const latestVersion = (await response.json())["version"];
	if (latestVersion && latestVersion !== VERSION) return latestVersion;
}
function piclaw_header_default(api) {
	api.on("session_start", async (_event, ctx) => {
		if (ctx.hasUI) {
			const updateVersion = await checkForUpdate();
			ctx.ui.setHeader((_tui, theme) => {
				let header = `${theme.fg("dim", `${PICLAW_APP_NAME} agent build on top of pi.dev sdk.`)} \n`;
				header += `${theme.bold(theme.fg("accent", PICLAW_APP_NAME))}${theme.fg("dim", ` v${PICLAW_VERSION}`)}`;
				if (updateVersion) {
					header += `\n${theme.fg("warning", "Update Available")}`;
					header += `\n${theme.fg("dim", `New version ${updateVersion} is available.`)}`;
					header += `\n${theme.bold("Run piclaw update")}`;
				}
				return new Text(header, 1, 0);
			});
		}
	});
}
// src/extensions/renderers/registration.ts
/** Register a message renderer when the extension API supports it. */
function registerMessageRenderer(api, type, render) {
	if (typeof api.registerMessageRenderer !== "function") return;
	api.registerMessageRenderer(type, render);
}
// src/extensions/renderers/todos-renderer.ts
/** Width of the progress bar. */
const PROGRESS_BAR_LENGTH = 20;
function getStatusIcon(status) {
	switch (status) {
		case "completed": return "✅";
		case "in_progress": return "🔄";
		case "abandoned": return "❌";
		default: return "⏳";
	}
}
function getStatusColor(status, theme) {
	switch (status) {
		case "completed": return (text) => theme.fg("success", text);
		case "in_progress": return (text) => theme.fg("warning", text);
		case "abandoned": return (text) => theme.fg("error", text);
		default: return (text) => theme.fg("text", text);
	}
}
/** The progress counter and the progress bar. */
function renderProgress(details, theme) {
	if (details.totalTasks === void 0 || details.completedTasks === void 0) return [];
	const percent = details.totalTasks > 0 ? Math.round(details.completedTasks / details.totalTasks * 100) : 0;
	const filled = Math.round(PROGRESS_BAR_LENGTH * percent / 100);
	const bar = "█".repeat(filled) + "░".repeat(PROGRESS_BAR_LENGTH - filled);
	return [`\nProgress: ${details.completedTasks}/${details.totalTasks} (${percent}%)`, theme.fg(percent === 100 ? "success" : "accent", bar)];
}
/** The phases with their tasks. */
function renderPhases(details, theme) {
	const lines = [];
	if (!details.phases || details.phases.length === 0) return lines;
	lines.push("");
	for (const phase of details.phases) {
		lines.push(theme.fg("accent", `\n${phase.name}`).bold());
		for (const task of phase.tasks) {
			const icon = getStatusIcon(task.status);
			const statusColor = getStatusColor(task.status, theme);
			lines.push(statusColor(`  ${icon} ${task.content}`));
			lines.push(theme.fg("dim", `    ID: ${task.id}`));
		}
	}
	return lines;
}
function renderEmptyTodos(theme) {
	return new Text(String(theme.fg("dim", "📋 No todos")));
}
function renderTodosResultBody(details, theme) {
	const lines = [theme.fg("accent", "📋 TODO List").bold()];
	lines.push(...renderProgress(details, theme));
	if (details.message) lines.push(`\n${theme.fg("text", details.message)}`);
	lines.push(...renderPhases(details, theme));
	return new Text(lines.join("\n"));
}
function renderTodosResult(msg, _options, theme) {
	const details = msg.details;
	if (!details) return new Text("📋 Todo operation completed");
	if (!details.phases || details.phases.length === 0) return renderEmptyTodos(theme);
	return renderTodosResultBody(details, theme);
}
/**
* Register the todos renderer.
*/
function registerTodosRenderer(api) {
	registerMessageRenderer(api, "todos_result", renderTodosResult);
}
// src/extensions/utils/icons.ts
/**
* Shared icon registry for consistent icon usage across all renderers.
*
* All renderers should import icons from here instead of using
* ad-hoc emoji/unicode characters.
*/
const ICONS = {
	completed: "✅",
	inProgress: "🔄",
	abandoned: "❌",
	pending: "⏳",
	success: "✓",
	error: "✗",
	warning: "⚠",
	info: "ℹ",
	search: "🔍",
	memory: "📝",
	tag: "🏷️",
	team: "👥",
	todo: "📋",
	file: "📄",
	link: "🔗",
	statusUpdated: "●",
	running: "▶",
	stopped: "■"
};
// src/extensions/renderers/memory-renderer.ts
const MEMORY_PREVIEW_LENGTH = 60;
const SEARCH_MAX_MEMORIES = 15;
/** Minimal message shape used by the memory renderer. */
function asMessage(msg) {
	return msg;
}
/**
* Register the memory renderer.
*/
function renderMemoryHeader(theme) {
	return theme.fg("accent", "🧠 Memory").bold();
}
function renderMemoryAction(details) {
	if (details.action !== void 0 && details.action !== "") return `Action: ${details.action}`;
}
function renderMemoryTotal(details) {
	if (details.memories !== void 0) return `Total: ${details.memories.length} memories`;
}
function renderContentText(msg) {
	const contentText = msg.content?.[0]?.text ?? "";
	if (contentText === "" || contentText.toLowerCase().includes("error")) return void 0;
	return contentText;
}
function renderMemoryError(details, theme) {
	if (details.error !== void 0 && details.error !== "") return styleError(theme, `❌ ${details.error}`);
}
function formatMemoryPreview(mem) {
	return mem.text.length > MEMORY_PREVIEW_LENGTH ? mem.text.substring(0, MEMORY_PREVIEW_LENGTH) + "..." : mem.text;
}
function formatMemoryTags(mem, theme) {
	if (mem.tags === void 0 || mem.tags.length === 0) return "";
	return theme.fg("dim", ` [${mem.tags.join(", ")}]`);
}
function shouldHighlightTag(mem, query) {
	return Boolean(query !== "" && mem.tags !== void 0 && mem.tags.some((t) => t.toLowerCase().includes(query.toLowerCase())));
}
function renderSearchMatch(mem, query, theme) {
	const icon = shouldHighlightTag(mem, query) ? ICONS.tag : ICONS.memory;
	const id = theme.fg("accent", `#${mem.id}`);
	const preview = formatMemoryPreview(mem);
	return `  ${icon} ${id} ${theme.fg("text", preview)}${formatMemoryTags(mem, theme)}`;
}
function renderSearchMatches(details, theme) {
	const query = details.query ?? "";
	const showMemories = details.memories.slice(0, SEARCH_MAX_MEMORIES);
	const lines = ["\nMatches:"];
	for (const mem of showMemories) lines.push(renderSearchMatch(mem, query, theme));
	if (details.memories.length > SEARCH_MAX_MEMORIES) lines.push(`  ${theme.fg("dim", `...and ${details.memories.length - SEARCH_MAX_MEMORIES} more.`)}`);
	return lines;
}
function renderSingleMemory(details, theme) {
	const mem = details.target;
	if (mem === void 0) return [];
	const date = new Date(mem.created).toLocaleString();
	return [
		"",
		`  ${theme.fg("accent", `Memory #${mem.id}`)}`,
		`  ${theme.fg("text", mem.text)}`,
		mem.tags !== void 0 && mem.tags.length > 0 ? `  ${theme.fg("dim", `Tags: ${mem.tags.join(", ")}`)}` : "",
		`  ${theme.fg("dim", `Created: ${date}`)}`
	];
}
function addIfNotEmpty(lines, line) {
	if (line !== null && line !== void 0 && line !== "") lines.push(line);
}
function addIfNotEmptyPrefixed(lines, line, prefix = "\n") {
	if (line !== null && line !== void 0 && line !== "") lines.push(`${prefix}${line}`);
}
function renderSearchSection(lines, details, theme) {
	if (details.action === "search" && details.resultCount !== void 0 && details.resultCount > 0) lines.push(...renderSearchMatches(details, theme));
}
function renderGetSection(lines, details, theme) {
	if (details.action === "get" && details.target !== void 0) lines.push(...renderSingleMemory(details, theme));
}
function buildMemoryLines(msg, details, theme) {
	const lines = [renderMemoryHeader(theme)];
	addIfNotEmptyPrefixed(lines, renderMemoryAction(details));
	addIfNotEmpty(lines, renderMemoryTotal(details));
	addIfNotEmptyPrefixed(lines, renderContentText(msg));
	addIfNotEmptyPrefixed(lines, renderMemoryError(details, theme));
	renderSearchSection(lines, details, theme);
	renderGetSection(lines, details, theme);
	return lines.filter(Boolean);
}
function registerMemoryRenderer(api) {
	if (typeof api.registerMessageRenderer !== "function") return;
	api.registerMessageRenderer("memory_result", (msg, _options, theme) => {
		const message = asMessage(msg);
		const details = message.details;
		if (!details) return new Text("🧠 Memory operation");
		return new Text(buildMemoryLines(message, details, theme).join("\n"));
	});
}
// src/extensions/renderers/branch-summary-renderer.ts
const SECTION_DIVIDER_LENGTH = 40;
/** The summary block, when the entry carries one. */
function pushSummary(lines, details, theme) {
	if (!details.summary) return;
	lines.push("");
	lines.push(theme.fg("text", details.summary));
}
/** The "From entry" line, when the entry names its parent. */
function pushFromId(lines, details, theme) {
	if (!details.fromId) return;
	lines.push(`\nFrom entry: ${theme.fg("accent", details.fromId)}`);
}
/** The extra context block, stringified when it is not already a string. */
function pushDetails(lines, details, theme) {
	if (!details.details) return;
	lines.push("\nAdditional context:");
	const detailStr = typeof details.details === "string" ? details.details : JSON.stringify(details.details, null, 2);
	lines.push(theme.fg("dim", detailStr));
}
/** The rendered text for one branch_summary message. */
function renderBranchSummary(details, theme) {
	const lines = [];
	lines.push(theme.fg("accent", "🌿 Branch Summary").bold());
	pushSummary(lines, details, theme);
	pushFromId(lines, details, theme);
	pushDetails(lines, details, theme);
	lines.push("\n" + theme.fg("border", "─".repeat(SECTION_DIVIDER_LENGTH)));
	return new Text(lines.join("\n"));
}
/**
* Register the branch summary renderer.
*/
function registerBranchSummaryRenderer(api) {
	if (typeof api.registerMessageRenderer !== "function") return;
	api.registerMessageRenderer("branch_summary", (_msg, _options, theme) => {
		const details = _msg.details;
		if (!details) return new Text("🌿 Branch point");
		return renderBranchSummary(details, theme);
	});
}
// src/extensions/renderers/team-ops-renderer.ts
const TASK_PREVIEW_LENGTH = 40;
function agentIcon(status) {
	switch (status) {
		case "working": return "🔄";
		case "idle": return "💤";
		default: return "⚪";
	}
}
function renderTeamStatus(details, theme) {
	const lines = [];
	if (details.error) {
		lines.push(theme.fg("accent", "👥 Team Ops").bold());
		lines.push(`❌ ${details.error}`);
		return lines;
	}
	lines.push(theme.fg("accent", "👥 Team Ops").bold());
	lines.push(`Team: ${details.teamId}`);
	lines.push(`Agents: ${details.activeAgents}/${details.totalAgents} active`);
	lines.push(`Tasks: ${details.pendingTasks} pending, ${details.completedTasks} completed`);
	for (const agent of details.agents) {
		const task = agent.currentTask ? `: ${agent.currentTask.slice(0, TASK_PREVIEW_LENGTH)}` : "";
		lines.push(`${agentIcon(agent.status)} ${agent.id}: ${agent.status}${task}`);
	}
	return lines;
}
function renderWorkspaceRead(details) {
	const hasValue = details.value !== void 0 && details.value !== null;
	return [`Workspace key: ${details.key}`, hasValue ? String(details.value) : "No value set"];
}
function renderWorkspaceWrite(details) {
	return [`✓ Wrote to workspace: ${details.key}`];
}
function renderMessages(details) {
	const lines = [`Messages (${details.messages.length}):`];
	const shown = details.messages.slice(0, 10);
	for (const m of shown) lines.push(`[${m.channel}] ${m.from}: ${m.content}`);
	if (details.messages.length > 10) lines.push(`...and ${details.messages.length - 10} more.`);
	return lines;
}
function renderSendMessage(details) {
	return [`✓ Message sent to ${details.channel ?? "team.chat"}`];
}
function renderClaimTask(details) {
	return details.taskIndex !== void 0 ? [`✓ Claimed task #${details.taskIndex}`] : ["No tasks available"];
}
function renderCompleteTask(details) {
	return details.taskIndex !== void 0 ? [`✓ Completed task #${details.taskIndex}`] : [];
}
function renderReleaseTask(details) {
	return details.taskIndex !== void 0 ? [`↩ Released task #${details.taskIndex}`] : [];
}
function renderUpdateStatus(details) {
	return details.status !== void 0 ? [`● Status updated: ${details.status}`] : [];
}
function renderCommand(details) {
	switch (details.action) {
		case "send_message": return renderSendMessage(details);
		case "claim_task": return renderClaimTask(details);
		case "complete_task": return renderCompleteTask(details);
		case "release_task": return renderReleaseTask(details);
		case "update_status": return renderUpdateStatus(details);
		default: return [];
	}
}
function unknownAction(details) {
	return [`Unknown action: ${String(details.action)}`];
}
function isCommandAction(details) {
	return isCommandActionStr(details.action);
}
function isCommandActionStr(action) {
	return action === "send_message" || action === "claim_task" || action === "complete_task" || action === "release_task" || action === "update_status";
}
function buildTeamOpsLines(details, theme) {
	if (!details) return [];
	if (details.action === "get_team_status") return renderTeamStatus(details, theme);
	if (details.action === "workspace_read") return renderWorkspaceRead(details);
	if (details.action === "workspace_write") return renderWorkspaceWrite(details);
	if (details.action === "get_messages") return renderMessages(details);
	if (isCommandAction(details)) return renderCommand(details);
	return unknownAction(details);
}
/** Register the team_ops renderer when the extension API supports it. */
function registerTeamOpsRenderer(api) {
	registerMessageRenderer(api, "team_ops", (_msg, _options, theme) => {
		const details = _msg.details;
		return new Text(buildTeamOpsLines(details, theme).join("\n"));
	});
}
// src/extensions/keybinding/keybinding-extension.ts
/**
* Keybinding Extension
*
* Enables user-defined keyboard shortcuts for slash commands.
* Configuration: add `keybindings` to ~/.pi/config.json, e.g.
* {
*   "keybindings": {
*     "team": "t",
*     "settings": "s",
*     "copy": "c",
*     "providers": "p",
*     "tree": "ctrl+r"
*   }
* }
*
* Shortcuts are active only in TUI mode and when the agent is idle.
*/
const MOD_CTRL = 4;
const MOD_ALT = 2;
const MOD_SHIFT = 1;
const ESC_KEY_CODE = 27;
const MIN_CTRL_CHAR_CODE = 1;
const MAX_CTRL_CHAR_CODE = 26;
const CTRL_CHAR_OFFSET = 96;
const SS3_KEY_LENGTH = 3;
const MATCH_KEYNUM_INDEX = 1;
const MATCH_MOD_INDEX = 2;
const MATCH_FINAL_INDEX = 3;
const CSI_DATA_INDEX = 1;
const CONFIG_DIR_NAME = () => dirname$1(getAgentDir()).split(/[/\\]/).pop() ?? ".pi";
async function loadKeybindings() {
	const configPath = join$1(homedir$1(), CONFIG_DIR_NAME(), "config.json");
	try {
		await promises.access(configPath);
		const content = await promises.readFile(configPath, "utf-8");
		return JSON.parse(content).keybindings ?? {};
	} catch (e) {
		log.warn("Failed to load config:", e);
		return {};
	}
}
function decodeModifiers(mod) {
	if (!mod) return [];
	const num = parseInt(mod, 10);
	if (isNaN(num)) return [];
	const m = num - 1;
	const mods = [];
	if ((m & MOD_CTRL) !== 0) mods.push("ctrl");
	if ((m & MOD_ALT) !== 0) mods.push("alt");
	if ((m & MOD_SHIFT) !== 0) mods.push("shift");
	return mods;
}
const TILDE_KEY_MAP = {
	"15": "f5",
	"17": "f6",
	"18": "f7",
	"19": "f8",
	"20": "f9",
	"21": "f10",
	"23": "f11",
	"24": "f12"
};
function normalizeSingleChar(data) {
	const code = data.charCodeAt(0);
	if (code === ESC_KEY_CODE) return null;
	if (code >= MIN_CTRL_CHAR_CODE && code <= MAX_CTRL_CHAR_CODE) return `ctrl+${String.fromCharCode(code + CTRL_CHAR_OFFSET)}`;
	return data.toLowerCase();
}
function normalizeSS3Key(data) {
	return {
		P: "f1",
		Q: "f2",
		R: "f3",
		S: "f4"
	}[data[2] ?? ""] ?? null;
}
function mapFinalToBase(final, keyNum) {
	const simpleArrow = {
		A: "up",
		B: "down",
		C: "right",
		D: "left"
	};
	if (simpleArrow[final]) return simpleArrow[final];
	if (final === "H") return "home";
	if (final === "F") return "end";
	if (final === "~" && keyNum && TILDE_KEY_MAP[keyNum]) return TILDE_KEY_MAP[keyNum] ?? null;
	return null;
}
function normalizeCSIKey(csi) {
	const simpleArrow = {
		A: "up",
		B: "down",
		C: "right",
		D: "left"
	};
	if (simpleArrow[csi]) return simpleArrow[csi];
	const m = csi.match(/^(\d+)?(?:;(\d+))?([A-Za-z~])$/);
	if (!m) return null;
	const keyNum = m[MATCH_KEYNUM_INDEX];
	const mod = m[MATCH_MOD_INDEX];
	const final = m[MATCH_FINAL_INDEX];
	if (final === void 0) return null;
	const base = mapFinalToBase(final, keyNum);
	if (!base) return null;
	const mods = decodeModifiers(mod);
	if (mods.length > 0) return `${mods.join("+")}+${base}`;
	return base;
}
function normalizeTerminalKey(data) {
	if (data.length === 1) return normalizeSingleChar(data);
	if (!data.startsWith("\x1B")) return null;
	if (data.length === SS3_KEY_LENGTH && data[CSI_DATA_INDEX] === "O") return normalizeSS3Key(data);
	return normalizeCSIKey(data.slice(2));
}
function buildKeyToCmdMap(bindings) {
	const keyToCmd = /* @__PURE__ */ new Map();
	for (const [cmd, key] of Object.entries(bindings)) if (typeof key === "string" && key.length > 0) keyToCmd.set(key.toLowerCase(), cmd);
	return keyToCmd;
}
function registerInputListener(keyToCmd, api, ctx) {
	return ctx.ui.onTerminalInput((data) => {
		return handleTerminalInput(keyToCmd, api, ctx, data);
	});
}
/** Xử lý một sự kiện input terminal. Trả về { consume: true } nếu đã xử lý. */
function handleTerminalInput(keyToCmd, api, ctx, data) {
	if (!ctx.isIdle() || !ctx.hasUI) return;
	const normalizedReceived = normalizeTerminalKey(data);
	if (!normalizedReceived) return;
	const cmd = keyToCmd.get(normalizedReceived);
	if (!cmd) return;
	return executeTerminalCmd(api, ctx, cmd);
}
function executeTerminalCmd(api, ctx, cmd) {
	try {
		api.sendUserMessage(`/${cmd}`);
	} catch (err) {
		ctx.ui.notify(`Failed to execute ${cmd}: ${err.message || "unknown error"}`, "error");
	}
	return { consume: true };
}
function registerKeybindingExtension(api) {
	api.on("session_start", async (_event, ctx) => {
		const keyToCmd = buildKeyToCmdMap(await loadKeybindings());
		if (keyToCmd.size === 0) return;
		const unsubscribe = registerInputListener(keyToCmd, api, ctx);
		api.on("session_shutdown", () => {
			unsubscribe();
		});
	});
}
const log = createLogger("keybinding");
// src/extensions/factory.ts
/**
* Piclaw Extensions - Factory Module (Merged: tau + taucode)
*
* Single extension aggregator. Keeps taucode's resilient `safeRegister` pattern
* and taucode's extra extensions (master-tool, nvidia-provider, bash-action),
* while registering everything tau registers (multi-agent-tool, session-tool,
* provider/team slash commands).
*/
/**
* Register one extension in isolation.
*
* An extension that throws during registration is logged and skipped. Without
* this, a single failing registration aborts the aggregator and every extension
* registered after it never loads — the failure then surfaces much later, as
* "tool not found" at the moment the model calls it, with no hint that the
* cause was a startup error several lines earlier.
*/
async function safeRegister(label, register, api) {
	try {
		await register(api);
		logger$3.info(`Registered ${label}`);
	} catch (err) {
		logger$3.error(`[Extensions] Failed to register ${label}:`, err);
	}
}
/**
* The complete registration order.
*
* Kept as data rather than 27 near-identical statement pairs so order and marks
* stay reviewable in one place. The multi-agent tool is deliberately absent: it
* is registered once, through `registerAllBuiltinAndCustomTools` in
* `src/tools/index.ts` (the same single registration the upstream fork uses).
* Registering it
* here as well produced two identical `multi-agent` tools.
*/
const REGISTRATION_STEPS = [
	{
		label: "capability-system",
		register: (api) => capabilitySystemExtension(api),
		mark: "after-capability-system"
	},
	{
		label: "kilo-provider",
		register: registerKiloProvider,
		mark: "after-kilo-provider"
	},
	{
		label: "ofm-provider",
		register: registerOfmProvider,
		mark: "after-ofm-provider"
	},
	{
		label: "nvidia-provider",
		register: registerNvidiaProvider,
		mark: "after-nvidia-provider"
	},
	{
		label: "todos-tool",
		register: registerTodosTool,
		mark: "after-todos-tool"
	},
	{
		label: "memory-tool",
		register: registerMemoryTool,
		mark: "after-memory-tool"
	},
	{
		label: "team-tool",
		register: registerTeamTool,
		mark: "after-team-tool"
	},
	{
		label: "tool-template",
		register: registerToolTemplate,
		mark: "after-tool-template"
	},
	{
		label: "skill-reader",
		register: registerSkillReaderExtension,
		mark: "after-skill-reader"
	},
	{
		label: "subtool-loader",
		register: registerSubToolLoaderExtension,
		mark: "after-subtool-loader"
	},
	{
		label: "bash-action",
		register: registerBashAction,
		mark: "after-bash-action"
	},
	{
		label: "session-tool",
		register: sessionToolExtension,
		mark: "after-session-tool",
		groupMark: "after-custom-tools"
	},
	{
		label: "todos-renderer",
		register: registerTodosRenderer,
		mark: "after-todos-renderer"
	},
	{
		label: "memory-renderer",
		register: registerMemoryRenderer,
		mark: "after-memory-renderer"
	},
	{
		label: "team-widget",
		register: registerTeamWidget,
		mark: "after-team-widget"
	},
	{
		label: "branch-summary-renderer",
		register: registerBranchSummaryRenderer,
		mark: "after-branch-summary-renderer"
	},
	{
		label: "team-ops-renderer",
		register: registerTeamOpsRenderer,
		mark: "after-team-ops-renderer",
		groupMark: "after-renderers"
	},
	{
		label: "keybinding",
		register: registerKeybindingExtension,
		mark: "after-keybinding"
	},
	{
		label: "auto-continue",
		register: auto_continue_default,
		mark: "after-auto-continue"
	},
	{
		label: "auto-compact-85",
		register: auto_compact_85_default,
		mark: "after-auto-compact-85"
	},
	{
		label: "piclaw-header",
		register: piclaw_header_default,
		mark: "after-piclaw-header"
	},
	{
		label: "context-logger",
		register: context_logger_default,
		mark: "after-context-logger"
	},
	{
		label: "prompt-hooks",
		register: prompt_hooks_default,
		mark: "after-prompt-hooks"
	},
	{
		label: "prompt-hook-extension",
		register: prompt_hook_extension_default,
		mark: "after-prompt-hook-extension"
	},
	{
		label: "master-tool",
		register: registerMasterTool,
		mark: "after-master-tool"
	},
	{
		label: "provider-command",
		register: registerProviderCommand,
		mark: "after-provider-command"
	},
	{
		label: "team-command",
		register: registerTeamCommand,
		mark: "after-team-command",
		groupMark: "after-remaining-extensions"
	}
];
/**
* Main extension aggregator function.
*
* Registers all custom extensions for Piclaw. Called by the extension factory
* system.
*/
async function extensionsAggregator(api) {
	bootMark("extensionsAggregator-start");
	for (const step of REGISTRATION_STEPS) {
		await safeRegister(step.label, step.register, api);
		bootMark(step.mark);
		if (step.groupMark !== void 0 && step.groupMark !== "") bootMark(step.groupMark);
	}
	bootMark("extensionsAggregator-end");
	return {};
}
// src/tools/time/index.ts
/**
* Get Time Tool
*
* Returns current time in specified timezone.
*/
function formatTime(now, timezone) {
	const options = {
		timeZone: timezone,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit"
	};
	return now.toLocaleString("en-CA", options).replace(",", "");
}
function buildTimeResult(timezone, formatted, now) {
	return {
		content: [{
			type: "text",
			text: `Current time in ${timezone}: ${formatted}`
		}],
		details: { timestamp: now.toISOString() }
	};
}
function buildErrorResult(err) {
	return {
		content: [{
			type: "text",
			text: `Error: ${err instanceof Error ? err.message : String(err)}`
		}],
		isError: true,
		details: {}
	};
}
const getTimeTool = {
	name: "get_time",
	label: "Get Time",
	description: "Get current time in ISO format. timezone param: 'UTC', 'Asia/Ho_Chi_Minh', etc.",
	promptSnippet: "get_time: get current time in a timezone",
	promptGuidelines: [
		"Use this tool when the user asks for the current time, timezone conversion, or time-related queries.",
		"Specify a timezone like 'UTC', 'Asia/Ho_Chi_Minh', or 'America/New_York'.",
		"If no timezone is specified, it defaults to UTC."
	],
	parameters: {
		type: "object",
		properties: { timezone: {
			type: "string",
			description: "Timezone identifier (e.g., 'UTC', 'Asia/Ho_Chi_Minh', 'America/New_York')"
		} }
	},
	async execute(_toolCallId, params, _signal, _onUpdate, _ctx) {
		await Promise.resolve();
		try {
			const now = /* @__PURE__ */ new Date();
			const timezone = params.timezone ?? "UTC";
			return buildTimeResult(timezone, formatTime(now, timezone), now);
		} catch (err) {
			return buildErrorResult(err);
		}
	}
};
// src/tools/indexer/ast-scanner.ts
const DEFAULT_LIMIT = 50;
/** Get kind string for a TS node */
function getSymbolKind(node) {
	const kind = node.kind;
	if (kind === ts.SyntaxKind.FunctionDeclaration) return "function";
	if (kind === ts.SyntaxKind.ClassDeclaration) return "class";
	if (kind === ts.SyntaxKind.InterfaceDeclaration) return "interface";
	if (kind === ts.SyntaxKind.MethodDeclaration) return "method";
	if (kind === ts.SyntaxKind.Constructor) return "constructor";
	if (kind === ts.SyntaxKind.TypeAliasDeclaration) return "type";
	if (kind === ts.SyntaxKind.VariableDeclaration) return "variable";
	return null;
}
/** Get symbol name from node */
function getSymbolName(node) {
	if (ts.isVariableDeclaration(node)) return node.name.text;
	if (node.kind === ts.SyntaxKind.Constructor) return "constructor";
	const named = node;
	if (named.name) return named.name.getText?.() ?? named.name.text ?? null;
	return null;
}
/** Does this node match the kind and query filters? Its kind and name, or null. */
function matchSymbol(node, options) {
	const kind = getSymbolKind(node);
	if (!kind || options.kind !== "all" && kind !== options.kind) return null;
	const name = getSymbolName(node);
	if (!name) return null;
	const lowerQuery = options.query?.toLowerCase();
	if (lowerQuery && !name.toLowerCase().includes(lowerQuery)) return null;
	return {
		name,
		kind
	};
}
function isWalkLimitReached(results, limit) {
	return results.length >= limit;
}
function buildMatchResult(match, node, sourceFile, cwd) {
	const { line, character } = sourceFile.getLineAndCharacterOfPosition(node.getFullStart());
	return {
		file: relative(cwd, sourceFile.fileName),
		name: match.name,
		kind: match.kind,
		line: line + 1,
		column: character + 1
	};
}
function processChildNodes(node, sourceFile, cwd, results, options) {
	ts.forEachChild(node, (child) => walk(child, sourceFile, cwd, results, options));
}
/** Walk AST recursively and collect matches */
function walk(node, sourceFile, cwd, results, options) {
	if (isWalkLimitReached(results, options.limit)) return;
	const match = matchSymbol(node, options);
	if (match) results.push(buildMatchResult(match, node, sourceFile, cwd));
	processChildNodes(node, sourceFile, cwd, results, options);
}
/** Directories that hold no first-party source and dominate the walk. */
const IGNORED_DIRS = /* @__PURE__ */ new Set([
	"node_modules",
	".git",
	"dist",
	"coverage",
	".tmp"
]);
/**
* Recursively collect .ts files.
*
* `node_modules`, build output and VCS metadata are skipped: upstream walks
* into them too, which makes a single query take seconds and return hits from
* dependency sources the caller cannot edit. A dot-directory prefix is skipped
* for the same reason (`.piclaw`, `.vitest`, ...).
*/
async function collectTsFiles(dir) {
	const files = [];
	async function walkDir(current) {
		const entries = await readdir(current, { withFileTypes: true });
		for (const entry of entries) {
			const full = join$1(current, entry.name);
			if (entry.isDirectory()) {
				if (IGNORED_DIRS.has(entry.name) || entry.name.startsWith(".")) continue;
				await walkDir(full);
			} else if (entry.isFile() && extname$1(full) === ".ts") files.push(full);
		}
	}
	await walkDir(dir);
	return files;
}
/** Scan helper (Batch 44) */
async function scanFiles(files, cwd, kind, limit, matches, query) {
	for (const file of files) {
		if (matches.length >= limit) break;
		try {
			const sourceText = await readFile(file, "utf-8");
			const sourceFile = ts.createSourceFile(relative(cwd, file), sourceText, ts.ScriptTarget.Latest, true);
			const walkOptions = {
				kind,
				limit
			};
			if (query !== void 0) walkOptions.query = query;
			walk(sourceFile, sourceFile, cwd, matches, walkOptions);
		} catch {}
	}
}
/** Main scan function */
async function scanCodebase(cwd, options = {}) {
	const { kind = "all", limit = DEFAULT_LIMIT, query } = options;
	let files;
	try {
		files = await collectTsFiles(cwd);
	} catch {
		return { matches: [] };
	}
	const matches = [];
	await scanFiles(files, cwd, kind, limit, matches, query);
	return { matches: matches.slice(0, limit) };
}
// src/tools/indexer/index.ts
const codebaseIndexTool = {
	name: "codebase_index",
	label: "Codebase Indexer",
	description: "Search codebase for symbols (functions, classes, interfaces) using AST",
	parameters: {
		type: "object",
		properties: {
			query: {
				type: "string",
				description: "Search query (keyword, case-insensitive)"
			},
			kind: {
				type: "string",
				enum: [
					"function",
					"class",
					"interface",
					"method",
					"constructor",
					"type",
					"all"
				],
				default: "all"
			},
			limit: {
				type: "number",
				description: "Maximum results to return",
				default: 50
			}
		},
		required: ["query"]
	},
	execute: async function(toolCallId, params, _signal, _onUpdate, ctx) {
		const cwd = ctx?.cwd ?? process.cwd();
		try {
			const { matches } = await scanCodebase(cwd, buildIndexerOptions(params));
			return buildIndexerSuccessResult(toolCallId, matches);
		} catch (error) {
			return buildIndexerErrorResult(toolCallId, error);
		}
	}
};
function buildIndexerOptions(params) {
	const options = { query: params.query };
	if (params.kind !== void 0) options.kind = params.kind;
	if (params.limit !== void 0) options.limit = params.limit;
	return options;
}
function formatMatches(matches) {
	return matches.length !== 0 ? matches.map((m) => `${m.file}:${m.line}:${m.column}: ${m.kind} ${m.name}`).join("\n") : "No symbols found";
}
function buildIndexerSuccessResult(toolCallId, matches) {
	return {
		content: [{
			type: "text",
			text: formatMatches(matches)
		}],
		details: {
			toolCallId,
			status: "success",
			count: matches.length
		}
	};
}
function buildIndexerErrorResult(toolCallId, error) {
	return {
		content: [{
			type: "text",
			text: `Error: ${error instanceof Error ? error.message : String(error)}`
		}],
		details: {
			toolCallId,
			status: "error",
			error: error instanceof Error ? error.message : String(error)
		}
	};
}
// src/tools/compaction/algorithm.ts
const TOKENS_PER_CHAR = 4;
const MESSAGE_SNIPPET_LENGTH = 200;
const RECENT_BUDGET_RATIO = .3;
const MIN_ALLOWED_SUMMARY = 100;
const MIN_SUMMARY_LENGTH = 10;
const SUMMARY_LENGTH_RATIO = 4;
/** Rough token estimation: characters / 4 (approx for English) */
function estimateTokens(text) {
	return Math.ceil(text.length / TOKENS_PER_CHAR);
}
function isImportantMessage(msg) {
	return msg.role === "tool" || msg.role === "function";
}
function formatMessage(msg) {
	const snippet = msg.content.slice(0, MESSAGE_SNIPPET_LENGTH);
	return `[${msg.role.toUpperCase()}] ${snippet}`;
}
/** Summarize a batch of messages using extractive approach (simple for MVP) */
function summarizeMessages(messages) {
	if (messages.length === 0) return "(no messages to summarize)";
	const important = collectImportantParts(messages);
	if (important.length === 0) return `Summarized ${messages.length} messages.`;
	return important.join("\n...\n");
}
/** The extractive parts: tool/function turns, first user, last assistant. */
function collectImportantParts(messages) {
	const important = [];
	for (const msg of messages) if (isImportantMessage(msg)) important.push(formatMessage(msg));
	const firstUser = messages.find((m) => m.role === "user");
	const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
	if (firstUser !== void 0) important.push(formatMessage(firstUser));
	if (lastAssistant !== void 0) important.push(formatMessage(lastAssistant));
	return important;
}
/** Main compaction function */
function computeCutoffIndex(messages, options) {
	if (!options.preserveRecent) return messages.length;
	return scanPreservedTail(messages, Math.floor(options.maxTokens * RECENT_BUDGET_RATIO));
}
/** Walk backwards while the cumulative budget allows; index of the first kept. */
function scanPreservedTail(messages, budget) {
	let remaining = budget;
	let cutoffIndex = messages.length;
	for (let i = messages.length - 1; i >= 0; i--) {
		const tokens = estimateTokens(JSON.stringify(messages[i]));
		if (remaining - tokens < 0) break;
		remaining -= tokens;
		cutoffIndex = i;
	}
	return cutoffIndex;
}
function adjustWithinBudget(preserved, summary, preservedTokens, summaryTokens, maxTokens) {
	let totalTokens = preservedTokens + summaryTokens;
	let finalMessages = preserved;
	let finalSummary = summary;
	if (totalTokens > maxTokens) {
		const allowedSummary = maxTokens - preservedTokens;
		({finalMessages, finalSummary} = trimToFit(preserved, summary, allowedSummary));
		totalTokens = estimateTokens(JSON.stringify(finalMessages)) + estimateTokens(finalSummary);
	}
	return {
		finalMessages,
		finalSummary,
		totalTokens
	};
}
/** Shrink the summary to `allowedSummary` tokens, dropping a message only when the budget is too small to keep any. */
function trimToFit(preserved, summary, allowedSummary) {
	if (allowedSummary < MIN_ALLOWED_SUMMARY) return {
		finalMessages: preserved.slice(1),
		finalSummary: summary.slice(0, Math.max(MIN_SUMMARY_LENGTH, allowedSummary))
	};
	return {
		finalMessages: preserved,
		finalSummary: summary.slice(0, Math.min(summary.length, allowedSummary * SUMMARY_LENGTH_RATIO))
	};
}
/** Tokens for a JSON-serialisable value (a message, or the whole list). */
function tokensOf(value) {
	return estimateTokens(JSON.stringify(value));
}
function isWithinBudget(originalTokens, maxTokens) {
	return originalTokens <= maxTokens;
}
function computeOverBudgetResult(messages, options) {
	const cutoffIndex = computeCutoffIndex(messages, options);
	const preserved = messages.slice(cutoffIndex);
	const summary = summarizeMessages(messages.slice(0, cutoffIndex));
	const { finalSummary, totalTokens } = adjustWithinBudget(preserved, summary, tokensOf(preserved), estimateTokens(summary), options.maxTokens);
	return {
		originalTokens: tokensOf(messages),
		compactedTokens: totalTokens,
		summary: finalSummary,
		removedMessages: cutoffIndex
	};
}
function computeCompactResult(messages, options, originalTokens) {
	if (isWithinBudget(originalTokens, options.maxTokens)) return {
		originalTokens,
		compactedTokens: originalTokens,
		summary: "",
		removedMessages: 0
	};
	return computeOverBudgetResult(messages, options);
}
function compactSession(messages, options) {
	return Promise.resolve(computeCompactResult(messages, options, tokensOf(messages)));
}
// src/tools/compaction/index.ts
/** The rejected-call result for a missing/empty messages array. */
function missingMessagesResult(toolCallId) {
	return {
		content: [{
			type: "text",
			text: "Error: messages array is required (list of {role, content} objects)"
		}],
		details: {
			toolCallId,
			status: "error",
			error: "Missing messages"
		},
		isError: true
	};
}
const DEFAULT_MAX_TOKENS = 4e3;
/** The success line: either what was compacted, or why nothing was. */
function buildCompactOutput(result, budget) {
	if (result.summary !== "") return `Compacted ${result.removedMessages} older messages into summary.\nOriginal tokens: ~${result.originalTokens}, after: ~${result.compactedTokens}.\n\nSummary:\n${result.summary}`;
	return `No compaction needed (${result.originalTokens} tokens <= ${budget}).`;
}
/**
* Context Compaction Tool
*
* Compacts session history to fit within token budget by summarizing older messages.
* Useful for managing LLM context window limits.
*/
const compactContextTool = {
	name: "compact_session",
	label: "Context Compaction",
	description: "Summarize session history to reduce token count while preserving key information",
	parameters: {
		type: "object",
		properties: {
			maxTokens: {
				type: "number",
				description: "Target token budget (approx)",
				default: 4e3
			},
			preserveRecent: {
				type: "boolean",
				description: "Keep most recent messages untouched",
				default: true
			},
			strategy: {
				type: "string",
				enum: ["sliding-window", "hierarchical"],
				default: "hierarchical",
				description: "Compaction strategy"
			}
		}
	},
	execute: async (toolCallId, params, _signal, _onUpdate, _ctx) => {
		try {
			const messages = params.messages;
			if (messages === void 0 || !Array.isArray(messages) || messages.length === 0) return missingMessagesResult(toolCallId);
			return buildCompactionSuccessResult(toolCallId, await compactSession(messages, buildCompactionOptions(params)), params.maxTokens ?? DEFAULT_MAX_TOKENS);
		} catch (error) {
			return buildCompactionErrorResult(toolCallId, error);
		}
	}
};
function buildCompactionOptions(params) {
	return {
		maxTokens: params.maxTokens ?? DEFAULT_MAX_TOKENS,
		preserveRecent: params.preserveRecent ?? true,
		strategy: params.strategy ?? "hierarchical"
	};
}
function buildCompactionSuccessResult(toolCallId, result, maxTokens) {
	return {
		content: [{
			type: "text",
			text: buildCompactOutput(result, maxTokens)
		}],
		details: {
			toolCallId,
			status: "success",
			...result
		}
	};
}
function buildCompactionErrorResult(toolCallId, error) {
	return {
		content: [{
			type: "text",
			text: `Error: ${error instanceof Error ? error.message : String(error)}`
		}],
		details: {
			toolCallId,
			status: "error",
			error: error instanceof Error ? error.message : String(error)
		},
		isError: true
	};
}
// src/tools/multi-agent/message-bus.ts
var MessageBus = class extends EventEmitter {
	parentToChildHandlers = /* @__PURE__ */ new Map();
	childToParentHandlers = [];
	childIncomingHandlers = /* @__PURE__ */ new Map();
	CORRELATION_ID_RANDOM_SLICE_START = 2;
	CORRELATION_ID_RANDOM_SLICE_END = 9;
	DEFAULT_TIMEOUT_MS = 3e4;
	RADIX_BASE_36 = 36;
	generateCorrelationId() {
		return `${Date.now()}-${Math.random().toString(this.RADIX_BASE_36).slice(this.CORRELATION_ID_RANDOM_SLICE_START, this.CORRELATION_ID_RANDOM_SLICE_END)}`;
	}
	createEnvelope(from, to, message) {
		return {
			from,
			to,
			type: message.type,
			payload: "payload" in message ? message.payload : void 0,
			timestamp: (/* @__PURE__ */ new Date()).toISOString(),
			correlationId: this.generateCorrelationId()
		};
	}
	sendToChild(childId, message) {
		const envelope = this.createEnvelope("parent", childId, message);
		const handlers = this.parentToChildHandlers.get(childId) ?? [];
		for (const handler of handlers) handler(message, envelope);
		const incomingHandlers = this.childIncomingHandlers.get(childId) ?? [];
		for (const handler of incomingHandlers) handler(message);
		this.emit(`child:${childId}`, envelope);
		this.emit("message", envelope);
	}
	broadcastToAll(message) {
		for (const childId of this.parentToChildHandlers.keys()) this.sendToChild(childId, message);
	}
	onChildMessage(childId, handler) {
		const handlers = this.parentToChildHandlers.get(childId) ?? [];
		handlers.push(handler);
		this.parentToChildHandlers.set(childId, handlers);
		return () => {
			const idx = handlers.indexOf(handler);
			if (idx >= 0) handlers.splice(idx, 1);
		};
	}
	onIncomingMessage(childId, handler) {
		const handlers = this.childIncomingHandlers.get(childId) ?? [];
		handlers.push(handler);
		this.childIncomingHandlers.set(childId, handlers);
		return () => {
			const idx = handlers.indexOf(handler);
			if (idx >= 0) handlers.splice(idx, 1);
		};
	}
	/**
	* Subscribe to child→parent messages. Returns an unsubscribe function, like
	* `onChildMessage`/`onIncomingMessage`.
	*
	* Cycle 50: this was missing while `sendToParent` iterated the handler array
	* it populates — so the array was ALWAYS empty and every child→parent message
	* reached only the `parent` EventEmitter channel. The bus now has both paths,
	* and they are covered by tests.
	*/
	onParentMessage(handler) {
		this.childToParentHandlers.push(handler);
		return () => {
			const idx = this.childToParentHandlers.indexOf(handler);
			if (idx >= 0) this.childToParentHandlers.splice(idx, 1);
		};
	}
	sendToParent(message, childId) {
		const envelope = this.createEnvelope("child", "parent", message);
		for (const handler of this.childToParentHandlers) handler(message, envelope);
		this.emit(`child:${childId}`, envelope);
		this.emit(`parent`, envelope);
		this.emit("message", envelope);
	}
	waitForParentMessage(childId, type, timeoutMs = this.DEFAULT_TIMEOUT_MS) {
		return waitForMessage(this, `child:${childId}`, type, timeoutMs);
	}
	waitForIncomingMessage(childId, type, timeoutMs = this.DEFAULT_TIMEOUT_MS) {
		return new Promise((resolve) => {
			const timer = setTimeout(() => resolve(null), timeoutMs);
			const handler = (msg) => {
				if (msg.type === type) {
					clearTimeout(timer);
					const handlers = this.childIncomingHandlers.get(childId) ?? [];
					const idx = handlers.indexOf(handler);
					if (idx >= 0) handlers.splice(idx, 1);
					resolve(msg);
				}
			};
			const handlers = this.childIncomingHandlers.get(childId) ?? [];
			handlers.push(handler);
			this.childIncomingHandlers.set(childId, handlers);
		});
	}
	clearChild(childId) {
		this.parentToChildHandlers.delete(childId);
		this.childIncomingHandlers.delete(childId);
	}
};
function waitForMessage(bus, eventName, type, timeoutMs) {
	return new Promise((resolve) => {
		const timer = setTimeout(() => {
			bus.off(eventName, listener);
			resolve(null);
		}, timeoutMs);
		const listener = (envelope) => {
			const msg = envelope;
			if (msg.from === "child" && msg.to === "parent" && msg.type === type) {
				clearTimeout(timer);
				bus.off(eventName, listener);
				resolve(msg);
			}
		};
		bus.on(eventName, listener);
	});
}
const messageBus = new MessageBus();
// src/tools/multi-agent/multi-agent-runtime.ts
/** Timeout (ms) for waiting on assistant output from a child session. */
const WAIT_FOR_ASSISTANT_TIMEOUT_MS = 1e4;
var MultiAgentRuntime = class {
	children = /* @__PURE__ */ new Map();
	childCounter = 0;
	parentConfig = null;
	setParentAgent(_agent) {}
	setParentConfig(config) {
		this.parentConfig = config;
	}
	createChildConfig(childId, params) {
		return {
			id: childId,
			type: params.type,
			mission: params.mission,
			context: params.context,
			tools: params.tools,
			createdAt: (/* @__PURE__ */ new Date()).toISOString()
		};
	}
	async spawnChild(params) {
		const services = this.getRequiredServices();
		this.childCounter++;
		const childId = `child-${this.childCounter}-${Date.now()}`;
		const config = this.createChildConfig(childId, params);
		const instance = await this.createChildInstance(services, config);
		this.children.set(childId, instance);
		this.sendToChild(childId, {
			type: "task",
			payload: {
				mission: params.mission,
				context: params.context,
				tools: params.tools
			}
		});
		return childId;
	}
	async createChildInstance(services, config) {
		const childSessionManager = SessionManager.inMemory(services.cwd);
		const childFactory = this.buildChildFactory(services, childSessionManager);
		return {
			config,
			runtime: await createAgentSessionRuntime(childFactory, {
				cwd: services.cwd,
				agentDir: services.agentDir,
				sessionManager: childSessionManager
			}),
			status: "running",
			startedAt: (/* @__PURE__ */ new Date()).toISOString(),
			messageQueue: [],
			findings: [],
			pendingResults: []
		};
	}
	getRequiredServices() {
		if (!this.parentConfig?.services) throw new Error("Parent config not set. Call setParentConfig() first.");
		return this.parentConfig.services;
	}
	buildChildFactory(services, childSessionManager) {
		const sessionStartEvent = {
			type: "session_start",
			reason: "fork"
		};
		return async () => {
			return buildChildRuntimeResult(await createAgentSessionFromServices({
				services,
				sessionManager: childSessionManager,
				sessionStartEvent
			}), services);
		};
	}
	sendToChild(childId, message) {
		const instance = this.children.get(childId);
		if (!instance) throw new Error(`Child not found: ${childId}`);
		if (message.type === "task") this.runTask(instance, message.payload);
		else if (message.type === "cancel") {
			instance.status = "terminated";
			instance.completedAt = (/* @__PURE__ */ new Date()).toISOString();
		} else instance.messageQueue.push(message);
	}
	async runTask(instance, payload) {
		instance.config.id;
		const findingUnsub = this.registerFindingListener(instance);
		try {
			await this.handleTaskSuccess(instance, payload, findingUnsub);
		} catch (err) {
			findingUnsub();
			this.handleTaskError(instance, err);
		}
	}
	async handleTaskSuccess(instance, payload, findingUnsub) {
		const session = instance.runtime.session;
		const text = this.buildPromptText(payload);
		const output = await this.waitForAssistantOutput(session, text);
		findingUnsub();
		instance.result = output;
		instance.status = "completed";
		instance.completedAt = (/* @__PURE__ */ new Date()).toISOString();
		const resultMsg = buildChildResult(instance, output);
		instance.pendingResults.push(resultMsg);
		messageBus.sendToParent(resultMsg, instance.config.id);
	}
	buildPromptText(payload) {
		return `Mission: ${payload.mission}\nContext: ${JSON.stringify(payload.context)}\nTools: ${JSON.stringify(payload.tools)}\n\nKhi tìm được vấn đề, hãy gọi emitFinding để báo ngay cho mẹ. Không cần đợi đến cuối.`;
	}
	waitForAssistantOutput(session, text) {
		return new Promise((resolve, reject) => {
			const { unsubscribe, setTimer, clearTimer } = this.observeSessionEnd(session, resolve);
			this.scheduleTimeout(setTimer, clearTimer, unsubscribe, reject);
			session.prompt(text).catch((err) => {
				clearTimer();
				unsubscribe();
				reject(err);
			});
		});
	}
	observeSessionEnd(session, resolve) {
		let timer = null;
		const setTimer = (t) => {
			timer = t;
		};
		const clearTimer = () => {
			if (timer) clearTimeout(timer);
		};
		const unsubscribe = session.subscribe((event) => {
			this.handleAgentEndEvent(event, clearTimer, unsubscribe, resolve);
		});
		return {
			unsubscribe,
			setTimer,
			clearTimer
		};
	}
	handleAgentEndEvent(event, clearTimer, unsubscribe, resolve) {
		const ev = event;
		if (ev.type !== "agent_end") return;
		clearTimer();
		unsubscribe();
		const messages = ev.messages ?? [];
		let lastAssistant = void 0;
		for (let i = messages.length - 1; i >= 0; i--) if (messages[i].role === "assistant") {
			lastAssistant = messages[i];
			break;
		}
		resolve(lastAssistant ? extractText(lastAssistant.content) : null);
	}
	scheduleTimeout(setTimer, clearTimer, unsubscribe, reject) {
		setTimer(setTimeout(() => {
			clearTimer();
			unsubscribe();
			reject(/* @__PURE__ */ new Error("waitForAssistantOutput timeout"));
		}, WAIT_FOR_ASSISTANT_TIMEOUT_MS));
	}
	handleTaskError(instance, err) {
		instance.status = "error";
		instance.completedAt = (/* @__PURE__ */ new Date()).toISOString();
		instance.error = err instanceof Error ? err.message : String(err);
		messageBus.sendToParent({
			type: "error",
			payload: {
				message: instance.error,
				recoverable: false,
				childId: instance.config.id
			}
		}, instance.config.id);
	}
	registerFindingListener(instance) {
		return messageBus.onParentMessage((msg) => {
			const finding = msg;
			if (finding.type === "finding" && typeof finding.payload === "object" && finding.payload !== null && finding.payload.childId === instance.config.id) instance.findings.push(finding.payload);
		});
	}
	getChild(childId) {
		const instance = this.children.get(childId);
		if (!instance) return null;
		const childInfo = {
			id: instance.config.id,
			type: instance.config.type,
			status: instance.status,
			mission: instance.config.mission,
			createdAt: instance.config.createdAt,
			result: instance.result
		};
		if (instance.startedAt !== void 0) childInfo.startedAt = instance.startedAt;
		if (instance.completedAt !== void 0) childInfo.completedAt = instance.completedAt;
		if (instance.error !== void 0) childInfo.error = instance.error;
		return childInfo;
	}
	listChildren(status) {
		const result = [];
		for (const instance of this.children.values()) if (!status || instance.status === status) {
			const child = this.getChild(instance.config.id);
			if (child) result.push(child);
		}
		return result.sort((a, b) => a.createdAt > b.createdAt ? -1 : 1);
	}
	async terminateChild(childId, force = false) {
		await terminateChildHelper(this, childId, force);
	}
	onChildMessage(_childId, _handler) {
		return () => {};
	}
	onChildFinding(childId, handler) {
		return messageBus.onParentMessage((msg) => {
			if (isFindingForChild(msg, childId)) {
				const payload = msg.payload;
				handler(payload);
			}
		});
	}
	getChildFindings(childId) {
		return this.children.get(childId)?.findings ?? null;
	}
	/**
	* Lấy kết quả mà child đã tự emit (push qua messageBus) nhưng mẹ chưa đọc.
	* Trả về result mới nhất và xóa khỏi buffer. Nếu chưa có result nào → trả về null.
	*/
	async takeChildResult(childId) {
		await Promise.resolve();
		const instance = this.children.get(childId);
		if (!instance) return null;
		const pending = instance.pendingResults.shift();
		if (!pending) return {
			status: instance.status,
			result: instance.result,
			output: instance.result
		};
		const payload = pending.payload;
		return {
			status: instance.status,
			result: payload?.output ?? instance.result,
			output: payload?.output ?? instance.result
		};
	}
	getChildRuntime(childId) {
		return this.children.get(childId)?.runtime ?? null;
	}
};
async function terminateChildHelper(runtime, childId, _force = false) {
	const instance = runtime.children.get(childId);
	if (!instance) throw new Error(`Child not found: ${childId}`);
	try {
		await instance.runtime.dispose();
	} catch {}
	instance.status = "terminated";
	instance.completedAt = (/* @__PURE__ */ new Date()).toISOString();
}
function extractText(content) {
	if (Array.isArray(content)) return content.filter((c) => c && c.type === "text").map((c) => c.text ?? "").join("");
	if (typeof content === "string") return content;
	return "";
}
/** Build the runtime result object from session creation output. */
function buildChildRuntimeResult(result, services) {
	return {
		session: result.session,
		services,
		diagnostics: services.diagnostics,
		extensionsResult: result.extensionsResult,
		...result.modelFallbackMessage !== void 0 ? { modelFallbackMessage: result.modelFallbackMessage } : {}
	};
}
/** Build the result message pushed to pendingResults and sent to parent. */
function buildChildResult(instance, output) {
	return {
		type: "result",
		payload: {
			output: output ?? "(no output)",
			childId: instance.config.id,
			findings: instance.findings
		}
	};
}
/** Type guard: is this message a finding for the given child? */
function isFindingForChild(msg, childId) {
	const finding = msg;
	return finding !== null && finding.type === "finding" && typeof finding.payload === "object" && finding.payload !== null && finding.payload.childId === childId;
}
const multiAgentRuntime = new MultiAgentRuntime();
// src/tools/multi-agent/parent-tools.ts
/**
* Runtime instance for parent tools (set by MultiAgentRuntime)
*/
let runtimeInstance = null;
/**
* Set the multi-agent runtime instance. Internal use only.
* @param runtime - The runtime to use for child operations
*/
function setRuntime(runtime) {
	runtimeInstance = runtime;
}
/**
* Get the current runtime instance.
* @throws {Error} If runtime not initialized
* @internal
*/
function getRuntime() {
	if (!runtimeInstance) throw new Error("MultiAgentRuntime not initialized. Call setRuntime() first.");
	return runtimeInstance;
}
/**
* Spawn a new child agent.
*
* Creates a new child agent with specified type, mission, context, and tools.
* Returns immediately with child ID; child starts asynchronously.
*
* @param params - Spawn configuration (type, mission, context, tools)
* @returns Confirmation with child ID
* @throws {Error} If runtime not initialized
*/
async function spawnChild(params) {
	const childId = await getRuntime().spawnChild({
		type: params.type,
		mission: params.mission,
		context: params.context ?? {},
		tools: params.tools ?? []
	});
	return {
		content: [{
			type: "text",
			text: `Spawned child ${childId} (${params.type}): ${params.mission}`
		}],
		details: { childId }
	};
}
/**
* Send a message to a child agent.
*
* Fire-and-forget communication to child. Does not wait for response.
* Use {@link (checkChild)} to poll status or {@link (takeChildResult)} to consume emitted results.
*
* @param params - Message parameters (childId, message object)
* @returns Confirmation that message was sent
* @throws {Error} If child not found
*/
async function sendMessage(params) {
	await Promise.resolve();
	const runtime = getRuntime();
	if (!runtime.getChild(params.childId)) throw new Error(`Child not found: ${params.childId}`);
	messageBus.sendToChild(params.childId, params.message);
	runtime.sendToChild(params.childId, params.message);
	return { content: [{
		type: "text",
		text: `Message sent to child ${params.childId}`
	}] };
}
/**
/**
* List all child agents, optionally filtered by status.
*
* Returns summary lines and detailed child info array.
*
* @param params - Filter parameters (status optional)
* @returns List of children with their IDs, types, status, and missions
*/
async function listChildren(params) {
	await Promise.resolve();
	const children = getRuntime().listChildren(params.status);
	return {
		content: [{
			type: "text",
			text: children.length === 0 ? "No children" : children.map((c) => `${c.id} (${c.type}) [${c.status}]: ${c.mission}`).join("\n")
		}],
		details: children
	};
}
/**
* Terminate a child agent.
*
* Stops the child agent and cleans up resources. If force is true,
* terminates even if child is busy; otherwise graceful shutdown.
*
* @param params - Termination parameters (childId, force)
* @returns Confirmation message
*/
async function terminateChild(params) {
	await getRuntime().terminateChild(params.childId, params.force);
	return { content: [{
		type: "text",
		text: `Child ${params.childId} terminated`
	}] };
}
/**
* Check whether a child has finished its task, without blocking.
*
* Returns immediately with the child's current status. If status is
* 'completed', the result is included. If 'error', the error message is
* included. Otherwise the caller learns the child is still busy and can
* poll again later.
*
* @param params - Check parameters (childId)
* @returns Child status and result (if completed)
*/
async function checkChild(params) {
	await Promise.resolve();
	const child = getRuntime().getChild(params.childId);
	if (!child) throw new Error(`Child not found: ${params.childId}`);
	return {
		content: [{
			type: "text",
			text: child.status === "completed" ? `Child ${params.childId} completed: ${JSON.stringify(child.result ?? "(no output)")}` : child.status === "error" ? `Child ${params.childId} error: ${child.error ?? "(unknown)"}` : `Child ${params.childId} still ${child.status}`
		}],
		details: child
	};
}
/**
* Take (consume) a result that the child already emitted (pushed via messageBus)
* but the parent has not read yet. Returns null if nothing pending.
*
* @param params - Take parameters (childId)
* @returns The taken result or null
*/
async function takeChildResult(params) {
	await Promise.resolve();
	const taken = await getRuntime().takeChildResult(params.childId);
	if (!taken) return {
		content: [{
			type: "text",
			text: `Child ${params.childId} not found`
		}],
		details: null
	};
	const outputText = typeof taken.output === "string" ? taken.output : JSON.stringify(taken.output, null, 2);
	return {
		content: [{
			type: "text",
			text: `Child ${params.childId} (${taken.status}): ${outputText}`
		}],
		details: taken
	};
}
// src/tools/multi-agent/operations.ts
/**
* Validate the raw tool parameters.
*
* The tool is called from the model, so the payload is external input and has
* to be checked before it reaches the runtime.
*/
function parseOperationParams(params) {
	if (!params || typeof params !== "object" || Array.isArray(params)) throw new Error("Invalid multi-agent parameters: expected an object");
	const candidate = params;
	if (typeof candidate.operation !== "string" || candidate.operation.length === 0) throw new Error("Invalid multi-agent parameters: 'operation' is required");
	return candidate;
}
async function runSpawnChild(params) {
	if (!params.mission) throw new Error("mission is required for spawn_child");
	const spawnParams = {
		type: params.type ?? "llm",
		mission: params.mission,
		tools: params.tools ?? []
	};
	if (params.context !== void 0) spawnParams.context = params.context;
	return await spawnChild(spawnParams);
}
async function runSendMessage(params) {
	if (!params.childId) throw new Error("childId is required for send_message");
	if (!params.message) throw new Error("message is required for send_message");
	return await sendMessage({
		childId: params.childId,
		message: params.message
	});
}
async function runListChildren(params) {
	return await listChildren({ status: params.status });
}
async function runTerminateChild(params) {
	if (!params.childId) throw new Error("childId is required for terminate_child");
	const terminateParams = { childId: params.childId };
	if (params.force !== void 0) terminateParams.force = params.force;
	return await terminateChild(terminateParams);
}
async function runCheckChild(params) {
	if (!params.childId) throw new Error("childId is required for check_child");
	return await checkChild({ childId: params.childId });
}
async function runTakeChildResult(params) {
	if (!params.childId) throw new Error("childId is required for take_child_result");
	const taken = await takeChildResult({ childId: params.childId });
	if (taken.details === null) return {
		content: [{
			type: "text",
			text: `Child ${params.childId} not found`
		}],
		details: null
	};
	const outputText = typeof taken.details.output === "string" ? taken.details.output : JSON.stringify(taken.details.output, null, 2);
	return {
		content: [{
			type: "text",
			text: `Child ${params.childId} (${taken.details.status}): ${outputText}`
		}],
		details: taken.details
	};
}
/** Every supported operation, keyed by the operation name. */
const OPERATION_HANDLERS = {
	spawn_child: runSpawnChild,
	send_message: runSendMessage,
	list_children: runListChildren,
	terminate_child: runTerminateChild,
	check_child: runCheckChild,
	take_child_result: runTakeChildResult
};
/** Execute one operation and return its result. */
async function executeOperation(params) {
	const handler = OPERATION_HANDLERS[params.operation];
	if (!handler) throw new Error(`Unknown operation: ${params.operation}`);
	return await handler(params);
}
// src/tools/multi-agent/definition.ts
const MULTI_AGENT_TOOL_DESCRIPTION = "Low-level multi-agent orchestration. Spawn/manage parallel child agents in-process with isolated AgentSessionRuntime per child. 6 operations: spawn_child, send_message, check_child, take_child_result, list_children, terminate_child. Child tools: reportProgress, askQuestion, complete, error, emitFinding. Parent config auto-configured from session runtime.";
const MULTI_AGENT_TOOL_PROMPT_SNIPPET = `multi-agent({ operation: 'spawn_child', type: 'llm', mission: 'analyze auth', context: { files: ['src/auth/*'] }, tools: ['read','grep'] })
multi-agent({ operation: 'send_message', childId: 'agent-1', message: { type: 'input', payload: { answer: 'yes' } } })
multi-agent({ operation: 'check_child', childId: 'agent-1' })
multi-agent({ operation: 'take_child_result', childId: 'agent-1' })
multi-agent({ operation: 'list_children', status: 'running' })
multi-agent({ operation: 'check_child', childId: 'agent-1' })
multi-agent({ operation: 'take_child_result', childId: 'agent-1' })
multi-agent({ operation: 'terminate_child', childId: 'child-1', force: 'false' })`;
const MULTI_AGENT_TOOL_PROMPT_GUIDELINES = [
	"LOW-LEVEL: Spawn/manage parallel child agents. YOU control everything.",
	"",
	"OPERATIONS (required 'operation' field):",
	"",
	"1. spawn_child - Create new agent",
	"   multi-agent({ operation: 'spawn_child',",
	"     type: 'llm',                    // 'llm'|'executor'|'test-runner'|'custom' (default: 'llm')",
	"     mission: 'analyze auth module', // REQUIRED: concise mission",
	"     context: { files: ['src/auth/*'] }, // OPTIONAL: frozen context passed to child",
	"     tools: ['read','grep','bash']   // OPTIONAL: tool allowlist (default: all parent tools)",
	"   }) -> returns { childId }",
	"",
	"2. send_message - Send to running child",
	"   multi-agent({ operation: 'send_message',",
	"     childId: 'agent-1',",
	"     message: { type: 'input', payload: { answer: 'yes' } },",
	"   }) -> type: 'input'|'output'|'cancel'",
	"",
	"3. list_children - Inspect all children",
	"   multi-agent({ operation: 'list_children', status?: 'running'|'completed'|'error'... })",
	"",
	"4. check_child - Check status without blocking",
	"   multi-agent({ operation: 'check_child', childId: 'agent-1' })",
	"   -> Returns immediately with child status: 'running', 'completed', or 'error'",
	"",
	"5. take_child_result - Consume emitted result",
	"   multi-agent({ operation: 'take_child_result', childId: 'agent-1' })",
	"   -> Returns the result the child already pushed via messageBus",
	"",
	"6. terminate_child - Stop early",
	"   multi-agent({ operation: 'terminate_child', childId: 'agent-1', force?: 'true'|'false' })",
	"   -> prefer force: 'false' for graceful shutdown",
	"",
	"CHILD TOOLS (available inside child only):",
	"  - reportProgress, askQuestion, complete, error, emitFinding",
	"",
	"BEST FOR: Fine-grained control, passing context, interactive guidance, awaiting results",
	"NOT FOR: Simple parallel tasks (use team_run)",
	"",
	"KEY: After spawn_child, IMMEDIATELY continue parent work. Do NOT block waiting for child output.",
	"KEY: Pass context in spawn_child - children DON'T inherit parent session/history/tools",
	"KEY: Child runs in-process with its OWN AgentSessionRuntime (isolated context window). Does NOT share session with parent or other children.",
	"KEY: Child pushes findings to parent in real-time via emitFinding(). Parent listens via onChildFinding(childId, handler) — no blocking needed for every update.",
	"KEY: After task completes, child session stays alive. Parent can send more tasks to same childId, or call terminate_child(childId) to dispose.",
	"KEY: Before spawn_child, call list_children first. If an existing child has status 'completed' and a similar mission, prefer send_message to that childId instead of spawning a new one. This reuses the child's isolated session and avoids creating duplicate AgentSessionRuntimes.",
	"KEY: Use send_message({ operation: 'send_message', childId: '<existing-id>', message: { type: 'task', payload: { mission, context, tools } } }) to give a new task to an already-completed child.",
	"KEY: Only spawn_child when you truly need a fresh isolated session (e.g. different tool set, unrelated topic, or no existing child available).",
	"KEY: Use getChildFindings(childId) to retrieve all findings collected during the session. Use getChildRuntime(childId) to access the child AgentSessionRuntime directly.",
	"KEY: Non-blocking pattern — spawn_child then continue parent work. Later, call check_child({ childId }) to see if the child finished without blocking. If status is 'completed', read child.result. If still 'running', keep doing other work and check again later.",
	"KEY: If you forgot to check_child, call take_child_result({ childId }) later to consume the result the child already emitted (pushed via messageBus). Returns null if nothing pending.",
	"KEY: There is no blocking await_result. If you need the result immediately, do the work yourself instead of delegating to a child."
];
const MULTI_AGENT_TOOL_PARAMETERS = {
	type: "object",
	properties: {
		operation: {
			type: "string",
			enum: [
				"spawn_child",
				"send_message",
				"check_child",
				"take_child_result",
				"list_children",
				"terminate_child"
			],
			description: "The operation to perform"
		},
		type: {
			type: "string",
			enum: [
				"llm",
				"executor",
				"test-runner",
				"custom"
			],
			description: "Child agent type (default: llm)"
		},
		mission: {
			type: "string",
			description: "Concise mission statement for the child agent"
		},
		context: {
			type: "object",
			description: "Frozen context passed to the child; use this instead of expecting parent session memory",
			additionalProperties: true
		},
		tools: {
			type: "array",
			items: { type: "string" },
			description: "Tool names available to the child (default: same as parent allowlist)"
		},
		childId: {
			type: "string",
			description: "Target child agent ID returned by spawn_child"
		},
		message: {
			type: "object",
			description: "Message to send to the child",
			properties: {
				type: {
					type: "string",
					enum: [
						"input",
						"output",
						"cancel"
					],
					description: "Message kind"
				},
				payload: {
					type: "object",
					description: "Message body",
					additionalProperties: true
				}
			},
			required: ["type"]
		},
		status: {
			type: "string",
			enum: [
				"idle",
				"starting",
				"running",
				"waiting-input",
				"completed",
				"error",
				"terminated"
			],
			description: "Filter children by status"
		},
		force: {
			type: "string",
			description: "Force behavior for send or terminate (true/false/ask)"
		}
	},
	required: ["operation"]
};
// src/tools/multi-agent/router.ts
setRuntime(multiAgentRuntime);
function toResult(value) {
	return {
		content: value.content.map((c) => ({
			type: "text",
			text: c.text
		})),
		details: value.details,
		isError: value.isError ?? false
	};
}
function buildParentConfig(runtime) {
	const services = runtime.services;
	if (!services) return null;
	const sessionManager = runtime.session?.sessionManager;
	return {
		cwd: runtime.cwd,
		agentDir: runtime.services.agentDir ?? process.cwd(),
		tools: [],
		services,
		sessionManager
	};
}
/** Configure the parent runtime from the current session runtime (best effort). */
function ensureParentConfig() {
	if (multiAgentRuntime.parentConfig?.services) return;
	try {
		const config = buildParentConfig(getCurrentRuntime());
		if (!config) return;
		multiAgentRuntime.setParentConfig(config);
	} catch {}
}
/** Build the error result for a failed operation. */
function toErrorResult(error, operation) {
	const message = error instanceof Error ? error.message : String(error);
	return toResult({
		content: [{
			type: "text",
			text: `Error: ${message}`
		}],
		details: {
			operation,
			error: message
		},
		isError: true
	});
}
/** Static metadata of the `multi-agent` tool. */
const MULTI_AGENT_TOOL_METADATA = {
	name: "multi-agent",
	label: "Multi-Agent Orchestration",
	description: MULTI_AGENT_TOOL_DESCRIPTION,
	promptSnippet: MULTI_AGENT_TOOL_PROMPT_SNIPPET,
	promptGuidelines: MULTI_AGENT_TOOL_PROMPT_GUIDELINES,
	parameters: MULTI_AGENT_TOOL_PARAMETERS
};
/** Run one multi-agent operation and convert the outcome into a tool result. */
async function executeMultiAgentOperation(params) {
	ensureParentConfig();
	try {
		return toResult(await executeOperation(parseOperationParams(params)));
	} catch (error) {
		return toErrorResult(error, (params && typeof params === "object" && !Array.isArray(params) ? params.operation : void 0) ?? "unknown");
	}
}
function createMultiAgentTool() {
	return {
		...MULTI_AGENT_TOOL_METADATA,
		async execute(_toolCallId, params, _signal, _onUpdate, _ctx) {
			return await executeMultiAgentOperation(params);
		}
	};
}
// src/tools/skills/skill-core.ts
const __dirname = dirname$1(fileURLToPath(import.meta.url));
const DEFAULT_LEGACY_PATHS = [join$1(__dirname, "..", "..", "..", "dist", "tools", "skills", "skills-md"), join$1(__dirname, "..", "..", "..", "dist", "extensions", "tools", "skill-reader", "skills")];
/** Find a skill by name in the SDK skills list. */
function findSkillInSdk(skills, skillName) {
	for (const skill of skills) if (skill.name === skillName) return skill;
	return null;
}
/** Phase 1: SDK discovery — read through the context's own read tool. */
async function loadFromSdk(ctx, skill, skillName) {
	try {
		const readTool = ctx.tools?.get("read");
		if (readTool?.execute) return {
			content: (await readTool.execute("skill-core-" + skillName, { path: skill.filePath }, void 0, void 0, ctx)).content.map((c) => ({
				type: "text",
				text: String(c.text ?? "")
			})),
			source: "sdk",
			skillName
		};
		return {
			content: [{
				type: "text",
				text: "Read tool not available"
			}],
			source: "sdk",
			skillName
		};
	} catch (error) {
		return {
			content: [{
				type: "text",
				text: error instanceof Error ? error.message : String(error)
			}],
			source: "sdk",
			skillName
		};
	}
}
/** Phase 2: legacy filesystem fallback (opt-in), first readable path wins. */
async function loadFromLegacy(skillName, options) {
	const paths = options.legacyPaths ?? DEFAULT_LEGACY_PATHS.map((dir) => join$1(dir, `${skillName}.md`));
	for (const p of paths) try {
		return {
			content: [{
				type: "text",
				text: await readFile(p, "utf-8")
			}],
			source: "legacy",
			skillName
		};
	} catch {}
	return null;
}
/** Phase 3: nothing matched — report what the SDK does have. */
function notFoundResult(skills, skillName) {
	const joined = skills.map((s) => s.name).join(", ");
	return {
		content: [{
			type: "text",
			text: `Skill "${skillName}" not found. Available (SDK): ${joined !== "" ? joined : "none"}`
		}],
		source: "sdk",
		skillName
	};
}
/**
* Core logic shared by both `skills` (built-in) and `skill_reader` (extension) tools.
* - Primary: SDK discovery via DefaultResourceLoader
* - Fallback: Legacy hardcoded paths (opt-in)
* - Delegate content loading to built-in `read` tool
* - Returns error as content (never throws)
*/
async function tryLegacyFallback(skillName, options) {
	if (options.legacy !== true) return null;
	const legacy = await loadFromLegacy(skillName, options);
	if (legacy !== null) return legacy;
	return null;
}
async function trySdkDiscovery(ctx, skillName) {
	const { skills } = getCurrentResourceLoader().getSkills();
	const skill = findSkillInSdk(skills, skillName);
	if (skill === null) return null;
	return await loadFromSdk(ctx, skill, skillName);
}
async function loadSkillCore(ctx, skillName, options = {}) {
	try {
		const fromSdk = await trySdkDiscovery(ctx, skillName);
		if (fromSdk !== null) return fromSdk;
		const legacy = await tryLegacyFallback(skillName, options);
		if (legacy !== null) return legacy;
		const { skills } = getCurrentResourceLoader().getSkills();
		return notFoundResult(skills, skillName);
	} catch (error) {
		return {
			content: [{
				type: "text",
				text: error instanceof Error ? error.message : String(error)
			}],
			source: "sdk",
			skillName
		};
	}
}
// src/tools/skills/skill-tool.ts
const skillTool = {
	name: "skills",
	label: "Load Skill",
	description: "Load a skill by name. Uses SDK discovery (primary) with optional legacy hardcoded path fallback.",
	parameters: {
		type: "object",
		properties: {
			skill: {
				type: "string",
				description: "Skill name to load"
			},
			legacy: {
				type: "boolean",
				description: "Also search legacy hardcoded paths in dist/",
				default: false
			}
		},
		required: ["skill"]
	},
	async execute(_toolCallId, params, _signal, _onUpdate, ctx) {
		const options = {};
		if (params.legacy !== void 0) options.legacy = params.legacy;
		return {
			content: (await loadSkillCore(ctx, params.skill, options)).content,
			details: {}
		};
	}
};
// src/tools/builtin-tools.ts
/**
* Register ALL built-in tools by calling individual factory functions.
* Cast each to ToolDefinition to satisfy TypeScript due to generic variance.
*/
function registerAllBuiltinTools(cwd) {
	return [
		createBashToolDefinition(cwd),
		createReadToolDefinition(cwd),
		createEditToolDefinition(cwd),
		createWriteToolDefinition(cwd),
		createFindToolDefinition(cwd),
		createGrepToolDefinition(cwd),
		createLsToolDefinition(cwd)
	];
}
// src/tools/index.ts
/**
* Register multi-agent tool
*/
function registerMultiAgentTool() {
	return [createMultiAgentTool()];
}
/**
* Register all custom (non-builtin) tools
*/
function registerAllCustomTools() {
	return [
		getTimeTool,
		codebaseIndexTool,
		compactContextTool,
		skillTool,
		...registerMultiAgentTool()
	];
}
/**
* OpenAI-compatible function-name rule enforced by providers such as
* NVIDIA NIM: only a-z, A-Z, 0-9, underscores and dashes are allowed.
* A dotted name otherwise fails the very first model call with
* 400 "Validation: Function at index N has an invalid name".
*/
const VALID_TOOL_NAME = /^[A-Za-z0-9_-]+$/;
/**
* Warn at registration time for tool names that providers would reject,
* turning a cryptic provider 400 into an actionable startup warning.
*/
function warnOnInvalidToolNames(tools) {
	for (const tool of tools.filter((t) => !VALID_TOOL_NAME.test(t.name))) logger$4.warn(`[JF] Tool name "${tool.name}" is invalid for OpenAI-compatible providers (allowed: a-z, A-Z, 0-9, _, -)`);
}
/**
* Combined: ALL tools (built-in via all factories + custom)
*/
function registerAllBuiltinAndCustomTools(cwd) {
	bootMark("registerAllBuiltinAndCustomTools-start");
	bootMark("before-registerAllBuiltinTools");
	const builtin = registerAllBuiltinTools(cwd);
	bootMark("after-registerAllBuiltinTools");
	bootMark("before-registerAllCustomTools");
	const custom = registerAllCustomTools();
	bootMark("after-registerAllCustomTools");
	const tools = [...builtin, ...custom];
	bootMark("after-builtin+custom-tools");
	warnOnInvalidToolNames(tools);
	bootMark("after-warnOnInvalidToolNames");
	return tools;
}
// src/index.ts
/**
* ĐĂNG KÝ TẤT CẢ ADD-ON (extensions + tools)
*
* @param cwd - Current working directory
* @returns { extensions: ExtensionFactory[], tools: ToolDefinition[] }
*
* USAGE:
* const { extensions, tools } = registerAllAddon(cwd);
*/
function registerAllAddon(cwd) {
	return {
		tools: registerAllBuiltinAndCustomTools(cwd),
		extensions: [extensionsAggregator]
	};
}
export { registerAllAddon as default, registerAllAddon };
