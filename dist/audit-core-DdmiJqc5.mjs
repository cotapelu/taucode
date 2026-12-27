import { G as _Object_, M as Boolean } from "./script-Dbj0kW9v.mjs";
import "./build-DJtVkVyB.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/audit-core.ts
/**
* system.audit core types, schema, and constants.
*
* Extracted from audit.ts (403 lines) to satisfy quality gate
* (max-lines: 300, max-lines-per-function: 20).
*/
const schema = _Object_({ includeTests: Boolean({ description: "Generate test cases for each finding (default true)" }) }, { additionalProperties: false });
const PERCENT_BASE = 100;
const AUDIT_REPORT_DIVIDER_LENGTH = 50;
const HEADER_DIVIDER_LENGTH = 50;
const AUDIT_TIMEOUT_MS = 3e4;
const HIGH_RISK_THRESHOLD = 3;
const CHECKLIST_PASS_SCORE = 90;
const FIX_TIME_MAP = {
	P0: 5,
	P1: 3,
	P2: 1,
	P3: .5
};
const SOURCE_EXTS = [
	".ts",
	".tsx",
	".js",
	".jsx"
];
const EXCLUDE_DIRS = /* @__PURE__ */ new Set([
	"node_modules",
	"dist",
	"coverage",
	"llm-context",
	"__tests__",
	"__mocks__",
	"__fixtures__"
]);
const EXCLUDE_EXTS = [
	".test.ts",
	".spec.ts",
	".d.ts",
	".test.js",
	".spec.js",
	".d.js"
];
export { EXCLUDE_EXTS as a, HIGH_RISK_THRESHOLD as c, schema as d, EXCLUDE_DIRS as i, PERCENT_BASE as l, AUDIT_TIMEOUT_MS as n, FIX_TIME_MAP as o, CHECKLIST_PASS_SCORE as r, HEADER_DIVIDER_LENGTH as s, AUDIT_REPORT_DIVIDER_LENGTH as t, SOURCE_EXTS as u };
