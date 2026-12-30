/**
 * Branch-complete suite for dependency-tree-core.ts.
 *
 * Pre-analysis (per testing doctrine):
 * - Export Map: walk, moduleNodeHandlers, parseModule, readAndParseFiles,
 *   parseFailure, FileModuleInfo (type only).
 * - External deps: parseInWorker (mocked — worker spawn is not unit scope),
 *   fs.promises.readFile (REAL tmpdir files — integration-flavoured, no mock
 *   drift on the FS seam).
 * - Unreachable arms documented inline as [NOT TESTABLE: reason].
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import path from 'node:path';
import fsReal from 'node:fs/promises';
import os from 'node:os';

const parseInWorkerMock = vi.hoisted(() => ({ parseInWorker: vi.fn() }));
vi.mock('../parser-worker.js', () => ({ parseInWorker: parseInWorkerMock.parseInWorker }));

import {
  walk, moduleNodeHandlers, parseModule, readAndParseFiles, parseFailure,
} from '../dependency-tree-core.ts';

// ---------------------------------------------------------------------------
// walk
// ---------------------------------------------------------------------------

describe('walk', () => {
  it('visits nothing for null, undefined, and non-object roots', () => {
    const visits: unknown[] = [];
    for (const input of [null, undefined, 'str', 42, true]) {
      walk(input, (n) => visits.push(n));
    }
    expect(visits).toHaveLength(0);
  });

  it('visits the root object and every nested object/array entry', () => {
    const visits: string[] = [];
    const node = {
      type: 'Program',
      body: [
        { type: 'A' },
        { type: 'B', inner: { type: 'C' } },
      ],
      scalar: 'not-walked',
      num: 7,
    };
    walk(node, (n) => visits.push(String(n.type)));
    expect(visits).toEqual(['Program', 'A', 'B', 'C']);
  });

  it('visits the array root itself, then each entry (pinned: root is visited unconditionally)', () => {
    const visits: string[] = [];
    walk([{ type: 'X' }, { type: 'Y' }], (n) => visits.push(String(n.type)));
    expect(visits).toEqual(['undefined', 'X', 'Y']);
  });
});

// ---------------------------------------------------------------------------
// moduleNodeHandlers — the export/import family (richest branch territory)
// ---------------------------------------------------------------------------

describe('moduleNodeHandlers', () => {
  let exports: string[];
  let imports: Map<string, string[]>;
  let handlers: Record<string, (node: any) => void>;

  beforeEach(() => {
    exports = [];
    imports = new Map();
    handlers = moduleNodeHandlers(exports, imports);
  });

  describe('ExportNamedDeclaration', () => {
    it('exports every declarator of a VariableDeclaration', () => {
      handlers.ExportNamedDeclaration({
        type: 'ExportNamedDeclaration',
        declaration: { type: 'VariableDeclaration', declarations: [{ id: { type: 'Identifier', name: 'a' } }, { id: { type: 'Identifier', name: 'b' } }] },
      });
      expect(exports).toEqual(['a', 'b']);
    });

    it('skips declarators with a nullish, non-Identifier, or non-string name id', () => {
      handlers.ExportNamedDeclaration({
        declaration: { type: 'VariableDeclaration', declarations: [{ id: null }, { id: { type: 'ObjectPattern' } }, { id: { type: 'Identifier', name: 42 } }] },
      });
      expect(exports).toHaveLength(0);
    });

    it('handles a VariableDeclaration without declarations', () => {
      handlers.ExportNamedDeclaration({ declaration: { type: 'VariableDeclaration' } });
      expect(exports).toHaveLength(0);
    });

    it('exports FunctionDeclaration and ClassDeclaration names; anonymous contributes nothing', () => {
      handlers.ExportNamedDeclaration({ declaration: { type: 'FunctionDeclaration', id: { name: 'fn' } } });
      handlers.ExportNamedDeclaration({ declaration: { type: 'ClassDeclaration', id: { name: 'Cls' } } });
      handlers.ExportNamedDeclaration({ declaration: { type: 'FunctionDeclaration' } });
      expect(exports).toEqual(['fn', 'Cls']);
    });

    it('ignores other declaration kinds and missing declarations', () => {
      handlers.ExportNamedDeclaration({ declaration: { type: 'TSTypeAliasDeclaration', id: { name: 'T' } } });
      handlers.ExportNamedDeclaration({});
      expect(exports).toHaveLength(0);
    });

    it('records exported Identifier and StringLiteral specifier names (ES2022 fix pinned)', () => {
      handlers.ExportNamedDeclaration({
        specifiers: [
          { exported: { type: 'Identifier', name: 'plain' } },
          { exported: { type: 'StringLiteral', value: 'str-name' } },
        ],
      });
      expect(exports).toEqual(['plain', 'str-name']);
    });

    it('skips specifiers whose exported name is missing or non-string', () => {
      handlers.ExportNamedDeclaration({
        specifiers: [
          {},
          { exported: { type: 'NumericLiteral', value: 5 } },
        ],
      });
      expect(exports).toHaveLength(0);
    });

    it('handles missing specifiers', () => {
      handlers.ExportNamedDeclaration({});
      expect(exports).toHaveLength(0);
    });

    it('re-export with specifiers records local names; non-string locals skipped', () => {
      handlers.ExportNamedDeclaration({
        source: { value: './m' },
        specifiers: [
          { local: { name: 'localA' } },
          { local: { name: 9 } },
        ],
      });
      expect(imports.get('./m')).toEqual(['localA']);
    });

    it('re-export without specifiers records a wildcard "*"', () => {
      handlers.ExportNamedDeclaration({ source: { value: './m' } });
      expect(imports.get('./m')).toEqual(['*']);
    });

    it('re-export with a non-string source value degrades to ""', () => {
      handlers.ExportNamedDeclaration({ source: { value: 42 } });
      expect(imports.get('')).toEqual(['*']);
    });

    it('declaration + source: declaration feeds exports, source feeds imports', () => {
      handlers.ExportNamedDeclaration({
        declaration: { type: 'FunctionDeclaration', id: { name: 'fn' } },
        source: { value: './m' },
        specifiers: [{ local: { name: 'l' } }],
      });
      expect(exports).toEqual(['fn']);
      expect(imports.get('./m')).toEqual(['l']);
    });
  });

  describe('ExportDefaultDeclaration', () => {
    it('always records "default" regardless of node shape', () => {
      handlers.ExportDefaultDeclaration({});
      handlers.ExportDefaultDeclaration({ declaration: { type: 'FunctionExpression' } });
      expect(exports).toEqual(['default', 'default']);
    });
  });

  describe('ExportAllDeclaration', () => {
    it('records "*" for a string source and "" for a non-string value', () => {
      handlers.ExportAllDeclaration({ source: { value: './all' } });
      handlers.ExportAllDeclaration({ source: { value: 1 } });
      expect(imports.get('./all')).toEqual(['*']);
      expect(imports.get('')).toEqual(['*']);
    });

    it('records nothing without a source', () => {
      handlers.ExportAllDeclaration({});
      expect(imports.size).toBe(0);
    });

    it('merges with an existing entry for the same source', () => {
      handlers.ExportAllDeclaration({ source: { value: './all' } });
      handlers.ExportAllDeclaration({ source: { value: './all' } });
      expect(imports.get('./all')).toEqual(['*', '*']);
    });
  });

  describe('ImportDeclaration', () => {
    it('records nothing without a source', () => {
      handlers.ImportDeclaration({});
      expect(imports.size).toBe(0);
    });

    it('degrades a non-string source value to ""', () => {
      handlers.ImportDeclaration({ source: { value: 7 } });
      expect(imports.has('')).toBe(true);
    });

    it('records imported Identifier and StringLiteral names', () => {
      handlers.ImportDeclaration({
        source: { value: 'lodash' },
        specifiers: [
          { type: 'ImportSpecifier', imported: { type: 'Identifier', name: 'debounce' } },
          { type: 'ImportSpecifier', imported: { type: 'StringLiteral', value: 'str-exp' } },
        ],
      });
      expect(imports.get('lodash')).toEqual(['debounce', 'str-exp']);
    });

    it('skips an imported specifier whose name is missing or non-string', () => {
      handlers.ImportDeclaration({
        source: { value: 'x' },
        specifiers: [
          { type: 'ImportSpecifier' },
          { type: 'ImportSpecifier', imported: { type: 'Identifier', name: 3 } },
        ],
      });
      expect(imports.get('x')).toEqual([]);
    });

    it('maps ImportDefaultSpecifier to "default" and ImportNamespaceSpecifier to "*"', () => {
      handlers.ImportDeclaration({
        source: { value: 'mod' },
        specifiers: [
          { type: 'ImportDefaultSpecifier', local: { name: 'def' } },
          { type: 'ImportNamespaceSpecifier', local: { name: 'ns' } },
        ],
      });
      expect(imports.get('mod')).toEqual(['default', '*']);
    });

    it('skips specifiers without a type or with an unrelated type', () => {
      handlers.ImportDeclaration({
        source: { value: 'mod' },
        specifiers: [{ local: { name: 'noType' } }, { type: 'Whatever', imported: { name: 'x' } }],
      });
      expect(imports.get('mod')).toEqual([]);
    });

    it('handles missing specifiers by recording an empty binding list', () => {
      handlers.ImportDeclaration({ source: { value: 'bare' } });
      expect(imports.get('bare')).toEqual([]);
    });

    it('merges bindings when the same source is imported twice', () => {
      const spec = (name: string) => ({ type: 'ImportSpecifier', imported: { type: 'Identifier', name } });
      handlers.ImportDeclaration({ source: { value: 'm' }, specifiers: [spec('a')] });
      handlers.ImportDeclaration({ source: { value: 'm' }, specifiers: [spec('b')] });
      expect(imports.get('m')).toEqual(['a', 'b']);
    });
  });
});

// ---------------------------------------------------------------------------
// parseModule (parseInWorker mocked — deterministic, no worker spawn)
// ---------------------------------------------------------------------------

describe('parseModule', () => {
  beforeEach(() => { parseInWorkerMock.parseInWorker.mockReset(); });

  it('returns file, exports and imports collected from the walked AST', async () => {
    parseInWorkerMock.parseInWorker.mockResolvedValue({
      type: 'Program',
      body: [
        { type: 'ExportNamedDeclaration', declaration: { type: 'FunctionDeclaration', id: { name: 'fn' } } },
        { type: 'ImportDeclaration', source: { value: 'dep' }, specifiers: [{ type: 'ImportDefaultSpecifier', local: { name: 'd' } }] },
      ],
    });
    const info = await parseModule('/proj/a.ts', 'source text');
    expect(parseInWorkerMock.parseInWorker).toHaveBeenCalledWith('source text');
    expect(info).toEqual({
      file: '/proj/a.ts',
      exports: ['fn'],
      imports: new Map([['dep', ['default']]]),
    });
  });

  it('skips nodes without a type', async () => {
    parseInWorkerMock.parseInWorker.mockResolvedValue({ type: 'Program', body: [{ anonymous: true }] });
    const info = await parseModule('/p.ts', 's');
    expect(info.exports).toEqual([]);
    expect(info.imports.size).toBe(0);
  });

  it('wraps an Error rejection with the file path', async () => {
    parseInWorkerMock.parseInWorker.mockRejectedValue(new Error('boom'));
    await expect(parseModule('/proj/bad.ts', 'x')).rejects.toThrow('Parse error in /proj/bad.ts: boom');
  });

  it('stringifies a non-Error rejection', async () => {
    parseInWorkerMock.parseInWorker.mockRejectedValue('plain failure');
    await expect(parseModule('/p.ts', 'x')).rejects.toThrow('Parse error in /p.ts: plain failure');
  });
});

// ---------------------------------------------------------------------------
// readAndParseFiles (REAL tmpdir files — integration through the FS seam)
// ---------------------------------------------------------------------------

describe('readAndParseFiles', () => {
  let tmpDir: string;

  beforeEach(async () => {
    parseInWorkerMock.parseInWorker.mockReset();
    tmpDir = await fsReal.mkdtemp(path.join(os.tmpdir(), 'deptree-'));
  });

  afterEach(async () => {
    await fsReal.rm(tmpDir, { recursive: true, force: true });
  });

  it('collects info for every existing file and absolute paths in allFiles', async () => {
    await fsReal.writeFile(path.join(tmpDir, 'a.ts'), 'export const a = 1;');
    await fsReal.writeFile(path.join(tmpDir, 'b.ts'), 'export const b = 2;');
    parseInWorkerMock.parseInWorker.mockResolvedValue({
      type: 'Program',
      body: [{ type: 'ExportNamedDeclaration', declaration: { type: 'VariableDeclaration', declarations: [{ id: { type: 'Identifier', name: 'v' } }] } }],
    });

    const result = await readAndParseFiles(tmpDir, ['a.ts', 'b.ts']);
    expect(result.fileInfos).toHaveLength(2);
    expect(result.fileInfos[0].file).toBe(path.join(tmpDir, 'a.ts'));
    expect(result.allFiles.has(path.join(tmpDir, 'a.ts'))).toBe(true);
    expect(result.allFiles.has(path.join(tmpDir, 'b.ts'))).toBe(true);
  });

  it('returns empty results for an empty file list', async () => {
    const result = await readAndParseFiles(tmpDir, []);
    expect(result.fileInfos).toEqual([]);
    expect(result.allFiles.size).toBe(0);
  });

  it('throws a wrapped error naming the relative path when a file is missing', async () => {
    await expect(readAndParseFiles(tmpDir, ['nope.ts'])).rejects.toThrow(/Error processing file nope\.ts/);
  });

  it('propagates a parse failure wrapped with the file path', async () => {
    await fsReal.writeFile(path.join(tmpDir, 'bad.ts'), '???');
    parseInWorkerMock.parseInWorker.mockRejectedValue(new Error('syntax'));
    await expect(readAndParseFiles(tmpDir, ['bad.ts'])).rejects.toThrow(/Error processing file bad\.ts: Parse error in/);
  });
  // [NOT TESTABLE: the non-Error arm of readAndParseFiles' catch is unreachable
  // in production — both throw sites (fs.readFile, parseModule) always throw
  // Error instances; only a mocked FS rejecting with a non-Error could reach it.]
});

// ---------------------------------------------------------------------------
// parseFailure
// ---------------------------------------------------------------------------

describe('parseFailure', () => {
  it('extracts the file named in the error message', () => {
    const result = parseFailure(new Error('Error processing file src/x.ts: boom'), ['src/x.ts', 'src/y.ts']);
    expect(result).toEqual({
      content: [{ type: 'text', text: 'Error processing file src/x.ts: boom' }],
      isError: true,
      details: { file: 'src/x.ts', error: 'Error processing file src/x.ts: boom' },
    });
  });

  it('falls back to the first file when the message does not name one', () => {
    const result = parseFailure(new Error('disk on fire'), ['first.ts', 'second.ts']);
    expect(result.details.file).toBe('first.ts');
  });

  it('uses an empty string when there is no file to fall back to', () => {
    const result = parseFailure(new Error('disk on fire'), []);
    expect(result.details.file).toBe('');
  });

  it('stringifies a non-Error rejection', () => {
    const result = parseFailure('just a string', ['f.ts']);
    expect(result.details.error).toBe('just a string');
    expect(result.details.file).toBe('f.ts');
    expect(result.isError).toBe(true);
  });
});