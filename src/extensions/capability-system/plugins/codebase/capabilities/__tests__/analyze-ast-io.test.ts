import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock path resolves relative to THIS file:
// src/extensions/capability-system/plugins/codebase/capabilities/__tests__/analyze-ast-io.test.ts
// Module under test: src/extensions/capability-system/plugins/codebase/capabilities/analyze-ast-io.ts

const parseInWorkerMock = vi.hoisted(() => ({ parseInWorker: vi.fn() }));
const createVisitorMock = vi.hoisted(() => ({ createVisitor: vi.fn() }));
const readFileMock = vi.hoisted(() => ({ readFile: vi.fn() }));

vi.mock('../parser-worker.js', () => ({ parseInWorker: parseInWorkerMock.parseInWorker }));
vi.mock('../analyze-ast-visitor.js', () => ({ createVisitor: createVisitorMock.createVisitor }));
vi.mock('fs', () => ({ promises: readFileMock }));

const { detectLanguage, buildSummary, parseAST, executeInternal } = await import('../analyze-ast-io.ts');

describe('detectLanguage', () => {
  it.each([
    ['file.ts', 'ts'],
    ['file.tsx', 'tsx'],
    ['file.js', 'js'],
    ['file.jsx', 'jsx'],
    ['file.txt', 'unknown'],
    ['noextension', 'unknown'],
    ['FILE.TS', 'ts'],
  ])('detects %s as %s', (fileName, expected) => {
    expect(detectLanguage(fileName)).toBe(expected);
  });
});

describe('buildSummary', () => {
  it('builds a complete summary', () => {
    const result = {
      file: 'test.ts',
      exists: true,
      language: 'ts' as const,
      lines: 10,
      imports: [{ moduleSpecifier: 'lodash', importClause: '_', namedImports: ['cloneDeep'], typeOnly: false }],
      exports: [{ type: 'named', name: 'foo', aliases: ['bar'] }],
      symbols: [{ kind: 'function', name: 'myFunc', line: 5 }],
    } as any;
    const summary = buildSummary({ file: 'test.ts' }, 10, 'ts', result);
    expect(summary).toContain('📄 File: test.ts');
    expect(summary).toContain('📏 Lines: 10');
    expect(summary).toContain('🔤 Language: ts');
    expect(summary).toContain('from "lodash"');
    expect(summary).toContain('named foo as bar');
    expect(summary).toContain('function myFunc (line 5)');
  });
});

describe('parseAST', () => {
  it('delegates to parseInWorker', async () => {
    parseInWorkerMock.parseInWorker.mockResolvedValue({ type: 'Program' });
    const result = await parseAST('const x = 1;');
    expect(parseInWorkerMock.parseInWorker).toHaveBeenCalledWith('const x = 1;');
    expect(result).toEqual({ type: 'Program' });
  });
});

describe('executeInternal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    readFileMock.readFile.mockResolvedValue('const x = 1;\nconst y = 2;\n');
    parseInWorkerMock.parseInWorker.mockResolvedValue({ type: 'Program', body: [] });
    createVisitorMock.createVisitor.mockReturnValue((n: any) => {});
  });

  it('executes and returns result + summary', async () => {
    const walkMock = vi.fn();
    // We need walk from analyze-ast-core to be called; instead we test behavior via the module.
    const result = await executeInternal('/abs/test.ts', 'test.ts', 'ts');
    expect(readFileMock.readFile).toHaveBeenCalledWith('/abs/test.ts', 'utf-8');
    expect(parseInWorkerMock.parseInWorker).toHaveBeenCalled();
    expect(result.result.file).toBe('test.ts');
    expect(result.result.exists).toBe(true);
    expect(result.result.language).toBe('ts');
    expect(result.summary).toContain('📄 File: test.ts');
    expect(result.summary).toContain('📏 Lines: 3');
    expect(result.summary).toContain('🔤 Language: ts');
  });
});
