/**
 * Cycle-93: child tool DEFINITIONS — bound-id routing.
 *
 * The five child tools previously read a module-global `currentChildId`
 * pointer that runTask set once and never reset. With concurrent children
 * (teamSize 2-4, or multiple spawn_child calls) the pointer was last-write-
 * wins: child A's progress/result/finding could be routed to the parent as
 * child B's, and emitFinding could embed the wrong childId. Worse, the
 * definitions were never registered into child sessions at all (the advertised
 * child->parent streaming channel was dead).
 *
 * These tests pin the fix: per-child ToolDefinition wrappers whose execute
 * closures BIND the child id, so routing is correct regardless of what the
 * global pointer says. The pointer-based functions keep their contract.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

const messageBusMock = vi.hoisted(() => ({
  sendToParent: vi.fn(),
  onIncomingMessage: vi.fn(() => vi.fn()),
}));

vi.mock('../message-bus.js', () => ({ messageBus: messageBusMock }));

import {
  setCurrentChildId,
  reportProgress,
  buildChildToolDefinitions,
} from '../child-tools.ts';
import type { ToolDefinition } from '@earendil-works/pi-coding-agent';

/** Minimal call shim matching ToolDefinition.execute's signature. */
async function callExec(
  def: ToolDefinition,
  params: Record<string, unknown>,
): Promise<unknown> {
  return def.execute('tc-1', params as never, undefined, undefined, {} as never);
}

function defByName(defs: ToolDefinition[], name: string): ToolDefinition {
  const def = defs.find((d) => d.name === name);
  if (!def) throw new Error(`definition not found: ${name}`);
  return def;
}

describe('buildChildToolDefinitions (Cycle 93)', () => {
  beforeEach(() => {
    messageBusMock.sendToParent.mockClear();
    messageBusMock.onIncomingMessage.mockClear();
    setCurrentChildId(null as never);
  });

  it('exposes all five advertised child tools with complete definitions', () => {
    const defs = buildChildToolDefinitions('child-A');
    expect(defs.map((d) => d.name).sort()).toEqual(
      ['askQuestion', 'complete', 'emitFinding', 'error', 'reportProgress'].sort(),
    );
    for (const def of defs) {
      expect(def.label, def.name).toBeTruthy();
      expect(def.description, def.name).toBeTruthy();
      expect(def.parameters, def.name).toBeTruthy();
      expect(typeof def.execute, def.name).toBe('function');
    }
  });

  it('routes to the BOUND child id even when the global pointer says otherwise', async () => {
    // Simulate the exact race: a concurrent child overwrote the pointer.
    setCurrentChildId('OTHER-CHILD');
    const defs = buildChildToolDefinitions('child-A');

    await callExec(defByName(defs, 'reportProgress'), { checkpoint: 'halfway' });
    expect(messageBusMock.sendToParent).toHaveBeenLastCalledWith(
      { type: 'progress', payload: { checkpoint: 'halfway' } },
      'child-A',
    );

    await callExec(defByName(defs, 'error'), { message: 'boom', recoverable: false });
    expect(messageBusMock.sendToParent).toHaveBeenLastCalledWith(
      { type: 'error', payload: { message: 'boom', recoverable: false } },
      'child-A',
    );

    await callExec(defByName(defs, 'complete'), { output: 'done' });
    expect(messageBusMock.sendToParent).toHaveBeenLastCalledWith(
      { type: 'result', payload: { output: 'done' } },
      'child-A',
    );
  });

  it('emitFinding embeds the BOUND childId, not the pointer', async () => {
    setCurrentChildId('OTHER-CHILD');
    const defs = buildChildToolDefinitions('child-A');
    await callExec(defByName(defs, 'emitFinding'), {
      file: 'src/x.ts',
      severity: 'error',
      message: 'found it',
    });
    const [msg, childId] = messageBusMock.sendToParent.mock.lastCall as [
      { type: string; payload: { childId?: string } },
      string,
    ];
    expect(childId).toBe('child-A');
    expect(msg.payload.childId).toBe('child-A');
  });

  it('askQuestion subscribes on the BOUND child id (response cannot leak to another child)', async () => {
    setCurrentChildId('OTHER-CHILD');
    const defs = buildChildToolDefinitions('child-A');
    const promise = callExec(defByName(defs, 'askQuestion'), { question: 'which repo?' }) as Promise<unknown>;

    expect(messageBusMock.onIncomingMessage).toHaveBeenCalled();
    const [subscribedId, handler] = messageBusMock.onIncomingMessage.mock.calls[0] as [
      string,
      (msg: { type: string; payload?: unknown }) => void,
    ];
    expect(subscribedId).toBe('child-A');
    // Resolve through the captured handler so the 120s timeout timer is cleared.
    handler({ type: 'input', payload: 'the taucode repo' });
    await expect(promise).resolves.toMatchObject({
      content: [{ type: 'text', text: 'the taucode repo' }],
    });
  });

  it('interleaved children A and B each route to their own id (the live race scenario)', async () => {
    const defsA = buildChildToolDefinitions('child-A');
    const defsB = buildChildToolDefinitions('child-B');
    const aProgress = defByName(defsA, 'reportProgress');
    const bProgress = defByName(defsB, 'reportProgress');

    // Interleave: A sets nothing, B runs, then A runs — pointer churn is
    // irrelevant because both are bound at construction.
    setCurrentChildId('child-B');
    await callExec(bProgress, { checkpoint: 'B1' });
    setCurrentChildId('child-A');
    await callExec(aProgress, { checkpoint: 'A1' });
    setCurrentChildId('child-B');
    await callExec(bProgress, { checkpoint: 'B2' });

    const calls = messageBusMock.sendToParent.mock.calls;
    expect(calls).toHaveLength(3);
    expect(calls[0]).toEqual([{ type: 'progress', payload: { checkpoint: 'B1' } }, 'child-B']);
    expect(calls[1]).toEqual([{ type: 'progress', payload: { checkpoint: 'A1' } }, 'child-A']);
    expect(calls[2]).toEqual([{ type: 'progress', payload: { checkpoint: 'B2' } }, 'child-B']);
  });

  it('pointer-based functions keep their contract (no regression)', () => {
    setCurrentChildId('pointer-child');
    reportProgress({ checkpoint: 'legacy' });
    expect(messageBusMock.sendToParent).toHaveBeenLastCalledWith(
      { type: 'progress', payload: { checkpoint: 'legacy' } },
      'pointer-child',
    );
  });
});