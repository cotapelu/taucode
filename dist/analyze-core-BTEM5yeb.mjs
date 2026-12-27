import { G as _Object_, y as String } from "./script-Dbj0kW9v.mjs";
import "./build-DJtVkVyB.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/analyze-core.ts
/**
* codebase.analyze core types and schema.
*
* Extracted from analyze.ts (359 lines) to satisfy quality gate
* (max-lines: 300, max-lines-per-function: 20).
*/
const schema = _Object_({ file: String({ description: "File path to analyze (relative to cwd)" }) }, {
	required: ["file"],
	additionalProperties: false
});
const GROUP_STAR_TOKEN = 1;
const GROUP_STAR_ALIAS = 2;
const GROUP_NAMED_GROUP = 3;
const GROUP_DEFAULT_IMPORT = 4;
const GROUP_MODULE_SPECIFIER = 5;
function isCodeExtension(ext) {
	return [
		"ts",
		"tsx",
		"js",
		"jsx",
		"json"
	].includes(ext);
}
const IMPORT_DECL_REGEX = /^\s*import\s+(?:(\*)\s*as\s+(\w+)|({[\s\S]*?})|(\w+))\s*from\s*['"]([^'"]+)['"];?/;
const EXPORT_DECL_REGEX = /^\s*export\s+(?:(\*)\s*from\s*['"][^'"]+['"];?|({[\s\S]*?})|(\w+)(\s+as\s+(\w+))?|default\s+(\w+))/;
const FUNCTION_DECL_REGEX = /^\s*(?:async\s+)?function\s+(\w+)\s*\(/;
const CLASS_DECL_REGEX = /^\s*class\s+(\w+)/;
const INTERFACE_DECL_REGEX = /^\s*interface\s+(\w+)/;
const TYPE_DECL_REGEX = /^\s*type\s+(\w+)\s*=/;
const VAR_DECL_REGEX = /^\s*(?:const|let)\s+(\w+)\s*[=;]/;
const ENUM_DECL_REGEX = /^\s*enum\s+(\w+)/;
export { GROUP_DEFAULT_IMPORT as a, GROUP_STAR_ALIAS as c, INTERFACE_DECL_REGEX as d, TYPE_DECL_REGEX as f, schema as h, FUNCTION_DECL_REGEX as i, GROUP_STAR_TOKEN as l, isCodeExtension as m, ENUM_DECL_REGEX as n, GROUP_MODULE_SPECIFIER as o, VAR_DECL_REGEX as p, EXPORT_DECL_REGEX as r, GROUP_NAMED_GROUP as s, CLASS_DECL_REGEX as t, IMPORT_DECL_REGEX as u };
