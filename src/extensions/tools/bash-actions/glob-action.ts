/**
 * Glob Action - Find files/directories by glob pattern
 * 
 * Uses bash globstar for ** recursive matching.
 */

import { Type } from "typebox";
import { Text } from "@earendil-works/pi-tui";
import type { Theme } from "@earendil-works/pi-coding-agent";

// ==================== SCHEMA ====================
export const schema = Type.Object({
  pattern: Type.String({ 
    description: "Glob pattern (e.g., '**/*.ts', '*.json', 'src/**/*.test.ts')" 
  }),
  path: Type.Optional(Type.String({ 
    description: "Base directory (default: current working directory)" 
  }))
})

/**
 * Single-quote a value for the OUTER shell layer: everything literal except
 * embedded quotes, which use the '\'' close-escape-reopen idiom.
 */
const shellQuote = (s: string): string => `'${s.replace(/'/g, `'\\''`)}'`;

export const buildCommand = (args: Record<string, unknown>): string => {
  const basePath = (args['path'] as string) || '.';
  const pattern = args['pattern'] as string;

  // The target travels as a POSITIONAL PARAMETER ($1), never as script text.
  // Two defects this fixes (both runtime-probed, Cycle 89):
  //  1. INJECTION — the old form interpolated JSON.stringify'd values inside
  //     bash DOUBLE quotes, which do not escape $ or backticks: a pattern of
  //     '$(touch /tmp/pwned)' EXECUTED. Expansion results are not rescanned
  //     for $()/backticks, so `echo $1` keeps the value inert.
  //  2. FUNCTIONAL — the old double quotes also SUPPRESSED glob expansion:
  //     `echo "src/**/*.ts"` printed the pattern literally; the action never
  //     listed a file. The unquoted `echo $1` lets globstar expand and
  //     nullglob drop no-match patterns — the documented contract.
  // Trade-off (documented): unquoted $1 word-splits patterns containing
  // spaces; glob patterns with spaces are not a supported shape.
  const target = `${basePath}/${pattern}`;
  return `bash -c 'shopt -s globstar nullglob; echo $1' _ ${shellQuote(target)}`;
};

// ==================== OPTIONAL RENDERER ====================
export const render = (result: { stdout: string }, theme: Theme): Text => {
  const stdout = result.stdout.trim();
  
  if (!stdout) {
    return new Text(theme.fg('dim', 'No files found'));
  }
  
  const files = stdout.split(/\s+/).filter((f: string) => f);
  const lines: string[] = [];
  
  lines.push(theme.fg('accent', `Found ${files.length} file(s):`));
  for (const [idx, file] of files.entries()) {
    lines.push(`  ${idx + 1}. ${file}`);
  }
  
  return new Text(lines.join('\n'));
};

// ==================== DEFAULT EXPORT ====================
export default {
  schema,
  buildCommand,
  render
};
