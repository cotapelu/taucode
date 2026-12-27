#!/usr/bin/env tsx
/**
 * Secret Scan (npm run secret-scan).
 *
 * Scans the source tree for hardcoded secrets: API keys, tokens, passwords,
 * connection strings, and other credential-like strings. Uses simple heuristic
 * patterns to flag likely secrets for review.
 *
 * Exit code 0 = no secrets found. Exit code 1 = secrets found (review needed).
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = resolve(fileURLToPath(new URL('.', import.meta.url)), '../src');

const SECRET_PATTERNS = [
  { name: 'API key', re: /[aA][pP][iI][_-]?[kK][eE][yY]['"`]?\s*[:=]\s*['"`]([A-Za-z0-9_-]{20,})['"`]/ },
  { name: 'secret key', re: /[sS][eE][cC][rR][eE][tT]['"`]?\s*[:=]\s*['`]([A-Za-z0-9+/=]{20,})['`]/ },
  { name: 'password', re: /[pP][aA][sS][sS][wW][oO][rR][dD]['"`]?\s*[:=]\s*['`]([^'`]{8,})['`]/ },
  { name: 'token', re: /[tT][oO][kK][eE][nN]['"`]?\s*[:=]\s*['`]([A-Za-z0-9+/=_.-]{20,})['`]/ },
  { name: 'private key', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: 'connection string', re: /(mongodb|postgres|mysql|redis|amqp)(\+srv)?:\/\/[^:'"\s]+:[^:'"\s]+@/ },
];

const EXCLUDE_DIRS = new Set(['node_modules', 'dist', 'coverage', '.git']);
const EXCLUDE_FILES = new Set(['package-lock.json']);

let findings = 0;

function scan(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!EXCLUDE_DIRS.has(entry.name)) scan(full);
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.js')) {
      if (EXCLUDE_FILES.has(entry.name)) continue;
      try {
        const content = readFileSync(full, 'utf8');
        const lines = content.split('\n');
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          for (const pat of SECRET_PATTERNS) {
            if (pat.re.test(line)) {
              console.log(
                `  ${full}:${i + 1} — possible ${pat.name}: ${line.trim().slice(0, 80)}`,
              );
              findings++;
            }
          }
        }
      } catch {
        // skip unreadable files
      }
    }
  }
}

scan(SRC);

if (findings > 0) {
  console.log(`\nSecret Scan: ${findings} potential secret(s) found — review required`);
  process.exit(1);
} else {
  console.log('Secret Scan: no secrets found');
  process.exit(0);
}
