import { c as isDuplicationNoiseFile } from "./gate-discovery-COyIeevJ.mjs";
import { join } from "path";
import { promises } from "fs";
// src/extensions/capability-system/plugins/codebase/capabilities/gate-secrets.ts
/**
* Quality Gate secrets scanning logic.
*
* Extracted from quality_gate.ts to satisfy quality gate (max-lines: 300).
*/
const SECRET_ENTROPY_THRESHOLD = 3.5;
/** Patterns that indicate hardcoded secrets (provider-specific, low false-positive). */
const SECRET_PATTERNS = [
	/(?:access|secret)_?(?:key|id)\s*[:=]\s*['"`](?:AKIA|A3T|AGPA|AIDA|AIPA|AKIA|ANPA|ANVA|AROA|ASIA|ATPA|AVPA)[0-9A-Z]{16}['"`]/i,
	/ghp_[0-9a-zA-Z]{36}/,
	/(?:stripe|sk)_(?:live|test)_[0-9a-zA-Z]{24}/,
	/xox[baprs]-[0-9a-zA-Z-]{10,}/,
	/(?:api[_-]?key|token|secret|password|passwd)\s*[:=]\s*['"`][^'"`]{32,}['"`]/i,
	/(?:secret|private)\s*[:=]\s*['"`][^'"`]{20,}['"`]/i
];
/** Quoted values assigned to credential-named identifiers, for entropy checks. */
const SECRET_CONTEXT_REGEX = /(?:key|token|secret|password|passwd|credential)\s*[:=]\s*['"`]([^'"`]{16,})['"`]/gi;
/** Shannon entropy of a string — high values indicate a real secret. */
function shannonEntropy(str) {
	const freq = {};
	for (const c of str) freq[c] = (freq[c] ?? 0) + 1;
	const len = str.length;
	let entropy = 0;
	for (const count of Object.values(freq)) {
		const p = count / len;
		entropy -= p * Math.log2(p);
	}
	return entropy;
}
/** A file whose content matches a hardcoded-secret pattern. */
function findSecretFile(content) {
	if (SECRET_PATTERNS.some((regex) => regex.test(content))) return "pattern";
	let match;
	while ((match = SECRET_CONTEXT_REGEX.exec(content)) !== null) if (shannonEntropy(match[1] ?? "") > SECRET_ENTROPY_THRESHOLD) return "entropy";
	return null;
}
/** Compute secrets score across files. */
async function computeSecretsScore(cwd, files) {
	for (const relPath of files) {
		if (isDuplicationNoiseFile(relPath)) continue;
		const finding = await scanFileSecrets(cwd, relPath);
		if (finding !== null) return finding;
	}
	return {
		score: 10,
		max: 10,
		details: "No hardcoded secrets detected"
	};
}
async function scanFileSecrets(cwd, relPath) {
	try {
		const finding = findSecretFile(await promises.readFile(join(cwd, relPath), "utf-8"));
		if (finding === "pattern") return {
			score: 0,
			max: 10,
			details: `Potential secret pattern found in ${relPath}`
		};
		if (finding === "entropy") return {
			score: 0,
			max: 10,
			details: `High-entropy secret-like string found in ${relPath}`
		};
	} catch {}
	return null;
}
export { shannonEntropy as a, findSecretFile as i, SECRET_PATTERNS as n, computeSecretsScore as r, SECRET_CONTEXT_REGEX as t };
