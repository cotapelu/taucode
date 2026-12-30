/**
 * ast_query.ts (capability entry) — branch-complete suite.
 *
 * The module is a thin orchestrator (42 lines after the God-Object split):
 * parseQueryTarget (real FS via tmpdir) + mocked parseInWorker + collectMatches.
 * Targets the two remaining arms: the `ctx.cwd ?? process.cwd()` fallback and
 * the `'error' in parsed` early return (both error builders exercised).
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import { join } from 'node:path';

const parserWorkerMock = vi.hoisted(() => ({ parseInWorker: vi.fn() }));
vi.mock('../parser-worker.js', () => ({ parseInWorker: parserWorkerMock.parseInWorker }));

import { execute } from '../ast_query.ts';
import astQueryDefault from '../ast_query.ts';

const PROGRAM_WITH_FOO = {
  type: 'Program',
  body: [{ type: 'FunctionDeclaration', id: { type: 'Identifier', name: 'foo' } }],
};

let tmpDir: string;

beforeEach(async () => {
  parserWorkerMock.parseInWorker.mockReset();
  tmpDir = await fs.mkdtemp(join(os.tmpdir(), 'astquery-'));
  await fs.writeFile(join(tmpDir, 'code.ts'), 'function foo() {}');
});

afterEach(async () => {
  vi.restoreAllMocks();
  await fs.rm(tmpDir, { recursive: true, force: true });
});

describe('execute — happy path', () => {
  it('collects matches from the parsed AST and reports isError false', async () => {
    parserWorkerMock.parseInWorker.mockResolvedValue(PROGRAM_WITH_FOO);

    const result = await execute({ file: 'code.ts', query: { kind: 'function' } }, { cwd: tmpDir });

    expect(result.isError).toBe(false);
    expect(result.content[0].text).toContain('Matches: 1');
    expect(result.content[0].text).toContain('foo');
    const details = result.details as { file: string; matches: Array<{ name?: string }> };
    expect(details.file).toBe('code.ts');
    expect(details.matches.map((m) => m.name)).toContain('foo');
  });

  it('falls back to process.cwd() when ctx.cwd is absent (?? arm)', async () => {
    parserWorkerMock.parseInWorker.mockResolvedValue(PROGRAM_WITH_FOO);
    const cwdSpy = vi.spyOn(process, 'cwd').mockReturnValue(tmpDir);

    const result = await execute({ file: 'code.ts', query: { kind: 'function' } }, {});

    expect(cwdSpy).toHaveBeenCalled();
    expect(result.isError).toBe(false);
  });
});

describe('execute — error arms', () => {
  it('returns the targetMissing result when the file does not exist', async () => {
    const result = await execute({ file: 'ghost.ts', query: { kind: 'function' } }, { cwd: tmpDir });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('File not found: ghost.ts');
    expect(result.details).toMatchObject({ file: 'ghost.ts', exists: false });
    // The parser must not run for a missing file.
    expect(parserWorkerMock.parseInWorker).not.toHaveBeenCalled();
  });

  it('returns the parseFailed result when the worker rejects', async () => {
    parserWorkerMock.parseInWorker.mockRejectedValue(new Error('bad syntax'));

    const result = await execute({ file: 'code.ts', query: { kind: 'function' } }, { cwd: tmpDir });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('Parse error: bad syntax');
    expect(result.details).toMatchObject({ file: 'code.ts', error: 'bad syntax' });
  });
});

describe('module surface', () => {
  it('default-exports execute and the schema', () => {
    expect(typeof astQueryDefault.execute).toBe('function');
    expect(astQueryDefault.schema).toBeDefined();
  });
});