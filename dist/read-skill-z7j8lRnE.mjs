import { G as _Object_, q as Optional, y as String$1 } from "./script-Dbj0kW9v.mjs";
import "./build-DJtVkVyB.mjs";
import { t as getSkillsDir } from "./skills-dir-CrVjPAWA.mjs";
import * as path from "path";
import * as fs from "fs/promises";
// src/extensions/tools/skill-reader/read-skill.ts
function toStringSafe(value) {
	return typeof value === "string" ? value : JSON.stringify(value);
}
/**
* Schema for read_skill command
*/
const schema = _Object_({ skill: Optional(String$1({ description: "Skill name to retrieve (without .md). If omitted, lists all available skills." })) });
function validateSkillName(skill) {
	if (typeof skill === "string" && !/^[a-zA-Z0-9_-]+$/.test(skill)) return {
		stdout: "",
		stderr: `Invalid skill name: ${skill}. Only alphanumeric, hyphen, and underscore allowed.`,
		code: 1
	};
	if (skill !== void 0 && skill !== null && typeof skill !== "string") return {
		stdout: "",
		stderr: `Invalid skill name: ${toStringSafe(skill)}. Only alphanumeric, hyphen, and underscore allowed.`,
		code: 1
	};
	return null;
}
async function checkSkillsDir(skillsDir) {
	try {
		if (!(await fs.stat(skillsDir)).isDirectory()) return {
			stdout: "",
			stderr: `Skills directory not found: ${skillsDir}`,
			code: 1
		};
		return null;
	} catch (e) {
		return {
			stdout: "",
			stderr: `Cannot access skills directory: ${skillsDir} (${e instanceof Error ? e.message : String(e)})`,
			code: 1
		};
	}
}
function buildSkillMap(skillsDir, mdFiles) {
	const skillMap = /* @__PURE__ */ new Map();
	for (const file of mdFiles) {
		const name = path.basename(file, ".md");
		skillMap.set(name, path.join(skillsDir, file));
	}
	return skillMap;
}
function listSkills(skillMap, skillsDir) {
	return {
		stdout: [
			`Available skills (${skillMap.size}) in ${skillsDir}:`,
			...Array.from(skillMap.keys()).sort().map((s) => `  • ${s}`),
			"",
			`To view a skill: skill_loader({ command:'load_skill', args:{ skill:'<name>' } })`
		].join("\n"),
		stderr: "",
		code: 0
	};
}
async function tryResourceLoader(skill, ctx) {
	const resourceLoader = ctx?.session?.services?.resourceLoader;
	if (resourceLoader && typeof resourceLoader.loadSkill === "function") try {
		return {
			stdout: (await resourceLoader.loadSkill(skill)).content,
			stderr: "",
			code: 0
		};
	} catch {}
	return null;
}
function skillNotFoundError(skill, skillMap) {
	return {
		stdout: "",
		stderr: `Skill '${skill}' not found. Available: ${Array.from(skillMap.keys()).join(", ")}`,
		code: 1
	};
}
async function readSkillFile(filePath) {
	try {
		return {
			stdout: await fs.readFile(filePath, "utf-8"),
			stderr: "",
			code: 0
		};
	} catch (error) {
		return {
			stdout: "",
			stderr: `load_skill error: ${error instanceof Error ? error.message : String(error)}`,
			code: 1
		};
	}
}
/** The name → path map for every .md in the skills directory. */
async function loadSkillMap(skillsDir) {
	return buildSkillMap(skillsDir, (await fs.readdir(skillsDir)).filter((f) => f.endsWith(".md")));
}
/** The named skill's content: from disk, else the SDK loader, else not-found. */
async function resolveSkillContent(skill, skillMap, ctx) {
	const filePath = skillMap.get(skill);
	if (filePath !== void 0) return await readSkillFile(filePath);
	const resourceResult = await tryResourceLoader(skill, ctx);
	if (resourceResult) return resourceResult;
	return skillNotFoundError(skill, skillMap);
}
async function executeLoadSkill(args, _cwd, _signal, _ctx) {
	const skill = args?.skill;
	const validation = validateSkillName(skill);
	if (validation) return validation;
	const skillsDir = getSkillsDir();
	const dirError = await checkSkillsDir(skillsDir);
	if (dirError) return dirError;
	return await loadSkillFromMap(skillsDir, skill ?? "", _ctx);
}
async function loadSkillFromMap(skillsDir, skill, _ctx) {
	try {
		const skillMap = await loadSkillMap(skillsDir);
		if (skillMap.size === 0) return emptySkillResult(skillsDir);
		if (!skill) return listSkills(skillMap, skillsDir);
		return await resolveSkillContent(skill, skillMap, _ctx);
	} catch (error) {
		return buildLoadSkillError(error instanceof Error ? error.message : String(error));
	}
}
function emptySkillResult(skillsDir) {
	return {
		stdout: `No skill templates found in ${skillsDir}`,
		stderr: "",
		code: 0
	};
}
function buildLoadSkillError(message) {
	return {
		stdout: "",
		stderr: `load_skill error: ${message}`,
		code: 1
	};
}
var read_skill_default = {
	schema,
	executeLoadSkill
};
export { read_skill_default as default, executeLoadSkill, getSkillsDir, loadSkillFromMap, schema, validateSkillName };
