import type { ExtensionAPI } from '@earendil-works/pi-coding-agent';
import { createLogger } from '../utils/logger.js';
import { getAllBuiltinPrompts } from './prompts/index.js';
import { createGoalCommand } from './goal-command.js';
import { createPromptCommand } from './prompt-command.js';
// Cycle 91 — SINGLE SOURCE for the parser/substituter: the SANITIZED
// implementation in prompt-hooks.ts. This file used to carry a private
// UNSANITIZED copy; both entries register /prompt on the same command map and
// the SDK's Map.set is last-write-wins, so the unsanitized copy silently won
// at runtime while the sanitized defense sat dead (probe-verified: a \x01 in
// an argument reached sendUserMessage). The substitution ORDER was identical
// in both copies — sanitization was the only behavioral difference (diffed
// function-by-function before consolidating, Cycle-43 discipline).
import { parseCommandArgs, substitutePromptArgs } from './prompt-hooks.js';

// Re-exported so existing consumers/tests keep importing them from here.
export { parseCommandArgs, substitutePromptArgs };

const logger = createLogger('PromptHook');

/**
 * Main extension factory
 */
export default function(pi: ExtensionAPI): void {
  logger.info('Extension loaded');

  const prompts = getAllBuiltinPrompts();

  // Command: /goal - reads GOAL.md from project root
  pi.registerCommand('goal', createGoalCommand(pi));

  // Command: /prompt - execute built-in prompts with argument substitution
  pi.registerCommand(
    'prompt',
    createPromptCommand({
      pi,
      prompts,
      parseArgs: parseCommandArgs,
      substituteArgs: substitutePromptArgs,
    }),
  );
}

// The parser/substituter implementations that used to live here were private
// copies of prompt-hooks.ts's SANITIZED versions (see the import note above).
// Removed in the Cycle-91 consolidation; the re-export at the top keeps every
// consumer and test importing them from this module working unchanged.