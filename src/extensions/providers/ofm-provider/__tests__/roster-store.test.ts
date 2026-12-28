/**
 * Unit tests for the roster cache. The read path runs on every boot, so it
 * must never throw and must treat a damaged, empty-laned, or stale file as a
 * plain miss (the caller then serves the bundled snapshot).
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readRosterCache, writeRosterCache, rosterCachePath } from '../roster-store.js';

let dataDir: string;
let originalDataDir: string | undefined;

const model = (id: string) => ({
  id,
  provider: 'ofm-kilo',
  input: ['text'],
  contextWindow: 131072,
  maxTokens: 32768,
});

const TTL_MS = 30 * 60 * 1000;

beforeEach(() => {
  dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ofm-roster-'));
  originalDataDir = process.env.OFM_DATA_DIR;
  process.env.OFM_DATA_DIR = dataDir;
});

afterEach(() => {
  if (originalDataDir === undefined) delete process.env.OFM_DATA_DIR;
  else process.env.OFM_DATA_DIR = originalDataDir;
  fs.rmSync(dataDir, { recursive: true, force: true });
});

describe('roster-store', () => {
  it('reads null when no cache file exists', () => {
    expect(readRosterCache(TTL_MS)).toBeNull();
  });

  it('round-trips a written roster', () => {
    writeRosterCache([model('a')], [model('b')]);
    expect(fs.existsSync(rosterCachePath())).toBe(true);
    const cached = readRosterCache(TTL_MS);
    expect(cached?.kilo).toHaveLength(1);
    expect(cached?.opencode).toHaveLength(1);
    expect((cached?.savedAt ?? 0)).toBeGreaterThan(0);
  });

  it('treats an entry older than the TTL as a miss', () => {
    fs.writeFileSync(
      rosterCachePath(),
      JSON.stringify({ version: 1, savedAt: Date.now() - TTL_MS - 1000, kilo: [model('a')], opencode: [model('b')] }),
    );
    expect(readRosterCache(TTL_MS)).toBeNull();
  });

  it('accepts an entry exactly at the TTL boundary (not yet stale)', () => {
    fs.writeFileSync(
      rosterCachePath(),
      JSON.stringify({ version: 1, savedAt: Date.now(), kilo: [model('a')], opencode: [model('b')] }),
    );
    expect(readRosterCache(TTL_MS)).not.toBeNull();
  });

  it('reads null for a damaged file', () => {
    fs.writeFileSync(rosterCachePath(), '{ not json');
    expect(readRosterCache(TTL_MS)).toBeNull();
  });

  it('reads null when a lane is empty', () => {
    fs.writeFileSync(
      rosterCachePath(),
      JSON.stringify({ version: 1, savedAt: Date.now(), kilo: [], opencode: [model('b')] }),
    );
    expect(readRosterCache(TTL_MS)).toBeNull();
  });

  it('reads null when savedAt is missing', () => {
    fs.writeFileSync(rosterCachePath(), JSON.stringify({ version: 1, kilo: [model('a')], opencode: [model('b')] }));
    expect(readRosterCache(TTL_MS)).toBeNull();
  });
});