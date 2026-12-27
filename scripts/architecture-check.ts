#!/usr/bin/env tsx
/**
 * Architecture Check (npm run architecture-check).
 *
 * Runs dependency-cruiser to validate module dependency rules:
 * - No circular dependencies
 * - No orphan imports (importing from non-existent modules)
 * - Undeclared dependency detection
 *
 * Exit code 0 = architecture valid. Exit code 1 = violations found.
 */

import { spawnSync } from 'node:child_process';

const result = spawnSync('npx', ['dependency-cruiser', 'src', '--config', '.dependency-cruiser.cjs'], {
  stdio: 'inherit',
  encoding: 'utf8',
});

process.exit(result.status ?? 1);
