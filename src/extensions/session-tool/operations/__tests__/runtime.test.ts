import { describe, it, expect, vi, beforeEach } from 'vitest';

const mgr = vi.hoisted(() => ({
  getRuntimeCwd: vi.fn(() => '/home/user/project'),
  getRuntimeServices: vi.fn(() => ({ db: 'connected', cache: 'ready' })),
  getRuntimeDiagnostics: vi.fn(() => [{ type: 'info', message: 'all good' }]),
  sessionSubscribe: vi.fn(),
  sessionExecuteBash: vi.fn(),
  sessionCompact: vi.fn(),
  sessionManagerCreate: vi.fn(),
  sessionManagerOpen: vi.fn(),
  sessionManagerContinueRecent: vi.fn(),
  sessionManagerInMemory: vi.fn(),
  sessionManagerForkFrom: vi.fn(),
  sessionManagerList: vi.fn(() => []),
  sessionManagerListAll: vi.fn(() => []),
  sessionManagerFindById: vi.fn(() => undefined),
}));

// mock path resolves relative to THIS file (three levels down)
vi.mock('../../manager.js', () => ({ MultiSessionManager: vi.fn() }));

const {
  operationGetRuntimeCwd,
  operationGetRuntimeServices,
  operationGetRuntimeDiagnostics,
  operationSessionSubscribe,
  operationSessionExecuteBash,
  operationSessionCompact,
  operationSessionManagerCreate,
  operationSessionManagerOpen,
  operationSessionManagerContinueRecent,
  operationSessionManagerInMemory,
  operationSessionManagerForkFrom,
  operationSessionManagerList,
  operationSessionManagerListAll,
  operationSessionManagerFindById,
} = await import('../runtime.ts');

beforeEach(() => {
  vi.clearAllMocks();
});

describe('runtime operations', () => {
  it('operationGetRuntimeCwd', () => {
    const result = operationGetRuntimeCwd(mgr as any, {});
    expect(mgr.getRuntimeCwd).toHaveBeenCalled();
    expect(result.details.cwd).toBe('/home/user/project');
  });
  it('operationGetRuntimeServices', () => {
    const result = operationGetRuntimeServices(mgr as any, {});
    expect(mgr.getRuntimeServices).toHaveBeenCalled();
    expect(result.details.services).toEqual({ db: 'connected', cache: 'ready' });
  });
  it('operationGetRuntimeDiagnostics', () => {
    const result = operationGetRuntimeDiagnostics(mgr as any, {});
    expect(mgr.getRuntimeDiagnostics).toHaveBeenCalled();
    expect(result.details.diagnostics).toEqual([{ type: 'info', message: 'all good' }]);
  });
  it('operationSessionSubscribe', () => {
    const result = operationSessionSubscribe(mgr as any, {});
    expect(mgr.sessionSubscribe).toHaveBeenCalled();
    expect(result.details.operation).toBe('sessionSubscribe');
  });
  it('operationSessionExecuteBash', async () => {
    const result = await operationSessionExecuteBash(mgr as any, { command: 'ls -la', excludeFromContext: true });
    expect(mgr.sessionExecuteBash).toHaveBeenCalledWith('ls -la', { excludeFromContext: true });
    expect(result.details.command).toBe('ls -la');
  });
  it('operationSessionExecuteBash throws when command missing', async () => {
    await expect(operationSessionExecuteBash(mgr as any, {})).rejects.toThrow('command is required');
  });
  it('operationSessionCompact', async () => {
    const result = await operationSessionCompact(mgr as any, { customInstructions: 'summarize aggressively' });
    expect(mgr.sessionCompact).toHaveBeenCalledWith('summarize aggressively');
    expect(result.details.customInstructions).toBe('summarize aggressively');
  });
  it('operationSessionCompact defaults', async () => {
    const result = await operationSessionCompact(mgr as any, {});
    expect(mgr.sessionCompact).toHaveBeenCalledWith(undefined);
    expect(result.details.customInstructions).toBeUndefined();
  });
  it('operationSessionManagerCreate', () => {
    const result = operationSessionManagerCreate(mgr as any, { cwd: '/tmp', sessionDir: '/tmp/sessions' });
    expect(result.details.cwd).toBe('/tmp');
  });
  it('operationSessionManagerOpen', () => {
    const result = operationSessionManagerOpen(mgr as any, { sessionPath: '/s/1.jsonl', sessionDir: '/s', cwdOverride: '/tmp' });
    expect(result.details.sessionPath).toBe('/s/1.jsonl');
  });
  it('operationSessionManagerContinueRecent', () => {
    const result = operationSessionManagerContinueRecent(mgr as any, { cwd: '/tmp' });
    expect(result.details.cwd).toBe('/tmp');
  });
  it('operationSessionManagerInMemory', () => {
    const result = operationSessionManagerInMemory(mgr as any, { cwd: '/tmp', entries: [{ id: 'e1' }] });
    expect(result.details.cwd).toBe('/tmp');
  });
  it('operationSessionManagerForkFrom', () => {
    const result = operationSessionManagerForkFrom(mgr as any, { sourcePath: '/s/a.jsonl', targetCwd: '/tmp/b', sessionDir: '/s' });
    expect(result.details.sourcePath).toBe('/s/a.jsonl');
    expect(result.details.targetCwd).toBe('/tmp/b');
  });
  it('operationSessionManagerList', () => {
    const result = operationSessionManagerList(mgr as any, { cwd: '/tmp' });
    expect(result.details.cwd).toBe('/tmp');
  });
  it('operationSessionManagerListAll', () => {
    const result = operationSessionManagerListAll(mgr as any, {});
    expect(result.details.operation).toBe('sessionManagerListAll');
  });
  it('operationSessionManagerFindById', () => {
    const result = operationSessionManagerFindById(mgr as any, { cwd: '/tmp', id: 'abc' });
    expect(result.details.cwd).toBe('/tmp');
    expect(result.details.id).toBe('abc');
  });
});
