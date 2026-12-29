import { describe, it, expect, vi, beforeEach } from 'vitest';

const mgr = vi.hoisted(() => ({
  navigateTree: vi.fn(() => ({ cancelled: false })),
}));

// mock path resolves relative to THIS file (three levels down)
vi.mock('../../manager.js', () => ({ MultiSessionManager: vi.fn() }));

const { operationNavigateTree } = await import('../navigate.ts');

beforeEach(() => {
  vi.clearAllMocks();
});

describe('navigate operations', () => {
  it('operationNavigateTree with all options', async () => {
    const result = await operationNavigateTree(mgr as any, {
      targetId: 'target-1',
      summarize: true,
      customInstructions: 'be brief',
      replaceInstructions: false,
      label: 'my-label',
    });
    expect(mgr.navigateTree).toHaveBeenCalledWith('target-1', {
      summarize: true, customInstructions: 'be brief', replaceInstructions: false, label: 'my-label',
    });
    expect(result.details.targetId).toBe('target-1');
    expect(result.details.cancelled).toBe(false);
  });
  it('operationNavigateTree throws when targetId missing', async () => {
    await expect(operationNavigateTree(mgr as any, {})).rejects.toThrow('targetId is required');
  });
  it('operationNavigateTree defaults', async () => {
    const result = await operationNavigateTree(mgr as any, { targetId: 'target-1' });
    expect(mgr.navigateTree).toHaveBeenCalledWith('target-1', {});
    expect(result.details.targetId).toBe('target-1');
    expect(result.content[0].text).toContain('target-1');
  });
});
