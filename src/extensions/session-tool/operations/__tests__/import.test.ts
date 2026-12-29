import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock path resolves relative to THIS file:
// src/extensions/session-tool/operations/__tests__/import.test.ts
// Module under test: src/extensions/session-tool/operations/import.ts

const mgr = vi.hoisted(() => ({
  importFromJsonl: vi.fn(() => ({ cancelled: false })),
}));

// mock path resolves relative to THIS file (three levels down)
vi.mock('../../manager.js', () => ({ MultiSessionManager: vi.fn() }));

const { operationImportFromJsonl } = await import('../import.ts');

beforeEach(() => {
  vi.clearAllMocks();
});

describe('import operations', () => {
  it('operationImportFromJsonl', async () => {
    const result = await operationImportFromJsonl(mgr as any, {
      inputPath: '/tmp/data.jsonl',
      cwdOverride: '/tmp',
    });
    expect(mgr.importFromJsonl).toHaveBeenCalledWith('/tmp/data.jsonl', '/tmp');
    expect(result.details.inputPath).toBe('/tmp/data.jsonl');
    expect(result.details.cancelled).toBe(false);
    expect(result.content[0].text).toContain('/tmp/data.jsonl');
  });
  it('operationImportFromJsonl throws when inputPath missing', async () => {
    await expect(operationImportFromJsonl(mgr as any, {})).rejects.toThrow('inputPath is required');
  });
  it('operationImportFromJsonl cancelled result', async () => {
    (mgr.importFromJsonl as any).mockResolvedValueOnce({ cancelled: true });
    const result = await operationImportFromJsonl(mgr as any, { inputPath: '/tmp/data.jsonl' });
    expect(result.details.cancelled).toBe(true);
    expect(result.content[0].text).toContain('cancelled');
  });
});
