/**
 * MultiAgentRuntime — branch-complete suite.
 *
 * Pre-analysis:
 * - Export Map: MultiAgentRuntime class + multiAgentRuntime singleton.
 *   This suite exercises fresh instances (the singleton is covered by
 *   multi-agent-flow.test.ts through the tool layer).
 * - Mocked seams: the SDK session factory trio (worker/runtime creation is
 *   integration scope), child-tools.setCurrentChildId (global side effect),
 *   and the message bus (it has its OWN suite — message-bus.test.ts — so here
 *   it is a controllable fake to keep tests deterministic and isolated).
 * - The 10s waitForAssistantOutput timer is exercised with fake timers in
 *   exactly one test; every other spawn resolves via a synthetic agent_end.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const sdkMocks = vi.hoisted(() => ({
  createAgentSessionRuntime: vi.fn(),
  createAgentSessionFromServices: vi.fn(),
  inMemory: vi.fn(),
}));

vi.mock('@earendil-works/pi-coding-agent', () => ({
  createAgentSessionRuntime: sdkMocks.createAgentSessionRuntime,
  createAgentSessionFromServices: sdkMocks.createAgentSessionFromServices,
  SessionManager: { inMemory: sdkMocks.inMemory },
}));

const childToolsMocks = vi.hoisted(() => ({
  setCurrentChildId: vi.fn(),
  // Distinctive sentinel so the spawn test can prove the wiring passes the
  // per-child bound definitions through to the SDK factory (Cycle 93).
  buildChildToolDefinitions: vi.fn(() => [{ name: 'bound-child-tool' }] as never),
}));
vi.mock('../child-tools.js', () => ({
  setCurrentChildId: childToolsMocks.setCurrentChildId,
  buildChildToolDefinitions: childToolsMocks.buildChildToolDefinitions,
}));

const busMocks = vi.hoisted(() => {
  const handlers: Array<(msg: unknown) => void> = [];
  return {
    handlers,
    sendToParent: vi.fn(),
    onParentMessage: vi.fn((cb: (msg: unknown) => void) => {
      handlers.push(cb);
      return () => {
        const i = handlers.indexOf(cb);
        if (i >= 0) handlers.splice(i, 1);
      };
    }),
  };
});
vi.mock('../message-bus.js', () => ({
  messageBus: { sendToParent: busMocks.sendToParent, onParentMessage: busMocks.onParentMessage },
}));

import { MultiAgentRuntime } from '../multi-agent-runtime.js';
import type { ParentToChildMessage } from '../types.js';

/** A session whose prompt/subscribe/dispose are observable and controllable. */
function createFakeSession() {
  const handlers = new Set<(event: unknown) => void>();
  return {
    prompt: vi.fn(async () => undefined),
    subscribe: vi.fn((cb: (event: unknown) => void) => {
      handlers.add(cb);
      return () => { handlers.delete(cb); };
    }),
    dispose: vi.fn(async () => undefined),
    emit: (event: unknown) => { for (const cb of [...handlers]) cb(event); },
    handlerCount: () => handlers.size,
  };
}

const SERVICES = { cwd: '/proj', agentDir: '/agent', diagnostics: [] } as never;

function configuredRuntime(session: ReturnType<typeof createFakeSession>, extra: Record<string, unknown> = {}) {
  const rt = new MultiAgentRuntime();
  rt.setParentConfig({ cwd: '/proj', agentDir: '/agent', tools: [], services: SERVICES } as never);
  sdkMocks.inMemory.mockReturnValue({});
  sdkMocks.createAgentSessionFromServices.mockResolvedValue({ session, extensionsResult: {}, ...extra });
  let factoryResult: Record<string, unknown> | undefined;
  sdkMocks.createAgentSessionRuntime.mockImplementation(async (factory: () => Promise<Record<string, unknown>>) => {
    factoryResult = await factory();
    return { ...factoryResult, dispose: vi.fn(async () => undefined) };
  });
  return { rt, getFactoryResult: () => factoryResult };
}

async function spawnOne(rt: MultiAgentRuntime, mission = 'M'): Promise<string> {
  return rt.spawnChild({ type: 'llm', mission, context: { k: 1 }, tools: ['t'] });
}

/** Flush pending microtasks so the fire-and-forget runTask reaches prompt(). */
async function untilPromptCalled(session: ReturnType<typeof createFakeSession>) {
  await vi.waitFor(() => expect(session.prompt).toHaveBeenCalled());
}

beforeEach(() => {
  vi.clearAllMocks();
  busMocks.handlers.length = 0;
});

afterEach(() => {
  vi.useRealTimers();
});

describe('spawnChild — guards and wiring', () => {
  it('rejects when the parent config was never set', async () => {
    const rt = new MultiAgentRuntime();
    await expect(spawnOne(rt)).rejects.toThrow('Parent config not set. Call setParentConfig() first.');
  });

  it('returns a counter-based child id, registers the instance, and prompts with the mission payload', async () => {
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);

    const childId = await spawnOne(rt, 'analyse the repo');

    expect(childId).toMatch(/^child-1-\d+$/);
    const instance = rt.children.get(childId);
    expect(instance?.status).toBe('running');
    expect(instance?.config.mission).toBe('analyse the repo');
    expect(childToolsMocks.setCurrentChildId).toHaveBeenCalledWith(childId);
    // Cycle 93 wiring: the child session must receive the advertised child
    // tools with THIS child's id bound (previously customTools was never
    // passed — the child->parent channel the prompt advertises was dead).
    expect(childToolsMocks.buildChildToolDefinitions).toHaveBeenCalledWith(childId);
    const factoryOpts = sdkMocks.createAgentSessionFromServices.mock.calls[0]?.[0] as
      | { customTools?: unknown }
      | undefined;
    expect(factoryOpts?.customTools).toEqual([{ name: 'bound-child-tool' }]);
    await untilPromptCalled(session);
    const promptText = session.prompt.mock.calls[0][0] as string;
    expect(promptText).toContain('Mission: analyse the repo');
    expect(promptText).toContain('"k":1');
    expect(promptText).toContain('emitFinding');
  });

  it('increments the child counter across spawns', async () => {
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);
    const first = await spawnOne(rt);
    const second = await spawnOne(rt);
    expect(first).toMatch(/^child-1-/);
    expect(second).toMatch(/^child-2-/);
  });

  it('builds the child runtime result with modelFallbackMessage only when the SDK provided one', async () => {
    const session = createFakeSession();
    const withFallback = configuredRuntime(session, { modelFallbackMessage: 'fallback!' });
    await spawnOne(withFallback.rt);
    expect(withFallback.getFactoryResult()).toMatchObject({ modelFallbackMessage: 'fallback!', extensionsResult: {} });

    const without = configuredRuntime(session);
    await spawnOne(without.rt);
    expect(without.getFactoryResult()).not.toHaveProperty('modelFallbackMessage');
  });
});

describe('sendToChild — dispatch', () => {
  it('throws for an unknown child', async () => {
    const { rt } = configuredRuntime(createFakeSession());
    expect(() => rt.sendToChild('ghost', { type: 'cancel' } as ParentToChildMessage)).toThrow('Child not found: ghost');
  });

  it('marks a cancel message as terminated with a completion timestamp', async () => {
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);
    const childId = await spawnOne(rt);

    rt.sendToChild(childId, { type: 'cancel' } as ParentToChildMessage);

    const instance = rt.children.get(childId);
    expect(instance?.status).toBe('terminated');
    expect(instance?.completedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('queues non-task/non-cancel messages on the instance queue', async () => {
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);
    const childId = await spawnOne(rt);

    rt.sendToChild(childId, { type: 'input', payload: { text: 'hi' } } as unknown as ParentToChildMessage);

    expect(rt.children.get(childId)?.messageQueue).toHaveLength(1);
  });
});

describe('task completion — agent_end handling', () => {
  it('completes with the extracted assistant text and pushes a result to the bus', async () => {
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);
    const childId = await spawnOne(rt);
    await untilPromptCalled(session);

    session.emit({ type: 'agent_end', messages: [
      { role: 'user', content: 'question' },
      { role: 'assistant', content: [{ type: 'text', text: 'part-1' }, { type: 'image' }, { type: 'text' }, { type: 'text', text: 'part-2' }] },
    ] });

    await vi.waitFor(() => expect(rt.children.get(childId)?.status).toBe('completed'));
    const instance = rt.children.get(childId);
    expect(instance?.result).toBe('part-1part-2'); // non-text filtered, missing text → ''
    expect(instance?.completedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(session.handlerCount()).toBe(0); // unsubscribed on completion
    const resultMsg = busMocks.sendToParent.mock.calls.at(-1)?.[0] as { type: string; payload: { output: string } };
    expect(resultMsg.type).toBe('result');
    expect(resultMsg.payload.output).toBe('part-1part-2');
  });

  it('resolves null output when agent_end carries no messages (→ "(no output)")', async () => {
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);
    const childId = await spawnOne(rt);
    await untilPromptCalled(session);

    session.emit({ type: 'agent_end' });

    await vi.waitFor(() => expect(rt.children.get(childId)?.status).toBe('completed'));
    expect(rt.children.get(childId)?.result).toBeNull();
    const resultMsg = busMocks.sendToParent.mock.calls.at(-1)?.[0] as { payload: { output: string } };
    expect(resultMsg.payload.output).toBe('(no output)');
  });

  it('resolves null when no assistant message is present', async () => {
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);
    const childId = await spawnOne(rt);
    await untilPromptCalled(session);

    session.emit({ type: 'agent_end', messages: [{ role: 'user', content: 'x' }] });

    await vi.waitFor(() => expect(rt.children.get(childId)?.status).toBe('completed'));
    expect(rt.children.get(childId)?.result).toBeNull();
  });

  it('passes string and non-text assistant content through extractText', async () => {
    const stringSession = createFakeSession();
    const { rt: rt1 } = configuredRuntime(stringSession);
    const id1 = await spawnOne(rt1);
    await untilPromptCalled(stringSession);
    stringSession.emit({ type: 'agent_end', messages: [{ role: 'assistant', content: 'plain string' }] });
    await vi.waitFor(() => expect(rt1.children.get(id1)?.status).toBe('completed'));
    expect(rt1.children.get(id1)?.result).toBe('plain string');

    const numberSession = createFakeSession();
    const { rt: rt2 } = configuredRuntime(numberSession);
    const id2 = await spawnOne(rt2);
    await untilPromptCalled(numberSession);
    numberSession.emit({ type: 'agent_end', messages: [{ role: 'assistant', content: 42 }] });
    await vi.waitFor(() => expect(rt2.children.get(id2)?.status).toBe('completed'));
    expect(rt2.children.get(id2)?.result).toBe('');
  });

  it('takes the LAST assistant message when several are present', async () => {
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);
    const childId = await spawnOne(rt);
    await untilPromptCalled(session);

    session.emit({ type: 'agent_end', messages: [
      { role: 'assistant', content: 'first' },
      { role: 'assistant', content: 'second' },
    ] });

    await vi.waitFor(() => expect(rt.children.get(childId)?.status).toBe('completed'));
    expect(rt.children.get(childId)?.result).toBe('second');
  });

  it('ignores non-agent_end events without resolving', async () => {
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);
    const childId = await spawnOne(rt);
    await untilPromptCalled(session);

    session.emit({ type: 'agent_start' });
    await Promise.resolve();

    expect(rt.children.get(childId)?.status).toBe('running'); // still pending
    session.emit({ type: 'agent_end', messages: [{ role: 'assistant', content: 'late' }] });
    await vi.waitFor(() => expect(rt.children.get(childId)?.status).toBe('completed'));
    expect(rt.children.get(childId)?.result).toBe('late');
  });
});

describe('task failure paths', () => {
  it('marks the child errored when prompt rejects with an Error', async () => {
    const session = createFakeSession();
    session.prompt.mockRejectedValue(new Error('boom'));
    const { rt } = configuredRuntime(session);
    const childId = await spawnOne(rt);

    await vi.waitFor(() => expect(rt.children.get(childId)?.status).toBe('error'));
    expect(rt.children.get(childId)?.error).toBe('boom');
    const errMsg = busMocks.sendToParent.mock.calls.at(-1)?.[0] as { type: string; payload: { message: string; recoverable: boolean } };
    expect(errMsg).toMatchObject({ type: 'error', payload: { message: 'boom', recoverable: false } });
    expect(session.handlerCount()).toBe(0); // listener cleaned up on failure
  });

  it('stringifies a non-Error rejection', async () => {
    const session = createFakeSession();
    session.prompt.mockRejectedValue('string failure');
    const { rt } = configuredRuntime(session);
    const childId = await spawnOne(rt);

    await vi.waitFor(() => expect(rt.children.get(childId)?.status).toBe('error'));
    expect(rt.children.get(childId)?.error).toBe('string failure');
  });

  it('DOCUMENTED LIMITATION: a subscribe-time synchronous replay ends in "error" (TDZ on unsubscribe), not a clean completion', async () => {
    // Mechanism (probed, not assumed): observeSessionEnd's callback references
    // `unsubscribe`, a const still in TDZ while session.subscribe() is running.
    // A session that emits DURING subscribe throws
    // "Cannot access 'unsubscribe' before initialization" while EVALUATING the
    // callback arguments — before handleAgentEndEvent (and its clearTimer) ever
    // runs — which rejects the wait promise and lands in handleTaskError.
    // Consequence: clearTimer's falsy-timer arm (line ~226) is unreachable by
    // ANY session shape; see the NOT TESTABLE block at the bottom of this file.
    //
    // NOT fixed deliberately: SDK sessions emit asynchronously, so no production
    // session shape reaches this path; reordering the closure for a shape that
    // does not exist would be speculative (§ simplicity). Pinned so any change
    // to the ordering — or a future replay-on-subscribe session — is deliberate.
    vi.useFakeTimers();
    const session = {
      prompt: vi.fn(async () => undefined),
      subscribe: vi.fn((cb: (event: unknown) => void) => {
        cb({ type: 'agent_end', messages: [{ role: 'assistant', content: 'replayed' }] });
        return () => undefined;
      }),
      dispose: vi.fn(async () => undefined),
    };
    const { rt } = configuredRuntime(session as never);
    const childId = await spawnOne(rt);

    await vi.advanceTimersByTimeAsync(0); // flush the runTask chain

    expect(rt.children.get(childId)?.status).toBe('error');
    expect(rt.children.get(childId)?.error).toMatch(/before initialization/);
  });

  it('rejects with a timeout error when no agent_end arrives within 10s', async () => {
    vi.useFakeTimers();
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);
    const childId = await spawnOne(rt);
    // No waitFor: prompt() is invoked synchronously inside the promise executor
    // of waitForAssistantOutput, so the 10s timer is already scheduled once
    // spawnOne resolves — and vi.waitFor would deadlock under fake timers.
    expect(session.prompt).toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(10_000);

    expect(rt.children.get(childId)?.status).toBe('error');
    expect(rt.children.get(childId)?.error).toBe('waitForAssistantOutput timeout');
  });
});

describe('getChild / listChildren', () => {
  it('returns null for an unknown child', () => {
    const { rt } = configuredRuntime(createFakeSession());
    expect(rt.getChild('ghost')).toBeNull();
  });

  it('projects a running child without completion/error fields', async () => {
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);
    const childId = await spawnOne(rt);

    const info = rt.getChild(childId);
    expect(info).toMatchObject({ id: childId, type: 'llm', status: 'running', mission: 'M' });
    expect(info?.startedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(info).not.toHaveProperty('completedAt');
    expect(info).not.toHaveProperty('error');
  });

  it('includes the error field after a failed task', async () => {
    const session = createFakeSession();
    session.prompt.mockRejectedValue(new Error('nope'));
    const { rt } = configuredRuntime(session);
    const childId = await spawnOne(rt);
    await vi.waitFor(() => expect(rt.children.get(childId)?.status).toBe('error'));

    expect(rt.getChild(childId)).toMatchObject({ status: 'error', error: 'nope' });
  });

  it('filters by status and sorts newest-first', async () => {
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    const older = await spawnOne(rt, 'older');
    vi.setSystemTime(new Date('2026-01-01T00:00:05Z'));
    const newer = await spawnOne(rt, 'newer');

    expect(rt.listChildren()).toHaveLength(2);
    expect(rt.listChildren('running').map((c) => c.id)).toEqual([newer, older]);
    expect(rt.listChildren('completed')).toHaveLength(0);
  });

  it('exercises the comparator\'s equal-timestamp arm (tie order is an artifact, membership is the contract)', async () => {
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);
    vi.useFakeTimers();
    const fixed = new Date('2026-01-01T00:00:00Z');
    vi.setSystemTime(fixed);
    const a = await spawnOne(rt, 'a');
    const b = await spawnOne(rt, 'b'); // same frozen millisecond → createdAt tie

    const listed = rt.listChildren('running');
    expect(listed).toHaveLength(2);
    // The unique newest is not guaranteed here (tie), but both must be present
    // and the strictly-older ordering contract is pinned by the test above.
    expect(listed.map((c) => c.id).sort()).toEqual([a, b].sort());
  });
});

describe('terminateChild', () => {
  it('throws for an unknown child', async () => {
    const { rt } = configuredRuntime(createFakeSession());
    await expect(rt.terminateChild('ghost')).rejects.toThrow('Child not found: ghost');
  });

  it('disposes the runtime and marks terminated', async () => {
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);
    const childId = await spawnOne(rt);

    await rt.terminateChild(childId);

    const instance = rt.children.get(childId) as { status: string; runtime: { dispose: ReturnType<typeof vi.fn> } };
    expect(instance.status).toBe('terminated');
    expect(instance.runtime.dispose).toHaveBeenCalled();
    expect(instance.completedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('still terminates when dispose rejects (errors are swallowed)', async () => {
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);
    const childId = await spawnOne(rt);
    const instance = rt.children.get(childId) as { runtime: { dispose: ReturnType<typeof vi.fn> } };
    instance.runtime.dispose.mockRejectedValue(new Error('dispose fail'));

    await expect(rt.terminateChild(childId)).resolves.toBeUndefined();
    expect((rt.children.get(childId) as { status: string }).status).toBe('terminated');
  });
});

describe('takeChildResult / getChildRuntime / getChildFindings', () => {
  it('takeChildResult returns null for an unknown child', async () => {
    const { rt } = configuredRuntime(createFakeSession());
    await expect(rt.takeChildResult('ghost')).resolves.toBeNull();
  });

  it('takeChildResult drains the pending result first, then falls back to the stored result', async () => {
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);
    const childId = await spawnOne(rt);
    await untilPromptCalled(session);
    session.emit({ type: 'agent_end', messages: [{ role: 'assistant', content: 'the answer' }] });
    await vi.waitFor(() => expect(rt.children.get(childId)?.status).toBe('completed'));

    const first = await rt.takeChildResult(childId);
    expect(first).toMatchObject({ status: 'completed', result: 'the answer', output: 'the answer' });

    const second = await rt.takeChildResult(childId); // buffer drained → stored result
    expect(second).toMatchObject({ status: 'completed', result: 'the answer', output: 'the answer' });
  });

  it('getChildRuntime returns null for unknown and the runtime for known', async () => {
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);
    const childId = await spawnOne(rt);
    expect(rt.getChildRuntime('ghost')).toBeNull();
    expect(rt.getChildRuntime(childId)).toBeDefined();
  });

  it('getChildFindings returns null for unknown and [] for a fresh child', async () => {
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);
    const childId = await spawnOne(rt);
    expect(rt.getChildFindings('ghost')).toBeNull();
    expect(rt.getChildFindings(childId)).toEqual([]);
  });
});

describe('findings plumbing', () => {
  /** Spawn a child whose task stays pending so the finding listener is live. */
  async function spawnPending() {
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);
    const childId = await spawnOne(rt);
    await untilPromptCalled(session);
    return { rt, childId, session };
  }

  const finding = (childId: string) => ({
    type: 'finding',
    payload: { childId, file: 'src/x.ts', line: 3, severity: 'warning' as const, message: 'm' },
  });

  it('collects findings addressed to the child and ignores everything else', async () => {
    const { rt, childId, session } = await spawnPending();
    for (const cb of busMocks.handlers) {
      cb(finding(childId));
      cb({ type: 'finding', payload: { ...finding(childId).payload, childId: 'other-child' } });
      cb({ type: 'progress', payload: { checkpoint: 'x' } });
      cb({ type: 'finding', payload: null }); // null payload arm: typeof null === 'object', guarded by !== null
      // NOTE: no cb(null) here — registerFindingListener has no null guard
      // (isFindingForChild does). Null is unreachable through the typed
      // sendToParent contract, so the asymmetry is left as-is (§ simplicity).
    }
    expect(rt.getChildFindings(childId)).toHaveLength(1);

    // Cleanup: complete the pending task so the 10s watchdog timer is cleared.
    session.emit({ type: 'agent_end', messages: [] });
  });

  it('stops collecting after the task completed (listener unsubscribed)', async () => {
    const session = createFakeSession();
    const { rt } = configuredRuntime(session);
    const childId = await spawnOne(rt);
    await untilPromptCalled(session);
    session.emit({ type: 'agent_end', messages: [{ role: 'assistant', content: 'x' }] });
    await vi.waitFor(() => expect(rt.children.get(childId)?.status).toBe('completed'));

    for (const cb of busMocks.handlers) cb(finding(childId));

    expect(rt.getChildFindings(childId)).toHaveLength(0);
  });

  it('onChildFinding delivers matching findings and honours unsubscribe', async () => {
    const { rt, childId, session } = await spawnPending();
    const seen: unknown[] = [];
    const unsub = rt.onChildFinding(childId, (f) => seen.push(f));

    for (const cb of busMocks.handlers) {
      cb(finding(childId));
      cb({ type: 'finding', payload: { ...finding(childId).payload, childId: 'other' } });
      cb({ type: 'result', payload: {} });
      cb({ type: 'finding', payload: null });
      // No cb(null): the co-registered registerFindingListener has no null
      // guard and would throw first; null is unreachable via the typed bus
      // contract anyway. isFindingForChild's own null arm stays defensive.
    }
    expect(seen).toHaveLength(1);

    unsub();
    for (const cb of busMocks.handlers) cb(finding(childId));
    expect(seen).toHaveLength(1);

    // Cleanup: complete the pending task so the 10s watchdog timer is cleared.
    session.emit({ type: 'agent_end', messages: [] });
  });

  it('onChildMessage is a no-op unsubscribe placeholder', () => {
    const { rt } = configuredRuntime(createFakeSession());
    expect(typeof rt.onChildMessage('x', () => undefined)).toBe('function');
  });
});

describe('misc surface', () => {
  it('setParentAgent is a documented no-op and setParentConfig stores the config', () => {
    const rt = new MultiAgentRuntime();
    expect(() => rt.setParentAgent({})).not.toThrow();
    const config = { cwd: '/c', agentDir: '/a', tools: [] } as never;
    rt.setParentConfig(config);
    expect(rt.parentConfig).toBe(config);
  });
});

// [NOT TESTABLE — unreachable defensive arms, verified by construction AND by
// the 93.5% scoped coverage run (the only 5 arms left, all listed here):
//  1. clearTimer's `if (timer)` falsy arm (line ~226): every clearTimer call
//     site runs after scheduleTimeout assigned the timer synchronously; the
//     only shape that could interleave (subscribe-time replay) throws a TDZ
//     while evaluating the callback arguments — before clearTimer is reached
//     (pinned by the DOCUMENTED LIMITATION test above).
//  2. getChild's `startedAt !== undefined` false-arm: createChildInstance
//     ALWAYS sets startedAt; ChildInstance has no other creation path.
//  3. listChildren's `if (child)` false-arm: the loop iterates the children
//     map, and spawnChild keys it by config.id — getChild(instance.config.id)
//     therefore always finds the instance.
//  4. takeChildResult's `payload?.output ?? instance.result` fallback (×2):
//     pendingResults is only appended by handleTaskSuccess → buildChildResult,
//     which always sets payload.output to a string (`output ?? '(no output)'`),
//     so the nullish arm can never fire through the production flow.]