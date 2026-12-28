/* eslint-disable node/no-sync -- sync fs used for atomic file persistence, matching chain-store */
/**
 * Durable cache for the last fetched free-model rosters, so a boot never has
 * to wait on the network: a fresh cache entry is served as-is, and the live
 * fetch runs in the background to prepare the NEXT boot's cache.
 *
 * Same storage contract as chain-store (user home directory, `OFM_DATA_DIR`
 * override for tests, atomic tmp+rename write, owner-only mode). A damaged or
 * stale file reads as `null` — callers fall back to the bundled snapshot.
 *
 * @module pi-extension/roster-store.js
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import type { LaneChatModelConfig } from "./model-config.ts"

const FILE_MODE_OWNER_READ_WRITE = 0o600

const FILE_NAME = 'roster-cache.json'

/** `~/.our-free-model/roster-cache.json`, overridable for tests. */
export function rosterCachePath(): string {
  return path.join(process.env['OFM_DATA_DIR'] ?? path.join(os.homedir(), '.our-free-model'), FILE_NAME)
}

/** A stored roster pair with the moment it was fetched. */
export interface RosterCache {
  savedAt: number
  kilo: LaneChatModelConfig[]
  opencode: LaneChatModelConfig[]
}

/**
 * Read the cached roster pair, or `null` when the file is absent, damaged,
 * empty-laned, or older than `ttlMs`. Never throws: a cache miss must not
 * take the boot down with it.
 */
export function readRosterCache(ttlMs: number): RosterCache | null {
  try {
    const parsed = JSON.parse(fs.readFileSync(rosterCachePath(), 'utf8')) as Partial<RosterCache>
    const savedAt = parsed.savedAt
    if (typeof savedAt !== 'number' || !Number.isFinite(savedAt)) return null
    if (Date.now() - savedAt > ttlMs) return null
    if (!Array.isArray(parsed.kilo) || !Array.isArray(parsed.opencode)) return null
    if (parsed.kilo.length === 0 || parsed.opencode.length === 0) return null
    return { savedAt, kilo: parsed.kilo, opencode: parsed.opencode }
  } catch {
    return null
  }
}

/** Write the roster pair atomically; a half-written file never replaces a good cache. */
export function writeRosterCache(kilo: LaneChatModelConfig[], opencode: LaneChatModelConfig[]): void {
  const file = rosterCachePath()
  const directory = path.dirname(file)
  const temp = `${file}.tmp`
  fs.mkdirSync(directory, { recursive: true })
  fs.writeFileSync(temp, `${JSON.stringify({ version: 1, savedAt: Date.now(), kilo, opencode }, undefined, 2)}\n`, { mode: FILE_MODE_OWNER_READ_WRITE })
  fs.renameSync(temp, file)
  try {
    fs.chmodSync(file, FILE_MODE_OWNER_READ_WRITE)
  } catch {
    /* the rename already carried the temp file's mode on every platform that has one */
  }
}