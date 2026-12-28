/**
 * Our Free Model — pi provider extension.
 *
 * Turns the two keyless upstream lanes this repository already documents and
 * drives into pi model providers, so `pi` can select them like any built-in
 * provider: no login, no sign-up, no API key.
 *
 *   ofm-opencode  OpenCode's public free tier (`opencode.ai`) — free models
 *                 behind a pooled public credential plus a client fingerprint.
 *   ofm-kilo      Kilo AI's public gateway free pool (`api.kilo.ai`) — free
 *                 models with no credential whatsoever.
 *   ofm-chain     fallback chains over both lanes: one selectable name whose
 *                 links are tried in order, the first one that answers wins.
 *
 * Both lanes fetch their roster live from the upstream listing on every load
 * (an offline snapshot keeps the models present before the first refresh), and
 * both stream through pi-ai's OpenAI-Completions implementation so tool calls,
 * thinking, usage and cancellation behave exactly like a built-in provider.
 *
 * This module is the wiring only: the chain runtime lives in `./runtime.js` and
 * the `/ofm` command in `./commands.js`, so neither has to be read to
 * understand the other.
 *
 * @module pi-extension/index.js
 */
import { intersectCapabilities, normalizeChains } from './chains.js'
import { bootMark } from '../../../utils/boot-mark.js'
import { readChains } from './chain-store.js'
import { readSaver } from './saver-store.js'
import { activePrompts } from './token-saver/prompts.js'
import { noticeText, shouldNotice, writeAck } from './disclaimer.js'
import { kiloProvider, PROVIDER_ID as KILO_ID, staticKiloModels, kiloModels } from './kilo.js'
import { opencodeProvider, PROVIDER_ID as OPENECODE_ID, staticOpencodeModels, opencodeModels } from './opencode.js'
import { clampLevel, registerChain, registerChains } from './runtime.js'
import { createOfmCommand } from './commands.js'
import { readRosterCache, writeRosterCache } from './roster-store.js'
import type { ExtensionAPI } from '@earendil-works/pi-coding-agent'

const MS_PER_SECOND = 1000
const SECONDS_PER_MINUTE = 60

/** How many minutes a fetched roster stays trusted before a boot refetches it. */
const ROSTER_CACHE_TTL_MINUTES = 30
const ROSTER_CACHE_TTL_MS = ROSTER_CACHE_TTL_MINUTES * SECONDS_PER_MINUTE * MS_PER_SECOND

/** Ceiling for the background refresh, in seconds, so a hung upstream cannot hold the process. */
const ROSTER_REFRESH_TIMEOUT_SECONDS = 10
const ROSTER_REFRESH_TIMEOUT_MS = ROSTER_REFRESH_TIMEOUT_SECONDS * MS_PER_SECOND

/**
 * Register the free lanes and the chains. The roster served at registration
 * comes from the durable cache when it is fresh, and from the bundled offline
 * snapshot otherwise; the live fetch never blocks the boot — it runs in the
 * background and lands in the cache for the NEXT boot (a machine with no
 * route upstream simply keeps serving the snapshot).
 */
// eslint-disable-next-line typescript/require-await -- extension factories are async by contract (pi awaits them); the body is intentionally synchronous since Cycle 72: cache-first registration + background refresh, so there is nothing to await here.
export default async function (pi: ExtensionAPI): Promise<void> {
  bootMark('ofm-roster-start')
  const cached = readRosterCache(ROSTER_CACHE_TTL_MS)
  bootMark(cached !== null ? 'ofm-roster-cache-hit' : 'ofm-roster-cache-miss')
  const kilo = cached?.kilo ?? staticKiloModels()
  const opencode = cached?.opencode ?? staticOpencodeModels()
  pi.registerProvider(KILO_ID, kiloProvider({ models: kilo }))
  pi.registerProvider(OPENECODE_ID, opencodeProvider({ models: opencode }))
  void refreshRosterCache()
  registerChains(pi, readChains())
  registerSessionStartHandler(pi as { on: (event: string, handler: (_event: any, ctx: SessionStartCtx) => void) => void })
  registerBeforeAgentStartHandler(pi as { on: (event: string, handler: (event: BeforeAgentStartEvent) => any) => void })
  pi.registerCommand('ofm', createOfmCommand({ pi, chains: readChains() }))
}

/**
 * Fetch both rosters and store them for the next boot. Never throws and never
 * blocks a boot path: a failed or aborted refresh simply leaves the previous
 * cache (or the static snapshot) in place.
 */
async function refreshRosterCache(): Promise<void> {
  bootMark('ofm-fetch-rosters-start')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), ROSTER_REFRESH_TIMEOUT_MS)
  try {
    const [kilo, opencode] = await Promise.all([
      kiloModels({ signal: controller.signal }).then((models) => { bootMark('ofm-lane-kilo-done'); return models }),
      opencodeModels({ signal: controller.signal }).then((models) => { bootMark('ofm-lane-opencode-done'); return models }),
    ])
    if (kilo.length > 0 || opencode.length > 0) writeRosterCache(kilo, opencode)
  } catch {
    // Background refresh: boot already registered the cache or the snapshot.
  } finally {
    clearTimeout(timer)
  }
}

type SessionStartCtx = { hasUI?: boolean; ui?: { notify: (text: string, type: string) => void } }

function registerSessionStartHandler(pi: { on: (event: string, handler: (_event: any, ctx: SessionStartCtx) => void) => void }): void {
  pi.on('session_start', (_event: any, ctx: SessionStartCtx) => {
    if (ctx.hasUI === false || ctx.ui?.notify === undefined || !shouldNotice()) return
    writeAck()
    ctx.ui.notify(noticeText(), 'warning')
  })
}

type BeforeAgentStartEvent = { systemPrompt: string }

function registerBeforeAgentStartHandler(pi: { on: (event: string, handler: (event: BeforeAgentStartEvent) => any) => void }): void {
  pi.on('before_agent_start', (event: BeforeAgentStartEvent) => {
    const saver = readSaver()
    const prompts = activePrompts(saver)
    if (prompts.length === 0) return
    return { systemPrompt: `${event.systemPrompt}\n\n${prompts.map((entry: { text: string }) => entry.text).join('\n\n')}` }
  })
}

/** Exported for the chain tests, which drive the same routing decision. */
export const internals = { registerChain, clampLevel, intersectCapabilities, normalizeChains }