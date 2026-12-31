import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock path resolves relative to THIS file (three levels down from src/extensions/capability-system/plugins/codebase/capabilities/__tests__/)
// File: src/extensions/capability-system/plugins/codebase/capabilities/__tests__/analyze-ast-handlers.test.ts
// Module under test: src/extensions/capability-system/plugins/codebase/capabilities/analyze-ast-handlers.ts

const parserWorkerMock = vi.hoisted(() => ({ parseInWorker: vi.fn() }));
const visitorMock = vi.hoisted(() => ({ createVisitor: vi.fn() }));
const fsMock = vi.hoisted(() => ({ readFile: vi.fn() }));

vi.mock('./parser-worker.js', () => ({ parseInWorker: parserWorkerMock.parseInWorker }));
vi.mock('./analyze-ast-visitor.js', () => ({ createVisitor: visitorMock.createVisitor }));
vi.mock('fs', () => ({ promises: fsMock }));

const {
  importSpecifierName,
  handleImport,
  extractVariableDeclarations,
  extractFunctionDeclaration,
  extractClassDeclaration,
  extractTypeAlias,
  extractInterface,
  extractSpecifiers,
  handleExportNamed,
  extractDefaultFunction,
  extractDefaultClass,
  extractDefaultIdentifier,
  extractDefaultArrowOrCall,
  handleExportDefault,
  handleExportAll,
} = await import('../analyze-ast-handlers.ts');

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

describe('analyze-ast-handlers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('importSpecifierName', () => {
    it('handles ImportSpecifier', () => {
      const result = importSpecifierName({ type: 'ImportSpecifier', local: { name: 'foo' } });
      expect(result.named).toBe('foo');
    });
    it('handles ImportDefaultSpecifier', () => {
      const result = importSpecifierName({ type: 'ImportDefaultSpecifier', local: { name: 'defaultExport' } });
      expect(result.defaultImport).toBe('defaultExport');
    });
    it('handles ImportNamespaceSpecifier', () => {
      const result = importSpecifierName({ type: 'ImportNamespaceSpecifier', local: { name: 'ns' } });
      expect(result.namespace).toBe('ns');
    });
    it('returns empty for unknown type', () => {
      const result = importSpecifierName({ type: 'Other' });
      expect(result).toEqual({});
    });
  });

  describe('handleImport', () => {
    it('records import info', () => {
      const result = makeResult();
      handleImport({
        type: 'ImportDeclaration',
        source: { value: 'lodash' },
        specifiers: [
          { type: 'ImportSpecifier', local: { name: 'cloneDeep' } },
          { type: 'ImportDefaultSpecifier', local: { name: '_' } },
        ],
        importKind: 'value',
      } as any, result);
      expect(result.imports).toHaveLength(1);
      expect(result.imports[0].moduleSpecifier).toBe('lodash');
      expect(result.imports[0].namedImports).toEqual(['cloneDeep']);
      expect(result.imports[0].importClause).toBe('_');
    });
    it('marks type-only imports', () => {
      const result = makeResult();
      handleImport({ type: 'ImportDeclaration', source: { value: 'types' }, specifiers: [], importKind: 'type' } as any, result);
      expect(result.imports[0].typeOnly).toBe(true);
    });
  });

  describe('extractVariableDeclarations', () => {
    it('extracts variable names', () => {
      const result = makeResult();
      extractVariableDeclarations({
        type: 'VariableDeclaration',
        declarations: [
          { type: 'VariableDeclarator', id: { name: 'x' } },
          { type: 'VariableDeclarator', id: { name: 'y' } },
        ],
      } as any, result);
      expect(result.exports).toHaveLength(2);
      expect(result.exports[0].name).toBe('x');
      expect(result.exports[1].name).toBe('y');
    });
  });

  describe('extractFunctionDeclaration', () => {
    it('extracts function declaration and adds symbol', () => {
      const result = makeResult();
      extractFunctionDeclaration({
        type: 'FunctionDeclaration',
        id: { name: 'myFunc' },
        loc: { start: { line: 5 } },
      } as any, result);
      expect(result.exports).toHaveLength(1);
      expect(result.exports[0].name).toBe('myFunc');
      expect(result.symbols).toHaveLength(1);
      expect(result.symbols[0].kind).toBe('function');
      expect(result.symbols[0].line).toBe(5);
    });
  });

  describe('extractClassDeclaration', () => {
    it('extracts class declaration', () => {
      const result = makeResult();
      extractClassDeclaration({ type: 'ClassDeclaration', id: { name: 'MyClass' }, loc: { start: { line: 3 } } } as any, result);
      expect(result.exports[0].name).toBe('MyClass');
      expect(result.symbols[0].kind).toBe('class');
    });
  });

  describe('extractTypeAlias', () => {
    it('extracts type alias', () => {
      const result = makeResult();
      extractTypeAlias({ type: 'TSTypeAliasDeclaration', id: { name: 'MyType' }, loc: { start: { line: 7 } } } as any, result);
      expect(result.exports[0].name).toBe('MyType');
      expect(result.symbols[0].kind).toBe('type');
    });
  });

  describe('extractInterface', () => {
    it('extracts interface', () => {
      const result = makeResult();
      extractInterface({ type: 'TSInterfaceDeclaration', id: { name: 'IMy' }, loc: { start: { line: 2 } } } as any, result);
      expect(result.exports[0].name).toBe('IMy');
      expect(result.symbols[0].kind).toBe('interface');
    });
  });

  describe('extractSpecifiers', () => {
    it('extracts export specifiers with aliases', () => {
      const result = makeResult();
      extractSpecifiers([
        { type: 'ExportSpecifier', local: { name: 'foo' }, exported: { name: 'bar' } },
        { type: 'ExportSpecifier', local: { name: 'baz' }, exported: { name: 'baz' } },
      ] as any, result);
      expect(result.exports).toHaveLength(2);
      expect(result.exports[0].name).toBe('bar');
      expect(result.exports[0].aliases).toEqual(['foo']);
      expect(result.exports[1].name).toBe('baz');
      expect(result.exports[1].aliases).toBeUndefined();
    });
    it('skips non-ExportSpecifier', () => {
      const result = makeResult();
      extractSpecifiers([{ type: 'Other' }] as any, result);
      expect(result.exports).toHaveLength(0);
    });
  });

  describe('handleExportNamed', () => {
    it('dispatches to VariableDeclaration', () => {
      const result = makeResult();
      handleExportNamed({
        type: 'ExportNamedDeclaration',
        declaration: { type: 'VariableDeclaration', declarations: [{ id: { name: 'v' } }] },
      } as any, result);
      expect(result.exports[0].name).toBe('v');
    });
    it('dispatches to specifiers when no declaration', () => {
      const result = makeResult();
      handleExportNamed({
        type: 'ExportNamedDeclaration',
        specifiers: [{ type: 'ExportSpecifier', local: { name: 'a' }, exported: { name: 'b' } }],
      } as any, result);
      expect(result.exports[0].name).toBe('b');
    });
  });

  describe('extractDefaultFunction / Class / Identifier / ArrowOrCall', () => {
    it('extractDefaultFunction', () => {
      const result = makeResult();
      extractDefaultFunction({ type: 'FunctionDeclaration', id: { name: 'defFn' }, loc: { start: { line: 1 } } } as any, result);
      expect(result.exports[0].type).toBe('default');
      expect(result.exports[0].name).toBe('defFn');
    });
    it('extractDefaultClass', () => {
      const result = makeResult();
      extractDefaultClass({ type: 'ClassDeclaration', id: { name: 'DefClass' }, loc: { start: { line: 1 } } } as any, result);
      expect(result.exports[0].name).toBe('DefClass');
    });
    it('extractDefaultIdentifier', () => {
      const result = makeResult();
      extractDefaultIdentifier({ type: 'Identifier', name: 'defaultExport' } as any, result);
      expect(result.exports[0].name).toBe('defaultExport');
    });
    it('extractDefaultArrowOrCall', () => {
      const result = makeResult();
      extractDefaultArrowOrCall({ type: 'ArrowFunctionExpression', loc: { start: { line: 1 } } } as any, result);
      expect(result.exports[0].name).toBe('<default function>');
    });
  });

  describe('handleExportDefault', () => {
    it('handles missing declaration', () => {
      const result = makeResult();
      handleExportDefault({ type: 'ExportDefaultDeclaration' } as any, result);
      expect(result.exports[0].name).toBe('<<unknown>>');
    });
    it('dispatches to FunctionDeclaration', () => {
      const result = makeResult();
      handleExportDefault({
        type: 'ExportDefaultDeclaration',
        declaration: { type: 'FunctionDeclaration', id: { name: 'defFn' }, loc: { start: { line: 1 } } },
      } as any, result);
      expect(result.exports[0].name).toBe('defFn');
    });
    it('dispatches to Identifier', () => {
      const result = makeResult();
      handleExportDefault({
        type: 'ExportDefaultDeclaration',
        declaration: { type: 'Identifier', name: 'myDefault' },
      } as any, result);
      expect(result.exports[0].name).toBe('myDefault');
    });
    it('dispatches to unknown declaration type', () => {
      const result = makeResult();
      handleExportDefault({
        type: 'ExportDefaultDeclaration',
        declaration: { type: 'Literal', name: 'weird' },
      } as any, result);
      expect(result.exports[0].name).toBe('weird');
    });
  });

  describe('handleExportAll', () => {
    it('pushes all export', () => {
      const result = makeResult();
      handleExportAll({} as any, result);
      expect(result.exports).toEqual([{ type: 'all' }]);
    });
  });

  // Cycle 100: branch-map-driven coverage of the defensive/edge arms that the
  // happy-path tests above never reach. Each test names the branch it pins.
  describe('branch coverage (Cycle 100)', () => {
    it('importSpecifierName: non-string local names yield no field (L68/71/74 false arms)', () => {
      expect(importSpecifierName({ type: 'ImportSpecifier', local: { name: 123 } } as any)).toEqual({});
      expect(importSpecifierName({ type: 'ImportDefaultSpecifier', local: {} } as any)).toEqual({});
      expect(importSpecifierName({ type: 'ImportNamespaceSpecifier' } as any)).toEqual({});
    });

    it('handleImport: missing source falls back to empty module specifier (L85 ?? arm)', () => {
      const result = makeResult();
      handleImport({ type: 'ImportDeclaration', specifiers: [] } as any, result);
      expect(result.imports[0].moduleSpecifier).toBe('');
    });

    it('handleImport: namespace specifier builds the * as clause (L91 true arm)', () => {
      const result = makeResult();
      handleImport({
        type: 'ImportDeclaration',
        source: { value: 'fs' },
        specifiers: [{ type: 'ImportNamespaceSpecifier', local: { name: 'nodeFs' } }],
      } as any, result);
      expect(result.imports[0].importClause).toBe('* as nodeFs');
    });

    it('extractVariableDeclarations: missing declarations and nameless declarators (L102/L103 ?? arms)', () => {
      const empty = makeResult();
      extractVariableDeclarations({} as any, empty);
      expect(empty.exports).toEqual([]);
      const noName = makeResult();
      extractVariableDeclarations({ declarations: [{}] } as any, noName);
      expect(noName.exports).toEqual([{ type: 'named', name: '' }]);
    });

    it('extractFunctionDeclaration: anonymous decl and missing loc (L108/L112 ?? arms)', () => {
      const result = makeResult();
      extractFunctionDeclaration({} as any, result);
      expect(result.exports).toEqual([{ type: 'named', name: '<anonymous>' }]);
      expect(result.symbols).toEqual([{ name: '<anonymous>', kind: 'function', line: 0 }]);
    });

    it('extractTypeAlias/extractInterface: missing id falls back to empty name (L128/L134 ?? arms)', () => {
      const result = makeResult();
      extractTypeAlias({} as any, result);
      extractInterface({} as any, result);
      expect(result.exports).toEqual([{ type: 'named', name: '' }, { type: 'named', name: '' }]);
    });

    it('extractSpecifiers: missing exported name falls back to empty, local recorded as alias (L144 ?? arm)', () => {
      const result = makeResult();
      extractSpecifiers([{ type: 'ExportSpecifier', local: { name: 'local1' } }] as any, result);
      // Contract: exportedName '' ≠ local 'local1' → aliases carries the local name.
      expect(result.exports).toEqual([{ type: 'named', name: '', aliases: ['local1'] }]);
      // No local AND no exported → empty name, no aliases.
      const bare = makeResult();
      extractSpecifiers([{ type: 'ExportSpecifier' }] as any, bare);
      expect(bare.exports).toEqual([{ type: 'named', name: '' }]);
    });

    it('handleExportNamed: dispatches Function/Class/TypeAlias/Interface declarations (L156-159 true arms)', () => {
      const cases: Array<[string, string, string]> = [
        ['FunctionDeclaration', 'fn1', 'function'],
        ['ClassDeclaration', 'cls1', 'class'],
        ['TSTypeAliasDeclaration', 'tp1', 'type'],
        ['TSInterfaceDeclaration', 'if1', 'interface'],
      ];
      for (const [type, name, kind] of cases) {
        const result = makeResult();
        handleExportNamed({ declaration: { type, id: { name }, loc: { start: { line: 7 } } } } as any, result);
        expect(result.exports).toEqual([{ type: 'named', name }]);
        expect(result.symbols).toEqual([{ name, kind, line: 7 }]);
      }
    });

    it('handleExportNamed: node without declaration or specifiers is a no-op (L160 false arm)', () => {
      const result = makeResult();
      handleExportNamed({} as any, result);
      expect(result.exports).toEqual([]);
      expect(result.symbols).toEqual([]);
    });

    it('handleExportNamed: unknown declaration type falls through without exporting (L159 false arm)', () => {
      const result = makeResult();
      handleExportNamed({ declaration: { type: 'EnumDeclaration', id: { name: 'E' } } } as any, result);
      expect(result.exports).toEqual([]);
      expect(result.symbols).toEqual([]);
    });

    it('extractDefaultIdentifier: missing name falls back to empty (L181 ?? arm)', () => {
      const result = makeResult();
      extractDefaultIdentifier({} as any, result);
      expect(result.exports).toEqual([{ type: 'default', name: '' }]);
    });

    it('handleExportDefault: ClassDeclaration and CallExpression/Arrow declarations (L197/L199 true arms)', () => {
      const cls = makeResult();
      handleExportDefault({ declaration: { type: 'ClassDeclaration', id: { name: 'DefCls' }, loc: { start: { line: 3 } } } } as any, cls);
      expect(cls.exports).toEqual([{ type: 'default', name: 'DefCls' }]);
      expect(cls.symbols).toEqual([{ name: 'DefCls', kind: 'class', line: 3 }]);
      for (const type of ['CallExpression', 'ArrowFunctionExpression']) {
        const result = makeResult();
        handleExportDefault({ declaration: { type, loc: { start: { line: 9 } } } } as any, result);
        expect(result.exports).toEqual([{ type: 'default', name: '<default function>' }]);
        expect(result.symbols).toEqual([{ name: '<default function>', kind: 'function', line: 9 }]);
      }
    });

    it('handleExportDefault: nameless unknown declaration falls back to <<unknown>> (L200 ?? arm)', () => {
      const result = makeResult();
      handleExportDefault({ declaration: { type: 'Literal' } } as any, result);
      expect(result.exports).toEqual([{ type: 'default', name: '<<unknown>>' }]);
    });

    it('addSymbolLocal: exact duplicate is dropped; same name with different kind/line is kept (L208-209 arms)', () => {
      const result = makeResult();
      const decl = { id: { name: 'dup' }, loc: { start: { line: 5 } } };
      extractFunctionDeclaration(decl as any, result);
      extractFunctionDeclaration(decl as any, result);
      expect(result.symbols).toHaveLength(1);
      // Same name + line but different kind → NOT a duplicate (kind arm differs).
      extractClassDeclaration(decl as any, result);
      expect(result.symbols).toHaveLength(2);
      // Same name + kind but different line → NOT a duplicate (line arm differs).
      extractFunctionDeclaration({ id: { name: 'dup' }, loc: { start: { line: 6 } } } as any, result);
      expect(result.symbols).toHaveLength(3);
    });
  });
});
