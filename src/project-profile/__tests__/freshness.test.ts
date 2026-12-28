/**
 * Unit tests for the profile freshness gate. The gate decides whether a boot
 * may skip shell-based detection, so every failure mode (missing, empty,
 * stale, unreadable) must resolve to "not fresh" — detection then runs.
 */
import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { isProfileFresh, profileFilePath, PROFILE_FRESH_TTL_MS } from '../freshness.js';

let tmpDir: string | undefined;

function makeTmp(): string {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'profile-fresh-'));
  return tmpDir;
}

afterEach(() => {
  if (tmpDir !== undefined) {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    tmpDir = undefined;
  }
});

describe('isProfileFresh', () => {
  it('is false when the document does not exist', () => {
    const dir = makeTmp();
    expect(isProfileFresh(1000, path.join(dir, 'missing.md'))).toBe(false);
  });

  it('is false for an empty document', () => {
    const dir = makeTmp();
    const file = path.join(dir, 'profile.md');
    fs.writeFileSync(file, '');
    expect(isProfileFresh(1000, file)).toBe(false);
  });

  it('is true for a fresh non-empty document', () => {
    const dir = makeTmp();
    const file = path.join(dir, 'profile.md');
    fs.writeFileSync(file, '# Project Profile');
    expect(isProfileFresh(60_000, file)).toBe(true);
  });

  it('is false once the document is older than the TTL', () => {
    const dir = makeTmp();
    const file = path.join(dir, 'profile.md');
    fs.writeFileSync(file, '# Project Profile');
    const old = new Date(Date.now() - 5000);
    fs.utimesSync(file, old, old);
    expect(isProfileFresh(1000, file)).toBe(false);
  });

  it('defaults to the docs/PROJECT_PROFILE.md path under cwd', () => {
    const resolved = profileFilePath();
    expect(resolved.endsWith(path.join('docs', 'PROJECT_PROFILE.md'))).toBe(true);
    expect(resolved.startsWith(process.cwd())).toBe(true);
  });

  it('exposes a 24h default TTL', () => {
    expect(PROFILE_FRESH_TTL_MS).toBe(24 * 60 * 60 * 1000);
  });
});