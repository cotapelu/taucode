import { describe, it, expect, vi, beforeEach } from 'vitest';

const mgr = vi.hoisted(() => ({
  setBeforeSessionInvalidate: vi.fn(),
  setRebindSession: vi.fn(),
  takeUnreportedDiagnostics: vi.fn(() => [{ code: 'W1', message: 'warn' }]),
  switchSessionExtended: vi.fn(() => ({ cancelled: false })),
  newSessionExtended: vi.fn(() => ({ cancelled: false })),
}));

// mock path resolves relative to THIS file (three levels down)
vi.mock('../../manager.js', () => ({ MultiSessionManager: vi.fn() }));

const {
  operationSetBeforeSessionInvalidate,
  operationSetRebindSession,
  operationTakeUnreportedDiagnostics,
  operationSwitchSessionExtended,
  operationNewSessionExtended,
} = await import('../lifecycle.ts');

beforeEach(() => {
  vi.clearAllMocks();
});

describe('lifecycle operations', () => {
  it('operationSetBeforeSessionInvalidate', () => {
    const result = operationSetBeforeSessionInvalidate(mgr as any, {});
    expect(mgr.setBeforeSessionInvalidate).toHaveBeenCalled();
    expect(result.details.operation).toBe('setBeforeSessionInvalidate');
  });
  it('operationSetRebindSession', () => {
    const result = operationSetRebindSession(mgr as any, {});
    expect(mgr.setRebindSession).toHaveBeenCalled();
    expect(result.details.operation).toBe('setRebindSession');
  });
  it('operationTakeUnreportedDiagnostics', () => {
    const result = operationTakeUnreportedDiagnostics(mgr as any, {});
    expect(mgr.takeUnreportedDiagnostics).toHaveBeenCalled();
    expect(result.details.diagnostics).toEqual([{ code: 'W1', message: 'warn' }]);
  });
  it('operationSwitchSessionExtended', async () => {
    const result = await operationSwitchSessionExtended(mgr as any, {
      sessionPath: '/sessions/child-1.jsonl',
      cwdOverride: '/tmp',
      withSession: true,
      projectTrustContextFactory: true,
    });
    expect(mgr.switchSessionExtended).toHaveBeenCalledWith('/sessions/child-1.jsonl', {
      cwdOverride: '/tmp', withSession: true, projectTrustContextFactory: true,
    });
    expect(result.details.sessionPath).toBe('/sessions/child-1.jsonl');
    expect(result.details.cancelled).toBe(false);
  });
  it('operationSwitchSessionExtended throws when sessionPath missing', async () => {
    await expect(operationSwitchSessionExtended(mgr as any, {})).rejects.toThrow('sessionPath is required');
  });
  it('operationNewSessionExtended', async () => {
    const result = await operationNewSessionExtended(mgr as any, {
      parentSession: 'parent-1', setup: true, withSession: false,
    });
    expect(mgr.newSessionExtended).toHaveBeenCalledWith({ parentSession: 'parent-1', setup: true, withSession: false });
    expect(result.details.parentSession).toBe('parent-1');
    expect(result.details.cancelled).toBe(false);
  });
  it('operationNewSessionExtended defaults', async () => {
    const result = await operationNewSessionExtended(mgr as any, {});
    expect(mgr.newSessionExtended).toHaveBeenCalledWith({});
    expect(result.details.parentSession).toBeUndefined();
  });
});
