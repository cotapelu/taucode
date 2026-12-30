/**
 * session-tool registry history operations.
 *
 * Extracted from registry.ts to satisfy quality gate (max-lines: 300).
 */

import type { SessionMetadata } from './registry-types.ts';

export function recordHistory(
  _sessions: Map<string, SessionMetadata>,
  _operation: 'create' | 'switch' | 'dispose' | 'rename' | 'tag_add' | 'tag_remove' | 'update_state' | 'update',
  _sessionId: string,
  _details: Record<string, unknown>,
): void {
  // History is tracked on the registry instance, not on sessions map.
  // This is a placeholder; actual history is managed in SessionRegistry class.
  // Parameters are `_`-prefixed: the no-op body is deliberate (see comment above),
  // and the call sites in registry-operations.ts pin this signature positionally.
}
