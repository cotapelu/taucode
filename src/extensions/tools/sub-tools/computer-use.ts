#!/usr/bin/env node

/**
 * File System Operations
 * Convenience wrappers for common file operations.
 *
 * These provide typed schemas and cleaner error handling vs raw bash.
 * For general command execution, use the built-in 'bash' tool.
 */

import type { CapabilityContext } from "../../capability-system/types.js";
import type { AgentToolResult } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";

// ============================================================================
// Schemas
// ============================================================================

export const lsSchema = Type.Object({
  path: Type.Optional(Type.String()),
  recursive: Type.Optional(Type.Boolean()),
  all: Type.Optional(Type.Boolean()), // Show hidden files (-la)
});

export const findSchema = Type.Object({
  path: Type.Optional(Type.String()),
  pattern: Type.String({ description: "Glob pattern (e.g., '*.ts', '**/*.js')" }),
  maxDepth: Type.Optional(Type.Number()),
});

export const grepSchema = Type.Object({
  pattern: Type.String({ description: "Search pattern (regex)" }),
  path: Type.Optional(Type.String()),
  include: Type.Optional(Type.String()), // File glob (--include)
  exclude: Type.Optional(Type.String()), // File/dir to exclude (--exclude)
  ignoreCase: Type.Optional(Type.Boolean()),
});

export const readSchema = Type.Object({
  path: Type.String({ description: "File path to read" }),
  offset: Type.Optional(Type.Number()), // Skip first N lines (1-indexed)
  limit: Type.Optional(Type.Number()),  // Read only N lines
});

// ============================================================================
// Executors
// ============================================================================

/**
 * List directory contents (ls)
 */
/**
 * The `ls` flags for one call: `-la` for all, `-lR` for recursive, else `-l`.
 * An explicit path is passed after `--` so a leading '-' in it can never be
 * parsed as an option (§9.15; probed: `ls -l -- '-dashdir'` works).
 */
function lsFlags(all: boolean, recursive: boolean, path?: string): string[] {
  if (all) return ['-la'];
  if (recursive) return ['-lR'];
  return path !== undefined ? ['-l', '--', path] : ['-l'];
}

/** Spawn options for a capability exec: caller cwd + optional abort signal. */
function buildExecOpts(cwd: string, signal?: AbortSignal): { cwd: string; signal?: AbortSignal } {
  const execOpts: { cwd: string; signal?: AbortSignal } = { cwd };
  if (signal !== undefined) execOpts.signal = signal;
  return execOpts;
}

/** Standard error result for an executor failure (no details payload). */
function buildErrorResult(message: string): { content: [{ type: "text"; text: string }]; details: undefined; isError: true } {
  return { content: [{ type: "text", text: message }], details: undefined, isError: true } as const;
}

/** Error text from an unknown thrown value. */
function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function buildLsResult(result: { code: number; stdout: string; stderr: string; killed?: boolean }, targetPath: string): { content: [{ type: "text"; text: string }]; details: { exitCode: number; killed: boolean | undefined; path: string }; isError: boolean } {
  return {
    content: [{ type: "text", text: result.stdout || result.stderr }],
    details: { exitCode: result.code, killed: result.killed, path: targetPath },
    isError: result.code !== 0,
  };
}

export async function executeLs(
  args: Record<string, unknown>,
  cwd: string,
  signal?: AbortSignal,
  ctx?: CapabilityContext,
): Promise<AgentToolResult<unknown>> {
  const { path, recursive = false, all = false } = args as { path?: string; recursive?: boolean; all?: boolean };
  try {
    // The spawn cwd is the CALLER's cwd, not the target: the path travels as a
    // command argument, and setting cwd to it too double-resolved relative
    // paths (`ls -l src` inside `src` → "cannot access 'src'" — probed, fixed
    // Cycle 90). Absolute paths ignore cwd either way; all/recursive modes
    // pass no path argument and list the caller cwd, as before.
    if (!ctx) throw new Error('Context not available');
    const result = await ctx.exec("ls", lsFlags(all, recursive, path), buildExecOpts(cwd, signal));
    return buildLsResult(result, path ?? cwd);
  } catch (error: unknown) {
    return buildErrorResult(`ls error: ${errorText(error)}`);
  }
}

/**
 * Characters that must never appear in a `find -name` pattern.
 *
 * The sequence separators and substitutions that compose a shell command — `;`,
 * `|`, `&`, backticks, `$(...)`, redirections, `{...}` groups, `!` history
 * expansion, `(...)` subshells, plus quoting and backslash escapes and any
 * newline. A `find` pattern is a glob over a filename, so a value carrying any
 * of these means the caller is smuggling a command rather than naming a file,
 * and the request is refused outright.
 *
 * The quoting, backslash and line-break entries are stricter than the earlier
 * regex-only set: they are useless in a glob and are the classic ways to break
 * out of a quoted context downstream, so they are refused too.
 *
 * Kept as an explicit set rather than a regex because a character class that
 * contains both `[` and `]` cannot be written unambiguously without escapes:
 * dropping the `]` escape (as the `no-useless-escape` autofix suggests) yields
 * `[]`, where `]` closes the class and the validator silently stops matching
 * anything.
 */
const FIND_PATTERN_FORBIDDEN_CHARS = ";|&`$<>!(){}[]'\"\n\r\\";

/** True when `pattern` carries a character that belongs to a command, not a glob. */
function hasShellMetacharacter(pattern: string): boolean {
  for (const char of FIND_PATTERN_FORBIDDEN_CHARS) {
    if (pattern.includes(char)) return true;
  }
  return false;
}

/**
 * Find files by pattern (find)
 */
/** The `find` argument list: root, optional depth cap, then the name pattern. */
function buildFindArgs(path: string, pattern: string, maxDepth?: number): string[] {
  const findArgs: string[] = [path];
  if (maxDepth !== undefined && maxDepth !== 0) findArgs.push("-maxdepth", String(maxDepth));
  findArgs.push("-name", pattern);
  return findArgs;
}

export async function executeFind(
  args: Record<string, unknown>,
  cwd: string,
  signal?: AbortSignal,
  ctx?: CapabilityContext,
): Promise<AgentToolResult<unknown>> {
  const { pattern, path = cwd, maxDepth } = args as { pattern: string; path?: string; maxDepth?: number };
  const invalid = findRequestError(pattern, path);
  if (invalid) return buildErrorResult(invalid);
  try {
    if (!ctx) throw new Error('Context not available');
    const result = await ctx.exec("find", buildFindArgs(path, pattern, maxDepth), buildExecOpts(cwd, signal));
    return buildFindResult(result, pattern, path);
  } catch (error: unknown) {
    return buildErrorResult(`find error: ${errorText(error)}`);
  }
}

/**
 * Fail-closed request validation for find (§9.15). Returns an error message
 * when the request is refused, or null when it is safe to execute.
 */
function findRequestError(pattern: string, path: string): string | null {
  if (pattern.length === 0 || hasShellMetacharacter(pattern)) {
    return `invalid pattern (contains shell metacharacters)`;
  }
  // find's `--` does NOT protect a leading-dash PATH (GNU find quirk, probed
  // Cycle 90: `find -- '-dashdir' …` → "unknown predicate"), so such paths are
  // refused outright — they would be parsed as options (§9.15 fail-closed).
  if (path.startsWith('-')) {
    return 'invalid path (leading "-" is parsed as a find option; use an absolute or ./-prefixed path, or the bash tool)';
  }
  return null;
}

function buildFindResult(result: { code: number; stdout: string; stderr: string; killed?: boolean }, pattern: string, path: string): { content: [{ type: "text"; text: string }]; details: { exitCode: number; killed: boolean | undefined; pattern: string; path: string }; isError: boolean } {
  return {
    content: [{ type: "text", text: result.stdout || result.stderr }],
    details: { exitCode: result.code, killed: result.killed, pattern, path },
    isError: result.code !== 0,
  } as const;
}

/** The grep argument list for a search (recursive, with the optional filters). */
function buildGrepArgs(options: { pattern: string; include?: string; exclude?: string; ignoreCase?: boolean }): string[] {
  const grepArgs: string[] = [];
  if (options.ignoreCase === true) grepArgs.push("-i");
  if (options.include !== undefined && options.include !== "") grepArgs.push("--include", options.include);
  if (options.exclude !== undefined && options.exclude !== "") grepArgs.push("--exclude", options.exclude);
  grepArgs.push("-r"); // recursive
  // `--` before the pattern: a leading '-' in it must be the pattern, never an
  // option (§9.15; probed: `grep -r -- '-foo'` matches literal '-foo').
  grepArgs.push("--", options.pattern);
  return grepArgs;
}

/** One grep call's parameters, read from the raw tool arguments. */
function readGrepParams(args: Record<string, unknown>, cwd: string): {
  pattern: string; path: string; include?: string; exclude?: string; ignoreCase: boolean
} {
  const { pattern, path = cwd, include, exclude, ignoreCase = false } = args as {
    pattern: string; path?: string; include?: string; exclude?: string; ignoreCase?: boolean;
  };
  const result: { pattern: string; path: string; include?: string; exclude?: string; ignoreCase: boolean } = { pattern, path: path || cwd, ignoreCase };
  if (include !== undefined) result.include = include;
  if (exclude !== undefined) result.exclude = exclude;
  return result;
}

/**
 * Search file contents (grep)
 */
export async function executeGrep(
  args: Record<string, unknown>,
  cwd: string,
  signal?: AbortSignal,
  ctx?: CapabilityContext,
): Promise<AgentToolResult<unknown>> {
  try {
    return await runGrep(args, cwd, signal, ctx);
  } catch (error: unknown) {
    return { content: [{ type: 'text', text: `grep error: ${error instanceof Error ? error.message : String(error)}` }], details: undefined, isError: true } as const;
  }
}

async function runGrep(
  args: Record<string, unknown>,
  cwd: string,
  signal?: AbortSignal,
  ctx?: CapabilityContext,
): Promise<AgentToolResult<unknown>> {
  const { pattern, path, include, exclude, ignoreCase } = readGrepParams(args, cwd);
  const execOpts: { cwd: string; signal?: AbortSignal } = { cwd: path };
  if (signal !== undefined) execOpts.signal = signal;
  if (!ctx) throw new Error('Context not available');
  const grepOpts: { pattern: string; include?: string; exclude?: string; ignoreCase: boolean } = { pattern, ignoreCase };
  if (include !== undefined) grepOpts.include = include;
  if (exclude !== undefined) grepOpts.exclude = exclude;
  const result = await ctx.exec("grep", buildGrepArgs(grepOpts), execOpts);
  return {
    content: [{ type: "text", text: result.stdout || result.stderr }],
    details: { exitCode: result.code, killed: result.killed, pattern, path },
    isError: result.code !== 0,
  } as const;
}

/**
 * Read file contents with optional offset/limit
 */
/** The `cat` pipeline for one read: escaped path, then tail/head for offset+limit. */
function buildReadCommand(path: string, offset?: unknown, limit?: unknown): string {
  // Escape single quotes in path to prevent command injection
  const safePath = path.replace(/'/g, "'\\''");
  let cmd = `cat '${safePath}'`;
  const lineNumber = toPositiveInteger(offset);
  if (lineNumber !== undefined) cmd += ` | tail -n +${lineNumber}`;
  const lineCount = toPositiveInteger(limit);
  if (lineCount !== undefined) cmd += ` | head -n ${lineCount}`;
  return cmd;
}

export async function executeRead(
  args: Record<string, unknown>,
  cwd: string,
  signal?: AbortSignal,
  ctx?: CapabilityContext,
): Promise<AgentToolResult<unknown>> {
  try {
    const { path, offset, limit } = args as { path: string; offset?: unknown; limit?: unknown };
    // Use bash + cat + tail/head for streaming
    const execOpts: { cwd: string; signal?: AbortSignal } = { cwd };
    if (signal !== undefined) execOpts.signal = signal;
    if (!ctx) throw new Error('Context not available');
    const result = await ctx.exec("bash", ["-c", buildReadCommand(path, offset, limit)], execOpts);
    return {
      content: [{ type: "text", text: result.stdout || result.stderr }],
      details: { exitCode: result.code, killed: result.killed, path, offset, limit },
      isError: result.code !== 0,
    } as const;
  } catch (error: unknown) {
    return { content: [{ type: "text", text: `read error: ${error instanceof Error ? error.message : String(error)}` }], details: undefined, isError: true } as const;
  }
}

/**
 * Coerce a line number to a positive integer, or `undefined`.
 *
 * Zero, negatives, fractions and any non-numeric value are dropped rather than
 * coerced: interpolating them into a shell command would either be a no-op, an
 * error, or an injection. A numeric string is accepted, because a model often
 * emits `"4"` for a number.
 */
function toPositiveInteger(value: unknown): number | undefined {
  if (typeof value === "number") {
    return Number.isInteger(value) && value > 0 ? value : undefined;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
  }
  return undefined;
}

export async function executeWrite(
  args: Record<string, unknown>,
  cwd: string,
  signal?: AbortSignal,
  ctx?: CapabilityContext,
): Promise<AgentToolResult<unknown>> {
  const { path, offset, limit } = args as { path: string; offset?: unknown; limit?: unknown };
  try {
    // Use bash + cat + tail/head for streaming
    const execOpts: { cwd: string; signal?: AbortSignal } = { cwd };
    if (signal !== undefined) execOpts.signal = signal;
    if (!ctx) throw new Error('Context not available');
    const result = await ctx.exec("bash", ["-c", buildReadCommand(path, offset, limit)], execOpts);
    return {
      content: [{ type: "text", text: result.stdout || result.stderr }],
      details: { exitCode: result.code, killed: result.killed, path, offset, limit },
      isError: result.code !== 0,
    } as const;
  } catch (error: unknown) {
    return { content: [{ type: "text", text: `read error: ${error instanceof Error ? error.message : String(error)}` }], details: undefined, isError: true } as const;
  }
}
