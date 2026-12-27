import type { MultiSessionManager } from '../manager.js';

/* ── Tool names / definitions ─────────────────────────────────── */

export function operationGetActiveToolNames(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; tools: string[] } } {
  const tools = mgr.getActiveToolNames();
  return {
    content: [{ type: 'text', text: `🛠️ Active tools: ${tools.join(', ')}` }],
    details: { operation: 'getActiveToolNames', tools },
  };
}

export function operationGetAllTools(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; count: number; tools: unknown[] } } {
  const tools = mgr.getAllTools();
  return {
    content: [{ type: 'text', text: `📦 All tools: ${tools.length}` }],
    details: { operation: 'getAllTools', count: tools.length, tools },
  };
}

export function operationGetToolDefinition(
  mgr: MultiSessionManager,
  params: { name?: string }
): { content: { type: string; text: string }[]; details: { operation: string; name: string; definition: unknown } } {
  const name = params.name;
  if (!name) {
    throw new Error('name is required for getToolDefinition');
  }
  const def = mgr.getToolDefinition(name);
  return {
    content: [{ type: 'text', text: `🔧 Tool definition ${name}: ${JSON.stringify(def)}` }],
    details: { operation: 'getToolDefinition', name, definition: def },
  };
}

export function operationGetExtensionRunner(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; extensionRunner: unknown } } {
  const runner = mgr.getExtensionRunner();
  return {
    content: [{ type: 'text', text: `🔌 Extension runner: ${JSON.stringify(runner)}` }],
    details: { operation: 'getExtensionRunner', extensionRunner: runner },
  };
}

/* ── Session state ─────────────────────────────────────────────── */

export function operationIsStreaming(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; isStreaming: boolean } } {
  const streaming = mgr.isStreaming;
  return {
    content: [{ type: 'text', text: `📡 Is streaming: ${streaming}` }],
    details: { operation: 'isStreaming', isStreaming: streaming },
  };
}

export function operationIsIdle(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; isIdle: boolean } } {
  const idle = mgr.isIdle;
  return {
    content: [{ type: 'text', text: `😴 Is idle: ${idle}` }],
    details: { operation: 'isIdle', isIdle: idle },
  };
}

export function operationIsCompacting(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; isCompacting: boolean } } {
  const compacting = mgr.isCompacting;
  return {
    content: [{ type: 'text', text: `🗜️ Is compacting: ${compacting}` }],
    details: { operation: 'isCompacting', isCompacting: compacting },
  };
}

export function operationIsRetrying(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; isRetrying: boolean } } {
  const retrying = mgr.isRetrying;
  return {
    content: [{ type: 'text', text: `🔄 Is retrying: ${retrying}` }],
    details: { operation: 'isRetrying', isRetrying: retrying },
  };
}

/* ── Agent lifecycle ───────────────────────────────────────────── */

export async function operationAbort(
  mgr: MultiSessionManager,
  _params: unknown
): Promise<{ content: { type: string; text: string }[]; details: { operation: string } }> {
  await mgr.abort();
  return {
    content: [{ type: 'text', text: '🛑 Agent aborted' }],
    details: { operation: 'abort' },
  };
}

export function operationWaitForIdleAgent(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string } } {
  mgr.waitForIdle();
  return {
    content: [{ type: 'text', text: '⏳ Agent is idle' }],
    details: { operation: 'waitForIdleAgent' },
  };
}

/* ── Model management ──────────────────────────────────────────── */

export async function operationSessionSetModel(
  mgr: MultiSessionManager,
  params: { modelId?: string; persist?: boolean }
): Promise<{ content: { type: string; text: string }[]; details: { operation: string; modelId: string; persist: boolean | undefined } }> {
  const modelId = params.modelId;
  if (!modelId) {
    throw new Error('modelId is required for sessionSetModel');
  }
  await mgr.sessionSetModel(modelId, params.persist);
  return {
    content: [{ type: 'text', text: `🧠 Model set to: ${modelId}` }],
    details: { operation: 'sessionSetModel', modelId, persist: params.persist },
  };
}

export async function operationSessionCycleModel(
  mgr: MultiSessionManager,
  params: { direction?: 'forward' | 'backward' }
): Promise<{ content: { type: string; text: string }[]; details: { operation: string; direction: string; result: unknown } }> {
  const result = await mgr.sessionCycleModel(params.direction);
  return {
    content: [{ type: 'text', text: `🔄 Cycled model: ${JSON.stringify(result)}` }],
    details: { operation: 'sessionCycleModel', direction: params.direction ?? 'forward', result },
  };
}

/* ── Thinking level ────────────────────────────────────────────── */

export function operationSessionSetThinkingLevel(
  mgr: MultiSessionManager,
  params: { level?: string; persist?: boolean }
): { content: { type: string; text: string }[]; details: { operation: string; level: string; persist: boolean | undefined } } {
  const level = params.level;
  if (!level) {
    throw new Error('level is required for sessionSetThinkingLevel');
  }
  mgr.sessionSetThinkingLevel(level, params.persist);
  return {
    content: [{ type: 'text', text: `🧠 Thinking level set to: ${level}` }],
    details: { operation: 'sessionSetThinkingLevel', level, persist: params.persist },
  };
}

export function operationSessionCycleThinkingLevel(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; level: string | undefined } } {
  const level = mgr.sessionCycleThinkingLevel();
  return {
    content: [{ type: 'text', text: `🔄 Cycled thinking level: ${level ?? '(none)'}` }],
    details: { operation: 'sessionCycleThinkingLevel', level },
  };
}

export function operationGetAvailableThinkingLevels(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; levels: string[] } } {
  const levels = mgr.getAvailableThinkingLevels();
  return {
    content: [{ type: 'text', text: `📊 Available thinking levels: ${levels.join(', ')}` }],
    details: { operation: 'getAvailableThinkingLevels', levels },
  };
}

export function operationSupportsThinking(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; supportsThinking: boolean } } {
  const supports = mgr.supportsThinking();
  return {
    content: [{ type: 'text', text: `🧠 Supports thinking: ${supports}` }],
    details: { operation: 'supportsThinking', supportsThinking: supports },
  };
}
