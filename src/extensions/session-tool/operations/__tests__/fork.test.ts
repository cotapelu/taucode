import { describe, it, expect, vi, beforeEach } from 'vitest';

const mgr = vi.hoisted(() => ({
  fork: vi.fn(() => ({ cancelled: false })),
}));

// mock path resolves relative to THIS file (three levels down)
vi.mock('../../manager.js', () => ({ MultiSessionManager: vi.fn() }));

const { operationFork } = await import('../fork.ts');

beforeEach(() => {
  vi.clearAllMocks();
});

describe('fork operations', () => {
  it('operationFork with entryId and options', async () => {
    const result = await operationFork(mgr as any, {
      entryId: 'e1',
      position: 'before',
      withSession: true,
    });
    expect(mgr.fork).toHaveBeenCalledWith('e1', { position: 'before', withSession: true });
    expect(result.details.entryId).toBe('e1');
    expect(result.details.position).toBe('before');
    expect(result.content[0].text).toContain('done');
  });
  it('operationFork cancelled result', async () => {
    (mgr.fork as any).mockReturnValueOnce({ cancelled: true });
    const result = await operationFork(mgr as any, { entryId: 'e1' });
    expect(result.content[0].text).toContain('cancelled');
  });
  it('operationFork defaults', async () => {
    const result = await operationFork(mgr as any, {});
    expect(mgr.fork).toHaveBeenCalledWith('', {});
    expect(result.details.entryId).toBe('');
    expect(result.details.position).toBe('at');
  });
});
