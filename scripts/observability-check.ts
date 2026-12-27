#!/usr/bin/env tsx
/**
 * Observability Check (npm run observability-check).
 *
 * Verifies the codebase emits structured logs, correlation IDs, and metrics.
 * Checks that key observability patterns are present in source files.
 */

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const SRC = join(process.cwd(), 'src');

let ok = true;

function hasPattern(file: string, patterns: RegExp[]): boolean {
  try {
    const content = readFileSync(file, 'utf8');
    return patterns.some((p) => p.test(content));
  } catch {
    return false;
  }
}

function walk(dir: string, results: string[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, results);
    } else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts')) {
      results.push(full);
    }
  }
}

const files: string[] = [];
walk(SRC, files);

const structuredLog = /logger\.(info|warn|error|debug)\(/;
const correlationId = /correlation|requestId|X-Request-ID/;
const metrics = /metrics|histogram|counter|gauge/;

let withStructuredLog = 0;
let withCorrelationId = 0;
let withMetrics = 0;

for (const file of files) {
  if (hasPattern(file, [structuredLog])) withStructuredLog++;
  if (hasPattern(file, [correlationId])) withCorrelationId++;
  if (hasPattern(file, [metrics])) withMetrics++;
}

console.log(`Observability Check: ${files.length} source files scanned`);
console.log(`  Files with structured logging: ${withStructuredLog}`);
console.log(`  Files with correlation IDs: ${withCorrelationId}`);
console.log(`  Files with metrics: ${withMetrics}`);

if (withStructuredLog === 0) {
  console.error('  FAIL: no files emit structured logs');
  ok = false;
}
if (withCorrelationId === 0) {
  console.error('  FAIL: no files reference correlation IDs');
  ok = false;
}
if (withMetrics === 0) {
  console.error('  FAIL: no files emit metrics');
  ok = false;
}

process.exit(ok ? 0 : 1);
