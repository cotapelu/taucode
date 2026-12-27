#!/usr/bin/env tsx
/**
 * Compliance Check (npm run compliance-check).
 *
 * Verifies the compliance matrix in docs/COMPLIANCE.md has required sections
 * and status markers. Exits non-zero if the compliance document is missing
 * required elements.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const COMPLIANCE = join(process.cwd(), 'docs/COMPLIANCE.md');

let ok = true;

try {
  const content = readFileSync(COMPLIANCE, 'utf8');

  const required = [
    'Applicable Standards',
    'Status',
    'Controls',
    'Gaps & Remediation',
    'Next Audit Date',
  ];

  console.log('Compliance Check:');
  for (const section of required) {
    const found = content.includes(section);
    console.log(`  ${found ? '✓' : '✗'} ${section}`);
    if (!found) ok = false;
  }
} catch {
  console.error(`Compliance Check: ${COMPLIANCE} not found`);
  process.exit(1);
}

process.exit(ok ? 0 : 1);
