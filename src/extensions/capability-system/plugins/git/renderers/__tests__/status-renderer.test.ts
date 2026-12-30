/**
 * git status-renderer — Cycle 88 bold-contract test.
 *
 * The file previously had NO test. The header styles via theme.fg(color,
 * theme.bold(text)); a trailing .bold() on fg's primitive-string result would
 * hit the deprecated String.prototype.bold and emit literal <b> tags, which
 * pi-tui does not strip. The faithful mock below is what kills that regression.
 */
import { describe, it, expect } from 'vitest';

import { renderResult } from '../status-renderer.js';

const faithfulTheme = {
  fg: (_c: string, s: string) => `\x1b[36m${s}\x1b[39m`,
  bold: (s: string) => `\x1b[1m${s}\x1b[22m`,
};

type Result = Parameters<typeof renderResult>[0];

const out = (result: Result) => renderResult(result, undefined, faithfulTheme as never).render(100).join('\n');

describe('git status-renderer (Cycle 88 contract)', () => {
  it('header styles bold via Theme#bold — never literal <b> tags', () => {
    const text = out({ isError: false, details: { branch: 'main', staged: [], unstaged: [], untracked: [] } });
    expect(text).not.toContain('<b>');
    expect(text).toContain('\x1b[1m');
    expect(text).toContain('📋 Git Status');
    expect(text).toContain('Branch:');
  });

  it('renders staged/unstaged/untracked categories', () => {
    const text = out({
      isError: false,
      details: {
        branch: 'feat/x',
        staged: ['a.ts'],
        unstaged: ['b.ts'],
        untracked: ['c.ts'],
      },
    });
    expect(text).not.toContain('<b>');
    expect(text).toContain('Staged');
    expect(text).toContain('a.ts');
    expect(text).toContain('b.ts');
    expect(text).toContain('c.ts');
  });

  it('error path renders the error without <b> tags', () => {
    const text = out({ isError: true, details: { error: 'git failed' } });
    expect(text).not.toContain('<b>');
    expect(text).toContain('git failed');
  });
});
