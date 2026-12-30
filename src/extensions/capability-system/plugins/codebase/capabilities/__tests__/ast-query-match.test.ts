import { describe, it, expect, beforeEach } from 'vitest';

import {
  matchFunction, matchClass, matchMethod, matchCall, matchVariable,
  matchTypeAlias, matchInterface, matchEnum, getMatchInfo,
  getParentContainer, recordMatch, collectMatches,
  toMatch, createCollectMatchesVisitor,
} from '../ast-query-match.ts';

const fnNode = { type: 'FunctionDeclaration', id: { name: 'myFunc' } } as any;
const arrowNode = { type: 'ArrowFunctionExpression', id: null } as any;
const classNode = { type: 'ClassDeclaration', id: { name: 'MyClass' } } as any;
const methodNode = { type: 'MethodDefinition', key: { name: 'doSomething' } } as any;
const callNode = { type: 'CallExpression', callee: { type: 'Identifier', name: 'foo' } } as any;
const varNode = { type: 'VariableDeclarator', id: { type: 'Identifier', name: 'x' } } as any;
const typeAliasNode = { type: 'TSTypeAliasDeclaration', id: { name: 'MyType' } } as any;
const ifaceNode = { type: 'TSInterfaceDeclaration', id: { name: 'IMy' } } as any;
const enumNode = { type: 'TSEnumDeclaration', id: { name: 'MyEnum' } } as any;

describe('match helpers', () => {
  it('matchFunction', () => {
    expect(matchFunction(fnNode)).toEqual({ name: 'myFunc', kind: 'function' });
    expect(matchFunction(arrowNode)).toEqual({ name: '<arrow>', kind: 'arrow' });
    expect(matchFunction({ type: 'VariableDeclarator' } as any)).toBeNull();
  });
  it('matchClass', () => {
    expect(matchClass(classNode)).toEqual({ name: 'MyClass', kind: 'class' });
    expect(matchClass({ type: 'FunctionDeclaration' } as any)).toBeNull();
  });
  it('matchMethod', () => {
    expect(matchMethod(methodNode)).toEqual({ kind: 'method', name: 'doSomething' });
    expect(matchMethod({ type: 'MethodDefinition', key: { value: 'computed' } } as any)).toEqual({ kind: 'method', name: 'computed' });
    expect(matchMethod({ type: 'FunctionDeclaration' } as any)).toBeNull();
  });
  it('matchCall', () => {
    expect(matchCall(callNode)).toEqual({ name: 'foo', kind: 'call' });
    expect(matchCall({ type: 'CallExpression', callee: { type: 'MemberExpression', property: { name: 'prop' } } } as any)).toEqual({ name: 'prop', kind: 'call' });
    expect(matchCall({ type: 'Identifier' } as any)).toBeNull();
  });
  it('matchVariable', () => {
    expect(matchVariable(varNode)).toEqual({ kind: 'variable', name: 'x' });
    expect(matchVariable({ type: 'VariableDeclarator', id: { type: 'Literal' } } as any)).toBeNull();
  });
  it('matchTypeAlias', () => {
    expect(matchTypeAlias(typeAliasNode)).toEqual({ kind: 'type', name: 'MyType' });
    expect(matchTypeAlias({ type: 'TSTypeAliasDeclaration' } as any)).toBeNull();
  });
  it('matchInterface', () => {
    expect(matchInterface(ifaceNode)).toEqual({ kind: 'interface', name: 'IMy' });
    expect(matchInterface({ type: 'TSInterfaceDeclaration' } as any)).toBeNull();
  });
  it('matchEnum', () => {
    expect(matchEnum(enumNode)).toEqual({ kind: 'enum', name: 'MyEnum' });
    expect(matchEnum({ type: 'TSEnumDeclaration' } as any)).toBeNull();
  });
  it('getMatchInfo dispatches', () => {
    expect(getMatchInfo(fnNode)).toEqual({ name: 'myFunc', kind: 'function' });
    expect(getMatchInfo(classNode)).toEqual({ name: 'MyClass', kind: 'class' });
    expect(getMatchInfo(callNode)).toEqual({ name: 'foo', kind: 'call' });
    expect(getMatchInfo({ type: 'Literal' } as any)).toBeNull();
  });
  it('getParentContainer', () => {
    const parent = { id: { name: 'ContainerClass' } } as any;
    expect(getParentContainer({} as any, parent)).toBe('ContainerClass');
    expect(getParentContainer({} as any, undefined)).toBeUndefined();
  });
});

describe('recordMatch / collectMatches', () => {
  const matches: any[] = [];
  beforeEach(() => { matches.length = 0; });

  it('recordMatch records import', () => {
    const node = { type: 'ImportDeclaration', source: { value: 'lodash' } } as any;
    recordMatch(node, { kind: 'import', name: 'lodash' }, undefined, matches);
    expect(matches).toHaveLength(1);
    expect(matches[0].kind).toBe('import');
  });
  it('recordMatch records export all', () => {
    const node = { type: 'ExportAllDeclaration' } as any;
    recordMatch(node, { kind: 'export' }, undefined, matches);
    expect(matches).toHaveLength(1);
    expect(matches[0].kind).toBe('export');
  });
  // Strengthened: the original assertion (length >= 0) was a tautology —
  // it passed even if collectMatches returned nothing. Now pins the contract.
  it('collectMatches walks AST', () => {
    const ast = {
      type: 'Program',
      body: [
        { type: 'FunctionDeclaration', id: { name: 'fn1' } },
        { type: 'ClassDeclaration', id: { name: 'Cls1' } },
      ],
    } as any;
    const result = collectMatches(ast, { kind: 'function', name: 'fn1' });
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ kind: 'function', name: 'fn1' });
  });
  it('collectMatches applies limit', () => {
    const ast = {
      type: 'Program',
      body: [
        { type: 'FunctionDeclaration', id: { name: 'a' } },
        { type: 'FunctionDeclaration', id: { name: 'b' } },
        { type: 'FunctionDeclaration', id: { name: 'c' } },
      ],
    } as any;
    const result = collectMatches(ast, { kind: 'function', limit: 2 });
    expect(result).toHaveLength(2);
  });
});

// ---------------------------------------------------------------------------
// Branch-complete coverage for the record* matcher family, matchers' defensive
// arms, toMatch shape, and the visitor/abort logic (previously uncovered).
// ---------------------------------------------------------------------------

describe('matchers — defensive arms', () => {
  it('matchFunction: FunctionExpression without id falls back to <anonymous>', () => {
    expect(matchFunction({ type: 'FunctionExpression' } as any))
      .toEqual({ name: '<anonymous>', kind: 'function' });
  });
  it('matchFunction: non-string id name falls back to <anonymous>', () => {
    expect(matchFunction({ type: 'FunctionDeclaration', id: { name: 42 } } as any))
      .toEqual({ name: '<anonymous>', kind: 'function' });
  });
  it('matchClass: ClassExpression without id falls back to <anonymous>', () => {
    expect(matchClass({ type: 'ClassExpression' } as any))
      .toEqual({ name: '<anonymous>', kind: 'class' });
  });
  it('matchMethod: non-string key.name and non-string key.value yields no name', () => {
    expect(matchMethod({ type: 'MethodDefinition', key: { name: 1, value: 2 } } as any))
      .toEqual({ kind: 'method' });
  });
  it('matchMethod: missing key yields no name', () => {
    expect(matchMethod({ type: 'MethodDefinition' } as any)).toEqual({ kind: 'method' });
  });
  it('matchCall: Identifier callee without a name yields null', () => {
    expect(matchCall({ type: 'CallExpression', callee: { type: 'Identifier' } } as any)).toBeNull();
  });
  it('matchCall: missing callee yields null', () => {
    expect(matchCall({ type: 'CallExpression' } as any)).toBeNull();
  });
  it('matchCall: MemberExpression without property name yields null', () => {
    expect(matchCall({ type: 'CallExpression', callee: { type: 'MemberExpression', property: {} } } as any)).toBeNull();
  });
  it('matchVariable: Identifier id with non-string name yields kind without name', () => {
    expect(matchVariable({ type: 'VariableDeclarator', id: { type: 'Identifier', name: 7 } } as any))
      .toEqual({ kind: 'variable' });
  });
  it('matchTypeAlias/matchInterface/matchEnum: id with non-string name yields kind without name', () => {
    expect(matchTypeAlias({ type: 'TSTypeAliasDeclaration', id: { name: 1 } } as any)).toEqual({ kind: 'type' });
    expect(matchInterface({ type: 'TSInterfaceDeclaration', id: { name: 1 } } as any)).toEqual({ kind: 'interface' });
    expect(matchEnum({ type: 'TSEnumDeclaration', id: { name: 1 } } as any)).toEqual({ kind: 'enum' });
  });
});

describe('getParentContainer — ancestor walk', () => {
  it('walks up the _parent chain when direct parent has no id', () => {
    const grand = { id: { name: 'Root' } } as any;
    const parent = { type: 'BlockStatement', _parent: grand } as any;
    expect(getParentContainer({} as any, parent)).toBe('Root');
  });
  it('returns undefined when no ancestor carries an id', () => {
    const parent = { type: 'BlockStatement', _parent: { type: 'Program' } } as any;
    expect(getParentContainer({} as any, parent)).toBeUndefined();
  });
});

describe('recordMatch — dispatch and import/export family', () => {
  let matches: any[];
  beforeEach(() => { matches = []; });

  it('skips a FunctionExpression whose direct parent is a MethodDefinition (method body)', () => {
    const node = { type: 'FunctionExpression', id: { name: 'body' } } as any;
    const parent = { type: 'MethodDefinition' } as any;
    recordMatch(node, { kind: 'function' }, parent, matches);
    expect(matches).toHaveLength(0);
  });

  it('import: non-import query records nothing', () => {
    const node = { type: 'ImportDeclaration', source: { value: 'lodash' } } as any;
    recordMatch(node, { kind: 'export' }, undefined, matches);
    expect(matches).toHaveLength(0);
  });
  it('import: missing source records nothing', () => {
    recordMatch({ type: 'ImportDeclaration' } as any, { kind: 'import' }, undefined, matches);
    expect(matches).toHaveLength(0);
  });
  it('import: non-string source value degrades to empty string', () => {
    const node = { type: 'ImportDeclaration', source: { value: 42 } } as any;
    recordMatch(node, { kind: 'import' }, undefined, matches);
    expect(matches).toHaveLength(1);
    expect(matches[0]).toMatchObject({ kind: 'import', name: '' });
  });
  it('import: name filter mismatch records nothing, match records', () => {
    const node = { type: 'ImportDeclaration', source: { value: 'lodash' } } as any;
    recordMatch(node, { kind: 'import', name: '^ramda$' }, undefined, matches);
    expect(matches).toHaveLength(0);
    recordMatch(node, { kind: 'import', name: '^loda' }, undefined, matches);
    expect(matches).toHaveLength(1);
  });

  it('export all: non-export query records nothing', () => {
    recordMatch({ type: 'ExportAllDeclaration' } as any, { kind: 'import' }, undefined, matches);
    expect(matches).toHaveLength(0);
  });
  it('export all: name is pinned to "*" and filtered by pattern', () => {
    const node = { type: 'ExportAllDeclaration' } as any;
    recordMatch(node, { kind: 'export' }, undefined, matches);
    expect(matches[0]).toMatchObject({ kind: 'export', name: '*' });
    recordMatch(node, { kind: 'export', name: 'foo' }, undefined, matches);
    expect(matches).toHaveLength(1); // 'foo' does not regex-match '*'
    recordMatch(node, { kind: 'export', name: '.' }, undefined, matches);
    expect(matches).toHaveLength(2); // '.' matches '*'
  });

  it('export named: non-export query records nothing', () => {
    const node = { type: 'ExportNamedDeclaration', specifiers: [] } as any;
    recordMatch(node, { kind: 'function' }, undefined, matches);
    expect(matches).toHaveLength(0);
  });
  it('export named: re-export (source present) wins over declaration', () => {
    const node = { type: 'ExportNamedDeclaration', source: { value: './m' }, declaration: { type: 'FunctionDeclaration', id: { name: 'x' } } } as any;
    recordMatch(node, { kind: 'export' }, undefined, matches);
    expect(matches).toHaveLength(1);
    expect(matches[0]).toMatchObject({ name: './m' });
  });
  it('export named re-export: non-string source value degrades to "*"', () => {
    const node = { type: 'ExportNamedDeclaration', source: { value: 9 } } as any;
    recordMatch(node, { kind: 'export' }, undefined, matches);
    expect(matches[0]).toMatchObject({ name: '*' });
  });
  it('export named re-export: name filter applies to the module source', () => {
    const node = { type: 'ExportNamedDeclaration', source: { value: './utils' } } as any;
    recordMatch(node, { kind: 'export', name: '^./util' }, undefined, matches);
    expect(matches).toHaveLength(1);
    recordMatch(node, { kind: 'export', name: '^./api' }, undefined, matches);
    expect(matches).toHaveLength(1);
  });

  it('export named declaration: function/class declarations export their id name', () => {
    recordMatch({ type: 'ExportNamedDeclaration', declaration: { type: 'FunctionDeclaration', id: { name: 'fn' } } } as any, { kind: 'export' }, undefined, matches);
    recordMatch({ type: 'ExportNamedDeclaration', declaration: { type: 'ClassDeclaration', id: { name: 'Cls' } } } as any, { kind: 'export' }, undefined, matches);
    expect(matches.map(m => m.name)).toEqual(['fn', 'Cls']);
  });
  it('export named declaration: VariableDeclaration exports the first declarator id', () => {
    const node = { type: 'ExportNamedDeclaration', declaration: { type: 'VariableDeclaration', declarations: [{ id: { name: 'v' } }] } } as any;
    recordMatch(node, { kind: 'export' }, undefined, matches);
    expect(matches[0]).toMatchObject({ name: 'v' });
  });
  it('export named declaration: VariableDeclaration without declarations records nothing', () => {
    const node = { type: 'ExportNamedDeclaration', declaration: { type: 'VariableDeclaration' } } as any;
    recordMatch(node, { kind: 'export' }, undefined, matches);
    expect(matches).toHaveLength(0);
  });
  it('export named declaration: declaration without id records nothing', () => {
    const node = { type: 'ExportNamedDeclaration', declaration: { type: 'ExpressionStatement' } } as any;
    recordMatch(node, { kind: 'export' }, undefined, matches);
    expect(matches).toHaveLength(0);
  });
  it('export named declaration: name filter mismatch records nothing', () => {
    const node = { type: 'ExportNamedDeclaration', declaration: { type: 'FunctionDeclaration', id: { name: 'fn' } } } as any;
    recordMatch(node, { kind: 'export', name: 'other' }, undefined, matches);
    expect(matches).toHaveLength(0);
  });

  it('export named specifiers: exported.name wins, local.name is the fallback', () => {
    recordMatch({ type: 'ExportNamedDeclaration', specifiers: [{ type: 'ExportSpecifier', exported: { name: 'aliased' }, local: { name: 'local' } }] } as any, { kind: 'export' }, undefined, matches);
    recordMatch({ type: 'ExportNamedDeclaration', specifiers: [{ type: 'ExportSpecifier', local: { name: 'onlyLocal' } }] } as any, { kind: 'export' }, undefined, matches);
    expect(matches.map(m => m.name)).toEqual(['aliased', 'onlyLocal']);
  });
  it('export named specifiers: specifier without any name is still recorded (pinned quirk)', () => {
    // recordExportNamedSpecifiers pushes unconditionally when the name filter
    // cannot reject — an anonymous specifier yields a match with no name.
    recordMatch({ type: 'ExportNamedDeclaration', specifiers: [{ type: 'ExportSpecifier' }] } as any, { kind: 'export' }, undefined, matches);
    expect(matches).toHaveLength(1);
    expect(matches[0]).not.toHaveProperty('name');
  });
  it('export named specifiers: non-ExportSpecifier entries are recorded nameless (pinned quirk)', () => {
    recordMatch({ type: 'ExportNamedDeclaration', specifiers: [{ type: 'SomethingElse' }] } as any, { kind: 'export' }, undefined, matches);
    expect(matches).toHaveLength(1);
    expect(matches[0]).not.toHaveProperty('name');
  });
  it('export named specifiers: name filter skips mismatches, keeps matches', () => {
    const node = { type: 'ExportNamedDeclaration', specifiers: [
      { type: 'ExportSpecifier', exported: { name: 'keep' } },
      { type: 'ExportSpecifier', exported: { name: 'drop' } },
    ] } as any;
    recordMatch(node, { kind: 'export', name: 'keep' }, undefined, matches);
    expect(matches.map(m => m.name)).toEqual(['keep']);
  });
  it('export named: missing specifiers records nothing', () => {
    recordMatch({ type: 'ExportNamedDeclaration' } as any, { kind: 'export' }, undefined, matches);
    expect(matches).toHaveLength(0);
  });

  it('export default: named declaration uses its id name', () => {
    const node = { type: 'ExportDefaultDeclaration', declaration: { type: 'FunctionDeclaration', id: { name: 'Def' } } } as any;
    recordMatch(node, { kind: 'export' }, undefined, matches);
    expect(matches[0]).toMatchObject({ name: 'Def' });
  });
  it('export default: anonymous declaration is recorded as "default"', () => {
    recordMatch({ type: 'ExportDefaultDeclaration', declaration: { type: 'FunctionExpression' } } as any, { kind: 'export' }, undefined, matches);
    recordMatch({ type: 'ExportDefaultDeclaration' } as any, { kind: 'export' }, undefined, matches);
    expect(matches.map(m => m.name)).toEqual(['default', 'default']);
  });
  it('export default: name filter mismatch records nothing', () => {
    const node = { type: 'ExportDefaultDeclaration', declaration: { id: { name: 'Def' } } } as any;
    recordMatch(node, { kind: 'export', name: 'nope' }, undefined, matches);
    expect(matches).toHaveLength(0);
  });
  it('export default: non-export query records nothing', () => {
    const node = { type: 'ExportDefaultDeclaration', declaration: { id: { name: 'Def' } } } as any;
    recordMatch(node, { kind: 'import' }, undefined, matches);
    expect(matches).toHaveLength(0);
  });
  // [NOT TESTABLE: recordExportNamedReExport's `if (!source) return` is a
  // defensive guard — recordExportNamedMatch only routes here when source is
  // truthy, so the arm is unreachable through the public API by construction.]
});

describe('recordGeneralMatch — kind/name/parent filters', () => {
  let matches: any[];
  beforeEach(() => { matches = []; });

  it('nodes without match info record nothing', () => {
    recordMatch({ type: 'Literal' } as any, { kind: 'symbol' }, undefined, matches);
    expect(matches).toHaveLength(0);
  });
  it('unknown query kind maps to no match kinds', () => {
    const node = { type: 'FunctionDeclaration', id: { name: 'fn' } } as any;
    recordMatch(node, { kind: 'bogus' }, undefined, matches);
    expect(matches).toHaveLength(0);
  });
  it('query kind "function" also matches MethodDefinition', () => {
    const node = { type: 'MethodDefinition', key: { name: 'm' } } as any;
    recordMatch(node, { kind: 'function' }, undefined, matches);
    expect(matches).toHaveLength(1);
    expect(matches[0]).toMatchObject({ kind: 'method', name: 'm' });
  });
  it('query kind "symbol" does NOT match methods (pinned: symbol list omits method)', () => {
    const node = { type: 'MethodDefinition', key: { name: 'm' } } as any;
    recordMatch(node, { kind: 'symbol' }, undefined, matches);
    expect(matches).toHaveLength(0);
  });
  it('query kind "call" does not match declarations', () => {
    const node = { type: 'FunctionDeclaration', id: { name: 'fn' } } as any;
    recordMatch(node, { kind: 'call' }, undefined, matches);
    expect(matches).toHaveLength(0);
  });
  it('arrow functions never match any query kind (pinned: no kind maps to "arrow")', () => {
    const node = { type: 'ArrowFunctionExpression' } as any;
    for (const kind of ['function', 'class', 'call', 'symbol', 'import', 'export']) {
      recordMatch(node, { kind }, undefined, matches);
    }
    expect(matches).toHaveLength(0);
  });
  it('parent filter: matches when an ancestor carries the queried name', () => {
    const fn = { type: 'FunctionDeclaration', id: { name: 'method' } } as any;
    const cls = { type: 'ClassDeclaration', id: { name: 'Holder' } } as any;
    (fn as any)._parent = cls;
    recordMatch(fn, { kind: 'function', parent: 'Holder' }, cls, matches);
    expect(matches).toHaveLength(1);
    expect(matches[0]).toMatchObject({ parent: 'Holder' });
  });
  it('parent filter: rejects when no ancestor carries the queried name', () => {
    const fn = { type: 'FunctionDeclaration', id: { name: 'fn' } } as any;
    recordMatch(fn, { kind: 'function', parent: 'Other' }, undefined, matches);
    expect(matches).toHaveLength(0);
  });
  it('name filter: regex mismatch records nothing, match records with container', () => {
    const fn = { type: 'FunctionDeclaration', id: { name: 'handleClick' } } as any;
    const cls = { type: 'ClassDeclaration', id: { name: 'Btn' } } as any;
    (fn as any)._parent = cls;
    recordMatch(fn, { kind: 'function', name: '^on' }, cls, matches);
    expect(matches).toHaveLength(0);
    recordMatch(fn, { kind: 'function', name: '^handle' }, cls, matches);
    expect(matches).toHaveLength(1);
    expect(matches[0]).toMatchObject({ name: 'handleClick', parent: 'Btn' });
  });
  it('invalid regex name pattern falls back to exact match (nameMatches catch arm)', () => {
    const fn = { type: 'FunctionDeclaration', id: { name: 'fn' } } as any;
    recordMatch(fn, { kind: 'function', name: '[' }, undefined, matches);
    expect(matches).toHaveLength(0); // '[' is not a valid regex nor equal to 'fn'
    recordMatch(fn, { kind: 'function', name: 'fn' }, undefined, matches);
    expect(matches).toHaveLength(1); // exact-match fallback hits
  });
});

describe('toMatch — shape', () => {
  it('populates line/column/name/parent when loc and names are present', () => {
    const node = { loc: { start: { line: 7, column: 3 } } } as any;
    expect(toMatch(node, 'function', 'fn', 'Cls')).toEqual({
      kind: 'function', line: 7, column: 3, name: 'fn', parent: 'Cls',
    });
  });
  it('omits name/parent when undefined and defaults line to 0 without loc', () => {
    const match = toMatch({} as any, 'variable', undefined, undefined);
    expect(match).toEqual({ kind: 'variable', line: 0 });
    expect(match).not.toHaveProperty('column');
    expect(match).not.toHaveProperty('name');
    expect(match).not.toHaveProperty('parent');
  });
  it('loc without start yields line 0', () => {
    expect(toMatch({ loc: {} } as any, 'call', 'x', undefined)).toMatchObject({ line: 0, name: 'x' });
  });
});

describe('createCollectMatchesVisitor / collectMatches — abort and limits', () => {
  it('visitor with a pre-aborted ref records nothing', () => {
    const matches: any[] = [];
    const abortRef = { value: true };
    const visitor = createCollectMatchesVisitor(matches, 'function', undefined, undefined, 10, abortRef);
    visitor({ type: 'FunctionDeclaration', id: { name: 'fn' } } as any);
    expect(matches).toHaveLength(0);
  });
  it('visitor sets the abort ref once maxResults is reached', () => {
    const matches: any[] = [];
    const abortRef = { value: false };
    const visitor = createCollectMatchesVisitor(matches, 'function', undefined, undefined, 1, abortRef);
    visitor({ type: 'FunctionDeclaration', id: { name: 'a' } } as any);
    expect(abortRef.value).toBe(true);
    visitor({ type: 'FunctionDeclaration', id: { name: 'b' } } as any);
    expect(matches).toHaveLength(1);
  });
  it('collectMatches caps at the default limit of 100 when no limit is given', () => {
    const body = Array.from({ length: 150 }, (_, i) => ({ type: 'FunctionDeclaration', id: { name: `f${i}` } }));
    const result = collectMatches({ type: 'Program', body } as any, { kind: 'function' });
    expect(result).toHaveLength(100);
  });
  it('collectMatches with null AST yields no matches', () => {
    expect(collectMatches(null, { kind: 'function' })).toEqual([]);
  });
  it('collectMatches end-to-end: parent filter through a real walk', () => {
    const ast = {
      type: 'Program',
      body: [{
        type: 'ClassDeclaration', id: { name: 'Box' },
        body: [{ type: 'MethodDefinition', key: { name: 'draw' } }],
      }],
    } as any;
    const result = collectMatches(ast, { kind: 'function', parent: 'Box' });
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ kind: 'method', name: 'draw', parent: 'Box' });
  });
});

// ---------------------------------------------------------------------------
// Mutation-gate survivors (Cycle 87): the five REAL blind spots below were
// found by the mutation suite (94/109 killed, 86.2%). Each test pins the
// `??`/`&&` semantics a logical-swap mutant would change — every one of them
// KILLS its mutant (verified by re-running the gate).
// ---------------------------------------------------------------------------

describe('mutation-survivor kills — ?? and && semantics', () => {
  it('empty-string names are PRESERVED by ?? (not replaced by <anonymous>) — kills logical@29/@39', () => {
    // `'' ?? '<anonymous>'` → '' (?? only fires on null/undefined).
    // A `||` swap would turn the empty name into '<anonymous>'.
    expect(matchFunction({ type: 'FunctionDeclaration', id: { name: '' } } as any))
      .toEqual({ name: '', kind: 'function' });
    expect(matchClass({ type: 'ClassDeclaration', id: { name: '' } } as any))
      .toEqual({ name: '', kind: 'class' });
  });

  it('a nameless match info is recorded even WITH a name filter — kills logical@228', () => {
    // matchMethod without key name → matchInfo.name undefined → the filter
    // guard's `name !== undefined` arm is false → record proceeds.
    // An `||` swap on the first && would return early and drop the record.
    const matches: any[] = [];
    recordMatch(
      { type: 'MethodDefinition', key: {} } as any,
      { kind: 'function', name: 'zzz-no-match' },
      undefined,
      matches,
    );
    expect(matches).toHaveLength(1);
    expect(matches[0]).toMatchObject({ kind: 'method' });
    expect(matches[0]).not.toHaveProperty('name');
  });

  it('an export-NAMED declaration whose name MATCHES the filter is recorded — kills logical@228', () => {
    // L228 is recordExportNamedDeclaration's filter (the mutation gate caught
    // the attribution when this test was first pointed at the default case).
    // Existing tests covered the mismatch case only; a `||` swap on the second
    // && would return on the mere presence of query.name and drop the record.
    const matches: any[] = [];
    recordMatch(
      { type: 'ExportNamedDeclaration', declaration: { type: 'FunctionDeclaration', id: { name: 'fn' } } } as any,
      { kind: 'export', name: 'fn' },
      undefined,
      matches,
    );
    expect(matches).toHaveLength(1);
    expect(matches[0]).toMatchObject({ kind: 'export', name: 'fn' });
  });

  it('an export-DEFAULT whose name MATCHES the filter is recorded — kills logical@254', () => {
    // L254 is recordExportDefaultMatch's filter (verified by line read).
    // Same mismatch-only coverage gap as the named case above.
    const matches: any[] = [];
    recordMatch(
      { type: 'ExportDefaultDeclaration', declaration: { id: { name: 'Def' } } } as any,
      { kind: 'export', name: 'Def' },
      undefined,
      matches,
    );
    expect(matches).toHaveLength(1);
    expect(matches[0]).toMatchObject({ kind: 'export', name: 'Def' });
  });

  it('a NON-function node under a MethodDefinition parent is recorded — kills logical@295', () => {
    // isMethodBodyExpression must stay `FunctionExpression && MethodDefinition-parent`:
    // an || swap would skip ANY node whose parent is a MethodDefinition.
    const matches: any[] = [];
    recordMatch(
      { type: 'VariableDeclarator', id: { type: 'Identifier', name: 'x' } } as any,
      { kind: 'symbol' },
      { type: 'MethodDefinition' } as any,
      matches,
    );
    expect(matches).toHaveLength(1);
    expect(matches[0]).toMatchObject({ kind: 'variable', name: 'x' });
  });

  it('limit 0 yields no matches — kills logical@337', () => {
    // `0 ?? DEFAULT` → 0. The abort check runs after EVERY visited node —
    // including the Program root, before any match can land — so 0 >= 0 aborts
    // immediately. An `||` swap would yield DEFAULT (100), never abort, and
    // collect BOTH functions.
    const ast = {
      type: 'Program',
      body: [
        { type: 'FunctionDeclaration', id: { name: 'first' } },
        { type: 'FunctionDeclaration', id: { name: 'second' } },
      ],
    } as any;
    const result = collectMatches(ast, { kind: 'function', limit: 0 });
    expect(result).toHaveLength(0);
  });
});

// [MUTATION-EQUIVALENT survivors in ast-query-match.ts (documented, not
// "fixed" with theater tests):
//  - logical@151 `kindMap[queryKind] ?? []`: map values are arrays (always
//    truthy) or undefined — no falsy-non-nullish value exists for || to differ.
//  - logical@238 `node.specifiers ?? []`: specifiers is an array or nullish.
//  - logical@300 `start?.line ?? 0`: differs only for falsy-non-nullish ≠ 0
//    (NaN/''/false) — line is a parser-produced number ≥ 1 or undefined.]
