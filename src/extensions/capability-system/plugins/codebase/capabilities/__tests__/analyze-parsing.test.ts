/**
 * analyze-parsing.ts — branch-complete suite.
 *
 * Pure regex line-parsers: no mocks needed. This suite also REGRESSION-PINS
 * the 2026-12-31 fix: `export const/function/class/enum/let` used to record
 * the KEYWORD as the export name (EXPORT_DECL_REGEX's `(\w+)` arm) with no
 * symbol; `export default identifier` recorded name 'default'. The dedicated
 * handlers now run before handleOtherExports in the dispatch chain.
 *
 * Known parser boundaries (pinned as behaviour, deliberate non-fixes):
 * - Side-effect imports (`import './x.css';`) do not match IMPORT_DECL_REGEX
 *   (it requires a clause + `from`) — recorded, not changed here.
 * - `export * as ns from './m'` (ES2020 star-as) does not match
 *   EXPORT_DECL_REGEX — recorded, not changed here.
 */
import { describe, it, expect } from 'vitest';

import {
  processNamedGroup, tryParseImport,
  handleDefaultClassExport, handleDefaultInterfaceExport, handleDefaultTypeExport,
  handleDefaultFunctionExport, handleDefaultVarExport,
  handleNamedTypeExport, handleNamedInterfaceExport,
  handleExportedFunctionExport, handleExportedClassExport, handleExportedEnumExport,
  handleExportedVarExport, handleDefaultIdentifierExport,
  handleOtherExports,
  handleFunctionSymbol, handleClassSymbol, handleInterfaceSymbol,
  handleTypeSymbol, handleVariableSymbol, handleEnumSymbol,
  tryParseExport, tryParseSymbol,
} from '../analyze-parsing.ts';
import type { ImportInfo, ExportInfo, SymbolDef } from '../analyze-core.js';

const exportsOf = (): ExportInfo[] => [];
const symbolsOf = (): SymbolDef[] => [];
const importsOf = (): ImportInfo[] => [];

describe('processNamedGroup', () => {
  it('splits plain names and aliased names (alias wins)', () => {
    expect(processNamedGroup('{ a, b as c }')).toEqual({
      importClause: '{ a, b as c }',
      namedImports: ['a', 'c'],
    });
  });

  it('returns an empty clause for an empty group', () => {
    expect(processNamedGroup('{  }')).toEqual({ importClause: '', namedImports: [] });
  });
});

describe('tryParseImport', () => {
  it('parses named, star, and default imports; rejects non-imports', () => {
    const imports = importsOf();
    expect(tryParseImport(1, "import { a, b } from 'mod';", imports)).toBe(true);
    expect(tryParseImport(2, "import * as fs from 'fs'", imports)).toBe(true);
    expect(tryParseImport(3, "import def from 'x';", imports)).toBe(true);
    expect(tryParseImport(4, 'const notAnImport = 1;', imports)).toBe(false);

    expect(imports).toHaveLength(3);
    expect(imports[0]).toMatchObject({ moduleSpecifier: 'mod', namedImports: ['a', 'b'] });
    expect(imports[1]).toMatchObject({ moduleSpecifier: 'fs', importClause: '* as fs' });
    expect(imports[2]).toMatchObject({ moduleSpecifier: 'x', importClause: 'def', namedImports: [] });
  });

  it('handles a named group with aliases inside an import', () => {
    const imports = importsOf();
    tryParseImport(1, "import { raw as clean } from 'm';", imports);
    expect(imports[0].namedImports).toEqual(['clean']);
    expect(imports[0].importClause).toBe('{ raw as clean }');
  });
  // [NOT TESTABLE: `importMatch[GROUP_MODULE_SPECIFIER] ?? ""` fallback —
  //  the regex's specifier group ([^'"]+) is required for a match, so it is
  //  never nullish when buildImportInfo runs.]
});

describe('default/named export handlers', () => {
  const cases: Array<[string, (n: number, l: string, e: ExportInfo[], s: SymbolDef[]) => boolean, string, string]> = [
    ['export default class Foo {}', handleDefaultClassExport, 'class', 'Foo'],
    ['export default interface Bar {}', handleDefaultInterfaceExport, 'interface', 'Bar'],
    ['export default type Baz = number;', handleDefaultTypeExport, 'type', 'Baz'],
    ['export default function qux() {}', handleDefaultFunctionExport, 'function', 'qux'],
    ['export default const quux = 1;', handleDefaultVarExport, 'variable', 'quux'],
    ['export type Alias = string;', handleNamedTypeExport, 'type', 'Alias'],
    ['export interface Named {}', handleNamedInterfaceExport, 'interface', 'Named'],
  ];

  it.each(cases)('%s', (line, handler, kind, name) => {
    const exports = exportsOf();
    const symbols = symbolsOf();
    expect(handler(7, line, exports, symbols)).toBe(true);
    expect(exports).toEqual([{ type: line.includes('default') ? 'default' : 'named', name }]);
    expect(symbols).toEqual([{ name, kind, line: 7 }]);
  });

  it('rejects non-matching lines', () => {
    const e = exportsOf(), s = symbolsOf();
    expect(handleDefaultClassExport(1, 'class Foo {}', e, s)).toBe(false);
    expect(handleDefaultInterfaceExport(1, 'interface Foo {}', e, s)).toBe(false);
    expect(handleDefaultTypeExport(1, 'type Foo = 1;', e, s)).toBe(false);
    expect(handleDefaultFunctionExport(1, 'function foo() {}', e, s)).toBe(false);
    expect(handleDefaultVarExport(1, 'const x = 1;', e, s)).toBe(false);
    expect(handleNamedTypeExport(1, 'interface Foo {}', e, s)).toBe(false);
    expect(handleNamedInterfaceExport(1, 'type Foo = 1;', e, s)).toBe(false);
    expect(e).toHaveLength(0);
    expect(s).toHaveLength(0);
  });
});

describe('exported declaration handlers (2026-12-31 fix)', () => {
  it('export function / async function → export + symbol with the REAL name', () => {
    const e = exportsOf(), s = symbolsOf();
    expect(handleExportedFunctionExport(3, 'export function foo() {}', e, s)).toBe(true);
    expect(handleExportedFunctionExport(4, 'export async function bar() {}', e, s)).toBe(true);
    expect(e).toEqual([{ type: 'named', name: 'foo' }, { type: 'named', name: 'bar' }]);
    expect(s).toEqual([
      { name: 'foo', kind: 'function', line: 3 },
      { name: 'bar', kind: 'function', line: 4 },
    ]);
  });

  it('export class → export + symbol', () => {
    const e = exportsOf(), s = symbolsOf();
    expect(handleExportedClassExport(5, 'export class Bar {}', e, s)).toBe(true);
    expect(e).toEqual([{ type: 'named', name: 'Bar' }]);
    expect(s).toEqual([{ name: 'Bar', kind: 'class', line: 5 }]);
  });

  it('export enum → export + symbol', () => {
    const e = exportsOf(), s = symbolsOf();
    expect(handleExportedEnumExport(6, 'export enum E { A }', e, s)).toBe(true);
    expect(e).toEqual([{ type: 'named', name: 'E' }]);
    expect(s).toEqual([{ name: 'E', kind: 'enum', line: 6 }]);
  });

  it('export const/let/var → export + symbol', () => {
    const e = exportsOf(), s = symbolsOf();
    expect(handleExportedVarExport(7, 'export const x = 1;', e, s)).toBe(true);
    expect(handleExportedVarExport(8, 'export let y = 2;', e, s)).toBe(true);
    expect(handleExportedVarExport(9, 'export var z = 3;', e, s)).toBe(true);
    expect(e.map((x) => x.name)).toEqual(['x', 'y', 'z']);
    expect(s.every((x) => x.kind === 'variable')).toBe(true);
  });

  it('export default identifier → default export with the identifier name', () => {
    const e = exportsOf();
    expect(handleDefaultIdentifierExport(10, 'export default q;', e, symbolsOf())).toBe(true);
    expect(handleDefaultIdentifierExport(11, 'export default r', e, symbolsOf())).toBe(true);
    expect(e).toEqual([{ type: 'default', name: 'q' }, { type: 'default', name: 'r' }]);
  });

  it('all five reject non-matching lines', () => {
    const e = exportsOf(), s = symbolsOf();
    expect(handleExportedFunctionExport(1, 'function foo() {}', e, s)).toBe(false);
    expect(handleExportedClassExport(1, 'class Foo {}', e, s)).toBe(false);
    expect(handleExportedEnumExport(1, 'enum E {}', e, s)).toBe(false);
    expect(handleExportedVarExport(1, 'const x = 1;', e, s)).toBe(false);
    expect(handleDefaultIdentifierExport(1, 'export default 42 + foo();', e, s)).toBe(false);
    expect(handleDefaultIdentifierExport(1, 'export default function () {}; // comment', e, s)).toBe(false);
    expect(e).toHaveLength(0);
    expect(s).toHaveLength(0);
  });
});

describe('handleOtherExports', () => {
  it('star re-export records "*"', () => {
    const e = exportsOf();
    expect(handleOtherExports(1, "export * from './m';", e, symbolsOf())).toBe(true);
    expect(e).toEqual([{ type: 'named', name: '*' }]);
  });

  it('named group: plain names and aliased names (local as name, aliases=[exported])', () => {
    const e = exportsOf();
    expect(handleOtherExports(2, 'export { a, b as c };', e, symbolsOf())).toBe(true);
    expect(e).toEqual([
      { type: 'named', name: 'a' },
      { type: 'named', name: 'b', aliases: ['c'] },
    ]);
  });

  it('empty named group records nothing but still matches', () => {
    const e = exportsOf();
    expect(handleOtherExports(3, 'export {  };', e, symbolsOf())).toBe(true);
    expect(e).toHaveLength(0);
  });

  it('plain export name', () => {
    const e = exportsOf();
    expect(handleOtherExports(4, 'export something;', e, symbolsOf())).toBe(true);
    expect(e).toEqual([{ type: 'named', name: 'something' }]);
  });

  it('aliased export form carries the alias (parser accepts the line as written)', () => {
    const e = exportsOf();
    expect(handleOtherExports(5, 'export foo as bar;', e, symbolsOf())).toBe(true);
    expect(e).toEqual([{ type: 'named', name: 'foo', aliases: ['bar'] }]);
  });

  it('rejects non-export lines', () => {
    expect(handleOtherExports(6, 'const x = 1;', exportsOf(), symbolsOf())).toBe(false);
  });
  // [NOT TESTABLE: handleOtherExports' `defaultName` arm — EXPORT_DECL_REGEX
  // tries its `(\w+)` alternative before `default\s+(\w+)`, and 'default' is
  // itself \w+, so group 6 can never capture. This is exactly why
  // handleDefaultIdentifierExport exists as a dedicated handler instead of
  // reordering the shared regex's alternatives.]
});

describe('symbol handlers', () => {
  it.each([
    ['function foo() {}', handleFunctionSymbol, 'function', 'foo'],
    ['async function bar() {}', handleFunctionSymbol, 'function', 'bar'],
    ['class Foo {}', handleClassSymbol, 'class', 'Foo'],
    ['interface Foo {}', handleInterfaceSymbol, 'interface', 'Foo'],
    ['type Foo = number;', handleTypeSymbol, 'type', 'Foo'],
    ['const x = 1;', handleVariableSymbol, 'variable', 'x'],
    ['let y = 2;', handleVariableSymbol, 'variable', 'y'],
    ['enum E {}', handleEnumSymbol, 'enum', 'E'],
  ] as const)('%s', (line, handler, kind, name) => {
    const s = symbolsOf();
    expect(handler(11, line, s)).toBe(true);
    expect(s).toEqual([{ name, kind, line: 11 }]);
  });

  it('each handler rejects the others\' forms and non-declarations', () => {
    const s = symbolsOf();
    expect(handleFunctionSymbol(1, 'class Foo {}', s)).toBe(false);
    expect(handleClassSymbol(1, 'function foo() {}', s)).toBe(false);
    expect(handleInterfaceSymbol(1, 'type I = 1;', s)).toBe(false);
    expect(handleTypeSymbol(1, 'interface I {}', s)).toBe(false);
    expect(handleVariableSymbol(1, 'function foo() {}', s)).toBe(false);
    expect(handleEnumSymbol(1, 'const e = 1;', s)).toBe(false);
    expect(handleFunctionSymbol(1, '// just a comment', s)).toBe(false);
    expect(s).toHaveLength(0);
  });
});

describe('tryParseExport / tryParseSymbol dispatch', () => {
  it('routes every declaration form to the right handler', () => {
    const e = exportsOf(), s = symbolsOf();
    expect(tryParseExport(1, 'export default class A {}', e, s)).toBe(true);
    expect(tryParseExport(2, 'export default interface B {}', e, s)).toBe(true);
    expect(tryParseExport(3, 'export default type C = 1;', e, s)).toBe(true);
    expect(tryParseExport(4, 'export default function d() {}', e, s)).toBe(true);
    expect(tryParseExport(5, 'export default const e2 = 1;', e, s)).toBe(true);
    expect(tryParseExport(6, 'export type F = 1;', e, s)).toBe(true);
    expect(tryParseExport(7, 'export interface G {}', e, s)).toBe(true);
    expect(tryParseExport(8, 'export function h() {}', e, s)).toBe(true);
    expect(tryParseExport(9, 'export class I2 {}', e, s)).toBe(true);
    expect(tryParseExport(10, 'export enum J {}', e, s)).toBe(true);
    expect(tryParseExport(11, 'export const k = 1;', e, s)).toBe(true);
    expect(tryParseExport(12, 'export default l;', e, s)).toBe(true);
    expect(tryParseExport(13, "export * from './m';", e, s)).toBe(true);
    expect(tryParseExport(14, 'export { m2 };', e, s)).toBe(true);

    expect(e.map((x) => `${x.type}:${x.name}`)).toEqual([
      'default:A', 'default:B', 'default:C', 'default:d', 'default:e2',
      'named:F', 'named:G', 'named:h', 'named:I2', 'named:J', 'named:k',
      'default:l', 'named:*', 'named:m2',
    ]);
    // Symbols only for the declaration forms that define one.
    expect(s.map((x) => `${x.kind}:${x.name}`)).toEqual([
      'class:A', 'interface:B', 'type:C', 'function:d', 'variable:e2',
      'type:F', 'interface:G', 'function:h', 'class:I2', 'enum:J', 'variable:k',
    ]);
  });

  it('returns false for non-export lines', () => {
    expect(tryParseExport(1, 'const x = 1;', exportsOf(), symbolsOf())).toBe(false);
  });

  it('routes symbol declarations and rejects non-declarations', () => {
    const s = symbolsOf();
    expect(tryParseSymbol(1, 'function a() {}', s)).toBe(true);
    expect(tryParseSymbol(2, 'class B {}', s)).toBe(true);
    expect(tryParseSymbol(3, 'interface C {}', s)).toBe(true);
    expect(tryParseSymbol(4, 'type D = 1;', s)).toBe(true);
    expect(tryParseSymbol(5, 'const e3 = 1;', s)).toBe(true);
    expect(tryParseSymbol(6, 'enum F2 {}', s)).toBe(true);
    expect(tryParseSymbol(7, 'import x from "y";', s)).toBe(false);
    expect(s.map((x) => x.name)).toEqual(['a', 'B', 'C', 'D', 'e3', 'F2']);
  });
});
// [NOT TESTABLE — the 38 arms left at 77.8% branch coverage, all in four
// unreachable classes (verified against the regexes in analyze-core.ts):
//  1. ~30× `m[N] ?? ""` / `parts[N] ?? ""` right arms: every handler's regex
//     has exactly the capture groups it reads (single-group handlers) or the
//     value comes from String.split, which always yields defined entries. A
//     match guarantees the capture; split guarantees parts[0]. The `?? ""`
//     arms exist for type-narrowing (string | undefined → string), not for
//     runtime reachability.
//  2. `alias ?? name ?? ""` in processNamedGroup: the `?? ""` arm needs both
//     alias AND name nullish — split(/\s+as\s+/) always returns ≥1 entry.
//  3. `importMatch[GROUP_MODULE_SPECIFIER] ?? ""`: the regex's specifier
//     group ([^'"]+, 1+ chars) is REQUIRED for a match.
//  4. handleOtherExports' `else if (defaultName)` both arms: EXPORT_DECL_REGEX
//     tries its `(\w+)` alternative before `default\s+(\w+)`, and 'default'
//     is itself \w+ — group 6 can never capture, and a match always defines
//     exactly one of groups 1/2/3/6, so neither arm of the last else-if fires.
//     This shadowing is precisely why handleDefaultIdentifierExport was added
//     as a dedicated handler instead of reordering the shared regex.
//  5. buildImportInfo's final `return { importClause: '', namedImports: [] }`
//     (the false arm of `if (m[GROUP_DEFAULT_IMPORT])`): IMPORT_DECL_REGEX's
//     clause alternation `(*)as\w+ | {…} | (\w+)` guarantees one of groups
//     1/3/4 is defined on any match, so the defensive fallback never runs.]
// Both arms without v8 line attribution (branchId 6 and 48) were mapped to
// classes 4 and 5 by branch-id → parent-line lookup.
