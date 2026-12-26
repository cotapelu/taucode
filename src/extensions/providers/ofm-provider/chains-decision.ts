// chains-decision.ts — Chain decision logic for OFM fallback chains.
// Extracted from chains.ts (God Object split).
import { toStringSafe, type Chain, type ChainStrategy } from './chains-validate.js'
import type { RoutedModel } from './chains-capability.js'

const SECONDS_PER_WEEK = 604_800
const MS_PER_HOUR = 3_600_000
const QUOTA_STALE_MINUTES = 15
const QUOTA_STALE_MS = QUOTA_STALE_MINUTES * 60 * 1000
const QUOTA_FUTURE_TOLERANCE_MS = 60 * 1000
const UNBOUNDED = Number.MAX_SAFE_INTEGER
const FAILURE_THRESHOLD = 3

export interface ChainState {
  index?: number
  cursor?: number
  windowTurn?: number
  turn?: number
  walks?: number
  failures?: Record<string, number>
  lastPick?: string
}

export type MutableChainState = ChainState & Record<string, unknown>

interface AssistantMessageLike {
  role?: string
  stopReason?: string
  provider?: unknown
  model?: unknown
}

function lastAnswerIn(messages: unknown): string | undefined {
  const list: unknown[] = Array.isArray(messages) ? messages : []
  for (let index = list.length - 1; index >= 0; index -= 1) {
    const message = list[index] as AssistantMessageLike | undefined
    if (message?.role !== 'assistant') continue
    if (message.stopReason === 'error' || message.stopReason === 'aborted') continue
    if (typeof message.provider !== 'string' || typeof message.model !== 'string') continue
    return `${message.provider}/${message.model}`
  }
  return undefined
}

export interface RouterRequest {
  previous?: { model?: RoutedModel }
  failed?: { model?: RoutedModel; message?: unknown }
  messages?: unknown
  reason?: string
  state?: ChainState
  quota?: Record<string, unknown>
  usage?: Record<string, unknown>
}

function getPreviousAddress(request: RouterRequest): string | undefined {
  if (request.previous?.model) {
    return `${request.previous.model.provider ?? ''}/${request.previous.model.id ?? ''}`
  }
  return lastAnswerIn(request.messages)
}

function getFailedAddress(request: RouterRequest): string | undefined {
  return request.failed?.model ? `${request.failed.model.provider ?? ''}/${request.failed.model.id ?? ''}` : undefined
}

export function isAdvanceable(message: unknown): boolean {
  const candidate = message as { stopReason?: string; errorMessage?: unknown } | undefined | null
  if (!candidate || typeof candidate !== 'object') return false
  if (candidate.stopReason === 'aborted') return false
  const text = toStringSafe(candidate.errorMessage ?? '')
  if (/context[\s\w]{0,20}(length|window)[\s\w]{0,20}(exceed|overflow)/i.test(text)) return false
  if (/context[\s\w]{0,10}length[\s\w]{0,10}exceeded/i.test(text)) return false
  return true
}

interface QuotaWindow {
  kind?: string
  windowSeconds?: number
  remainingPercent?: number
  resetsAt?: unknown
}

interface QuotaReading {
  status?: string
  checkedAt?: unknown
  windows?: unknown
}

function isQuotaUsable(quota: QuotaReading | undefined): quota is QuotaReading {
  const checked = Date.parse(toStringSafe(quota?.checkedAt ?? ''))
  return !!quota
    && ['ok', 'available'].includes(String(quota.status ?? ''))
    && Number.isFinite(checked)
}

function isValidQuotaWindow(w: unknown): w is QuotaWindow {
  const window = w as QuotaWindow
  return typeof window.remainingPercent === 'number' && window.remainingPercent >= 0 && window.remainingPercent <= 100
}

function getQuotaReadings(row: RoutedModel, quotaMap: Record<string, QuotaReading | undefined>, now: number): QuotaWindow[] {
  const addr = `${row.provider ?? ''}/${row.id ?? ''}`
  const quota = quotaMap[addr]
  if (!isQuotaUsable(quota)) return []
  const checked = Date.parse(toStringSafe(quota.checkedAt ?? ''))
  if (!Number.isFinite(checked) || now - checked > QUOTA_STALE_MS || checked > now + QUOTA_FUTURE_TOLERANCE_MS) return []
  const windows: unknown[] = Array.isArray(quota.windows) ? quota.windows : []
  return windows.filter(isValidQuotaWindow)
}

function getUsage(usageMap: Record<string, unknown>, row: RoutedModel): number | null {
  const use = usageMap[`${row.provider ?? ''}/${row.id ?? ''}`]
  return typeof use === 'number' && Number.isFinite(use) && use >= 0 ? use : null
}

interface ScoredLink {
  row: RoutedModel
  index: number
  exhausted: boolean
  known: boolean
  reset: number
  pace: number | null
  usage: number | null
}

function linkExhausted(windows: QuotaWindow[]): boolean {
  return windows.some((w) => (w.remainingPercent ?? 1) <= 0)
}

function liveWindows(windows: QuotaWindow[]): QuotaWindow[] {
  return windows.filter((w) => (w.remainingPercent ?? 0) > 0)
}

function earliestReset(live: QuotaWindow[]): number {
  const resets = live.map((w) => Date.parse(toStringSafe(w.resetsAt ?? ''))).filter(Number.isFinite)
  return resets.length > 0 ? Math.min(...resets) : UNBOUNDED
}

function scoreLink(row: RoutedModel, index: number, request: RouterRequest, now: number): ScoredLink {
  const quotaMap = (request.quota ?? {}) as Record<string, QuotaReading | undefined>
  const usageMap = (request.usage ?? {})
  const windows = getQuotaReadings(row, quotaMap, now)
  const exhausted = linkExhausted(windows)
  const live = liveWindows(windows)
  const reset = live.length > 0 ? earliestReset(live) : UNBOUNDED
  const weekly = windows.find((w) => w.kind === 'weekly' || w.windowSeconds === SECONDS_PER_WEEK)
  const pace = getPace(weekly, now)
  const usage = getUsage(usageMap, row)
  const known = windows.length > 0
  return { row, index, exhausted, known, reset, pace, usage }
}

function buildScored(members: RoutedModel[], request: RouterRequest, now: number): ScoredLink[] {
  return members.map((row, index) => scoreLink(row, index, request, now))
}

function getPace(weekly: QuotaWindow | undefined, now: number): number | null {
  const resetsAt = weekly === undefined ? '' : toStringSafe(weekly.resetsAt ?? '')
  if (!weekly || !Number.isFinite(Date.parse(resetsAt))) return null
  const hours = (Date.parse(resetsAt) - now) / MS_PER_HOUR
  const remaining = weekly.remainingPercent ?? 0
  return hours > 0 ? remaining / Math.max(hours, 1 / 60) : null
}

function compareKnown(left: ScoredLink, right: ScoredLink, key: 'pace' | 'usage', descending = false): number {
  const leftValue = left[key]
  const rightValue = right[key]
  const leftHas = leftValue !== null
  const rightHas = rightValue !== null
  if (leftHas !== rightHas) return leftHas ? -1 : 1
  if (!leftHas || !rightHas || leftValue === rightValue) return 0
  return descending ? rightValue - leftValue : leftValue - rightValue
}

function strategyComparator(strategy: ChainStrategy): (left: ScoredLink, right: ScoredLink) => number {
  if (strategy === 'usage') return (left, right) => compareKnown(left, right, 'usage')
  if (strategy === 'pace') return (left, right) => compareKnown(left, right, 'pace', true)
  return (left, right) => {
    if (left.known !== right.known) return left.known ? -1 : 1
    return left.reset - right.reset
  }
}

function sortScored(scored: ScoredLink[], strategy: ChainStrategy): ScoredLink[] {
  const compareStrategy = strategyComparator(strategy)
  return scored
    .filter((v) => !v.exhausted)
    .sort((left, right) => {
      if (left.exhausted !== right.exhausted) return left.exhausted ? 1 : -1
      const byStrategy = compareStrategy(left, right)
      return byStrategy !== 0 ? byStrategy : left.index - right.index
    })
}

function pickBestLink(chain: Chain, members: RoutedModel[], request: RouterRequest): number {
  const now = Date.now()
  const scored = buildScored(members, request, now)
  const sorted = sortScored(scored, chain.strategy)
  return sorted[0]?.index ?? 0
}

function wrap(index: number, total: number): number {
  return ((index % total) + total) % total
}

function currentIndex(state: ChainState, total: number): number {
  const idx = state.index ?? 0
  return wrap(Number.isFinite(idx) ? idx : 0, total)
}

function positionOf(members: RoutedModel[], wanted: string): number {
  return members.findIndex((model) => `${model.provider ?? ''}/${model.id ?? ''}` === wanted)
}

function advanceFrom(wanted: string, state: ChainState, members: RoutedModel[]): MutableChainState {
  const position = positionOf(members, wanted)
  const next = wrap((position >= 0 ? position : currentIndex(state, members.length)) + 1, members.length)
  return { ...state, index: next, walks: (state.walks ?? 0) + 1 }
}

function isWalkLeft(state: ChainState, total: number): boolean {
  return (state.walks ?? 0) < Math.max(1, total - 1)
}

function address(model: RoutedModel | undefined | null): string {
  return `${model?.provider ?? ''}/${model?.id ?? ''}`
}

function isLastPickDead(state: ChainState, previousAddress: string | undefined): boolean {
  return typeof state.lastPick === 'string' && state.lastPick !== ''
    && state.lastPick !== previousAddress
}

function resolveDeadAddress(
  state: ChainState,
  previousAddress: string | undefined,
  failedAddress: string | undefined,
  request: RouterRequest,
  total: number,
): string | undefined {
  if (failedAddress !== undefined) {
    return isAdvanceable(request.failed?.message) ? failedAddress : undefined
  }
  return isLastPickDead(state, previousAddress) && isWalkLeft(state, total) ? state.lastPick : undefined
}

function clearFailureStreak(state: MutableChainState, previousAddress: string | undefined): MutableChainState {
  if (typeof state.lastPick !== 'string' || state.lastPick === '' || previousAddress !== state.lastPick) return state
  const failures = { ...state.failures }
  if (failures[state.lastPick]) delete failures[state.lastPick]
  return { ...state, walks: 0, failures }
}

function roundRobinTurn(chain: Chain, state: MutableChainState, total: number): MutableChainState {
  const cursor = typeof state.cursor === 'number' && Number.isFinite(state.cursor) ? state.cursor : 0
  const windowTurn = (typeof state.windowTurn === 'number' && Number.isFinite(state.windowTurn) ? state.windowTurn : 0) + 1
  const full = windowTurn >= chain.stickyLimit
  return {
    ...state,
    index: wrap(cursor, total),
    windowTurn: full ? 0 : windowTurn,
    cursor: full ? cursor + 1 : cursor,
    turn: (typeof state.turn === 'number' && Number.isFinite(state.turn) ? state.turn : 0) + 1,
  }
}

function fallbackTurn(state: MutableChainState, total: number, members: RoutedModel[]): MutableChainState {
  const failures = state.failures ?? {}
  let idx = 0
  for (let i = 0; i < total; i++) {
    const addr = address(members[i])
    if ((failures[addr] ?? 0) < FAILURE_THRESHOLD) { idx = i; break }
  }
  return { ...state, index: idx, turn: 0 }
}

function recordDeadFailure(dead: string, state: MutableChainState, members: RoutedModel[]): MutableChainState {
  const failures = { ...state.failures }
  failures[dead] = (failures[dead] ?? 0) + 1
  return { ...advanceFrom(dead, state, members), turn: 0, failures }
}

function isScoredStrategy(strategy: ChainStrategy): boolean {
  return ['smart', 'usage', 'pace'].includes(strategy)
}

function scoredTurn(
  chain: Chain,
  members: RoutedModel[],
  request: RouterRequest,
  state: MutableChainState,
): { state: MutableChainState } {
  return { state: { ...state, index: pickBestLink(chain, members, request), turn: 0 } }
}

function roundRobinPick(
  chain: Chain,
  state: MutableChainState,
  total: number,
): { state: MutableChainState } {
  return { state: roundRobinTurn(chain, state, total) }
}

function fallbackPick(
  state: MutableChainState,
  total: number,
  members: RoutedModel[],
): { state: MutableChainState } {
  return { state: fallbackTurn(state, total, members) }
}

function userTurnPick(
  chain: Chain,
  members: RoutedModel[],
  request: RouterRequest,
  state: MutableChainState,
  dead: string | undefined,
): { state: MutableChainState } {
  const total = members.length
  if (dead !== undefined) return { state: recordDeadFailure(dead, state, members) }
  if (isScoredStrategy(chain.strategy)) return scoredTurn(chain, members, request, state)
  if (chain.strategy === 'round-robin') return roundRobinPick(chain, state, total)
  return fallbackPick(state, total, members)
}

function applyRequestTransitions(
  chain: Chain,
  members: RoutedModel[],
  request: RouterRequest,
  state: MutableChainState,
  dead: string | undefined,
): MutableChainState {
  if (request.reason === 'retry' && dead !== undefined) state = advanceFrom(dead, state, members)
  if (request.reason === 'user') state = userTurnPick(chain, members, request, state, dead).state
  return state
}

function finalPick(state: MutableChainState, total: number, members: RoutedModel[]): { index: number; state: MutableChainState } {
  const index = currentIndex(state, total)
  return { index, state: { ...state, lastPick: address(members[index]) } }
}

function prepareLinkState(
  turn: RouterRequest,
): { state: MutableChainState; previousAddress: string | undefined; failedAddress: string | undefined } {
  const state = initialState(turn)
  const previousAddress = getPreviousAddress(turn)
  const failedAddress = getFailedAddress(turn)
  return { state, previousAddress, failedAddress }
}

function initialState(request: RouterRequest): MutableChainState {
  const bare: MutableChainState = { index: 0, cursor: 0, windowTurn: 0, turn: 0, walks: 0, failures: {} }
  return request.state ? { ...bare, ...request.state } : bare
}

function continuationPick(
  members: RoutedModel[],
  turn: RouterRequest,
  previousAddress: string | undefined,
  state: MutableChainState,
): { index: number; state: MutableChainState } | null {
  if (turn.reason !== 'continuation') return null
  if (!previousAddress) return null
  const index = members.findIndex((m) => address(m) === previousAddress)
  return index >= 0 ? { index, state } : null
}

export function decideLink({
  chain,
  members,
  request,
}: {
  chain: Chain
  members: RoutedModel[]
  request?: RouterRequest
}): { index: number; state: MutableChainState } {
  const turn: RouterRequest = request ?? {}
  const { state: initialState, previousAddress, failedAddress } = prepareLinkState(turn)
  const dead = resolveDeadAddress(initialState, previousAddress, failedAddress, turn, members.length)
  let state = clearFailureStreak(initialState, previousAddress)
  const continuation = continuationPick(members, turn, previousAddress, state)
  if (continuation) return continuation
  state = applyRequestTransitions(chain, members, turn, state, dead)
  return finalPick(state, members.length, members)
}
