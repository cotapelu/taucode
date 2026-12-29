import { describe, it, expect, vi, beforeEach } from 'vitest';

const mgr = vi.hoisted(() => ({
  getEntry: vi.fn(() => ({ name: 'my-entry' })),
  getEntryChildren: vi.fn(() => [{ id: 'c1' }, { id: 'c2' }]),
  getEntryLabel: vi.fn(() => 'my-label'),
  getEntryBranch: vi.fn(() => [{ id: 'b1' }]),
  getSessionEntryTree: vi.fn(() => ({ roots: [{ id: 'r1' }] })),
  getSessionHeader: vi.fn(() => ({ type: 'header', id: 'root-1' })),
  getLeafEntry: vi.fn(() => ({ id: 'leaf-1' })),
  getEntryCount: vi.fn(() => 5),
}));

// mock path resolves relative to THIS file (three levels down)
vi.mock('../../manager.js', () => ({ MultiSessionManager: vi.fn() }));

const {
  operationGetEntry,
  operationGetEntryChildren,
  operationGetEntryLabel,
  operationGetEntryBranch,
  operationGetSessionEntryTree,
  operationGetSessionHeader,
  operationGetLeafEntry,
  operationGetEntryCount,
} = await import('../entry.ts');

beforeEach(() => {
  vi.clearAllMocks();
});

describe('entry operations', () => {
  it('operationGetEntry', () => {
    const result = operationGetEntry(mgr as any, { id: 'e1' });
    expect(mgr.getEntry).toHaveBeenCalledWith('e1');
    expect(result.details.id).toBe('e1');
    expect(result.content[0].text).toContain('my-entry');
  });
  it('operationGetEntry throws when id missing', () => {
    expect(() => operationGetEntry(mgr as any, {})).toThrow('id is required');
  });
  it('operationGetEntryChildren', () => {
    const result = operationGetEntryChildren(mgr as any, { parentId: 'p1' });
    expect(mgr.getEntryChildren).toHaveBeenCalledWith('p1');
    expect(result.details.parentId).toBe('p1');
    expect(result.details.count).toBe(2);
  });
  it('operationGetEntryChildren defaults', () => {
    const result = operationGetEntryChildren(mgr as any, {});
    expect(mgr.getEntryChildren).toHaveBeenCalledWith('');
    expect(result.details.parentId).toBe('');
  });
  it('operationGetEntryLabel', () => {
    const result = operationGetEntryLabel(mgr as any, { id: 'e1' });
    expect(mgr.getEntryLabel).toHaveBeenCalledWith('e1');
    expect(result.details.label).toBe('my-label');
  });
  it('operationGetEntryLabel throws when id missing', () => {
    expect(() => operationGetEntryLabel(mgr as any, {})).toThrow('id is required');
  });
  it('operationGetEntryBranch', () => {
    const result = operationGetEntryBranch(mgr as any, { fromId: 'f1' });
    expect(mgr.getEntryBranch).toHaveBeenCalledWith('f1');
    expect(result.details.fromId).toBe('f1');
    expect(result.details.count).toBe(1);
  });
  it('operationGetEntryBranch defaults', () => {
    const result = operationGetEntryBranch(mgr as any, {});
    expect(mgr.getEntryBranch).toHaveBeenCalledWith('');
    expect(result.details.fromId).toBe('');
  });
  it('operationGetSessionEntryTree', () => {
    const result = operationGetSessionEntryTree(mgr as any, {});
    expect(mgr.getSessionEntryTree).toHaveBeenCalled();
    expect(result.details.roots).toBe(1);
  });
  it('operationGetSessionHeader', () => {
    const result = operationGetSessionHeader(mgr as any, {});
    expect(mgr.getSessionHeader).toHaveBeenCalled();
    expect(result.details.operation).toBe('getSessionHeader');
  });
  it('operationGetLeafEntry', () => {
    const result = operationGetLeafEntry(mgr as any, {});
    expect(mgr.getLeafEntry).toHaveBeenCalled();
    expect(result.content[0].text).toContain('leaf-1');
  });
  it('operationGetEntryCount', () => {
    const result = operationGetEntryCount(mgr as any, {});
    expect(mgr.getEntryCount).toHaveBeenCalled();
    expect(result.details.count).toBe(5);
  });
});
