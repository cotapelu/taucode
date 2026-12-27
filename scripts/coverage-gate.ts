#!/usr/bin/env tsx
/**
 * Coverage Gate (npm run coverage-gate).
 *
 * Reads the coverage summary JSON produced by `npm run test -- --coverage`
 * and enforces the ceilings from vite.config.ts (all >= 80%).
 *
 * Exit code 0 = all metrics pass. Exit code 1 = any metric below threshold.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const COVERAGE = join(process.cwd(), 'coverage/coverage-final.json');
const THRESHOLD = 80;

interface CoverageData {
  [file: string]: {
    s: { p: number }; // statements
    b: { p: number }; // branches
    f: { p: number }; // functions
    l: { p: number }; // lines
  };
}

let ok = true;

try {
  const data: CoverageData = JSON.parse(readFileSync(COVERAGE, 'utf8'));

  let totalS = 0, totalB = 0, totalF = 0, totalL = 0;
  let count = 0;

  for (const [file, cov] of Object.entries(data)) {
    totalS += cov.s.p;
    totalB += cov.b.p;
    totalF += cov.f.p;
    totalL += cov.l.p;
    count++;
  }

  if (count === 0) {
    console.error('Coverage Gate: no coverage data found (run tests with --coverage first)');
    process.exit(1);
  }

  const avgS = totalS / count;
  const avgB = totalB / count;
  const avgF = totalF / count;
  const avgL = totalL / count;

  console.log(
    `Coverage Gate: statements=${avgS.toFixed(2)}% branches=${avgB.toFixed(2)}% functions=${avgF.toFixed(2)}% lines=${avgL.toFixed(2)}%`,
  );

  if (avgS < THRESHOLD) {
    console.error(`  FAIL: statements ${avgS.toFixed(2)}% < ${THRESHOLD}%`);
    ok = false;
  }
  if (avgB < THRESHOLD) {
    console.error(`  FAIL: branches ${avgB.toFixed(2)}% < ${THRESHOLD}%`);
    ok = false;
  }
  if (avgF < THRESHOLD) {
    console.error(`  FAIL: functions ${avgF.toFixed(2)}% < ${THRESHOLD}%`);
    ok = false;
  }
  if (avgL < THRESHOLD) {
    console.error(`  FAIL: lines ${avgL.toFixed(2)}% < ${THRESHOLD}%`);
    ok = false;
  }
} catch {
  console.error(`Coverage Gate: cannot read ${COVERAGE}`);
  process.exit(1);
}

process.exit(ok ? 0 : 1);
