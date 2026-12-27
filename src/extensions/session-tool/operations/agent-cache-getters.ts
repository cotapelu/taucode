import type { MultiSessionManager } from '../manager.js';

/* ── Cache warming / auto-compaction / auto-retry ─────────────── */

export function operationSessionSetCacheWarmingMode(
  mgr: MultiSessionManager,
  params: { mode?: string }
): { content: { type: string; text: string }[]; details: { operation: string; mode: string } } {
  const mode = params.mode;
  if (!mode) {
    throw new Error('mode is required for sessionSetCacheWarmingMode');
  }
  mgr.sessionSetCacheWarmingMode(mode);
  return {
    content: [{ type: 'text', text: `🔥 Cache warming mode set to: ${mode}` }],
    details: { operation: 'sessionSetCacheWarmingMode', mode },
  };
}

export function operationGetCacheWarmingStatus(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; status: unknown } } {
  const status = mgr.getCacheWarmingStatus();
  return {
    content: [{ type: 'text', text: `🔥 Cache warming status: ${JSON.stringify(status)}` }],
    details: { operation: 'getCacheWarmingStatus', status },
  };
}

export function operationSessionSetAutoCompactionEnabled(
  mgr: MultiSessionManager,
  params: { enabled?: boolean }
): { content: { type: string; text: string }[]; details: { operation: string; enabled: boolean } } {
  if (params.enabled === undefined) {
    throw new Error('enabled is required for sessionSetAutoCompactionEnabled');
  }
  mgr.sessionSetAutoCompactionEnabled(params.enabled);
  return {
    content: [{ type: 'text', text: `⚡ Auto-compaction: ${params.enabled}` }],
    details: { operation: 'sessionSetAutoCompactionEnabled', enabled: params.enabled },
  };
}

export function operationAutoCompactionEnabled(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; autoCompactionEnabled: boolean } } {
  const enabled = mgr.autoCompactionEnabled;
  return {
    content: [{ type: 'text', text: `⚡ Auto-compaction enabled: ${enabled}` }],
    details: { operation: 'autoCompactionEnabled', autoCompactionEnabled: enabled },
  };
}

export function operationSessionAbortCompaction(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string } } {
  mgr.sessionAbortCompaction();
  return {
    content: [{ type: 'text', text: '🛑 Compaction aborted' }],
    details: { operation: 'sessionAbortCompaction' },
  };
}

export function operationSessionAbortBranchSummary(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string } } {
  mgr.sessionAbortBranchSummary();
  return {
    content: [{ type: 'text', text: '🛑 Branch summary aborted' }],
    details: { operation: 'sessionAbortBranchSummary' },
  };
}

export function operationSessionSetAutoRetryEnabled(
  mgr: MultiSessionManager,
  params: { enabled?: boolean }
): { content: { type: string; text: string }[]; details: { operation: string; enabled: boolean } } {
  if (params.enabled === undefined) {
    throw new Error('enabled is required for sessionSetAutoRetryEnabled');
  }
  mgr.sessionSetAutoRetryEnabled(params.enabled);
  return {
    content: [{ type: 'text', text: `🔄 Auto-retry: ${params.enabled}` }],
    details: { operation: 'sessionSetAutoRetryEnabled', enabled: params.enabled },
  };
}

export function operationAutoRetryEnabled(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; autoRetryEnabled: boolean } } {
  const enabled = mgr.autoRetryEnabled;
  return {
    content: [{ type: 'text', text: `🔄 Auto-retry enabled: ${enabled}` }],
    details: { operation: 'autoRetryEnabled', autoRetryEnabled: enabled },
  };
}

export function operationSessionAbortRetry(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string } } {
  mgr.sessionAbortRetry();
  return {
    content: [{ type: 'text', text: '🛑 Retry aborted' }],
    details: { operation: 'sessionAbortRetry' },
  };
}

/* ── Remaining getters ────────────────────────────────────────── */

export function operationGetModelFallbackMessage(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; message: string | undefined } } {
  const message = mgr.getModelFallbackMessage();
  return {
    content: [{ type: 'text', text: `💬 Model fallback: ${message ?? '(none)'}` }],
    details: { operation: 'getModelFallbackMessage', message },
  };
}

export function operationGetThinkingLevel(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; level: string } } {
  const level = mgr.getThinkingLevel();
  return {
    content: [{ type: 'text', text: `🧠 Thinking level: ${level}` }],
    details: { operation: 'getThinkingLevel', level },
  };
}

export function operationGetRoutedModel(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; model: unknown } } {
  const model = mgr.getRoutedModel();
  return {
    content: [{ type: 'text', text: `🎯 Routed model: ${JSON.stringify(model)}` }],
    details: { operation: 'getRoutedModel', model },
  };
}

export function operationGetCallableToolNames(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; tools: string[] } } {
  const tools = mgr.getCallableToolNames();
  return {
    content: [{ type: 'text', text: `🔌 Callable tools: ${tools.join(', ')}` }],
    details: { operation: 'getCallableToolNames', tools },
  };
}

export function operationSessionSetActiveToolsByName(
  mgr: MultiSessionManager,
  params: { toolNames?: string[] }
): { content: { type: string; text: string }[]; details: { operation: string; toolNames: string[] } } {
  const toolNames = params.toolNames;
  if (!toolNames || !Array.isArray(toolNames)) {
    throw new Error('toolNames (string[]) is required for sessionSetActiveToolsByName');
  }
  mgr.sessionSetActiveToolsByName(toolNames);
  return {
    content: [{ type: 'text', text: `🛠️ Active tools set: ${toolNames.join(', ')}` }],
    details: { operation: 'sessionSetActiveToolsByName', toolNames },
  };
}

export function operationGetSteeringMode(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; mode: string } } {
  const mode = mgr.getSteeringMode();
  return {
    content: [{ type: 'text', text: `🎯 Steering mode: ${mode}` }],
    details: { operation: 'getSteeringMode', mode },
  };
}

export function operationGetFollowUpMode(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; mode: string } } {
  const mode = mgr.getFollowUpMode();
  return {
    content: [{ type: 'text', text: `⏭️ Follow-up mode: ${mode}` }],
    details: { operation: 'getFollowUpMode', mode },
  };
}

export function operationGetScopedModels(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; models: unknown[] } } {
  const models = mgr.getScopedModels();
  return {
    content: [{ type: 'text', text: `📋 Scoped models: ${models.length}` }],
    details: { operation: 'getScopedModels', models },
  };
}

export function operationSessionSetScopedModels(
  mgr: MultiSessionManager,
  params: { models?: unknown[] }
): { content: { type: string; text: string }[]; details: { operation: string; count: number } } {
  const models = params.models;
  if (!models || !Array.isArray(models)) {
    throw new Error('models (array) is required for sessionSetScopedModels');
  }
  mgr.sessionSetScopedModels(models);
  return {
    content: [{ type: 'text', text: `📋 Scoped models set: ${models.length}` }],
    details: { operation: 'sessionSetScopedModels', count: models.length },
  };
}

export function operationGetPromptTemplates(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; templates: unknown[] } } {
  const templates = mgr.getPromptTemplates();
  return {
    content: [{ type: 'text', text: `📄 Prompt templates: ${templates.length}` }],
    details: { operation: 'getPromptTemplates', templates },
  };
}

export function operationSessionSetSteeringMode(
  mgr: MultiSessionManager,
  params: { mode?: 'all' | 'one-at-a-time' }
): { content: { type: string; text: string }[]; details: { operation: string; mode: string } } {
  const mode = params.mode;
  if (!mode) {
    throw new Error('mode is required for sessionSetSteeringMode');
  }
  mgr.sessionSetSteeringMode(mode);
  return {
    content: [{ type: 'text', text: `🎯 Steering mode set to: ${mode}` }],
    details: { operation: 'sessionSetSteeringMode', mode },
  };
}

export function operationSessionSetFollowUpMode(
  mgr: MultiSessionManager,
  params: { mode?: 'all' | 'one-at-a-time' }
): { content: { type: string; text: string }[]; details: { operation: string; mode: string } } {
  const mode = params.mode;
  if (!mode) {
    throw new Error('mode is required for sessionSetFollowUpMode');
  }
  mgr.sessionSetFollowUpMode(mode);
  return {
    content: [{ type: 'text', text: `⏭️ Follow-up mode set to: ${mode}` }],
    details: { operation: 'sessionSetFollowUpMode', mode },
  };
}
