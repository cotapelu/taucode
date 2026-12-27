import { G as _Object_, y as String } from "./script-Dbj0kW9v.mjs";
import "./build-DJtVkVyB.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/complexity-core.ts
/**
* codebase.complexity core types, schema, and constants.
*
* Extracted from complexity.ts (335 lines) to satisfy quality gate
* (max-lines: 300).
*/
const schema = _Object_({ file: String({ description: "File path to analyze (relative to cwd)" }) });
const HALSTEAD_BUGS_DIVISOR = 3e3;
const BUGS_DECIMAL_PLACES = 3;
const VOLUME_DECIMAL_PLACES = 0;
const MI_BASE = 171;
const MI_LOG_VOLUME_COEF = 5.2;
const MI_CYCLOMATIC_COEF = .23;
const MI_LOC_COEF = 16.2;
const MI_MIN = 0;
const MI_MAX = 100;
const COMPLEXITY_LOW = 10;
const COMPLEXITY_MODERATE = 20;
const COMPLEXITY_HIGH = 50;
const MI_EXCELLENT = 85;
const MI_GOOD = 65;
const MI_FAIR = 40;
const HALSTEAD_OPERATORS = [
	"=",
	"==",
	"===",
	"!=",
	"!==",
	"<",
	">",
	"<=",
	">=",
	"+",
	"-",
	"*",
	"/",
	"%",
	"&",
	"|",
	"^",
	"&&",
	"||",
	"!",
	"??",
	"?:",
	"=>",
	"...",
	"++",
	"--",
	"<<",
	">>",
	">>>"
];
const HALSTEAD_KEYWORDS = [
	"if",
	"else",
	"switch",
	"case",
	"default",
	"for",
	"while",
	"do",
	"break",
	"continue",
	"return",
	"throw",
	"try",
	"catch",
	"finally",
	"function",
	"class",
	"var",
	"let",
	"const",
	"new",
	"this",
	"super",
	"typeof",
	"instanceof",
	"void",
	"delete",
	"in",
	"of",
	"as",
	"from",
	"export",
	"import",
	"default",
	"extends",
	"implements",
	"interface",
	"type",
	"enum",
	"public",
	"private",
	"protected",
	"static",
	"readonly",
	"abstract",
	"async",
	"await"
];
export { VOLUME_DECIMAL_PLACES as _, HALSTEAD_BUGS_DIVISOR as a, MI_BASE as c, MI_FAIR as d, MI_GOOD as f, MI_MIN as g, MI_MAX as h, COMPLEXITY_MODERATE as i, MI_CYCLOMATIC_COEF as l, MI_LOG_VOLUME_COEF as m, COMPLEXITY_HIGH as n, HALSTEAD_KEYWORDS as o, MI_LOC_COEF as p, COMPLEXITY_LOW as r, HALSTEAD_OPERATORS as s, BUGS_DECIMAL_PLACES as t, MI_EXCELLENT as u, schema as v };
