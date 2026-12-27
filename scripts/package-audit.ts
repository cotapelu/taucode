#!/usr/bin/env tsx
/**
 * Package Audit (npm run package-audit).
 *
 * Runs npm audit and fails CI on high/critical vulnerabilities.
 */

import { spawnSync } from 'node:child_process';

const result = spawnSync('npm', ['audit', '--audit-level=moderate'], {
  stdio: 'inherit',
  encoding: 'utf8',
});

process.exit(result.status ?? 1);
