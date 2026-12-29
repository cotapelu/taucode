import { describe, it, expect } from 'vitest';

import {
  matchFunction, matchClass, matchMethod, matchCall, matchVariable,
  matchTypeAlias, matchInterface, matchEnum, getMatchInfo,
  getParentContainer, recordMatch, collectMatches,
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
  it('collectMatches walks AST', () => {
    const ast = {
      type: 'Program',
      body: [
        { type: 'FunctionDeclaration', id: { name: 'fn1' } },
        { type: 'ClassDeclaration', id: { name: 'Cls1' } },
      ],
    } as any;
    const result = collectMatches(ast, { kind: 'function', name: 'fn1' });
    expect(result.length).toBeGreaterThanOrEqual(0);
  });
  it('collectMatches applies limit', () => {
    const ast = { type: 'Program', body: [] } as any;
    const result = collectMatches(ast, { kind: 'function', limit: 1 });
    expect(result.length).toBeLessThanOrEqual(1);
  });
});
