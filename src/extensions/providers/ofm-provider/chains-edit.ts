// chains-edit.ts — Chain editing helpers for OFM fallback chains.
// Extracted from chains.ts (God Object split).
import { toText } from '../../../utils/to-text.js'
import { asStrategy, clampStickyLimit, parseLinkList, toStringSafe, validateLink, type Chain, type ChainStrategy } from './chains-validate.js'

function resolveEditLinks(links: unknown): string[] {
  return Array.isArray(links) ? links.map((value: unknown) => toText(value)) : parseLinkList(toText(links)).links
}

function resolveChainName(name: unknown, current: Chain): string {
  if (typeof name === 'string' && name.trim() !== '') return name.trim()
  return current.name
}

function resolveChainStrategy(strategy: unknown, current: Chain): ChainStrategy {
  const stratSource = (current as { strategy?: unknown }).strategy
  const wanted = toStringSafe(typeof strategy === 'string' ? strategy : (typeof stratSource === 'string' ? stratSource : 'fallback')).toLowerCase()
  return asStrategy(wanted) ?? 'fallback'
}

function resolveChainSticky(stickyLimit: unknown, current: Chain): number {
  const wanted = Number(stickyLimit)
  if (Number.isInteger(wanted) && wanted > 0) return clampStickyLimit(wanted)
  return current.stickyLimit
}

interface ChainEditInput {
  current?: unknown
  name?: unknown
  links?: unknown
  strategy?: unknown
  stickyLimit?: unknown
}

export function buildChainEdit({ current, name, links, strategy, stickyLimit }: ChainEditInput): { chain: Chain } | { error: string } {
  if (!isChain(current)) return { error: 'no such chain' }

  const parsedLinks = resolveEditLinks(links)
  if (parsedLinks.length === 0) return { error: 'the chain needs at least one link' }

  return {
    chain: {
      ...current,
      name: resolveChainName(name, current),
      models: parsedLinks,
      strategy: resolveChainStrategy(strategy, current),
      stickyLimit: resolveChainSticky(stickyLimit, current),
    },
  }
}

function isChain(value: unknown): value is Chain {
  return value !== null && typeof value === 'object'
}

function parseLinkModels(text: string): string[] {
  return [...new Set(text.split('|').map((field) => field.trim()).filter((field) => field !== ''))]
}

function validateChainLinkModels(models: string[]): { models: string[] } | { error: string } {
  const bad = models.find((link) => !validateLink(link))
  if (bad !== undefined) return { error: `"${bad}" is not a provider/model link` }
  if (models.length === 0) return { error: 'the chain needs at least one link' }
  return { models }
}

export function parseChainSetLinks(input: string): { target: string; models: string[] } | { error: string } {
  const text = String(input).trim()
  const match = /^(\S+)\s+links\s+(.+)$/i.exec(text)
  if (match === null) {
    return { error: 'usage: /ofm chain set <id|name> links <provider/model> | <provider/model>' }
  }
  const models = parseLinkModels(match[2] ?? '')
  const validated = validateChainLinkModels(models)
  if ('error' in validated) return validated
  return { target: match[1] ?? '', models: validated.models }
}

const STRATEGY_FIELD = /^(fallback|round-robin|smart|usage|pace)(?::([1-9][0-9]{0,3}))?$/i

function splitStrategyField(links: string[]): { links: string[]; strategy: ChainStrategy; stickyLimit: number } {
  const last = links[links.length - 1]
  if (!last || links.length < 2 || !STRATEGY_FIELD.test(last)) {
    return { links, strategy: 'fallback', stickyLimit: 1 }
  }
  const matched = STRATEGY_FIELD.exec(last)
  if (!matched) return { links, strategy: 'fallback', stickyLimit: 1 };
  return {
    links: links.slice(0, -1),
    strategy: asStrategy(matched[1]?.toLowerCase()) ?? 'fallback',
    stickyLimit: matched[2] !== undefined ? clampStickyLimit(Number(matched[2])) : 1,
  };
}

function validateChainAddFields(name: string, rawLinks: string[]): { error: string } | null {
  if (name === '') return { error: 'the chain needs a name' }
  if (rawLinks.length === 0) return { error: 'the chain needs at least one link' }
  const bad = rawLinks.find((link) => !validateLink(link))
  if (bad !== undefined) return { error: `"${bad}" is not a provider/model link` }
  return null
}

export function parseChainAdd(input: string): { name: string; models: string[]; strategy: ChainStrategy; stickyLimit: number } | { error: string } {
  const fields = String(input).split('|').map((field) => field.trim())
  while (fields.length > 0 && fields[fields.length - 1] === '') fields.pop()

  if (fields.length < 2) {
    return { error: 'usage: /ofm chain add <name> | <provider/model> | <provider/model> [| fallback|round-robin[:sticky]]' }
  }

  const name = fields[0] ?? ''
  const { links: rawLinks, strategy, stickyLimit } = splitStrategyField(fields.slice(1))

  const fieldError = validateChainAddFields(name, rawLinks)
  if (fieldError !== null) return fieldError

  return { name, models: [...new Set(rawLinks)], strategy, stickyLimit }
}
