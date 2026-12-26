// chains-validate.ts — Validation & normalization helpers for OFM fallback chains.
// Extracted from chains.ts (God Object split).
import { createHash } from 'node:crypto'

export type ChainStrategy = 'fallback' | 'round-robin' | 'smart' | 'usage' | 'pace'

export interface Chain {
  id: string
  name: string
  models: string[]
  strategy: ChainStrategy
  stickyLimit: number
  enabled: boolean
}

export const CHAIN_PREFIX = 'chain:'
export const CHAIN_PROVIDER = 'ofm-chain'
export const CHAIN_STRATEGIES: readonly ChainStrategy[] = ['fallback', 'round-robin', 'smart', 'usage', 'pace']

const CHAIN_ID_SLUG_MAX = 48
const CHAIN_ID_HASH_SLICE = 8
const STICKY_LIMIT_MAX = 16

const LINK_FIELD = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.:-]+$/

function toStringSafe(value: unknown): string {
  return typeof value === 'string' ? value : JSON.stringify(value)
}

function slugifyName(name: string): string {
  return String(name).trim().toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, CHAIN_ID_SLUG_MAX)
}

function hashForName(normalized: string): string {
  return createHash('sha256').update(normalized).digest('hex').slice(0, CHAIN_ID_HASH_SLICE)
}

export function chainId(name: string): string {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- name comes from untrusted JSON storage, may be null/undefined
  if (name === null || name === undefined) return ''
  const normalized = String(name).trim().toLowerCase()
  if (normalized === '') return ''
  const slug = slugifyName(normalized)
  const identity = slug && !/[^\x20-\x7e]/.test(normalized)
    ? slug
    : `${slug || 'chain'}-${hashForName(normalized)}`
  return `${CHAIN_PREFIX}${identity}`
}

export function validateLink(link: string): boolean {
  return LINK_FIELD.test(link)
}

export function asStrategy(value: unknown): ChainStrategy | null {
  return typeof value === 'string' && (CHAIN_STRATEGIES as readonly string[]).includes(value)
    ? (value as ChainStrategy)
    : null
}

export function clampStickyLimit(limit: number): number {
  return Math.max(1, Math.min(STICKY_LIMIT_MAX, Math.trunc(limit)))
}

export function parseLinkList(text: string): { links: string[]; bad?: string } {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- text comes from untrusted input, may be null/undefined
  if (text === null || text === undefined) return { links: [] }
  const raw = String(text)
    .split(/[\n|]/)
    .map((field) => field.trim())
    .filter((field) => field !== '' && !field.startsWith('#'))
  const bad = raw.find((link) => !validateLink(link))
  const links = [...new Set(raw)]
  return bad === undefined ? { links } : { links, bad }
}

export function chainByName(chains: Chain[], nameOrId: string): Chain | undefined {
  const wanted = String(nameOrId).trim()
  if (wanted === '') return undefined
  return chains.find((chain) => chain.id === wanted || chain.id === chainId(wanted) || chain.name === wanted)
}

export function normalizeChains(raw: unknown): Chain[] {
  if (!Array.isArray(raw)) return []
  return dedupeById(
    raw
      .filter(isValidChainEntry)
      .map(normalizeChainEntry)
      .filter((chain): chain is Chain => chain !== null && chain.models.length > 0)
  )
}

function isValidChainEntry(entry: unknown): entry is { id?: unknown; name?: unknown; models?: unknown; strategy?: unknown; stickyLimit?: unknown; enabled?: unknown } {
  return entry !== null && typeof entry === 'object' && Array.isArray((entry as { models?: unknown }).models)
}

function normalizeChainEntry(entry: { id?: unknown; name?: unknown; models?: unknown; strategy?: unknown; stickyLimit?: unknown; enabled?: unknown }): Chain | null {
  const rawName = typeof entry.name === 'string' ? entry.name.trim() : ''
  const rawId = typeof entry.id === 'string' ? entry.id.trim() : ''
  if (!rawName && !rawId) return null
  const { name, id } = resolveChainIdentity(rawName, rawId)
  const models = [...new Set((Array.isArray(entry.models) ? entry.models : []).filter((m): m is string => typeof m === 'string' && validateLink(m)))]
  const strategy = asStrategy(entry.strategy) ?? 'fallback'
  const stickyLimit = clampStickyLimit(typeof entry.stickyLimit === 'number' ? entry.stickyLimit : 1)
  const enabled = entry.enabled !== false
  return { id, name, models, strategy, stickyLimit, enabled }
}

function resolveChainIdentity(rawName: string, rawId: string): { name: string; id: string } {
  if (rawName !== '') return { name: rawName, id: rawId !== '' ? rawId : chainId(rawName) }
  const fromId = rawId.slice(CHAIN_PREFIX.length) || 'unnamed chain'
  return { name: fromId, id: rawId }
}

function dedupeById(chains: Chain[]): Chain[] {
  return chains.filter((chain, index, self) => index === self.findIndex((c) => c.id === chain.id))
}

export interface AddVerdict {
  ok: boolean
  live: string[]
  dead: string[]
  error?: string
}

function classifyModels(
  models: unknown[],
  resolves: (address: string) => boolean,
): { live: string[]; dead: string[] } {
  const live: string[] = []
  const dead: string[] = []
  for (const address of models) {
    if (typeof address !== 'string') continue
    let ok = false
    try {
      ok = resolves(address) === true
    } catch {
      ok = false
    }
    ;(ok ? live : dead).push(address)
  }
  return { live, dead }
}

export function evaluateAdd(parsed: { models?: unknown }, resolves: (address: string) => boolean): AddVerdict {
  const p: unknown = parsed
  const models: unknown[] = p !== null && typeof p === 'object' && Array.isArray((p as { models?: unknown }).models) ? ((p as { models?: unknown }).models as unknown[]) : []
  const { live, dead } = classifyModels(models, resolves)

  if (live.length === 0) {
    return { ok: false, live, dead, error: `no link resolves right now: ${dead.join(', ')} — check the provider/model spelling (this extension registers ofm-kilo and ofm-opencode)` }
  }
  return { ok: true, live, dead }
}

export { toStringSafe }
