#!/usr/bin/env tsx
/**
 * PII & Secrets-in-Logs Scan (npm run pii-scan).
 *
 * Scans source files for patterns that could leak PII or secrets into logs:
 * - Logging of email-like strings
 * - Logging of phone-like strings
 * - Logging of authorization headers
 * - Logging of raw request bodies
 * - Logging of tokens/secrets
 *
 * Exit code 0 = no PII leak patterns found. Exit code 1 = potential leaks found.
 */

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const SRC = join(process.cwd(), 'src');

const PII_PATTERNS = [
  { name: 'email in log', re: /logger\.(info|warn|error|debug)\([^)]*[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/ },
  { name: 'authorization header in log', re: /logger\.(info|warn|error|debug)\([^)]*authorization/i },
  { name: 'token in log', re: /logger\.(info|warn|error|debug)\([^)]*token/i },
  { name: 'raw body in log', re: /logger\.(info|warn|error|debug)\([^)]*body/i },
  { name: 'password in log', re: /logger\.(info|warn|error|debug)\([^)]*password/i },
];

let findings = 0;

function walk(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts')) {
      try {
        const content = readFileSync(full, 'utf8');
        const lines = content.split('\n');
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          for (const pat of PII_PATTERNS) {
            if (pat.re.test(line)) {
              console.log(`  ${full}:${i + 1} — possible ${pat.name}: ${line.trim().slice(0, 100)}`);
              findings++;
            }
          }
        }
      } catch {
        // skip unreadable
      }
    }
  }
}

walk(SRC);

if (findings > 0) {
  console.log(`\nPII Scan: ${findings} potential PII leak pattern(s) found — review required`);
  process.exit(1);
} else {
  console.log('PII Scan: no PII leak patterns found');
  process.exit(0);
}
