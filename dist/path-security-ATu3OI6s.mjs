import { basename, dirname, resolve, sep } from "path";
import { realpathSync } from "fs";
// src/extensions/tools/utils/path-security.ts
/**
* Path Security Utilities
*
* Prevents path traversal attacks by ensuring all file operations
* stay within the allowed working directory.
*/
/**
* Normalizes and validates that a user-provided path resolves within the cwd.
*
* @param cwd - The current working directory (base allowed path)
* @param userPath - User-provided file path (relative or absolute)
* @returns The resolved absolute path (guaranteed within cwd)
* @throws Error if path resolves outside cwd or attempts traversal
*/
function validateUserPath(userPath) {
	if (!userPath || typeof userPath !== "string") throw new Error("Invalid path: must be a non-empty string");
}
function resolveAbsolutePath(cwd, userPath) {
	const absoluteCwd = resolve(cwd);
	try {
		return resolve(absoluteCwd, userPath);
	} catch {
		throw new Error(`Invalid path: ${userPath}`);
	}
}
function resolveRealCwd(absoluteCwd) {
	try {
		return realpathSync(absoluteCwd);
	} catch {
		return absoluteCwd;
	}
}
function resolveRealPath(absolutePath) {
	try {
		return realpathSync(absolutePath);
	} catch {}
	try {
		const parentDir = dirname(absolutePath);
		const realParent = realpathSync(parentDir);
		return resolve(realParent, basename(absolutePath));
	} catch {}
	return absolutePath;
}
function normalizePathWithSep(p) {
	return p.endsWith(sep) ? p : p + sep;
}
function isPathWithinCwd(realPath, realCwd, userPath) {
	const normalizedCwd = normalizePathWithSep(realCwd);
	if (!normalizePathWithSep(realPath).startsWith(normalizedCwd)) throw new Error(`Access denied: path '${userPath}' is outside working directory`);
}
function checkParentDirectoryRefs(realPath, userPath) {
	const pathSegments = realPath.split(sep);
	for (const segment of pathSegments) if (segment === "..") throw new Error(`Access denied: path '${userPath}' contains parent directory reference`);
}
function resolveSecurePath(cwd, userPath) {
	validateUserPath(userPath);
	const absoluteCwd = resolve(cwd);
	const absolutePath = resolveAbsolutePath(cwd, userPath);
	const realCwd = resolveRealCwd(absoluteCwd);
	const realPath = resolveRealPath(absolutePath);
	isPathWithinCwd(realPath, realCwd, userPath);
	checkParentDirectoryRefs(realPath, userPath);
	return absolutePath;
}
/**
* Validates an array of file paths all within cwd.
*
* @param cwd - Current working directory
* @param paths - Array of user-provided paths
* @returns Array of resolved absolute paths
*/
function resolveSecurePaths(cwd, paths) {
	return paths.map((p) => resolveSecurePath(cwd, p));
}
export { resolveSecurePaths as n, resolveSecurePath as t };
