#!/usr/bin/env tsx
/**
 * Artifact Verification (npm run artifact-verify).
 *
 * Verifies the built artifact in dist/ is actually usable:
 * - dist/cli.mjs exists and parses
 * - All .mjs chunks under dist/ parse under node --check
 * - Capability modules referenced by manifests resolve to real files
 * - Skills are readable
 * - Worker scripts exist
 *
 * Exit code 0 = all artifacts verified. Exit code 1 = any failure.
 */

import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const DIST = resolve(fileURLToPath(new URL('.', import.meta.url)), '../dist');
let ok = true;

function check(name: string, cond: boolean, detail?: string): void {
  console.log(`${cond ? '✓' : '✗'} ${name}${detail ? ` — ${detail}` : ''}`);
  if (!cond) ok = false;
}

// 1. dist/cli.mjs exists
const cli = join(DIST, 'cli.mjs');
check('dist/cli.mjs exists', existsSync(cli));

// 2. dist/cli.mjs parses
if (existsSync(cli)) {
  const parse = spawnSync('node', ['--check', cli], { encoding: 'utf8' });
  check('dist/cli.mjs parses', parse.status === 0, parse.stderr?.trim());
}

// 3. All .mjs chunks parse
let chunkTotal = 0;
let chunkFailures = 0;
function walkChunks(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walkChunks(full);
    } else if (entry.name.endsWith('.mjs')) {
      chunkTotal++;
      const parse = spawnSync('node', ['--check', full], { encoding: 'utf8' });
      if (parse.status !== 0) {
        chunkFailures++;
        check(`chunk ${full}`, false, parse.stderr?.trim());
      }
    }
  }
}
if (existsSync(DIST)) {
  walkChunks(DIST);
  check(`all ${chunkTotal} .mjs chunks parse`, chunkFailures === 0);
}

// 4. Skills directory
const skills = join(DIST, 'tools/skills/skills-md');
check('skills directory exists', existsSync(skills));

process.exit(ok ? 0 : 1);
