import { describe, it, expect, vi, beforeEach } from 'vitest';

const mgr = vi.hoisted(() => ({
  branch: vi.fn(),
  resetLeaf: vi.fn(),
  branchWithSummary: vi.fn(),
  createBranchedSession: vi.fn(),
}));

// mock path resolves relative to THIS file (three levels down)
vi.mock('../../manager.js', () => ({ MultiSessionManager: vi.fn() }));

const {
  operationBranch,
  operationResetLeaf,
  operationBranchWithSummary,
  operationCreateBranchedSession,
} = await import('../branch.ts');

beforeEach(() => {
  vi.clearAllMocks();
});

describe('branch operations', () => {
  it('operationBranch', async () => {
    const result = await operationBranch(mgr as any, { branchFromId: 'parent-1' });
    expect(mgr.branch).toHaveBeenCalledWith('parent-1');
    expect(result.details.branchFromId).toBe('parent-1');
    expect(result.content[0].text).toContain('parent-1');
  });
  it('operationBranch defaults to current', async () => {
    const result = await operationBranch(mgr as any, {});
    expect(mgr.branch).toHaveBeenCalledWith('');
    expect(result.details.branchFromId).toBe('');
  });
  it('operationResetLeaf', async () => {
    const result = await operationResetLeaf(mgr as any, {});
    expect(mgr.resetLeaf).toHaveBeenCalled();
    expect(result.details.operation).toBe('resetLeaf');
  });
  it('operationBranchWithSummary', async () => {
    const result = await operationBranchWithSummary(mgr as any, {
      branchFromId: 'p1', summary: 'done', details: { x: 1 }, fromHook: true, usage: { tokens: 5 },
    });
    expect(mgr.branchWithSummary).toHaveBeenCalledWith('p1', 'done', { x: 1 }, true, { tokens: 5 });
    expect(result.details.summary).toBe('done');
  });
  it('operationBranchWithSummary defaults', async () => {
    const result = await operationBranchWithSummary(mgr as any, {});
    expect(mgr.branchWithSummary).toHaveBeenCalledWith(null, '', undefined, false, undefined);
    expect(result.details.summary).toBe('');
  });
  it('operationCreateBranchedSession', async () => {
    const result = await operationCreateBranchedSession(mgr as any, { leafId: 'leaf-1' });
    expect(mgr.createBranchedSession).toHaveBeenCalledWith('leaf-1');
    expect(result.details.leafId).toBe('leaf-1');
  });
  it('operationCreateBranchedSession defaults', async () => {
    const result = await operationCreateBranchedSession(mgr as any, {});
    expect(mgr.createBranchedSession).toHaveBeenCalledWith('');
    expect(result.details.leafId).toBe('');
  });
});
