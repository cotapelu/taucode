import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock path resolves relative to THIS file:
// src/extensions/capability-system/plugins/codebase/capabilities/__tests__/analyze-ast-security.test.ts
// Module under test: src/extensions/capability-system/plugins/codebase/capabilities/analyze-ast-security.ts

const pathSecurityMock = vi.hoisted(() => ({ resolveSecurePath: vi.fn() }));
const fsMock = vi.hoisted(() => ({ access: vi.fn() }));

vi.mock('../../../../../tools/utils/path-security.js', () => ({ resolveSecurePath: pathSecurityMock.resolveSecurePath }));
vi.mock('fs', () => ({ promises: fsMock }));

const { resolveAnalysisTarget, targetExists } = await import('../analyze-ast-security.ts');

describe('analyze-ast-security', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('resolveAnalysisTarget', () => {
    it('returns filePath on success', () => {
      pathSecurityMock.resolveSecurePath.mockReturnValue('/safe/path/file.ts');
      const result = resolveAnalysisTarget('/cwd', 'file.ts');
      expect(result).toEqual({ filePath: '/safe/path/file.ts' });
      expect(pathSecurityMock.resolveSecurePath).toHaveBeenCalledWith('/cwd', 'file.ts');
    });
    it('returns error object on path traversal', () => {
      pathSecurityMock.resolveSecurePath.mockImplementation(() => { throw new Error('traversal'); });
      const result = resolveAnalysisTarget('/cwd', '../../../etc/passwd');
      expect('error' in result).toBe(true);
      if ('error' in result) {
        expect(result.error.isError).toBe(true);
        expect(result.error.details.file).toBe('../../../etc/passwd');
        expect(result.error.details.error).toBe('path_traversal');
        expect(result.error.content[0].text).toContain('Access denied');
      }
    });
  });

  describe('targetExists', () => {
    it('returns true when file exists', async () => {
      fsMock.access.mockResolvedValue(undefined);
      const result = await targetExists('/safe/path/file.ts');
      expect(result).toBe(true);
      expect(fsMock.access).toHaveBeenCalledWith('/safe/path/file.ts');
    });
    it('returns false when file does not exist', async () => {
      fsMock.access.mockRejectedValue(new Error('ENOENT'));
      const result = await targetExists('/safe/path/missing.ts');
      expect(result).toBe(false);
    });
  });
});
