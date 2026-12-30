/**
 * computer-use sub-tools (ls/find/grep/read) — Cycle 90 security + contract suite.
 *
 * Audit findings pinned here:
 *  1. ls double-resolution: execOpts.cwd was the TARGET while the path also
 *     traveled as an argument — relative paths resolved twice and always
 *     failed (`ls -l src` inside `src`). cwd is now the caller's cwd.
 *  2. Option injection (§9.15): ls path and grep pattern now travel after
 *     `--` (probed: both protect leading dashes); find REFUSES leading-dash
 *     paths because GNU find's `--` does not protect the path position
 *     (probed: "unknown predicate").
 *  3. buildReadCommand escaping is injection-SAFE (clean-probed: $()/backtick
 *     payloads stay literal inside single quotes; quote payloads fail closed
 *     with a syntax error). The trailing-quote edge (a path ENDING in ') is a
 *     fail-closed syntax error, documented not fixed — rare filename shape.
 *
 * ctx is a capture fake: these tests pin the argv/opts CONTRACT (the shape
 * the SDK's argv-based exec receives), which is where every finding lives.
 */
import { describe, it, expect } from 'vitest';

import { executeLs, executeFind, executeGrep, executeRead } from '../computer-use.js';

interface Captured { cmd: string; args: string[]; opts: { cwd?: string } }

function captureCtx(captured: Captured[]) {
  return {
    exec: async (cmd: string, args: string[], opts: { cwd?: string }) => {
      captured.push({ cmd, args, opts });
      return { stdout: 'out', stderr: '', code: 0, killed: false };
    },
  };
}

const CALLER_CWD = '/caller/cwd';

describe('executeLs — argv contract + cwd fix', () => {
  it('passes the path after -- and keeps the caller cwd (double-resolution fix)', async () => {
    const cap: Captured[] = [];
    // @ts-expect-error probe: partial ctx
    await executeLs({ path: 'src' }, CALLER_CWD, undefined, captureCtx(cap));

    expect(cap[0].cmd).toBe('ls');
    expect(cap[0].args).toEqual(['-l', '--', 'src']);
    expect(cap[0].opts?.cwd).toBe(CALLER_CWD); // was: 'src' (double-resolved)
  });

  it('an absolute path is unaffected by the cwd choice', async () => {
    const cap: Captured[] = [];
    // @ts-expect-error probe
    await executeLs({ path: '/abs/path' }, CALLER_CWD, undefined, captureCtx(cap));
    expect(cap[0].args).toEqual(['-l', '--', '/abs/path']);
  });

  it('all/recursive modes pass no path and list the caller cwd', async () => {
    const cap: Captured[] = [];
    // @ts-expect-error probe
    await executeLs({ all: true }, CALLER_CWD, undefined, captureCtx(cap));
    expect(cap[0].args).toEqual(['-la']);
    // @ts-expect-error probe
    await executeLs({ recursive: true }, CALLER_CWD, undefined, captureCtx(cap));
    expect(cap[1].args).toEqual(['-lR']);
    expect(cap[0].opts?.cwd).toBe(CALLER_CWD);
  });

  it('a leading-dash path cannot become an option (-- separator)', async () => {
    const cap: Captured[] = [];
    // @ts-expect-error probe
    await executeLs({ path: '-la' }, CALLER_CWD, undefined, captureCtx(cap));
    expect(cap[0].args).toEqual(['-l', '--', '-la']);
  });

  it('missing ctx yields an error result, not a throw', async () => {
    // @ts-expect-error probe
    const result = await executeLs({ path: 'src' }, CALLER_CWD, undefined, undefined);
    expect(result.isError).toBe(true);
  });
});

describe('executeFind — dash-path refusal + existing guards', () => {
  it('refuses a leading-dash path (GNU find -- does not protect it)', async () => {
    const cap: Captured[] = [];
    // @ts-expect-error probe
    const result = await executeFind({ pattern: '*.ts', path: '-dashdir' }, CALLER_CWD, undefined, captureCtx(cap));
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('leading "-"');
    expect(cap).toHaveLength(0); // exec never reached
  });

  it('builds [path, -maxdepth, -name, pattern] for a normal path', async () => {
    const cap: Captured[] = [];
    // @ts-expect-error probe
    await executeFind({ pattern: '*.ts', path: 'src', maxDepth: 5 }, CALLER_CWD, undefined, captureCtx(cap));
    expect(cap[0].cmd).toBe('find');
    expect(cap[0].args).toEqual(['src', '-maxdepth', '5', '-name', '*.ts']);
  });

  it('keeps the metacharacter and empty-pattern guards', async () => {
    const cap: Captured[] = [];
    // @ts-expect-error probe
    const injected = await executeFind({ pattern: '$(whoami)' }, CALLER_CWD, undefined, captureCtx(cap));
    expect(injected.isError).toBe(true);
    // @ts-expect-error probe
    const empty = await executeFind({ pattern: '' }, CALLER_CWD, undefined, captureCtx(cap));
    expect(empty.isError).toBe(true);
    expect(cap).toHaveLength(0);
  });
});

describe('executeGrep — -- before the pattern', () => {
  it('places -- between -r and the pattern', async () => {
    const cap: Captured[] = [];
    // @ts-expect-error probe
    await executeGrep({ pattern: 'foo' }, CALLER_CWD, undefined, captureCtx(cap));
    expect(cap[0].cmd).toBe('grep');
    expect(cap[0].args).toEqual(['-r', '--', 'foo']);
  });

  it('a leading-dash pattern stays the pattern (after --)', async () => {
    const cap: Captured[] = [];
    // @ts-expect-error probe
    await executeGrep({ pattern: '-foo' }, CALLER_CWD, undefined, captureCtx(cap));
    expect(cap[0].args).toEqual(['-r', '--', '-foo']);
  });

  it('maps ignoreCase/include/exclude into the argv', async () => {
    const cap: Captured[] = [];
    // @ts-expect-error probe
    await executeGrep({ pattern: 'p', ignoreCase: true, include: '*.ts', exclude: 'node_modules' }, CALLER_CWD, undefined, captureCtx(cap));
    expect(cap[0].args).toEqual(['-i', '--include', '*.ts', '--exclude', 'node_modules', '-r', '--', 'p']);
  });
});

describe('executeRead — buildReadCommand contract', () => {
  async function readCmd(path: string, offset?: unknown, limit?: unknown): Promise<string> {
    const cap: Captured[] = [];
    // @ts-expect-error probe
    await executeRead({ path, offset, limit }, CALLER_CWD, undefined, captureCtx(cap));
    expect(cap[0].cmd).toBe('bash');
    return cap[0].args[1];
  }

  it('quotes a plain path in single quotes', async () => {
    expect(await readCmd('/tmp/a.ts')).toBe("cat '/tmp/a.ts'");
  });

  it('appends tail/head only for valid positive integers', async () => {
    expect(await readCmd('/a', 10)).toBe("cat '/a' | tail -n +10");
    expect(await readCmd('/a', 10, 5)).toBe("cat '/a' | tail -n +10 | head -n 5");
    // Invalid values are DROPPED, never interpolated (injection guard).
    expect(await readCmd('/a', 'abc')).toBe("cat '/a'");
    expect(await readCmd('/a', -1)).toBe("cat '/a'");
    expect(await readCmd('/a', 0)).toBe("cat '/a'");
    expect(await readCmd('/a', '10; rm -rf /')).toBe("cat '/a'");
  });

  it('a numeric string offset is accepted (models emit "4")', async () => {
    expect(await readCmd('/a', '4')).toBe("cat '/a' | tail -n +4");
  });

  it('escapes single quotes with the close-escape-reopen idiom', async () => {
    // The escaping is injection-SAFE (clean-probed Cycle 90): $()/backticks
    // stay literal inside the single-quoted context.
    expect(await readCmd("/tmp/qu'ote.ts")).toBe("cat '/tmp/qu'\\''ote.ts'");
  });
});