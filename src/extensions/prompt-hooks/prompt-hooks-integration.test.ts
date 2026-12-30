/**
 * Cycle 91 — dual-registration integration contract.
 *
 * factory.ts registers BOTH prompt-hooks entries on one command map; the SDK's
 * registerCommand is Map.set (last-write-wins, no duplicate error). Before the
 * consolidation the LAST registration (prompt-hook-extension) carried a
 * private UNSANITIZED substituter, so the sanitized defense in prompt-hooks.ts
 * was dead at runtime — probe-verified with a \x01 argument reaching
 * sendUserMessage. Both entries now share the sanitized implementation; this
 * test pins that the LAST registration sanitizes (the behavior that actually
 * runs), so re-forking the substituter fails here, not in production.
 */
import { describe, it, expect, vi } from 'vitest';

vi.mock('../utils/logger.js', () => ({
  createLogger: vi.fn(() => ({ log: vi.fn(), error: vi.fn(), warn: vi.fn(), info: vi.fn() })),
}));

// The factory cannot reference top-level consts (vi.mock hoisting) — the
// content is inlined.
vi.mock('./prompts/index.js', () => ({
  getBuiltinPrompt: (name: string) =>
    name === 'test-prompt'
      ? { name: 'test-prompt', description: 'd', content: 'Hello $1, you have ${2:-default} tasks. $@' }
      : undefined,
  getAllBuiltinPrompts: () => [
    { name: 'test-prompt', description: 'd', content: 'Hello $1, you have ${2:-default} tasks. $@' },
  ],
}));

import promptHookExtension, { promptHookExtensionFull } from './index.js';

interface CapturedCommand {
  handler: (args: string, ctx: unknown) => Promise<void>;
}

function stubPi(sent: string[]) {
  const commands = new Map<string, CapturedCommand>();
  const pi = {
    registerCommand: (name: string, opts: CapturedCommand) => { commands.set(name, opts); },
    sendUserMessage: (content: string) => { sent.push(content); },
  };
  return { pi, commands };
}

describe('dual registration — the WINNING /prompt sanitizes (Cycle 91)', () => {
  it('a control character in an argument never reaches sendUserMessage', async () => {
    const sent: string[] = [];
    const { pi, commands } = stubPi(sent);

    // factory.ts order: prompt-hooks first, prompt-hook-extension LAST.
    promptHookExtension(pi as never);
    promptHookExtensionFull(pi as never);

    await commands.get('prompt')!.handler('test-prompt focus\x01AREA extra', {
      ui: { notify: vi.fn() },
    } as never);

    expect(sent).toHaveLength(1);
    expect(sent[0]).not.toContain('\x01'); // sanitized — the dead defense lives
    expect(sent[0]).toContain('Hello focusAREA'); // substitution still works
    expect(sent[0]).toContain('you have extra tasks'); // ${2:-default} resolved
    expect(sent[0]).toContain('focusAREA extra'); // $@ joined
  });

  it('both entries register the same command names (goal + prompt)', () => {
    const names = new Set<string>();
    const pi = { registerCommand: (name: string) => { names.add(name); } };
    promptHookExtension(pi as never);
    promptHookExtensionFull(pi as never);
    expect([...names].sort()).toEqual(['goal', 'prompt']);
  });

  it('the re-exported substituter from prompt-hook-extension IS the sanitized one', () => {
    // Both modules must hand out the SAME function object — a future private
    // copy would silently diverge again (the exact Cycle-91 defect).
    // (Dynamic imports keep this file's vi.mock hoisting intact.)
    return import('./prompt-hook-extension.js').then((ext) =>
      import('./prompt-hooks.js').then((tau) => {
        expect(ext.substitutePromptArgs).toBe(tau.substitutePromptArgs);
        expect(ext.parseCommandArgs).toBe(tau.parseCommandArgs);
      }),
    );
  });
});

// [FOLLOW-UP (documented, not fixed here — behavior change needs a decision):
// prompt-command.ts declares `parseArgs: CommandArgsParser` in its deps and
// prompt-hook-extension.ts passes parseCommandArgs — but handlePromptCommand
// NEVER calls it; both entries split on /\s+/ instead. The quote-aware parser
// is therefore dead wiring: `/prompt review "arg with spaces"` does not honor
// quotes. Wiring it changes argument-splitting semantics → separate decision,
// tracked in docs/EVOLUTION.md.]