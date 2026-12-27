import { n as getRunId, r as logger$1, t as createLogger } from "./logger-BIr0eozD.mjs";
import { t as defaultAssistantPrompt } from "./default-assistant.prompt-D3w-N9Ik.mjs";
import { t as bootMark } from "./boot-mark-CXtYVsR5.mjs";
import { r as setCurrentRuntime } from "./context-BOzjshYs.mjs";
import { promises } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { InteractiveMode, SessionManager, createAgentSessionFromServices as createAgentSessionFromServices$1, createAgentSessionRuntime, createAgentSessionServices, getAgentDir } from "@earendil-works/pi-coding-agent";
import { exec } from "node:child_process";
// src/project-profile/size.ts
/**
* Size detection: LOC, files, tests, dependencies.
*/
const execAsync$2 = promisify(exec);
/** Stdout budget for the shell counters below (see risk.ts). */
const KB$2 = 1024;
/** Stdout budget for the shell counters below (see risk.ts). */
const GREP_MAX_BUFFER$2 = 32 * (KB$2 * KB$2);
/** Size classification thresholds (LOC, files, tests, deps). */
const SMALL_LOC = 1e4;
const SMALL_FILES = 100;
const SMALL_TESTS = 50;
const SMALL_DEPS = 20;
const LARGE_LOC = 1e5;
const LARGE_FILES = 500;
const LARGE_TESTS = 200;
const LARGE_DEPS = 50;
async function countWith$1(cwd, command) {
	const { stdout } = await execAsync$2(command, {
		cwd,
		maxBuffer: GREP_MAX_BUFFER$2
	});
	const n = parseInt(stdout.trim(), 10);
	return Number.isFinite(n) ? n : 0;
}
/** Number of TypeScript/JavaScript files below `src`. */
function countFiles(cwd) {
	return countWith$1(cwd, "find src -type f \\( -name \"*.ts\" -o -name \"*.js\" \\) 2>/dev/null | wc -l");
}
/** Number of lines of code below `src`. */
function countLines(cwd) {
	return countWith$1(cwd, "find src -type f \\( -name \"*.ts\" -o -name \"*.js\" \\) -exec cat {} + 2>/dev/null | wc -l");
}
/** Number of test files below `src`. */
function countTests(cwd) {
	return countWith$1(cwd, "find src -type f \\( -name \"*.test.*\" -o -name \"*.spec.*\" \\) 2>/dev/null | wc -l");
}
/** Number of direct and development dependencies. */
async function countDependencies(cwd) {
	try {
		const pkg = JSON.parse(await promises.readFile(path.join(cwd, "package.json"), "utf-8"));
		return Object.keys(pkg.dependencies ?? {}).length + Object.keys(pkg.devDependencies ?? {}).length;
	} catch {
		return 0;
	}
}
/** Classify the project size from the collected counters. */
function classify(loc, files, tests, deps) {
	if (loc < SMALL_LOC && files < SMALL_FILES && tests < SMALL_TESTS && deps < SMALL_DEPS) return "small";
	if (loc > LARGE_LOC || files > LARGE_FILES || tests > LARGE_TESTS || deps > LARGE_DEPS) return "large";
	return "medium";
}
/** Detect the size category of the project. */
async function detectSize(cwd, evidence) {
	try {
		const fileCount = await countFiles(cwd);
		const loc = await countLines(cwd);
		const testCount = await countTests(cwd);
		const dependencyCount = await countDependencies(cwd);
		evidence["fileCount"] = fileCount;
		evidence["loc"] = loc;
		evidence["testCount"] = testCount;
		evidence["dependencyCount"] = dependencyCount;
		return classify(loc, fileCount, testCount, dependencyCount);
	} catch (error) {
		logger$1.warn("[ProjectProfile] Size detection failed", { error: String(error) });
		return "medium";
	}
}
// src/project-profile/risk.ts
/**
* Risk detection: keyword scanning in the repository.
*/
const execAsync$1 = promisify(exec);
/**
* Size of the stdout buffer handed to `git grep`.
*
* `git grep` prints every matching line, which easily exceeds Node's 1 MiB
* default on a repository of this size. The overflow surfaces as
* `ERR_CHILD_PROCESS_STDIO_MAXBUFFER`, whose `.code` is not `1`, so the
* "no match" check below read it as a real failure and every project fell
* into the conservative fallback.
*/
const KB$1 = 1024;
const GREP_MAX_BUFFER$1 = 32 * (KB$1 * KB$1);
const RISK_KEYWORDS = {
	high: [
		"payment",
		"card",
		"billing",
		"credit",
		"cvv",
		"pan",
		"health",
		"medical",
		"patient",
		"phi",
		"hipaa",
		"gdpr",
		"pii",
		"ssn",
		"personal data",
		"data protection",
		"pci",
		"dss",
		"soc2",
		"sox",
		"compliance",
		"audit"
	],
	medium: [
		"api",
		"public",
		"customer-facing",
		"production",
		"service",
		"webhook",
		"oauth",
		"jwt",
		"authentication",
		"authorization"
	],
	low: [
		"internal tool",
		"admin panel",
		"prototype",
		"poc",
		"demo",
		"proof of concept",
		"internal only",
		"localhost"
	]
};
/** Escape the regular expression meta characters of a keyword. */
function escapeRegex(value) {
	return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
/** Count the repository lines that match the keyword pattern. */
async function countMatches(cwd, words) {
	const pattern = words.map(escapeRegex).join("|");
	try {
		const { stdout } = await execAsync$1(`git grep -i -E '${pattern}' -- . ':!node_modules' ':!dist' ':!.git' 2>/dev/null`, {
			cwd,
			shell: "/bin/bash",
			maxBuffer: GREP_MAX_BUFFER$1
		});
		return {
			count: stdout.split("\n").filter((line) => line.trim().length > 0).length,
			failed: false
		};
	} catch (error) {
		return {
			count: 0,
			failed: error.code !== 1
		};
	}
}
/** Fallback used when the keyword scan itself fails. */
async function detectRiskFallback(cwd) {
	try {
		await promises.access(path.join(cwd, "docs", "COMPLIANCE.md"));
		return "high";
	} catch {
		return "medium";
	}
}
/** Detect the risk category of the project. */
/** Run every keyword level once; a failed level marks the whole scan failed. */
async function scanAllLevels(cwd) {
	const counts = {};
	let failed = false;
	for (const [level, words] of Object.entries(RISK_KEYWORDS)) {
		const scan = await countMatches(cwd, words);
		counts[level] = scan.count;
		failed = failed || scan.failed;
	}
	return {
		counts,
		failed
	};
}
/** Detect the risk category of the project. */
async function detectRisk(cwd, evidence) {
	try {
		const { counts, failed } = await scanAllLevels(cwd);
		if (failed) {
			logger$1.warn("[ProjectProfile] Risk keyword scan failed, using the conservative fallback");
			return await detectRiskFallback(cwd);
		}
		evidence["riskKeywordCounts"] = counts;
		if ((counts["high"] ?? 0) > 0) return "high";
		if ((counts["medium"] ?? 0) > 0) return "medium";
		return "low";
	} catch (error) {
		logger$1.warn("[ProjectProfile] Risk detection failed", { error: String(error) });
		return await detectRiskFallback(cwd);
	}
}
// src/project-profile/deployment.ts
/**
* Deployment detection: cloud providers, serverless platforms, edge runtimes.
*/
const CLOUD_INDICATORS = {
	aws: /@aws-sdk|aws-sdk|aws-cdk|serverless-aws/i,
	gcp: /@google-cloud|gcp|firebase|gcloud/i,
	azure: /@azure|azure-sdk|azure-functions/i
};
const SERVERLESS_INDICATORS = {
	serverless: /serverless\.yml|serverless\.json|\.lambda\.ts/i,
	vercel: /vercel|next\.js/i,
	netlify: /netlify/i
};
const EDGE_INDICATORS = {
	cloudflare: /cloudflare|workers|@cloudflare\/kv/i,
	fastly: /fastly|compute@edge/i
};
const INFRASTRUCTURE_DIRECTORIES = [
	"infra",
	"terraform",
	"kubernetes",
	"k8s",
	"helm"
];
/** Return the first indicator whose pattern matches the haystack. */
function matchIndicator(indicators, haystack) {
	for (const [name, regex] of Object.entries(indicators)) if (regex.test(haystack)) return name;
}
/** Detect an on-prem setup from the docker compose file. */
async function isOnPrem(cwd) {
	try {
		const content = await promises.readFile(path.join(cwd, "docker-compose.yml"), "utf-8");
		return content.includes("host.docker.internal") || /192\.168|10\.|172\.(1[6-9]|2[0-9]|3[0-1])/.test(content);
	} catch {
		return false;
	}
}
/** Find an infrastructure directory that implies a cloud deployment. */
async function findInfrastructureDirectory(cwd) {
	for (const directory of INFRASTRUCTURE_DIRECTORIES) try {
		await promises.access(path.join(cwd, directory));
		return directory;
	} catch {
		continue;
	}
	return null;
}
/** Read the dependency and script signals of the package manifest. */
async function readManifestSignals(cwd) {
	const pkg = JSON.parse(await promises.readFile(path.join(cwd, "package.json"), "utf-8"));
	const deps = {
		...pkg.dependencies,
		...pkg.devDependencies
	};
	return {
		dependencies: Object.keys(deps).join(" ").toLowerCase(),
		scripts: JSON.stringify(pkg.scripts ?? {})
	};
}
/** Classify the cloud or serverless deployment from the manifest signals. */
function classifyPlatform(signals, evidence) {
	const cloud = matchIndicator(CLOUD_INDICATORS, signals.dependencies);
	if (cloud) {
		evidence["cloudProvider"] = cloud;
		return "cloud";
	}
	const serverless = matchIndicator(SERVERLESS_INDICATORS, `${signals.dependencies} ${signals.scripts}`);
	if (serverless) {
		evidence["serverlessPlatform"] = serverless;
		return "serverless";
	}
	return null;
}
/** Classify the deployment from the manifest signals. */
function classifyFromManifest(signals, evidence) {
	const platform = classifyPlatform(signals, evidence);
	if (platform) return platform;
	const edge = matchIndicator(EDGE_INDICATORS, signals.dependencies);
	if (edge) {
		evidence["edgePlatform"] = edge;
		return "edge";
	}
	return null;
}
/** Detect the deployment model of the project. */
async function detectDeployment(cwd, evidence) {
	try {
		const classified = classifyFromManifest(await readManifestSignals(cwd), evidence);
		if (classified) return classified;
		if (await isOnPrem(cwd)) return "on-prem";
		const infrastructureDirectory = await findInfrastructureDirectory(cwd);
		if (infrastructureDirectory) evidence["infrastructureDirectory"] = infrastructureDirectory;
		return "cloud";
	} catch (error) {
		logger$1.warn("[ProjectProfile] Deployment detection failed", { error: String(error) });
		return "cloud";
	}
}
// src/project-profile/team.ts
/**
* Team detection: git history, CODEOWNERS, pull request volume.
*/
const execAsync = promisify(exec);
/** Stdout budget for the shell counters below (see risk.ts). */
const KB = 1024;
const GREP_MAX_BUFFER = 32 * (KB * KB);
/** Team-size classification thresholds (author count, PR count, commits). */
const LARGE_ORG_AUTHOR_COUNT = 10;
const LARGE_ORG_PR_COUNT = 20;
const SOLO_AUTHOR_COUNT = 1;
const SOLO_COMMIT_COUNT = 100;
async function countWith(cwd, command) {
	const { stdout } = await execAsync(command, {
		cwd,
		maxBuffer: GREP_MAX_BUFFER
	});
	const parsed = parseInt(stdout.trim(), 10);
	return Number.isNaN(parsed) ? 0 : parsed;
}
/** Number of distinct authors in the last 30 days (at least one). */
function countAuthors(cwd) {
	return countWith(cwd, "git shortlog -sne --all --since=\"30 days ago\" 2>/dev/null | wc -l");
}
/** Number of commits in the last 30 days. */
function countCommits(cwd) {
	return countWith(cwd, "git log --oneline --since=\"30 days ago\" 2>/dev/null | wc -l");
}
/** Number of pull request branches, used as a proxy. */
function countPullRequests(cwd) {
	return countWith(cwd, "git branch -r 2>/dev/null | grep -E \"(origin/PR-|origin/pull/)\" | wc -l");
}
/** Whether the repository has a CODEOWNERS file. */
async function hasCodeowners(cwd) {
	try {
		await promises.access(path.join(cwd, "CODEOWNERS"), promises.constants.F_OK);
		return true;
	} catch {
		return false;
	}
}
/** Collect the team evidence. */
async function collectTeamEvidence(cwd, evidence) {
	const authorCount = Math.max(1, await countAuthors(cwd));
	const commitCount = await countCommits(cwd);
	const prCount = await countPullRequests(cwd);
	const codeowners = await hasCodeowners(cwd);
	evidence["authorCount30d"] = authorCount;
	evidence["commits30d"] = commitCount;
	evidence["prCountEstimate"] = prCount;
	evidence["hasCODEOWNERS"] = codeowners;
	return {
		authorCount,
		commitCount,
		prCount,
		codeowners
	};
}
/** Detect the team category of the project. */
async function detectTeam(cwd, evidence) {
	try {
		const team = await collectTeamEvidence(cwd, evidence);
		if (team.authorCount > LARGE_ORG_AUTHOR_COUNT || team.prCount > LARGE_ORG_PR_COUNT || team.codeowners) return "large-org";
		if (team.authorCount === SOLO_AUTHOR_COUNT && team.commitCount < SOLO_COMMIT_COUNT) return "solo";
		return "small";
	} catch (error) {
		logger$1.warn("[ProjectProfile] Team detection failed", { error: String(error) });
		return "small";
	}
}
// src/project-profile/detect.ts
/**
* Detection of the project profile that runs at startup.
*/
function markStage(stage) {
	bootMark(`detect${stage}`);
}
async function runDetector(name, fn) {
	markStage(name);
	return await fn();
}
/** Run every detector and collect the evidence. */
async function detectProjectProfile(cwd) {
	const evidence = {};
	markStage("Profile-start");
	const size = await runDetector("Size", () => detectSize(cwd, evidence));
	const risk = await runDetector("Risk", () => detectRisk(cwd, evidence));
	const deployment = await runDetector("Deployment", () => detectDeployment(cwd, evidence));
	const team = await runDetector("Team", () => detectTeam(cwd, evidence));
	markStage("Profile-end");
	return {
		size,
		risk,
		deployment,
		team,
		evidence
	};
}
// src/project-profile/quality-config.ts
/** The default thresholds of a medium risk project. */
function baseConfig() {
	return {
		maxFunctionLines: 20,
		maxComplexity: 10,
		minCoverage: .8,
		securityScanLevel: "high",
		requirePerformanceGates: true,
		requireComplianceMatrix: true,
		requiredPRReviews: 1,
		slaInitialReviewHours: 24
	};
}
/** Apply the size specific thresholds. */
function applySize(config, size) {
	if (size === "small") {
		config.maxFunctionLines = 25;
		config.minCoverage = .75;
		config.requirePerformanceGates = false;
		config.requireComplianceMatrix = false;
		return;
	}
	if (size === "large") {
		config.maxFunctionLines = 15;
		config.minCoverage = .85;
		config.securityScanLevel = "critical";
	}
}
/** Apply the risk specific thresholds. */
function applyRisk(config, risk) {
	if (risk === "high") {
		config.securityScanLevel = "critical";
		config.requireComplianceMatrix = true;
		config.slaInitialReviewHours = 4;
		return;
	}
	if (risk === "low") {
		config.securityScanLevel = "high";
		config.requireComplianceMatrix = false;
	}
}
/** Apply the team specific thresholds. */
function applyTeam(config, team) {
	if (team === "solo") {
		config.requiredPRReviews = 0;
		config.slaInitialReviewHours = 168;
		return;
	}
	if (team === "large-org") {
		config.requiredPRReviews = 2;
		config.slaInitialReviewHours = 4;
	}
}
/** Adapt the quality configuration to the detected profile. */
function adaptQualityConfig(profile) {
	const config = baseConfig();
	applySize(config, profile.size);
	applyRisk(config, profile.risk);
	applyTeam(config, profile.team);
	return config;
}
// src/project-profile/markdown.ts
/**
* Markdown report of the detected project profile.
*/
function toStringSafe(value) {
	return typeof value === "string" ? value : JSON.stringify(value);
}
/** Renders an evidence value for the report; missing values use the fallback. */
function evidenceText(value, fallback = "N/A") {
	if (value === void 0 || value === null) return fallback;
	if (typeof value === "object") return JSON.stringify(value);
	return toStringSafe(value);
}
/** Size section of the report. */
function sizeSection(profile) {
	const { evidence } = profile;
	return `## Size
- Category: **${profile.size.toUpperCase()}**
- Evidence:
  - LOC: ${evidenceText(evidence["loc"])}
  - Files: ${evidenceText(evidence["fileCount"])}
  - Tests: ${evidenceText(evidence["testCount"])}
  - Dependencies: ${evidenceText(evidence["dependencyCount"])}
`;
}
/** Risk section of the report. */
function riskSection(profile) {
	const counts = profile.evidence["riskKeywordCounts"] ?? {};
	const warning = profile.risk === "high" ? "- ⚠️ High-risk keywords detected – full compliance scanning enabled\n" : "";
	return `## Risk
- Category: **${profile.risk.toUpperCase()}**
- Evidence:
  - High-risk keywords: ${counts.high ?? 0}
  - Medium-risk keywords: ${counts.medium ?? 0}
  - Low-risk keywords: ${counts.low ?? 0}
${warning}`;
}
/** Deployment section of the report. */
function deploymentSection(profile) {
	const { deployment, evidence } = profile;
	const details = deployment === "cloud" ? `- Cloud provider: ${evidenceText(evidence["cloudProvider"], "detected")}\n` : deployment === "serverless" ? `- Platform: ${evidenceText(evidence["serverlessPlatform"], "detected")}\n` : deployment === "edge" ? `- Platform: ${evidenceText(evidence["edgePlatform"], "detected")}\n` : "";
	const cost = deployment === "cloud" ? "Required" : "Not applicable";
	return `## Deployment
- Category: **${deployment.toUpperCase()}**
${details}- Cost Optimization: ${cost}
`;
}
/** Team section of the report. */
function teamSection(profile) {
	const { team, evidence } = profile;
	const process = team === "solo" ? "Self-merge allowed" : team === "large-org" ? "2 reviews required" : "1 review required";
	return `## Team
- Category: **${team.toUpperCase()}**
- Evidence:
  - Authors (30d): ${evidenceText(evidence["authorCount30d"])}
  - Commits (30d): ${evidenceText(evidence["commits30d"])}
  - PR estimate: ${evidenceText(evidence["prCountEstimate"])}
  - CODEOWNERS: ${evidence["hasCODEOWNERS"] === true ? "Yes" : "No"}
- Process: ${process}
`;
}
/** Threshold table of the report. */
function thresholdsSection(profile) {
	const config = adaptQualityConfig(profile);
	const { size, risk, team } = profile;
	return `## Applied Thresholds

| Metric | Standard | Adjusted | Reason |
|--------|----------|----------|--------|
| Max Function Lines | 20 | ${config.maxFunctionLines} | ${size} size |
| Min Coverage | 80% | ${(config.minCoverage * 100).toFixed(0)}% | ${size} size |
| Complexity Limit | 10 | 10 | Default |
| Security Scan | HIGH | ${config.securityScanLevel.toUpperCase()} | ${risk} risk |
| Performance Gates | Required | ${config.requirePerformanceGates ? "Yes" : "No"} | ${risk} risk |
| Compliance Matrix | Full | ${config.requireComplianceMatrix ? "Yes" : "No"} | ${risk} risk |
| PR Reviews Required | 1 | ${config.requiredPRReviews} | ${team} team |
| SLA Initial Review | <24h | <${config.slaInitialReviewHours}h | ${team} team |
`;
}
/** Static part of the report. */
const REPORT_FOOTER = `## Manual Override

To override auto-detected profile, create \`docs/PROJECT_PROFILE_OVERRIDE.md\`:

\`\`\`yaml
size: large
risk: high
deployment: cloud
team: large-org
\`\`\`

Agent will use override values on next startup.

## Notes

- Profile auto-updates on agent startup (if evidence changes significantly)
- Adjustments applied to quality gates, testing pipeline, compliance scanning
- For questions, see GOAL.md §20.2 and docs/PROJECT_PROFILE.md
`;
/** Generate the markdown report of a profile. */
function generateMarkdown(profile) {
	return `# Project Profile

**Generated**: ${(/* @__PURE__ */ new Date()).toISOString()}
**Source**: Auto-detected at startup

${sizeSection(profile)}${riskSection(profile)}
${deploymentSection(profile)}
${teamSection(profile)}
${thresholdsSection(profile)}${REPORT_FOOTER}`;
}
// src/project-profile/write.ts
/**
* Persisting the detected profile to `docs/PROJECT_PROFILE.md`.
*/
/**
* True when the detectors produced no evidence at all — which is what happens
* when the shell they subprocess is unavailable (`spawn /bin/sh ENOENT` in a
* sandbox). Every category still falls back, so the profile looks complete while
* carrying no measurements.
*/
function hasNoEvidence(profile) {
	const evidence = profile.evidence;
	return evidence["loc"] === void 0 && evidence["fileCount"] === void 0 && evidence["testCount"] === void 0 && evidence["riskKeywordCounts"] === void 0;
}
/** Write the profile to `docs/PROJECT_PROFILE.md`. */
async function writeProjectProfile(profile) {
	if (hasNoEvidence(profile)) {
		logger$1.warn("Profile detection produced no evidence (shell unavailable?); keeping the previous docs/PROJECT_PROFILE.md");
		return;
	}
	const docsDir = path.resolve(process.cwd(), "docs");
	await promises.mkdir(docsDir, { recursive: true });
	const content = generateMarkdown(profile);
	await promises.writeFile(path.join(docsDir, "PROJECT_PROFILE.md"), content, "utf-8");
	logger$1.info("Profile written to docs/PROJECT_PROFILE.md");
}
// src/runtime/factory.ts
/**
* Runtime factory for taucode.
*
* Builds a `CreateAgentSessionRuntimeFactory` used by `createAgentSessionRuntime`
* from `@earendil-works/pi-coding-agent`.
*
* Extracted from `src/main.ts` into `src/runtime/` so all runtime-related
* code lives in one place.
*/
/**
* Detect the project profile and record it (never fatal).
*
* The profile drives the quality thresholds the codebase capabilities apply, so
* a project that cannot be classified falls back to the medium defaults rather
* than aborting startup.
*/
async function detectAndWriteProfile(cwd) {
	try {
		const profile = await detectProjectProfile(cwd);
		await writeProjectProfile(profile);
		bootMark("after-writeProjectProfile");
		logger$1.info("Project profile detected", {
			size: profile.size,
			risk: profile.risk,
			deployment: profile.deployment,
			team: profile.team
		});
	} catch (err) {
		logger$1.warn("Project profile detection failed", { error: String(err) });
	}
}
/** The options of the SDK service creation. */
function buildServicesOptions(cwd, agentDir, addonExtensions) {
	const options = {
		cwd,
		resourceLoaderOptions: {
			promptsOverride: () => ({
				prompts: [defaultAssistantPrompt],
				diagnostics: []
			}),
			extensionFactories: [...addonExtensions]
		}
	};
	if (agentDir !== void 0) options.agentDir = agentDir;
	return options;
}
/** The options of the SDK session creation. */
function buildSessionOptions(services, sessionManager, sessionStartEvent, tools) {
	const options = {
		services,
		sessionManager
	};
	if (sessionStartEvent !== void 0) options.sessionStartEvent = sessionStartEvent;
	if (tools !== void 0) options.customTools = tools;
	return options;
}
/** Assemble the runtime result of the factory. */
function assembleRuntime(result, services) {
	if (result?.session === void 0) throw new Error("createAgentSessionFromServices returned invalid result (missing session)");
	return buildRuntimeResult(result, services);
}
function buildRuntimeResult(result, services) {
	const diagnostics = services.diagnostics;
	return {
		session: result.session,
		services,
		extensionsResult: result.extensionsResult,
		diagnostics,
		...result.modelFallbackMessage !== void 0 ? { modelFallbackMessage: result.modelFallbackMessage } : {}
	};
}
async function loadAddons(cwd) {
	const { registerAllAddon } = await import("./src-CJcUYi3N.mjs");
	return registerAllAddon(cwd);
}
async function detectProfileAndBoot(cwd) {
	await detectAndWriteProfile(cwd);
	bootMark("after-detectAndWriteProfile");
}
async function createServicesFromAddons(cwd, agentDir, addonExtensions) {
	const servicesOptions = buildServicesOptions(cwd, agentDir, addonExtensions);
	return await createAgentSessionServices(servicesOptions);
}
async function buildRuntimeFromOptions(options) {
	const { cwd, agentDir, sessionManager, sessionStartEvent } = options;
	bootMark("factory-start");
	await detectProfileAndBoot(cwd);
	const { tools, extensions: addonExtensions } = await loadAddons(cwd);
	bootMark("after-import-index");
	bootMark("after-registerAllAddon");
	const services = await createServicesFromAddons(cwd, agentDir, addonExtensions);
	bootMark("after-createAgentSessionServices");
	const sessionOptions = buildSessionOptions(services, sessionManager, sessionStartEvent, tools);
	const result = await createAgentSessionFromServices$1(sessionOptions);
	bootMark("after-createAgentSessionFromServices");
	return {
		result,
		services
	};
}
function createRuntimeFactory() {
	return async (options) => {
		const { result, services } = await buildRuntimeFromOptions(options);
		return assembleRuntime(result, services);
	};
}
// src/runtime/lifecycle.ts
/**
* Runtime lifecycle for taucode.
*
* Entry point used by `main.ts` to bootstrap the `AgentSessionRuntime`
* from `@earendil-works/pi-coding-agent` and register it in the global context.
*/
/**
* Tạo runtime cho CLI, tôn trọng session được yêu cầu resume.
*/
async function createRuntime(options = {}) {
	bootMark("createRuntime-start");
	const cwd = options.cwd ?? process.cwd();
	const sessionManager = createSessionManager(cwd, options);
	bootMark("createRuntime-after-sessionManager");
	const runtime = await createAgentSessionRuntime(createRuntimeFactory(), {
		cwd,
		agentDir: getAgentDir(),
		sessionManager
	});
	bootMark("createRuntime-after-createAgentSessionRuntime");
	setCurrentRuntime(runtime);
	bootMark("createRuntime-end");
	return runtime;
}
function createSessionManager(cwd, options) {
	if (options.sessionFile) return SessionManager.open(options.sessionFile);
	if (options.resume) return SessionManager.continueRecent(cwd);
	return SessionManager.create(cwd);
}
// src/main.ts
/**
* Agent entry point.
*
* Bootstraps the AgentSessionRuntime via `src/runtime/` and starts the
* InteractiveMode TUI. All runtime-related logic lives in `src/runtime/`.
*
* `InteractiveMode` from `@earendil-works/pi-coding-agent` requires the real
* `AgentSessionRuntime`, so we pass it directly.
*/
const logger = createLogger("main");
/**
* Khởi động agent với cwd tùy chọn
*/
async function main(cwd = process.cwd()) {
	bootMark("main-start");
	const correlationId = getRunId();
	logger.info("Agent starting", {
		cwd,
		correlationId
	});
	const runtime = await createRuntime({ cwd });
	bootMark("main-after-createRuntime");
	bootMark("main-before-interactiveMode");
	await new InteractiveMode(runtime, {}).run();
	bootMark("main-after-interactiveMode-run");
	logger.info("Agent stopped", { correlationId });
}
export { createRuntime, main };
