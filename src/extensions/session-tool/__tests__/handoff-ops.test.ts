/**
 * Unit tests for the handoff operations through the router, with the bus tree
 * redirected to a temp dir.
 *
 * SESSION_HANDOFF_DIR (test seam in handoff.ts, same pattern as OFM_DATA_DIR)
 * points buildHandoffBusPaths at a temp dir, so prepare_child / child_write /
 * child_read / complete_child / parent_read run end-to-end against REAL files
 * (§16: the external FS is redirected, not mocked). The session manager stays
 * a mock — a heavy service whose mock pattern router.test.ts establishes.
 *
 * These tests pin the router handler passthrough branches (optional contract
 * fields, name/tags, sessionId/checkpoint fallbacks) that the guard-only tests
 * in router.test.ts never reach, plus the happy paths of every operation.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { createSessionToolRouter } from '../router.js';
import { operationPrepareChild } from '../operations/index.js';
import type { MultiSessionManager } from '../manager.js';

const CREATED_AT = new Date('2026-01-02T03:04:05.000Z');

let dir: string;

function meta(overrides: Record<string, unknown> = {}): any {
  return {
    id: 's1',
    name: 'Child One',
    filePath: '/sessions/s1.jsonl',
    isActive: true,
    tags: [],
    parentId: undefined,
    state: 'active',
    createdAt: CREATED_AT,
    ...overrides,
  };
}

/** Manager stub covering the members the handoff operations touch. */
function createMockManager(overrides: Record<string, unknown> = {}): MultiSessionManager {
  return {
    getActive: vi.fn(() => meta()),
    get: vi.fn(() => meta()),
    createChild: vi.fn(async () => meta()),
    addTags: vi.fn(),
    ...overrides,
  } as any as MultiSessionManager;
}

/** Build the tool and run one operation through its real execute entry point. */
async function run(mgr: MultiSessionManager, params: Record<string, unknown>) {
  const tool = createSessionToolRouter({ initialize: () => mgr });
  return tool.execute('call-1', params, undefined, () => {}, {} as any);
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'session-handoff-ops-'));
  process.env.SESSION_HANDOFF_DIR = dir;
});

afterEach(() => {
  delete process.env.SESSION_HANDOFF_DIR;
  rmSync(dir, { recursive: true, force: true });
});

describe('handoff ops through the router (real FS under SESSION_HANDOFF_DIR)', () => {
  it('prepare_child passes every optional field through and writes bus+status', async () => {
    const mgr = createMockManager();

    const result = await run(mgr, {
      operation: 'prepare_child',
      name: 'worker',
      tags: ['t1'],
      contract: { mission: 'do the thing', allowedFiles: ['src/a.ts'], outputPath: 'out/custom.md', doneCriteria: ['tests pass'] },
    });

    expect(result.isError).toBeUndefined();
    // Router passthrough arms: name, tags, allowedFiles, outputPath, doneCriteria.
    expect(mgr.createChild).toHaveBeenCalledWith({ name: 'worker', tags: ['child', 'handoff', 't1'] });
    const details = result.details as any;
    expect(details.operation).toBe('prepare_child');
    expect(details.sessionId).toBe('s1');
    expect(details.outputPath).toBe('out/custom.md');
    expect(existsSync(details.contractPath)).toBe(true);
    expect(existsSync(details.statusPath)).toBe(true);
    // Everything landed under the redirected tree — never the repo docs/.
    expect(String(details.contractPath).startsWith(dir)).toBe(true);
    const bus = readFileSync(details.contractPath, 'utf8');
    expect(bus).toContain('# Contract for worker');
    expect(bus).toContain('do the thing');
    const status = JSON.parse(readFileSync(details.statusPath, 'utf8'));
    expect(status).toMatchObject({ status: 'pending', mission: 'do the thing', outputPath: 'out/custom.md' });
  });

  it('prepare_child with a minimal contract omits the optional passthroughs', async () => {
    const result = await run(createMockManager(), { operation: 'prepare_child', contract: { mission: 'm' } });

    expect(result.isError).toBeUndefined();
    const details = result.details as any;
    // No outputPath in the contract → the bus tree default is used.
    expect(details.outputPath).toBe(details.contractPath.replace(/bus\.md$/, 'output.md'));
    expect(readFileSync(details.statusPath, 'utf8')).toContain('"mission": "m"');
    // No name/tags → createChild receives an empty opts object.
  });

  it('child_write persists output+status and tags the session completed', async () => {
    const mgr = createMockManager();

    const result = await run(mgr, { operation: 'child_write', sessionId: 's1', content: 'the result', checkpoint: 'cp1' });

    expect(result.isError).toBeUndefined();
    const details = result.details as any;
    expect(details.sessionId).toBe('s1');
    expect(readFileSync(details.outputPath, 'utf8')).toBe('the result');
    const status = JSON.parse(readFileSync(details.statusPath, 'utf8'));
    expect(status).toMatchObject({ status: 'completed', lastCheckpoint: 'cp1' });
    expect(mgr.addTags).toHaveBeenCalledWith('s1', 'completed');
  });

  it('child_write without sessionId/checkpoint falls back to the active session', async () => {
    const result = await run(createMockManager(), { operation: 'child_write', content: 'x' });

    expect(result.isError).toBeUndefined();
    const details = result.details as any;
    expect(details.sessionId).toBe('s1');
    expect(JSON.parse(readFileSync(details.statusPath, 'utf8')).lastCheckpoint).toBeNull();
  });

  it('child_read returns the contract written by prepare_child', async () => {
    const mgr = createMockManager();
    await run(mgr, { operation: 'prepare_child', contract: { mission: 'read me' } });

    const result = await run(mgr, { operation: 'child_read', sessionId: 's1' });

    expect(result.isError).toBeUndefined();
    expect(result.content[0]).toEqual({ type: 'text', text: expect.stringContaining('read me') });
  });

  it('complete_child writes the status file and tags completed', async () => {
    const mgr = createMockManager();
    await run(mgr, { operation: 'prepare_child', contract: { mission: 'm' } });

    const result = await run(mgr, { operation: 'complete_child', sessionId: 's1' });

    expect(result.isError).toBeUndefined();
    const status = JSON.parse(readFileSync(join(dir, 's1', 'status.json'), 'utf8'));
    expect(status.status).toBe('completed');
    expect(mgr.addTags).toHaveBeenCalledWith('s1', 'completed');
  });

  // The router guards reject non-object contracts BEFORE the handler runs, so
  // validateContract's first throw is only reachable by calling the operation
  // directly — it is still public API (§5: 100% error handling).
  it('operationPrepareChild rejects null and non-object contracts directly (L130 arm0)', async () => {
    const mgr = createMockManager();
    await expect(operationPrepareChild(mgr, { contract: null as any })).rejects.toThrow('contract.mission is required for prepare_child');
    await expect(operationPrepareChild(mgr, { contract: 'mission-as-string' as any })).rejects.toThrow('contract.mission is required for prepare_child');
    // The manager was never asked to create a child for a rejected contract.
    expect(mgr.createChild).not.toHaveBeenCalled();
  });

  it('parent_read returns the child output and parsed status after a write', async () => {
    const mgr = createMockManager();
    await run(mgr, { operation: 'child_write', sessionId: 's1', content: 'payload' });

    const result = await run(mgr, { operation: 'parent_read', sessionId: 's1' });

    expect(result.isError).toBeUndefined();
    expect(result.content[0]).toEqual({ type: 'text', text: expect.stringContaining('payload') });
    const details = result.details as any;
    expect(details.status).toMatchObject({ status: 'completed' });
    expect(details.output).toBe('payload');
  });
});
