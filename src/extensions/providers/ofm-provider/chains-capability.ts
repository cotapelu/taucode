// chains-capability.ts — Capability intersection for OFM fallback chains.
// Extracted from chains.ts (God Object split).

/** pi's thinking levels, in the order the picker lists them. */
export const PI_LEVELS = ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max']
export const UNBOUNDED = Number.MAX_SAFE_INTEGER

/**
 * The provider/model pair the router hands each link as, plus the dimensions a
 * chain intersects across its links. `resolveLink` returns the host's own model
 * object, which carries all of these.
 */
export interface RoutedModel {
  provider?: string
  id?: string
  input?: unknown[]
  contextWindow?: number
  maxTokens?: number
  thinkingLevelMap?: Record<string, unknown> | null
  [key: string]: unknown
}

/** Input kinds every member supports. */
export function commonInputs(models: RoutedModel[]): string[] {
  return ['text', 'image'].filter((kind) =>
    models.every((model) => (model.input ?? []).includes(kind)),
  )
}

/** Thinking levels every member supports. */
export function commonLevels(models: RoutedModel[]): string[] {
  return PI_LEVELS.filter((level) => models.every((model) => supportsLevel(model, level)))
}

/** Smallest context window across members. */
export function minContextWindow(models: RoutedModel[]): number {
  return Math.min(...models.map((model) => model.contextWindow ?? UNBOUNDED))
}

/** Smallest maxTokens across members. */
export function minMaxTokens(models: RoutedModel[]): number {
  return Math.min(...models.map((model) => model.maxTokens ?? UNBOUNDED))
}

function emptyIntersection(): {
  contextWindow?: number
  maxTokens?: number
  input?: string[]
  thinkingLevels?: string[]
} {
  return {}
}

function chainThinkingLevels(models: RoutedModel[]): string[] {
  const levels = commonLevels(models)
  return levels.length > 0 ? levels : ['off']
}

/**
 * The honest capacities of a chain: the intersection, never the union.
 *
 * A chain that advertised vision because its head supports it would hand a
 * text-only fallback an image it cannot read; a chain that advertised the head's
 * 1M window would overrun a 128K fallback. Only what every link can honour is
 * advertised, and a level any link refuses is not offered.
 */
export function intersectCapabilities(
  models: ReadonlyArray<RoutedModel>,
): {
  contextWindow?: number
  maxTokens?: number
  input?: string[]
  thinkingLevels?: string[]
} {
  const members = models.filter((model): model is RoutedModel => Boolean(model))
  // No members means no intersection, which is an empty object: the caller
  // treats a missing dimension as "not advertised" rather than "empty".
  if (members.length === 0) return emptyIntersection()

  return {
    contextWindow: minContextWindow(members),
    maxTokens: minMaxTokens(members),
    input: commonInputs(members),
    thinkingLevels: chainThinkingLevels(members),
  }
}

export function supportsLevel(model: RoutedModel, level: string): boolean {
  const map = model.thinkingLevelMap
  if (map === undefined || map === null) return level === 'off'
  const mapped = map[level]
  return mapped !== null && mapped !== undefined
}
