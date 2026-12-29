import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock path resolves relative to THIS file:
// src/extensions/capability-system/plugins/codebase/capabilities/__tests__/analyze-ast-symbols.test.ts
// Module under test: src/extensions/capability-system/plugins/codebase/capabilities/analyze-ast-symbols.ts

const { handleVariableDeclarator, handleFunctionDeclaration, handleClassDeclaration, handleTSTypeAlias, handleTSInterface, handleTSEnum } = await import('../analyze-ast-symbols.ts');

const makeResult = () => ({
  file: 'test.ts',
  exists: true,
  language: 'ts' as const,
  lines: 10,
  imports: [] as any[],
  exports: [] as any[],
  symbols: [] as any[],
  error: undefined,
});

describe('analyze-ast-symbols', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('handleVariableDeclarator', () => {
    it('adds const symbol from const parent', () => {
      const result = makeResult();
      handleVariableDeclarator(
        { id: { type: 'Identifier', name: 'x', loc: { start: { line: 3, column: 5 } } }, type: 'VariableDeclarator', loc: { start: { line: 3, column: 0 }, end: { line: 3, column: 10 } } },
        { kind: 'const', type: 'VariableDeclaration', loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 10 } } },
        result,
      );
      expect(result.symbols).toHaveLength(1);
      expect(result.symbols[0]).toMatchObject({ name: 'x', kind: 'const', line: 3 });
    });
    it('adds let symbol from let parent', () => {
      const result = makeResult();
      handleVariableDeclarator(
        { id: { type: 'Identifier', name: 'y', loc: { start: { line: 4, column: 1 } } }, type: 'VariableDeclarator', loc: { start: { line: 4, column: 0 }, end: { line: 4, column: 10 } } },
        { kind: 'let', type: 'VariableDeclaration', loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 10 } } },
        result,
      );
      expect(result.symbols[0].kind).toBe('let');
    });
    it('adds variable symbol when no parent kind', () => {
      const result = makeResult();
      handleVariableDeclarator(
        { id: { type: 'Identifier', name: 'z', loc: { start: { line: 5, column: 2 } } }, type: 'VariableDeclarator', loc: { start: { line: 5, column: 0 }, end: { line: 5, column: 10 } } },
        { kind: 'var', type: 'VariableDeclaration', loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 10 } } },
        result,
      );
      expect(result.symbols[0].kind).toBe('variable');
    });
    it('skips when id is null', () => {
      const result = makeResult();
      handleVariableDeclarator({ id: null, type: 'VariableDeclarator', loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 10 } } } as any, undefined, result);
      expect(result.symbols).toHaveLength(0);
    });
    it('skips when id is not an Identifier', () => {
      const result = makeResult();
      handleVariableDeclarator({ id: { type: 'MemberExpression', name: 'x' }, type: 'VariableDeclarator', loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 10 } } } as any, undefined, result);
      expect(result.symbols).toHaveLength(0);
    });
  });

  describe('handleFunctionDeclaration', () => {
    it('adds function symbol', () => {
      const result = makeResult();
      handleFunctionDeclaration({ id: { name: 'myFunc' }, type: 'FunctionDeclaration', loc: { start: { line: 10, column: 0 }, end: { line: 10, column: 20 } } } as any, result);
      expect(result.symbols).toHaveLength(1);
      expect(result.symbols[0]).toMatchObject({ name: 'myFunc', kind: 'function', line: 10 });
    });
    it('skips when no id', () => {
      const result = makeResult();
      handleFunctionDeclaration({ type: 'FunctionDeclaration', loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 10 } } } as any, result);
      expect(result.symbols).toHaveLength(0);
    });
  });

  describe('handleClassDeclaration', () => {
    it('adds class symbol', () => {
      const result = makeResult();
      handleClassDeclaration({ id: { name: 'MyClass' }, type: 'ClassDeclaration', loc: { start: { line: 2, column: 0 }, end: { line: 2, column: 20 } } } as any, result);
      expect(result.symbols[0]).toMatchObject({ name: 'MyClass', kind: 'class', line: 2 });
    });
  });

  describe('handleTSTypeAlias', () => {
    it('adds type symbol', () => {
      const result = makeResult();
      handleTSTypeAlias({ id: { name: 'MyType' }, type: 'TSTypeAliasDeclaration', loc: { start: { line: 7, column: 0 }, end: { line: 7, column: 20 } } } as any, result);
      expect(result.symbols[0]).toMatchObject({ name: 'MyType', kind: 'type', line: 7 });
    });
  });

  describe('handleTSInterface', () => {
    it('adds interface symbol', () => {
      const result = makeResult();
      handleTSInterface({ id: { name: 'IMy' }, type: 'TSInterfaceDeclaration', loc: { start: { line: 8, column: 0 }, end: { line: 8, column: 20 } } } as any, result);
      expect(result.symbols[0]).toMatchObject({ name: 'IMy', kind: 'interface', line: 8 });
    });
  });

  describe('handleTSEnum', () => {
    it('adds enum symbol', () => {
      const result = makeResult();
      handleTSEnum({ id: { name: 'MyEnum' }, type: 'TSEnumDeclaration', loc: { start: { line: 9, column: 0 }, end: { line: 9, column: 20 } } } as any, result);
      expect(result.symbols[0]).toMatchObject({ name: 'MyEnum', kind: 'enum', line: 9 });
    });
  });

  describe('deduplication', () => {
    it('does not add duplicate symbols', () => {
      const result = makeResult();
      handleVariableDeclarator(
        { id: { type: 'Identifier', name: 'x', loc: { start: { line: 3, column: 5 } } }, type: 'VariableDeclarator', loc: { start: { line: 3, column: 0 }, end: { line: 3, column: 10 } } },
        { kind: 'const', type: 'VariableDeclaration', loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 10 } } },
        result,
      );
      handleVariableDeclarator(
        { id: { type: 'Identifier', name: 'x', loc: { start: { line: 3, column: 5 } } }, type: 'VariableDeclarator', loc: { start: { line: 3, column: 0 }, end: { line: 3, column: 10 } } },
        { kind: 'const', type: 'VariableDeclaration', loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 10 } } },
        result,
      );
      expect(result.symbols).toHaveLength(1);
    });
  });
});
