import type { MultiSessionManager } from '../manager.js';

/* ── Session context & projection ─────────────────────────────── */

export function operationBuildSessionContext(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; messages: number; thinkingLevel: string } } {
  const ctx = mgr.buildSessionContext();
  return {
    content: [{ type: 'text', text: `📋 Session context: ${ctx.messages.length} messages, thinkingLevel=${ctx.thinkingLevel}` }],
    details: { operation: 'buildSessionContext', messages: ctx.messages.length, thinkingLevel: ctx.thinkingLevel },
  };
}

export function operationBuildSessionProjection(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; entries: number; messages: number } } {
  const proj = mgr.buildSessionProjection();
  return {
    content: [{ type: 'text', text: `📐 Session projection: ${proj.entries.length} entries, ${proj.messages.length} messages` }],
    details: { operation: 'buildSessionProjection', entries: proj.entries.length, messages: proj.messages.length },
  };
}

export function operationBuildContextEntries(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; count: number } } {
  const entries = mgr.buildContextEntries();
  return {
    content: [{ type: 'text', text: `📝 Context entries: ${entries.length}` }],
    details: { operation: 'buildContextEntries', count: entries.length },
  };
}

/* ── Content manipulation (append entries) ────────────────────── */

export function operationAppendMessage(
  mgr: MultiSessionManager,
  params: { role?: string; content?: string }
): { content: { type: string; text: string }[]; details: { operation: string; role: string } } {
  const role = params.role ?? 'user';
  const content = params.content ?? '';
  const entryId = mgr.appendMessage({ role, content });
  return {
    content: [{ type: 'text', text: `💬 Message appended (entry ${entryId})` }],
    details: { operation: 'appendMessage', role },
  };
}

export function operationAppendThinkingLevelChange(
  mgr: MultiSessionManager,
  params: { thinkingLevel?: string }
): { content: { type: string; text: string }[]; details: { operation: string; thinkingLevel: string } } {
  const level = params.thinkingLevel ?? 'off';
  const entryId = mgr.appendThinkingLevelChange(level);
  return {
    content: [{ type: 'text', text: `🧠 Thinking level change appended (entry ${entryId})` }],
    details: { operation: 'appendThinkingLevelChange', thinkingLevel: level },
  };
}

export function operationAppendModelChange(
  mgr: MultiSessionManager,
  params: { provider?: string; modelId?: string }
): { content: { type: string; text: string }[]; details: { operation: string; provider: string; modelId: string } } {
  const provider = params.provider ?? '';
  const modelId = params.modelId ?? '';
  const entryId = mgr.appendModelChange(provider, modelId);
  return {
    content: [{ type: 'text', text: `🔧 Model change appended (entry ${entryId})` }],
    details: { operation: 'appendModelChange', provider, modelId },
  };
}

export function operationAppendUsage(
  mgr: MultiSessionManager,
  params: { kind?: string; provider?: string; model?: string; usage?: unknown; note?: string }
): { content: { type: string; text: string }[]; details: { operation: string; kind: string } } {
  const kind = params.kind ?? '';
  const provider = params.provider ?? '';
  const model = params.model ?? '';
  const usage = params.usage ?? {};
  const note = params.note ?? '';
  const entryId = mgr.appendUsage(kind, provider, model, usage, note);
  return {
    content: [{ type: 'text', text: `📊 Usage appended (entry ${String(entryId)})` }],
    details: { operation: 'appendUsage', kind },
  };
}

export function operationAppendCompaction(
  mgr: MultiSessionManager,
  params: { summary?: string; firstKeptEntryId?: string | null; tokensBefore?: number; details?: unknown; fromHook?: boolean; usage?: unknown }
): { content: { type: string; text: string }[]; details: { operation: string; tokensBefore: number } } {
  const summary = params.summary ?? '';
  const firstKeptEntryId = params.firstKeptEntryId ?? null;
  const tokensBefore = params.tokensBefore ?? 0;
  const entryId = mgr.appendCompaction(summary, firstKeptEntryId, tokensBefore, params.details, params.fromHook, params.usage);
  return {
    content: [{ type: 'text', text: `🗜️ Compaction appended (entry ${String(entryId)})` }],
    details: { operation: 'appendCompaction', tokensBefore },
  };
}

export function operationAppendCustomEntry(
  mgr: MultiSessionManager,
  params: { customType?: string; data?: unknown }
): { content: { type: string; text: string }[]; details: { operation: string; customType: string } } {
  const customType = params.customType ?? '';
  const entryId = mgr.appendCustomEntry(customType, params.data);
  return {
    content: [{ type: 'text', text: `📎 Custom entry appended (entry ${entryId})` }],
    details: { operation: 'appendCustomEntry', customType },
  };
}

export function operationAppendSessionInfo(
  mgr: MultiSessionManager,
  params: { name?: string }
): { content: { type: string; text: string }[]; details: { operation: string; name: string } } {
  const name = params.name ?? '';
  const entryId = mgr.appendSessionInfo(name);
  return {
    content: [{ type: 'text', text: `ℹ️ Session info appended (entry ${entryId})` }],
    details: { operation: 'appendSessionInfo', name },
  };
}

export function operationAppendCustomMessageEntry(
  mgr: MultiSessionManager,
  params: { customType?: string; content?: unknown; display?: boolean; details?: unknown }
): { content: { type: string; text: string }[]; details: { operation: string; customType: string; display: boolean } } {
  if (!params.customType || params.content === undefined || params.display === undefined) {
    throw new Error('customType, content, and display are required for appendCustomMessageEntry');
  }
  const entryId = mgr.appendCustomMessageEntry(params.customType, params.content, params.display, params.details);
  return {
    content: [{ type: 'text', text: `💌 Custom message appended (entry ${entryId})` }],
    details: { operation: 'appendCustomMessageEntry', customType: params.customType, display: params.display },
  };
}

export function operationAppendContextEdit(
  mgr: MultiSessionManager,
  params: { targetId?: string; replacement?: { content: unknown } | null }
): { content: { type: string; text: string }[]; details: { operation: string; targetId: string } } {
  if (!params.targetId) {
    throw new Error('targetId is required for appendContextEdit');
  }
  const entryId = mgr.appendContextEdit(params.targetId, params.replacement ?? null);
  return {
    content: [{ type: 'text', text: `✏️ Context edit appended (entry ${entryId})` }],
    details: { operation: 'appendContextEdit', targetId: params.targetId },
  };
}

export function operationAppendLabelChange(
  mgr: MultiSessionManager,
  params: { targetId?: string; label?: string }
): { content: { type: string; text: string }[]; details: { operation: string; targetId: string; label: string } } {
  if (!params.targetId) {
    throw new Error('targetId is required for appendLabelChange');
  }
  const entryId = mgr.appendLabelChange(params.targetId, params.label);
  return {
    content: [{ type: 'text', text: `🏷️ Label change appended (entry ${entryId})` }],
    details: { operation: 'appendLabelChange', targetId: params.targetId, label: params.label ?? '' },
  };
}
