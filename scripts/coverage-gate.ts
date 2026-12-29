#!/usr/bin/env tsx
/**
 * Coverage Gate (npm run coverage-gate).
 *
 * Reads the vitest v8 coverage-final.json and enforces >= 80% on
 * statements, branches, functions, and lines (using statements as the
 * line proxy, since vitest v8 reports line coverage through statements).
 *
 * Exit code 0 = all metrics pass. Exit code 1 = any metric below threshold.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const COVERAGE = join(process.cwd(), 'coverage/coverage-final.json');
const THRESHOLD = 80;

/** vitest v8 per-file entry shape. */
interface V8Entry {
  path: string;
  s: Record<string, number>;   // statement id -> hit count
  f: Record<string, number>;   // function id -> hit count
  b: Record<string, number[]>; // branch id -> [taken, notTaken]
}

let ok = true;

function pct(covered: number, total: number): number {
  return total === 0 ? 100 : (covered / total) * 100;
}

try {
  const raw = JSON.parse(readFileSync(COVERAGE, 'utf8')) as Record<string, V8Entry>;

  let totalStatements = 0, coveredStatements = 0;
  let totalBranches = 0, coveredBranches = 0;
  let totalFunctions = 0, coveredFunctions = 0;
  let count = 0;

  for (const [file, entry] of Object.entries(raw)) {
    count++;

    // Statements (used as line proxy too)
    const sIds = Object.keys(entry.s);
    totalStatements += sIds.length;
    coveredStatements += sIds.filter(id => (entry.s[id] ?? 0) > 0).length;

    // Functions
    const fIds = Object.keys(entry.f);
    totalFunctions += fIds.length;
    coveredFunctions += fIds.filter(id => (entry.f[id] ?? 0) > 0).length;

    // Branches: each array is [taken, notTaken]
    const bIds = Object.keys(entry.b);
    totalBranches += bIds.length;
    coveredBranches += bIds.filter(id => {
      const hits = entry.b[id] ?? [];
      return hits.some(h => h > 0);
    }).length;
  }

  if (count === 0) {
    console.error('Coverage Gate: no coverage data found (run tests with --coverage first)');
    process.exit(1);
  }

  const stmtPct = pct(coveredStatements, totalStatements);
  const branchPct = pct(coveredBranches, totalBranches);
  const funcPct = pct(coveredFunctions, totalFunctions);

  console.log(
    `Coverage Gate: statements=${stmtPct.toFixed(2)}% branches=${branchPct.toFixed(2)}% functions=${funcPct.toFixed(2)}% lines=${stmtPct.toFixed(2)}% (files=${count})`,
  );

  if (stmtPct < THRESHOLD) {
    console.error(`  FAIL: statements ${stmtPct.toFixed(2)}% < ${THRESHOLD}%`);
    ok = false;
  }
  if (branchPct < THRESHOLD) {
    console.error(`  FAIL: branches ${branchPct.toFixed(2)}% < ${THRESHOLD}%`);
    ok = false;
  }
  if (funcPct < THRESHOLD) {
    console.error(`  FAIL: functions ${funcPct.toFixed(2)}% < ${THRESHOLD}%`);
    ok = false;
  }
} catch {
  console.error(`Coverage Gate: cannot read ${COVERAGE}`);
  process.exit(1);
}

process.exit(ok ? 0 : 1);
