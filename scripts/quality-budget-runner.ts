#!/usr/bin/env tsx
/**
 * Quality Budget Gate (npm run quality-budget).
 *
 * Measures every function in the source tree using the TypeScript compiler
 * API and reports violations of the ceilings:
 *   - functions >25 lines (FUNCTION_LINE_LIMIT)
 *   - cyclomatic complexity >10 (COMPLEXITY_LIMIT)
 *
 * Exit code 0 = no violations (or all within ratchet baseline).
 * Exit code 1 = violations found.
 *
 * Usage: npx tsx scripts/quality-budget-runner.ts [--json]
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  analyzeSource,
  violations,
  type FunctionMetric,
} from './quality-budget-lib.js';

const SRC = resolve(fileURLToPath(new URL('.', import.meta.url)), '../src');
const SHOW_JSON = process.argv.includes('--json');

let totalFiles = 0;
let totalFunctions = 0;
let totalViolations = 0;
const allViolations: FunctionMetric[] = [];

function walk(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      // Skip test directories (integration tests, not .test.ts files)
      if (entry.name === 'test' || entry.name === '__tests__' || entry.name === 'tests') continue;
      walk(full);
    } else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts')) {
      totalFiles++;
      const content = readFileSync(full, 'utf8');
      const metrics = analyzeSource(full, content);
      totalFunctions += metrics.length;
      const vs = violations(metrics);
      if (vs.length > 0) {
        totalViolations += vs.length;
        allViolations.push(...vs);
      }
    }
  }
}

walk(SRC);

if (SHOW_JSON) {
  console.log(
    JSON.stringify(
      {
        files: totalFiles,
        functions: totalFunctions,
        violations: totalViolations,
        details: allViolations.map((v) => ({
          file: v.file,
          name: v.name,
          line: v.line,
          lines: v.lines,
          complexity: v.complexity,
        })),
      },
      null,
      2,
    ),
  );
} else {
  console.log(`Quality Budget: ${totalFiles} files, ${totalFunctions} functions`);
  console.log(`Violations (>25 lines or complexity >10): ${totalViolations}`);
  for (const v of allViolations) {
    console.log(
      `  ${v.file}:${v.line} ${v.name} — ${v.lines} lines, complexity ${v.complexity}`,
    );
  }
}

process.exit(totalViolations > 0 ? 1 : 0);
