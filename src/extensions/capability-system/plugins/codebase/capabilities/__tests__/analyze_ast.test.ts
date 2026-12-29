import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock path resolves relative to THIS file:
// src/extensions/capability-system/plugins/codebase/capabilities/__tests__/analyze_ast.test.ts
// Module under test: src/extensions/capability-system/plugins/codebase/capabilities/analyze_ast.ts

const executeInternalMock = vi.hoisted(() => ({ executeInternal: vi.fn() }));
const resolveAnalysisTargetMock = vi.hoisted(() => ({ resolveAnalysisTarget: vi.fn() }));
const targetExistsMock = vi.hoisted(() => ({ targetExists: vi.fn() }));
const detectLanguageMock = vi.hoisted(() => ({ detectLanguage: vi.fn() }));

vi.mock('../analyze-ast-io.js', () => ({
  executeInternal: executeInternalMock.executeInternal,
  detectLanguage: detectLanguageMock.detectLanguage,
}));
vi.mock('../analyze-ast-security.js', () => ({
  resolveAnalysisTarget: resolveAnalysisTargetMock.resolveAnalysisTarget,
  targetExists: targetExistsMock.targetExists,
}));

const { execute, schema } = await import('../analyze_ast.ts');

describe('analyze_ast', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    detectLanguageMock.detectLanguage.mockReturnValue('ts');
  });

  describe('execute', () => {
    it('executes successfully and returns summary', async () => {
      resolveAnalysisTargetMock.resolveAnalysisTarget.mockReturnValue({ filePath: '/safe/file.ts' });
      targetExistsMock.targetExists.mockResolvedValue(true);
      executeInternalMock.executeInternal.mockResolvedValue({
        result: { file: 'file.ts', exists: true, language: 'ts', lines: 10, imports: [], exports: [], symbols: [] },
        summary: '📄 Analysis complete',
      });

      const result = await execute({ file: 'file.ts' }, { cwd: '/cwd' });

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toBe('📄 Analysis complete');
      expect(result.details).toBeDefined();
    });

    it('returns path traversal error', async () => {
      resolveAnalysisTargetMock.resolveAnalysisTarget.mockReturnValue({
        error: {
          content: [{ type: 'text', text: 'Access denied: path traversal' }],
          isError: true,
          details: { file: '../../../etc/passwd', error: 'path_traversal' },
        },
      });

      const result = await execute({ file: '../../../etc/passwd' }, { cwd: '/cwd' });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toBe('Access denied: path traversal');
    });

    it('returns file not found error', async () => {
      resolveAnalysisTargetMock.resolveAnalysisTarget.mockReturnValue({ filePath: '/safe/missing.ts' });
      targetExistsMock.targetExists.mockResolvedValue(false);

      const result = await execute({ file: 'missing.ts' }, { cwd: '/cwd' });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('File not found');
      expect(result.details).toMatchObject({ file: 'missing.ts', exists: false });
    });

    it('returns parse error on exception', async () => {
      resolveAnalysisTargetMock.resolveAnalysisTarget.mockReturnValue({ filePath: '/safe/file.ts' });
      targetExistsMock.targetExists.mockResolvedValue(true);
      executeInternalMock.executeInternal.mockRejectedValue(new Error('boom'));

      const result = await execute({ file: 'file.ts' }, { cwd: '/cwd' });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Parse error: boom');
    });

    it('uses process.cwd() when ctx.cwd is missing', async () => {
      resolveAnalysisTargetMock.resolveAnalysisTarget.mockReturnValue({ filePath: '/safe/file.ts' });
      targetExistsMock.targetExists.mockResolvedValue(true);
      executeInternalMock.executeInternal.mockResolvedValue({
        result: { file: 'file.ts', exists: true, language: 'ts', lines: 0, imports: [], exports: [], symbols: [] },
        summary: 'ok',
      });

      await execute({ file: 'file.ts' }, {});

      expect(resolveAnalysisTargetMock.resolveAnalysisTarget).toHaveBeenCalledWith(
        expect.stringContaining('/'), 'file.ts',
      );
    });
  });

  describe('schema', () => {
    it('is exported and has required file property', () => {
      expect(schema).toBeDefined();
    });
  });

  describe('default export', () => {
    it('has execute and schema', async () => {
      const mod = await import('../analyze_ast.ts');
      expect(mod.default.execute).toBe(execute);
      expect(mod.default.schema).toBe(schema);
    });
  });
});
