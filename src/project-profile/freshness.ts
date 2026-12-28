/* eslint-disable node/no-sync -- one statSync at boot: the freshness gate must stay a cheap, synchronous decision (async would complicate the caller for no gain), matching chain-store's sync-persistence convention */
/**
 * Freshness gate for `docs/PROJECT_PROFILE.md`.
 *
 * Detection spawns ~9 shell commands (git grep, find, git log...) and costs
 * roughly half a second on a large repository. While the profile document is
 * recent, a boot may skip detection entirely and keep serving the last
 * measured profile; the TTL bounds how stale that document may get.
 *
 * Kept separate from `write.ts` on purpose: write.ts's test suite mocks
 * `node:fs` without `statSync`, and this module must stay independently
 * importable (and independently testable).
 */

import { statSync } from 'node:fs';
import path from 'node:path';

const MS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;

/** Lifetime of the profile document before a boot redetects it. */
export const PROFILE_FRESH_TTL_MS = HOURS_PER_DAY * MINUTES_PER_HOUR * SECONDS_PER_MINUTE * MS_PER_SECOND;

/** Absolute path of the profile document — exactly where writeProjectProfile puts it. */
export function profileFilePath(): string {
  return path.join(process.cwd(), 'docs', 'PROJECT_PROFILE.md');
}

/**
 * True when a non-empty profile document exists and is younger than `ttlMs`.
 * Never throws: an unreadable or missing document simply means "not fresh",
 * so the caller redetects.
 */
export function isProfileFresh(ttlMs: number = PROFILE_FRESH_TTL_MS, filePath: string = profileFilePath()): boolean {
  try {
    const stats = statSync(filePath);
    return stats.size > 0 && Date.now() - stats.mtimeMs < ttlMs;
  } catch {
    return false;
  }
}