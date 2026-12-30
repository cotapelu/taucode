/**
 * chains-decision.ts — branch-complete suite for the ?? / dead-arm inventory.
 *
 * chains.test.ts pins the decideLink state machine's happy paths; this file
 * targets the 32 arms the per-file coverage scan left uncovered: nullish
 * `??` fallbacks in address building, quota staleness/future rejection,
 * usage/pace comparators, wrap bounds, and the continuation/clear-streak
 * edges. Pure decision logic — no mocks, real Date.now() with minute/hour
 * margins (no flake surface).
 */
import { describe, it, expect } from 'vitest';

import { decideLink, isAdvanceable } from '../chains-decision.js';
import type { Chain } from '../chains-validate.js';
import type { RoutedModel } from '../chains-capability.js';

const chain = (strategy: string, stickyLimit = 2) =>
  ({ strategy, stickyLimit } as unknown as Chain);
const m = (id: string, provider?: string): RoutedModel => ({ id, provider });

const HOUR = 3_600_000;
const nowIso = (offsetMs = 0) => new Date(Date.now() + offsetMs).toISOString();
const quota = (over: Record<string, unknown> = {}) => ({
  status: 'ok',
  checkedAt: nowIso(),
  windows: [{ kind: 'daily', remainingPercent: 50, resetsAt: nowIso(HOUR) }],
  ...over,
});
const exhaustedQuota = (over: Record<string, unknown> = {}) => quota({
  windows: [{ kind: 'daily', remainingPercent: 0, resetsAt: nowIso(HOUR) }],
  ...over,
});

describe('isAdvanceable', () => {
  it('rejects aborted, context-overflow, and non-object candidates; accepts plain errors', () => {
    expect(isAdvanceable({ stopReason: 'aborted' })).toBe(false);
    expect(isAdvanceable({ stopReason: 'error', errorMessage: 'Context window length exceeded' })).toBe(false);
    expect(isAdvanceable({ stopReason: 'error', errorMessage: 'context length exceed' })).toBe(false);
    expect(isAdvanceable(null)).toBe(false);
    expect(isAdvanceable('string')).toBe(false);
    expect(isAdvanceable({ stopReason: 'error', errorMessage: 'rate limited' })).toBe(true);
    expect(isAdvanceable({ stopReason: 'end_turn' })).toBe(true);
  });
});

describe('previous/failed address resolution', () => {
  it('continuation matches a provider-less previous address (?? arm in address building)', () => {
    const out = decideLink({
      chain: chain('fallback'),
      members: [m('x')],
      request: { reason: 'continuation', previous: { model: { id: 'x' } } },
    });
    expect(out.index).toBe(0);
  });

  it('retry advances from a dead lastPick found at a provider-less member position', () => {
    // members: p1/a, /x, p3/c — lastPick '/x' is dead (no previous address),
    // walks starts nullish → 0+1; positionOf matches the provider-less member.
    const out = decideLink({
      chain: chain('fallback'),
      members: [m('a', 'p1'), m('x'), m('c', 'p3')],
      request: { reason: 'retry', state: { lastPick: '/x' } },
    });
    expect(out.index).toBe(2);
    expect(out.state.walks).toBe(1);
    expect(out.state.lastPick).toBe('p3/c');
  });

  it('a non-advanceable failed message yields no dead address (no advance)', () => {
    const out = decideLink({
      chain: chain('fallback'),
      members: [m('x'), m('y', 'p2')],
      request: {
        reason: 'retry',
        failed: { model: { id: 'x' }, message: { stopReason: 'error', errorMessage: 'Context window length exceeded' } },
      },
    });
    expect(out.index).toBe(0);
    expect(out.state.lastPick).toBe('/x');
  });

  it('an advanceable failed message becomes the dead address and advances (?? arm on provider)', () => {
    const out = decideLink({
      chain: chain('fallback'),
      members: [m('x'), m('y', 'p2')],
      request: {
        reason: 'retry',
        failed: { model: { id: 'x' }, message: { stopReason: 'error', errorMessage: 'rate limited' } },
      },
    });
    expect(out.index).toBe(1);
    expect(out.state.lastPick).toBe('p2/y');
  });
});

describe('quota staleness and future rejection (smart strategy)', () => {
  const members = [m('a', 'pa'), m('b', 'pb')];

  it('a FRESH exhausted quota excludes the link', () => {
    const out = decideLink({
      chain: chain('smart'),
      members,
      request: { reason: 'user', quota: { 'pa/a': exhaustedQuota() } },
    });
    expect(out.index).toBe(1); // exhausted A filtered out → B
  });

  it('a STALE exhausted quota (20min old) is rejected → unknown → tie keeps index 0', () => {
    const out = decideLink({
      chain: chain('smart'),
      members,
      request: { reason: 'user', quota: { 'pa/a': exhaustedQuota({ checkedAt: nowIso(-20 * 60_000) }) } },
    });
    expect(out.index).toBe(0);
  });

  it('a FUTURE quota beyond the 1min tolerance is rejected → index 0', () => {
    const out = decideLink({
      chain: chain('smart'),
      members,
      request: { reason: 'user', quota: { 'pa/a': exhaustedQuota({ checkedAt: nowIso(2 * 60_000) }) } },
    });
    expect(out.index).toBe(0);
  });

  it('a quota WITHOUT status is unusable (?? arm) — exhausted-if-usable quota must not filter the link', () => {
    // If the status fallback wrongly passed, A would be known+exhausted →
    // filtered → index 1. Rejecting it leaves both unknown → tie → index 0.
    const out = decideLink({
      chain: chain('smart'),
      members,
      request: { reason: 'user', quota: { 'pa/a': quota({ status: undefined, windows: [{ kind: 'daily', remainingPercent: 0, resetsAt: nowIso(HOUR) }] }) } },
    });
    expect(out.index).toBe(0);
  });
});

describe('usage strategy comparator', () => {
  const members = [m('b', 'pb'), m('a', 'pa')]; // A is at index 1 on purpose

  it('the only member with usage wins regardless of position', () => {
    const out = decideLink({ chain: chain('usage'), members, request: { reason: 'user', usage: { 'pa/a': 5 } } });
    expect(out.index).toBe(1);
  });

  it('lower usage wins when both are known (ascending)', () => {
    const out = decideLink({ chain: chain('usage'), members, request: { reason: 'user', usage: { 'pa/a': 5, 'pb/b': 9 } } });
    expect(out.index).toBe(1);
  });

  it('a negative usage value is invalid → unknown → tie keeps position order', () => {
    const out = decideLink({ chain: chain('usage'), members, request: { reason: 'user', usage: { 'pa/a': -1 } } });
    expect(out.index).toBe(0);
  });

  it('zero usage is valid (>= 0) → known wins over unknown', () => {
    const out = decideLink({ chain: chain('usage'), members, request: { reason: 'user', usage: { 'pa/a': 0 } } });
    expect(out.index).toBe(1);
  });
});

describe('pace strategy comparator', () => {
  it('higher pace wins; swapping member order keeps the same winner', () => {
    const weeklyA = { kind: 'weekly', remainingPercent: 50, resetsAt: nowIso(2 * HOUR) }; // pace 25
    const weeklyB = { kind: 'weekly', remainingPercent: 10, resetsAt: nowIso(1 * HOUR) }; // pace 10
    const forward = decideLink({
      chain: chain('pace'),
      members: [m('a', 'pa'), m('b', 'pb')],
      request: { reason: 'user', quota: { 'pa/a': quota({ windows: [weeklyA] }), 'pb/b': quota({ windows: [weeklyB] }) } },
    });
    expect(forward.index).toBe(0);

    const swapped = decideLink({
      chain: chain('pace'),
      members: [m('b', 'pb'), m('a', 'pa')],
      request: { reason: 'user', quota: { 'pa/a': quota({ windows: [weeklyA] }), 'pb/b': quota({ windows: [weeklyB] }) } },
    });
    expect(swapped.index).toBe(1); // A is now at index 1 but still wins — comparator, not position
  });

  it('a weekly window without resetsAt yields a null pace → the paced link wins', () => {
    const noReset = { kind: 'weekly', remainingPercent: 50 }; // resetsAt missing → ?? '' → NaN → null
    const withReset = { kind: 'weekly', remainingPercent: 10, resetsAt: nowIso(HOUR) };
    const out = decideLink({
      chain: chain('pace'),
      members: [m('a', 'pa'), m('b', 'pb')],
      request: { reason: 'user', quota: { 'pa/a': quota({ windows: [noReset] }), 'pb/b': quota({ windows: [withReset] }) } },
    });
    expect(out.index).toBe(1);
  });
});

describe('sorting and index bounds', () => {
  it('all links exhausted → empty sort → index 0 with the first member recorded', () => {
    const out = decideLink({
      chain: chain('smart'),
      members: [m('a', 'pa'), m('b', 'pb')],
      request: { reason: 'user', quota: { 'pa/a': exhaustedQuota(), 'pb/b': exhaustedQuota() } },
    });
    expect(out.index).toBe(0);
    expect(out.state.lastPick).toBe('pa/a');
  });

  it('a nullish state.index falls back to 0', () => {
    const out = decideLink({
      chain: chain('fallback'),
      members: [m('a', 'p1'), m('b', 'p1'), m('c', 'p2')],
      request: { state: { index: null as unknown as number } },
    });
    expect(out.index).toBe(0);
  });

  it('a non-finite state.index falls back to 0', () => {
    const out = decideLink({
      chain: chain('fallback'),
      members: [m('a', 'p1'), m('b', 'p1'), m('c', 'p2')],
      request: { state: { index: Number.NaN } },
    });
    expect(out.index).toBe(0);
  });

  it('a negative index wraps to the last position', () => {
    const out = decideLink({
      chain: chain('fallback'),
      members: [m('a', 'p1'), m('b', 'p1'), m('c', 'p2')],
      request: { state: { index: -1 } },
    });
    expect(out.index).toBe(2);
  });
});

describe('fallback turn and failure threshold', () => {
  it('resolves the first below-threshold address, incl. provider-less members (?? arms)', () => {
    const out = decideLink({
      chain: chain('fallback'),
      members: [m('x'), m('y', 'p2')],
      request: { reason: 'user' },
    });
    expect(out.index).toBe(0);
    expect(out.state.lastPick).toBe('/x');
  });

  it('skips addresses already at the failure threshold', () => {
    const out = decideLink({
      chain: chain('fallback'),
      members: [m('x'), m('y', 'p2')],
      request: { reason: 'user', state: { failures: { '/x': 3 } } },
    });
    expect(out.index).toBe(1);
    expect(out.state.lastPick).toBe('p2/y');
  });
});

describe('continuation edges', () => {
  const members = [m('a', 'p1'), m('b', 'p1')];

  it('continuation without a previous address falls through to the bare state', () => {
    const out = decideLink({ chain: chain('fallback'), members, request: { reason: 'continuation' } });
    expect(out.index).toBe(0);
  });

  it('continuation with an unknown previous address falls through', () => {
    const out = decideLink({
      chain: chain('fallback'),
      members,
      request: { reason: 'continuation', previous: { model: { provider: 'ghost', id: 'm' } } },
    });
    expect(out.index).toBe(0);
  });
});

describe('no-request and failure-streak clearing', () => {
  it('decideLink without a request yields the bare first pick', () => {
    const out = decideLink({ chain: chain('fallback'), members: [m('a', 'p1'), m('b', 'p1')] });
    expect(out.index).toBe(0);
    expect(out.state.lastPick).toBe('p1/a');
  });

  it('clears the lastPick failure and resets walks when the streak matches the previous address', () => {
    const out = decideLink({
      chain: chain('fallback'),
      members: [m('a', 'p1'), m('b', 'p1')],
      request: {
        previous: { model: { provider: 'p1', id: 'a' } },
        state: { lastPick: 'p1/a', failures: { 'p1/a': 2, 'p1/b': 1 }, walks: 1 },
      },
    });
    expect(out.state.failures).toEqual({ 'p1/b': 1 });
    expect(out.state.walks).toBe(0);
    expect(out.index).toBe(0);
  });

  it('keeps failures when lastPick is an empty string (early return)', () => {
    const out = decideLink({
      chain: chain('fallback'),
      members: [m('a', 'p1')],
      request: { state: { lastPick: '', failures: { '': 1 } } },
    });
    expect(out.state.failures).toEqual({ '': 1 });
    expect(out.index).toBe(0);
  });

  it('an exhausted walk budget (walks >= max(1, total-1)) makes lastPick not-dead', () => {
    const out = decideLink({
      chain: chain('fallback'),
      members: [m('a', 'p1'), m('b', 'p1'), m('c', 'p2')],
      request: { reason: 'retry', state: { lastPick: 'p1/a', walks: 5 } },
    });
    expect(out.index).toBe(0); // no advance: walk budget exhausted
    expect(out.state.walks).toBe(5);
  });
});

describe('remaining reachable arms', () => {
  it('a quota whose windows are not an array is treated as having no windows', () => {
    const out = decideLink({
      chain: chain('smart'),
      members: [m('a', 'pa'), m('b', 'pb')],
      request: { reason: 'user', quota: { 'pa/a': quota({ windows: 'not-an-array' }) } },
    });
    expect(out.index).toBe(0); // unknown → tie keeps position order
  });

  it('a weekly window resetting in the PAST yields a null pace', () => {
    const pastReset = { kind: 'weekly', remainingPercent: 50, resetsAt: nowIso(-HOUR) };
    const futureReset = { kind: 'weekly', remainingPercent: 10, resetsAt: nowIso(HOUR) };
    const out = decideLink({
      chain: chain('pace'),
      members: [m('a', 'pa'), m('b', 'pb')],
      request: { reason: 'user', quota: { 'pa/a': quota({ windows: [pastReset] }), 'pb/b': quota({ windows: [futureReset] }) } },
    });
    expect(out.index).toBe(1); // A: hours < 0 → null pace; B known → wins
  });

  it('a first-position member with usage wins via the left-has comparator arm', () => {
    const out = decideLink({
      chain: chain('usage'),
      members: [m('a', 'pa'), m('b', 'pb')],
      request: { reason: 'user', usage: { 'pa/a': 5 } },
    });
    expect(out.index).toBe(0);
  });
});

describe('lastAnswerIn fallback (no previous.model)', () => {
  it('derives the previous address from the last usable assistant message', () => {
    // Messages walked back-to-front: a non-assistant, an errored assistant,
    // an aborted assistant, and a provider/model-less assistant are all
    // skipped; the last usable one wins.
    const out = decideLink({
      chain: chain('fallback'),
      members: [m('a', 'p1'), m('b', 'p2')],
      request: {
        reason: 'continuation',
        messages: [
          { role: 'assistant', stopReason: 'error', provider: 'p2', model: 'b' },
          { role: 'user', content: 'hi' },
          { role: 'assistant', stopReason: 'aborted', provider: 'px', model: 'mx' },
          { role: 'assistant', provider: 42, model: 'nope' },
          { role: 'assistant', stopReason: 'end_turn', provider: 'p2', model: 'b' },
        ],
      },
    });
    // previousAddress 'p2/b' matches member b → continuation pins it
    expect(out.index).toBe(1);
  });

  it('yields no address when no message is usable', () => {
    const out = decideLink({
      chain: chain('fallback'),
      members: [m('a', 'p1')],
      request: { reason: 'continuation', messages: [{ role: 'user' }, 'not-an-object'] },
    });
    // no previousAddress → continuationPick returns null → bare pick
    expect(out.index).toBe(0);
  });
});

describe('dead-pick recording on user turns', () => {
  const members = [m('a', 'p1'), m('b', 'p2')];
  const previous = { model: { provider: 'px', id: 'mx' } }; // differs from lastPick → lastPick is dead

  it('records the first death (?? 0 arm) and advances', () => {
    const out = decideLink({
      chain: chain('fallback'),
      members,
      request: { reason: 'user', previous, state: { lastPick: 'p1/a' } },
    });
    // dead 'p1/a': walks 0 < max(1, 1) ✓ → recordDeadFailure → advanceFrom position 0 → next 1
    expect(out.state.failures).toEqual({ 'p1/a': 1 });
    expect(out.index).toBe(1);
    expect(out.state.lastPick).toBe('p2/b');
  });

  it('increments an existing failure count (?? already-hit arm)', () => {
    const out = decideLink({
      chain: chain('fallback'),
      members,
      request: { reason: 'user', previous, state: { lastPick: 'p1/a', walks: 0, failures: { 'p1/a': 1 } } },
    });
    expect(out.state.failures).toEqual({ 'p1/a': 2 });
  });
});

describe('id-less members and addresses (remaining reachable ?? arms)', () => {
  it('previous.model without id builds a provider-only address (id ?? arm)', () => {
    const out = decideLink({
      chain: chain('fallback'),
      members: [m('a', 'p1')],
      request: { reason: 'continuation', previous: { model: { provider: 'p' } } },
    });
    // 'p/' matches no member → falls through to the bare pick
    expect(out.index).toBe(0);
  });

  it('failed.model without id builds a provider-only address (id ?? arm)', () => {
    const out = decideLink({
      chain: chain('fallback'),
      members: [m('a', 'p1'), m('b', 'p2')],
      request: {
        reason: 'retry',
        failed: { model: { provider: 'p' }, message: { stopReason: 'error', errorMessage: 'rate limited' } },
      },
    });
    // dead 'p/' is not at any position → positionOf -1 → currentIndex fallback → wrap(0+1)
    expect(out.index).toBe(1);
  });

  it('quota lookups hit provider-less and id-less member addresses (?? arms)', () => {
    const out = decideLink({
      chain: chain('smart'),
      members: [m('x'), { provider: 'p' } as RoutedModel],
      request: { reason: 'user', quota: { '/x': exhaustedQuota(), 'p/': exhaustedQuota() } },
    });
    // both exhausted → empty sort → index 0
    expect(out.index).toBe(0);
  });

  it('usage lookups hit provider-less and id-less member addresses (?? arms)', () => {
    const out = decideLink({
      chain: chain('usage'),
      members: [{ provider: 'p' } as RoutedModel, m('x')],
      request: { reason: 'user', usage: { '/x': 3 } },
    });
    // 'p/' unknown, '/x' known → the known member wins → index 1
    expect(out.index).toBe(1);
  });

  it('positionOf matches an id-less member (id ?? arm)', () => {
    const out = decideLink({
      chain: chain('fallback'),
      members: [m('a', 'p1'), { provider: 'p4' } as RoutedModel],
      request: { reason: 'retry', state: { lastPick: 'p4/' } },
    });
    // dead 'p4/' sits at position 1 → next = wrap(2, 2) = 0
    expect(out.index).toBe(0);
    expect(out.state.lastPick).toBe('p1/a');
  });

  it('finalPick records an id-less member address (id ?? arm)', () => {
    const out = decideLink({
      chain: chain('fallback'),
      members: [m('x'), { provider: 'p2' } as RoutedModel],
      request: { reason: 'user', state: { failures: { '/x': 3 } } },
    });
    // fallbackTurn skips '/x' (threshold) → idx 1 → lastPick 'p2/'
    expect(out.index).toBe(1);
    expect(out.state.lastPick).toBe('p2/');
  });
});

// [NOT TESTABLE — the arm-classes left in chains-decision.ts, each proven
// unreachable by construction (hit-data verified: arm-1-of-binary-expr = the
// ?? fallback side, zero after this suite):
//  1. isAdvanceable's SECOND context regex (`context…length…exceeded`):
//     regex 2 ⊆ regex 1 — the first check always returns before the second
//     can fire.
//  2. linkExhausted/liveWindows' `remainingPercent ?? 1` / `?? 0` arms:
//     getQuotaReadings filters through isValidQuotaWindow, which requires
//     typeof remainingPercent === 'number'.
//  3. sortScored's `left.exhausted !== right.exhausted` arm: the comparator
//     runs AFTER `.filter((v) => !v.exhausted)`.
//  4. getQuotaReadings' second `quota.checkedAt ?? ''` parse: isQuotaUsable
//     already required Number.isFinite(Date.parse(...)).
//  5. getPace's `weekly.remainingPercent ?? 0`: same isValidQuotaWindow gate.
//  6. advanceFrom/isWalkLeft/fallbackTurn's `walks ?? 0` / `failures ?? {}`:
//     initialState's bare ALWAYS initializes walks: 0 and failures: {} — a
//     missing JSON key leaves the bare values (spread of an absent key does
//     not overwrite), so only an explicit `undefined` VALUE would reach the
//     fallback; that is not a production input shape (JSON cannot carry it).
// The id-less/provider-less address arms (previous/failed/quota/usage/
// positionOf/address) ARE covered above — RoutedModel fields are optional,
// so those nullish arms are genuine production inputs.]
