/**
 * glob-action (the bash_action `find` action) — Cycle 89 security + contract suite.
 *
 * Two runtime-probed defects were fixed here:
 *  1. INJECTION: JSON.stringify'd values sat inside bash DOUBLE quotes, which
 *     do not escape $ or backticks — pattern '$(touch /tmp/pwned)' EXECUTED.
 *     Values now travel as a positional parameter ($1); expansion results are
 *     not rescanned for $()/backticks.
 *  2. FUNCTIONAL: the double quotes also SUPPRESSED glob expansion — the
 *     action printed the pattern literally and never listed a file. The
 *     unquoted `echo $1` restores globstar + nullglob semantics.
 *
 * Both classes are pinned below: string-contract tests (the shape of the
 * command) AND real-execution tests (execSync — the same execution path the
 * SDK bash tool takes).
 */
import { describe, it, expect, afterEach } from 'vitest';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { join } from 'node:path';

import { buildCommand } from '../glob-action.js';

let tmpRoot: string | null = null;
const pwnedFiles: string[] = [];

function makeTree(): string {
  tmpRoot = fs.mkdtempSync(join(os.tmpdir(), 'glob-action-'));
  fs.mkdirSync(join(tmpRoot, 'src'), { recursive: true });
  fs.writeFileSync(join(tmpRoot, 'src', 'a.ts'), '');
  fs.writeFileSync(join(tmpRoot, 'src', 'b.ts'), '');
  return tmpRoot;
}

afterEach(() => {
  if (tmpRoot) {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
    tmpRoot = null;
  }
  for (const f of pwnedFiles) {
    try { fs.rmSync(f, { force: true }); } catch { /* already absent */ }
  }
  pwnedFiles.length = 0;
});

describe('buildCommand — string contract', () => {
  it('keeps the script body minimal and passes the target as a positional parameter', () => {
    const cmd = buildCommand({ pattern: 'src/**/*.ts' });
    // Script body: globstar + nullglob, then unquoted $1 (globbing allowed).
    expect(cmd).toContain(`bash -c 'shopt -s globstar nullglob; echo $1' _ `);
    // The value never appears inside the script body — only as the argument.
    const scriptBody = cmd.slice(cmd.indexOf("'") + 1, cmd.indexOf("' _"));
    expect(scriptBody).not.toContain('src/**/*.ts');
  });

  it('single-quotes the target with the close-escape-reopen idiom for embedded quotes', () => {
    const cmd = buildCommand({ pattern: "we'ird/*.ts" });
    // Target './we'ird/*.ts' → './we'\''ird/*.ts' — the '\'' sequence is the
    // shell-safe embedded quote (close, escaped quote, reopen).
    expect(cmd).toContain(`'./we'\\''ird/*.ts'`);
  });

  it('defaults the base path to "."', () => {
    const cmd = buildCommand({ pattern: '*.ts' });
    expect(cmd).toContain("'./*.ts'");
  });
});

describe('real execution — injection inert + glob contract', () => {
  it('FUNCTIONAL: lists matching files via globstar (the old form printed the pattern)', () => {
    const root = makeTree();
    const out = execSync(buildCommand({ pattern: 'src/**/*.ts', path: root }), { encoding: 'utf-8' });
    expect(out).toContain('a.ts');
    expect(out).toContain('b.ts');
    // The literal pattern must NOT be echoed (the old double-quote defect).
    expect(out).not.toContain('src/**/*.ts');
  });

  it('INJECTION: a $(...) pattern is inert — no command substitution executes', () => {
    const root = makeTree();
    const pwned = join(os.tmpdir(), 'pwned-glob-action-dollar');
    pwnedFiles.push(pwned);
    fs.rmSync(pwned, { force: true });

    execSync(buildCommand({ pattern: `$(touch ${pwned})`, path: root }), { encoding: 'utf-8' });

    expect(fs.existsSync(pwned)).toBe(false);
  });

  it('INJECTION: a backtick pattern is inert too', () => {
    const root = makeTree();
    const pwned = join(os.tmpdir(), 'pwned-glob-action-backtick');
    pwnedFiles.push(pwned);
    fs.rmSync(pwned, { force: true });

    execSync(buildCommand({ pattern: `\`touch ${pwned}\``, path: root }), { encoding: 'utf-8' });

    expect(fs.existsSync(pwned)).toBe(false);
  });

  it('nullglob: a non-matching pattern yields empty output, not the pattern literal', () => {
    const root = makeTree();
    const out = execSync(buildCommand({ pattern: 'no-such-dir/**/*.xyz', path: root }), { encoding: 'utf-8' });
    expect(out.trim()).toBe('');
  });

  it('an embedded single quote in the path is literal, not a shell error', () => {
    const root = makeTree();
    fs.mkdirSync(join(root, "qu'ote"), { recursive: true });
    fs.writeFileSync(join(root, "qu'ote", 'c.ts'), '');
    const out = execSync(buildCommand({ pattern: '*.ts', path: join(root, "qu'ote") }), { encoding: 'utf-8' });
    expect(out).toContain('c.ts');
  });
});