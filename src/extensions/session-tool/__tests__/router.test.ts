import { describe, it, expect, vi } from 'vitest';
import { createSessionToolRouter } from '../router.js';
import type { MultiSessionManager } from '../manager.js';

const CREATED_AT = new Date('2026-01-02T03:04:05.000Z');

function meta(overrides: Record<string, unknown> = {}): any {
  return {
    id: 's1',
    name: 'My Session',
    filePath: '/sessions/s1.jsonl',
    isActive: true,
    tags: [],
    parentId: undefined,
    state: 'active',
    createdAt: CREATED_AT,
    ...overrides,
  };
}

/** Manager stub covering every member the routed operations touch. */
function createMockManager(overrides: Record<string, unknown> = {}): MultiSessionManager {
  return {
    getActive: vi.fn(() => meta()),
    get: vi.fn(() => meta()),
    getRegistry: vi.fn(() => ({ getChildren: vi.fn(() => []) })),
    dispose: vi.fn(async () => {}),
    appendLabelChange: vi.fn(() => 'entry-9'),
    getHistory: vi.fn(() => []),
    getTree: vi.fn(() => ({ roots: [] })),
    getRoot: vi.fn(() => meta()),
    createChild: vi.fn(async () => meta()),
    addTags: vi.fn(),
    getRuntime: vi.fn(() => ({ services: {} })),
    ...overrides,
  } as any as MultiSessionManager;
}

/** Build the tool and run one operation through its real execute entry point. */
async function run(mgr: MultiSessionManager, params: Record<string, unknown>) {
  const tool = createSessionToolRouter({ initialize: () => mgr });
  return tool.execute('call-1', params, undefined, () => {}, {} as any);
}

describe('createSessionToolRouter', () => {
  it('exposes the session tool contract', () => {
    const tool = createSessionToolRouter({ initialize: () => createMockManager() });

    expect(tool.name).toBe('session');
    expect(tool.label).toBe('Session Management');
    expect(tool.description).toContain('session');
    expect(tool.parameters.type).toBe('object');
    expect(tool.parameters.required).toEqual(['operation']);
  });

  it('routes a sync operation and normalises its result', async () => {
    const result = await run(createMockManager(), { operation: 'info', sessionId: 's1' });

    expect(result.isError).toBeUndefined();
    expect(result.content[0]).toEqual({ type: 'text', text: expect.stringContaining('ID: s1') });
    expect(result.details).toMatchObject({ operation: 'info' });
  });

  it('awaits an async operation before normalising its result', async () => {
    const mgr = createMockManager();

    const result = await run(mgr, { operation: 'delete', sessionId: 's1' });

    expect(mgr.dispose).toHaveBeenCalledWith('s1');
    expect(result.details).toMatchObject({ operation: 'delete', sessionId: 's1' });
  });

  it('reports an unknown operation as an error, not a crash', async () => {
    const result = await run(createMockManager(), { operation: 'nope' });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toBe('Error: Unknown operation: nope');
    expect(result.details).toEqual({ operation: 'nope', error: 'Unknown operation: nope' });
  });

  it('runs the declared guards before the handler', async () => {
    for (const [params, message] of [
      [{ operation: 'prepare_child', contract: {} }, 'contract.mission is required for prepare_child'],
      [{ operation: 'child_write' }, 'content is required for child_write'],
      [{ operation: 'parent_read' }, 'sessionId is required for parent_read'],
    ] as const) {
      const result = await run(createMockManager(), params as Record<string, unknown>);
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toBe(`Error: ${message}`);
    }
  });

  it('converts a handler throw into an error result', async () => {
    const mgr = createMockManager({ dispose: vi.fn(async () => { throw new Error('dispose failed'); }) });

    const result = await run(mgr, { operation: 'delete', sessionId: 's1' });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toBe('Error: dispose failed');
    expect(result.details).toEqual({ operation: 'delete', error: 'dispose failed' });
  });

  it('stringifies a non-Error throw', async () => {
    const mgr = createMockManager({ dispose: vi.fn(async () => { throw 'plain string'; }) });

    const result = await run(mgr, { operation: 'delete', sessionId: 's1' });

    expect(result.content[0].text).toBe('Error: plain string');
  });

  it('rejects a non-string operation before any handler runs (Cycle 99 branch coverage)', async () => {
    // getOperation's throw arm: operation must be a string, else the call
    // fails with the value stringified — never a crash, never a handler run.
    const result = await run(createMockManager(), { operation: 123 });

    expect(result.isError).toBe(true);
    expect(result.content[0]).toEqual({ type: 'text', text: 'Error: Unknown operation: 123' });
    // The catch path recovers operation from params; a non-string leaves it undefined.
    expect(result.details).toMatchObject({ error: 'Unknown operation: 123' });
    expect((result.details as { operation?: unknown }).operation).toBeUndefined();
  });

  it('treats null params as an empty object instead of crashing (Cycle 99)', async () => {
    const result = await run(createMockManager(), null as unknown as Record<string, unknown>);

    expect(result.isError).toBe(true);
    expect(result.content[0]).toEqual({ type: 'text', text: 'Error: Unknown operation: undefined' });
  });

  it('coerces a non-string child_read sessionId away instead of passing it through (Cycle 99)', async () => {
    // Router guard: typeof sid === 'string' ? { sessionId } : {} — a number
    // sessionId must NOT reach operationChildRead; it falls back to the
    // active session, whose contract file does not exist → clean error.
    const result = await run(createMockManager(), { operation: 'child_read', sessionId: 123 });

    expect(result.isError).toBe(true);
    expect(result.content[0]).toEqual({ type: 'text', text: expect.stringContaining('Contract not found for session s1') });
  });

  it('refuses complete_child without any resolvable session before writing (Cycle 99)', async () => {
    // No active session + non-string sessionId → 'No session specified'
    // thrown BEFORE the status-file write: no orphan artefact on disk.
    const mgr = createMockManager({ getActive: vi.fn(() => null) });

    const result = await run(mgr, { operation: 'complete_child', sessionId: 123 });

    expect(result.isError).toBe(true);
    expect(result.content[0]).toEqual({ type: 'text', text: 'Error: No session specified' });
    expect(mgr.addTags).not.toHaveBeenCalled();
  });

  it('rejects type-mismatched guard inputs, not just missing ones (Cycle 99 §16)', async () => {
    for (const [params, message] of [
      [{ operation: 'prepare_child', contract: { mission: 123 } }, 'contract.mission is required for prepare_child'],
      [{ operation: 'child_write', content: 123 }, 'content is required for child_write'],
      [{ operation: 'parent_read', sessionId: 123 }, 'sessionId is required for parent_read'],
    ] as const) {
      const result = await run(createMockManager(), params as Record<string, unknown>);
      expect(result.isError).toBe(true);
      expect(result.content[0]).toEqual({ type: 'text', text: `Error: ${message}` });
    }
  });

  it('appendLabelChange passes the label only when present (Cycle 104, L211 arms)', async () => {
    // With label: the handler sets lp.label → operation receives it.
    const withLabel = createMockManager();
    const a = await run(withLabel, { operation: 'appendLabelChange', targetId: 'e1', label: 'urgent' });
    expect(a.isError).toBeUndefined();
    expect(withLabel.appendLabelChange).toHaveBeenCalledWith('e1', 'urgent');
    expect((a.details as any).label).toBe('urgent');
    expect(a.content[0]).toEqual({ type: 'text', text: '🏷️ Label change appended (entry entry-9)' });

    // Without label: the `!== undefined` arm stays false → operation gets undefined.
    const noLabel = createMockManager();
    const b = await run(noLabel, { operation: 'appendLabelChange', targetId: 'e1' });
    expect(b.isError).toBeUndefined();
    expect(noLabel.appendLabelChange).toHaveBeenCalledWith('e1', undefined);
    expect((b.details as any).label).toBe('');
  });

  it('builds one ops map per call, so a stale manager is never reused', async () => {
    let created = 0;
    const tool = createSessionToolRouter({
      initialize: () => {
        created += 1;
        return createMockManager();
      },
    });

    await tool.execute('c1', { operation: 'info', sessionId: 's1' });
    await tool.execute('c2', { operation: 'info', sessionId: 's1' });

    expect(created).toBe(2);
  });
});