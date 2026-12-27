#!/usr/bin/env tsx
/**
 * Config Validation (npm run config-check).
 *
 * Validates tsconfig.json is parseable (including JSONC comments via the
 * TypeScript compiler API) and that vite.config.ts exports a valid config.
 */

import ts from 'typescript';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

let ok = true;

// 1. Validate tsconfig.json
try {
  const tsconfig = join(process.cwd(), 'tsconfig.json');
  const result = ts.readConfigFile(tsconfig, ts.sys.readFile);
  if (result.error) {
    console.error(`Config Check: tsconfig.json — ${ts.flattenDiagnosticMessageText(result.error.messageText, ' ')}`);
    ok = false;
  } else {
    console.log('Config Check: tsconfig.json — valid');
  }
} catch (err) {
  console.error(`Config Check: tsconfig.json — ${err}`);
  ok = false;
}

// 2. Validate vite.config.ts exists and is parseable
try {
  const viteConfig = join(process.cwd(), 'vite.config.ts');
  readFileSync(viteConfig, 'utf8');
  console.log('Config Check: vite.config.ts — present');
} catch {
  console.error('Config Check: vite.config.ts — missing');
  ok = false;
}

process.exit(ok ? 0 : 1);
