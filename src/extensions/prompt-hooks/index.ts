/**
 * Prompt Hooks Module - Central Entry Point (merged tau + taucode)
 *
 * Re-exports both extension entry points. NOTE (Cycle 91): the old claim that
 * each file owned a different command family was STALE — both entries register
 * BOTH /goal and /prompt, and factory.ts registers both on one command map,
 * so the LAST registration wins (SDK Map.set, no duplicate error). Since the
 * consolidation both entries share the same sanitized parser/substituter from
 * prompt-hooks.ts, so last-write-wins is behavior-neutral; the integration
 * test in prompt-hooks-integration.test.ts pins that.
 */

import promptHookExtension from './prompt-hooks.js';
import promptHookExtensionFull from './prompt-hook-extension.js';

// Default export - the tau entry point (registered by factory.ts)
export default promptHookExtension;

// Re-export for programmatic access
export { promptHookExtension, promptHookExtensionFull };