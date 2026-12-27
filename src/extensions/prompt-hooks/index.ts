/**
 * Prompt Hooks Module - Central Entry Point (merged tau + taucode)
 *
 * Re-exports both extension entry points:
 *  - `prompt-hooks.ts`        (tau): the /prompt slash command family
 *  - `prompt-hook-extension.ts` (taucode): the /goal command family
 */

import promptHookExtension from './prompt-hooks.js';
import promptHookExtensionFull from './prompt-hook-extension.js';

// Default export - the tau entry point (registered by factory.ts)
export default promptHookExtension;

// Re-export for programmatic access
export { promptHookExtension, promptHookExtensionFull };