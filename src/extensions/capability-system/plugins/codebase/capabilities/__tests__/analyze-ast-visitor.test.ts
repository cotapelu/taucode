import { describe, it, expect, vi, beforeEach } from 'vitest';

import type { AnalysisResult } from "./analyze-ast-core.js";
import { astHandlers, createVisitor } from "../analyze-ast-visitor.ts";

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

describe('analyze-ast-visitor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('astHandlers', () => {
    it('maps ImportDeclaration to handleImport', () => {
      const result = makeResult();
      const handlers = astHandlers(result);
      const calls: string[] = [];
      // Spy by wrapping: call each handler and check result mutation
      handlers.get('ImportDeclaration')?.({ type: 'ImportDeclaration', source: { value: 'lodash' } } as any);
      expect(result.imports).toHaveLength(1);
      expect(result.imports[0].moduleSpecifier).toBe('lodash');
    });
    it('maps ExportNamedDeclaration to handleExportNamed', () => {
      const result = makeResult();
      const handlers = astHandlers(result);
      handlers.get('ExportNamedDeclaration')?.({ type: 'ExportNamedDeclaration', specifiers: [{ type: 'ExportSpecifier', local: { name: 'a' }, exported: { name: 'b' } }] } as any);
      expect(result.exports).toHaveLength(1);
      expect(result.exports[0].name).toBe('b');
    });
    it('maps ExportDefaultDeclaration to handleExportDefault', () => {
      const result = makeResult();
      const handlers = astHandlers(result);
      handlers.get('ExportDefaultDeclaration')?.({ type: 'ExportDefaultDeclaration' } as any);
      expect(result.exports).toHaveLength(1);
      expect(result.exports[0].name).toBe('<<unknown>>');
    });
    it('maps ExportAllDeclaration to handleExportAll', () => {
      const result = makeResult();
      const handlers = astHandlers(result);
      handlers.get('ExportAllDeclaration')?.({ type: 'ExportAllDeclaration' } as any);
      expect(result.exports).toEqual([{ type: 'all' }]);
    });
    it('maps FunctionDeclaration to handleFunctionDeclaration', () => {
      const result = makeResult();
      const handlers = astHandlers(result);
      handlers.get('FunctionDeclaration')?.({ type: 'FunctionDeclaration', id: { name: 'fn' }, loc: { start: { line: 1 } } } as any);
      expect(result.symbols).toHaveLength(1);
      expect(result.symbols[0].kind).toBe('function');
    });
    it('maps ClassDeclaration to handleClassDeclaration', () => {
      const result = makeResult();
      const handlers = astHandlers(result);
      handlers.get('ClassDeclaration')?.({ type: 'ClassDeclaration', id: { name: 'Cls' }, loc: { start: { line: 1 } } } as any);
      expect(result.symbols[0].kind).toBe('class');
    });
    it('maps VariableDeclarator to handleVariableDeclarator with parent', () => {
      const result = makeResult();
      const handlers = astHandlers(result);
      handlers.get('VariableDeclarator')?.(
        { type: 'VariableDeclarator', id: { type: 'Identifier', name: 'x', loc: { start: { line: 1, column: 0 } } }, loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 10 } } } as any,
        { kind: 'const', type: 'VariableDeclaration', loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 10 } } } as any,
      );
      expect(result.symbols[0].kind).toBe('const');
      expect(result.symbols[0].name).toBe('x');
    });
    it('maps TSTypeAliasDeclaration to handleTSTypeAlias', () => {
      const result = makeResult();
      const handlers = astHandlers(result);
      handlers.get('TSTypeAliasDeclaration')?.({ type: 'TSTypeAliasDeclaration', id: { name: 'T' }, loc: { start: { line: 1 } } } as any);
      expect(result.symbols[0].kind).toBe('type');
    });
    it('maps TSInterfaceDeclaration to handleTSInterface', () => {
      const result = makeResult();
      const handlers = astHandlers(result);
      handlers.get('TSInterfaceDeclaration')?.({ type: 'TSInterfaceDeclaration', id: { name: 'I' }, loc: { start: { line: 1 } } } as any);
      expect(result.symbols[0].kind).toBe('interface');
    });
    it('maps TSEnumDeclaration to handleTSEnum', () => {
      const result = makeResult();
      const handlers = astHandlers(result);
      handlers.get('TSEnumDeclaration')?.({ type: 'TSEnumDeclaration', id: { name: 'E' }, loc: { start: { line: 1 } } } as any);
      expect(result.symbols[0].kind).toBe('enum');
    });
    it('returns undefined for unknown node type', () => {
      const handlers = astHandlers(makeResult());
      expect(handlers.get('UnknownType')).toBeUndefined();
    });
  });

  describe('createVisitor', () => {
    it('calls the registered handler for a known node type', () => {
      const result = makeResult();
      const visitor = createVisitor(result);
      visitor({ type: 'ImportDeclaration', source: { value: 'lodash' } } as any);
      expect(result.imports).toHaveLength(1);
      expect(result.imports[0].moduleSpecifier).toBe('lodash');
    });
    it('does nothing for unknown node type', () => {
      const result = makeResult();
      const visitor = createVisitor(result);
      expect(() => visitor({ type: 'UnknownType' } as any)).not.toThrow();
      expect(result.imports).toHaveLength(0);
    });
    it('passes parent to handler', () => {
      const result = makeResult();
      const visitor = createVisitor(result);
      const parent = { type: 'Program' };
      visitor({ type: 'VariableDeclarator', id: { type: 'Identifier', name: 'x', loc: { start: { line: 1, column: 0 } } }, loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 10 } } } as any, parent);
      expect(result.symbols[0].kind).toBe('variable');
    });
  });
});
