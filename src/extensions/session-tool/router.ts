import type { ToolDefinition, AgentToolResult, AgentToolUpdateCallback, ExtensionContext } from '@earendil-works/pi-coding-agent';
import type { MultiSessionManager } from './manager.js';
import {
  operationCreate, operationSwitch, operationList, operationInfo, operationRename, operationTag,
  operationDelete, operationExport, operationTree, operationHistory, operationStatus,
  operationDiagnostics, operationCleanup, operationPrepareChild, operationChildRead,
  operationChildWrite, operationParentRead, operationCompleteChild,
} from './operations/index.js';
import {
  operationBuildSessionContext, operationBuildSessionProjection, operationBuildContextEntries,
  operationAppendMessage, operationAppendThinkingLevelChange, operationAppendModelChange,
  operationAppendUsage, operationAppendCompaction, operationAppendCustomEntry,
  operationAppendSessionInfo, operationAppendCustomMessageEntry, operationAppendContextEdit,
  operationAppendLabelChange,
} from './operations/context.js';
import {
  operationGetActiveToolNames, operationGetAllTools, operationGetToolDefinition,
  operationGetExtensionRunner, operationIsStreaming, operationIsIdle, operationIsCompacting,
  operationIsRetrying, operationAbort, operationWaitForIdleAgent, operationSessionSetModel,
  operationSessionCycleModel, operationSessionSetThinkingLevel, operationSessionCycleThinkingLevel,
  operationGetAvailableThinkingLevels, operationSupportsThinking,
} from './operations/agent-tools-state.js';
import {
  operationSessionSendUserMessage, operationSessionSendCustomMessage, operationSessionSteer,
  operationSessionFollowUp, operationSessionClearQueue, operationPendingMessageCount,
  operationGetSteeringMessages, operationGetFollowUpMessages, operationSessionRecordBashResult,
  operationSessionAbortBash, operationIsBashRunning, operationHasPendingBashMessages,
  operationGetUserMessagesForForking, operationGetContextUsage, operationGetLastAssistantText,
  operationCreateReplacedSessionContext, operationHasExtensionHandlers,
} from './operations/agent-messaging.js';
import {
  operationSessionSetCacheWarmingMode, operationGetCacheWarmingStatus,
  operationSessionSetAutoCompactionEnabled, operationAutoCompactionEnabled,
  operationSessionAbortCompaction, operationSessionAbortBranchSummary,
  operationSessionSetAutoRetryEnabled, operationAutoRetryEnabled, operationSessionAbortRetry,
  operationGetModelFallbackMessage, operationGetThinkingLevel, operationGetRoutedModel,
  operationGetCallableToolNames, operationSessionSetActiveToolsByName,
  operationGetSteeringMode, operationGetFollowUpMode, operationGetScopedModels,
  operationSessionSetScopedModels, operationGetPromptTemplates, operationSessionSetSteeringMode,
  operationSessionSetFollowUpMode,
} from './operations/agent-cache-getters.js';
import {
  operationBranch, operationResetLeaf, operationBranchWithSummary, operationCreateBranchedSession,
} from './operations/branch.js';
import {
  operationGetEntry, operationGetEntryChildren, operationGetEntryLabel, operationGetEntryBranch,
  operationGetSessionEntryTree, operationGetSessionHeader, operationGetLeafEntry,
  operationGetEntryCount,
} from './operations/entry.js';
import { operationFork } from './operations/fork.js';
import { operationImportFromJsonl } from './operations/import.js';
import {
  operationSetBeforeSessionInvalidate, operationSetRebindSession,
  operationTakeUnreportedDiagnostics, operationSwitchSessionExtended,
  operationNewSessionExtended,
} from './operations/lifecycle.js';
import { operationNavigateTree } from './operations/navigate.js';
import {
  operationGetRuntimeCwd, operationGetRuntimeServices, operationGetRuntimeDiagnostics,
  operationSessionSubscribe, operationSessionExecuteBash, operationSessionCompact,
  operationSessionManagerCreate, operationSessionManagerOpen, operationSessionManagerContinueRecent,
  operationSessionManagerInMemory, operationSessionManagerForkFrom, operationSessionManagerList,
  operationSessionManagerListAll, operationSessionManagerFindById,
} from './operations/runtime.js';
import {
  operationGetSessionName, operationGetEntries, operationGetLeafId, operationSetSessionFile,
  operationGetSession, operationGetSessionMessages, operationGetSessionId, operationGetSessionFile,
  operationGetSessionModel, operationGetSessionStats, operationSessionRefreshContext,
  operationSessionPrompt, operationSessionExportJsonl, operationSessionExportHtml,
  operationSessionSetName, operationDisposeRuntime, operationReload, operationWaitForIdle,
} from './operations/session-direct.js';
import { formatListOutput } from './utils.js';
import { SESSION_TOOL_DESCRIPTION, SESSION_TOOL_PROMPT_SNIPPET, SESSION_TOOL_PROMPT_GUIDELINES, SESSION_TOOL_PARAMETERS, } from './definition.js';

export interface SessionToolContext {
  initialize: () => MultiSessionManager;
}

type SessionResult = { content: { type: string; text: string }[]; details: unknown };

function toResult(value: SessionResult): AgentToolResult<unknown> {
  return { content: value.content.map((c) => ({ type: 'text' as const, text: c.text })), details: value.details };
}

type SessionParams = Record<string, unknown>;

type OpHandler = (mgr: MultiSessionManager, p: SessionParams) => unknown;

type OpDef = { handler: OpHandler; sync?: boolean; guard?: (p: SessionParams) => void };

type OpMap = Record<string, OpDef>;

function buildBasicOps(): OpMap {
  return {
    create: { handler: (m, p) => operationCreate(m, p) },
    switch: { handler: (m, p) => operationSwitch(m, p) },
    info: { sync: true, handler: (m, p) => operationInfo(m, p) },
    rename: { sync: true, handler: (m, p) => operationRename(m, p) },
    tag: { sync: true, handler: (m, p) => operationTag(m, p) },
    delete: { handler: (m, p) => operationDelete(m, p) },
    export: { sync: true, handler: (m, p) => operationExport(m, p) },
    tree: { sync: true, handler: (mgr: MultiSessionManager, _p: SessionParams) => operationTree(mgr) },
    history: { sync: true, handler: (_m, _p: SessionParams) => operationHistory(_m, {}) },
    status: { sync: true, handler: (_m, _p: SessionParams) => operationStatus(_m) },
    diagnostics: { sync: true, handler: (_m, _p: SessionParams) => operationDiagnostics(_m) },
    cleanup: { handler: (m, p) => operationCleanup(m, p) },
    child_read: { handler: (m, p) => { const sid = p['sessionId']; return operationChildRead(m, typeof sid === 'string' ? { sessionId: sid } : {}); } },
    complete_child: { handler: (m, p) => { const sid = p['sessionId']; return operationCompleteChild(m, typeof sid === 'string' ? { sessionId: sid } : {}); } },
  };
}

function buildListOp(mgr: MultiSessionManager): OpDef {
  return {
    sync: true,
    handler: (_m, _p: SessionParams) => {
      const { sessions } = operationList(mgr, {});
      return {
        content: [{ type: 'text', text: formatListOutput(sessions, mgr) }],
        details: {
          operation: 'list',
          count: sessions.length,
          sessions: sessions.map((s) => ({ id: s.id, name: s.name, isActive: s.isActive, tags: s.tags, filePath: s.filePath })),
        },
      };
    },
  };
}

function buildGuardOps(_mgr: MultiSessionManager): OpMap {
  return {
    prepare_child: {
      guard: buildPrepareChildGuard,
      handler: async (_m, p) => await buildPrepareChildHandler(_m, p),
    },
    child_write: {
      guard: buildChildWriteGuard,
      handler: async (m, p) => await buildChildWriteHandler(m, p),
    },
    parent_read: {
      guard: buildParentReadGuard,
      handler: async (m, p) => await buildParentReadHandler(m, p),
    },
  };
}

function buildPrepareChildGuard(p: SessionParams): void {
  const contract = p['contract'];
  if (contract === null || typeof contract !== 'object') throw new Error('contract.mission is required for prepare_child');
  if (typeof (contract as Record<string, unknown>)['mission'] !== 'string') throw new Error('contract.mission is required for prepare_child');
}

async function buildPrepareChildHandler(_m: MultiSessionManager, p: SessionParams): Promise<unknown> {
  const contract = p['contract'] as Record<string, unknown> | undefined;
  const contractParams: { mission: string; allowedFiles?: string[]; outputPath?: string; doneCriteria?: string[] } = {
    mission: (contract?.[ 'mission'] ?? '') as string,
  };
  if (contract?.[ 'allowedFiles'] !== undefined) {
    contractParams.allowedFiles = contract['allowedFiles'] as string[];
  }
  if (contract?.[ 'outputPath'] !== undefined) {
    contractParams.outputPath = contract['outputPath'] as string;
  }
  if (contract?.[ 'doneCriteria'] !== undefined) {
    contractParams.doneCriteria = contract['doneCriteria'] as string[];
  }
  return await operationPrepareChild(_m, {
    ...(typeof p['name'] === 'string' ? { name: p['name'] } : {}),
    ...(Array.isArray(p['tags']) ? { tags: p['tags'] as string[] } : {}),
    contract: contractParams,
  });
}

function buildChildWriteGuard(p: SessionParams): void {
  if (typeof p['content'] !== 'string') throw new Error('content is required for child_write');
}

async function buildChildWriteHandler(m: MultiSessionManager, p: SessionParams): Promise<unknown> {
  const sessionId = typeof p['sessionId'] === 'string' ? p['sessionId'] : undefined;
  const content = typeof p['content'] === 'string' ? p['content'] : '';
  const checkpoint = typeof p['checkpoint'] === 'string' ? p['checkpoint'] : undefined;
  const params: { sessionId?: string; content: string; checkpoint?: string } = { content };
  if (sessionId !== undefined) params.sessionId = sessionId;
  if (checkpoint !== undefined) params.checkpoint = checkpoint;
  return await operationChildWrite(m, params);
}

function buildParentReadGuard(p: SessionParams): void {
  if (typeof p['sessionId'] !== 'string') throw new Error('sessionId is required for parent_read');
}

async function buildParentReadHandler(m: MultiSessionManager, p: SessionParams): Promise<unknown> {
  return await operationParentRead(m, { sessionId: p['sessionId'] as string });
}

/* ── Context operations ───────────────────────────────────────── */

function buildContextOps(_mgr: MultiSessionManager): OpMap {
  return {
    buildSessionContext: { sync: true, handler: (m, p) => operationBuildSessionContext(m, p) },
    buildSessionProjection: { sync: true, handler: (m, p) => operationBuildSessionProjection(m, p) },
    buildContextEntries: { sync: true, handler: (m, p) => operationBuildContextEntries(m, p) },
    appendMessage: { handler: (m, p) => operationAppendMessage(m, { role: p['role'] as string, content: p['content'] as string }) },
    appendThinkingLevelChange: { handler: (m, p) => operationAppendThinkingLevelChange(m, { thinkingLevel: p['thinkingLevel'] as string }) },
    appendModelChange: { handler: (m, p) => operationAppendModelChange(m, { provider: p['provider'] as string, modelId: p['modelId'] as string }) },
    appendUsage: { handler: (m, p) => operationAppendUsage(m, { kind: p['kind'] as string, provider: p['provider'] as string, model: p['model'] as string, usage: p['usageObj'], note: p['note'] as string }) },
    appendCompaction: { handler: (m, p) => operationAppendCompaction(m, { summary: p['summary'] as string, firstKeptEntryId: p['firstKeptEntryId'] as string | null, tokensBefore: p['tokensBefore'] as number, details: p['details'], fromHook: p['fromHook'] as boolean, usage: p['usage'] }) },
    appendCustomEntry: { handler: (m, p) => operationAppendCustomEntry(m, { customType: p['customType'] as string, data: p['data'] }) },
    appendSessionInfo: { handler: (m, p) => operationAppendSessionInfo(m, { name: p['name'] as string }) },
    appendCustomMessageEntry: { handler: (m, p) => operationAppendCustomMessageEntry(m, { customType: p['customType'] as string, content: p['content'], display: p['display'] as boolean, details: p['details'] }) },
    appendContextEdit: { handler: (m, p) => operationAppendContextEdit(m, { targetId: p['targetId'] as string, replacement: p['replacement'] as { content: unknown } | null }) },
    appendLabelChange: { handler: (m, p) => { const lp: { targetId: string; label?: string } = { targetId: p['targetId'] as string }; if (p['label'] !== undefined) lp.label = p['label'] as string; return operationAppendLabelChange(m, lp); } },
  };
}

/* ── Agent tools/state operations ─────────────────────────────── */

function buildAgentToolsStateOps(_mgr: MultiSessionManager): OpMap {
  return {
    getActiveToolNames: { sync: true, handler: (m, p) => operationGetActiveToolNames(m, p) },
    getAllTools: { sync: true, handler: (m, p) => operationGetAllTools(m, p) },
    getToolDefinition: { sync: true, handler: (m, p) => operationGetToolDefinition(m, p) },
    getExtensionRunner: { sync: true, handler: (m, p) => operationGetExtensionRunner(m, p) },
    isStreaming: { sync: true, handler: (m, p) => operationIsStreaming(m, p) },
    isIdle: { sync: true, handler: (m, p) => operationIsIdle(m, p) },
    isCompacting: { sync: true, handler: (m, p) => operationIsCompacting(m, p) },
    isRetrying: { sync: true, handler: (m, p) => operationIsRetrying(m, p) },
    abort: { handler: (m, p) => operationAbort(m, p) },
    waitForIdleAgent: { sync: true, handler: (m, p) => operationWaitForIdleAgent(m, p) },
    sessionSetModel: { handler: (m, p) => operationSessionSetModel(m, { modelId: p['modelId'] as string, persist: p['persist'] as boolean }) },
    sessionCycleModel: { handler: (m, p) => operationSessionCycleModel(m, { direction: p['direction'] as 'forward' | 'backward' }) },
    sessionSetThinkingLevel: { handler: (m, p) => operationSessionSetThinkingLevel(m, { level: p['level'] as string, persist: p['persist'] as boolean }) },
    sessionCycleThinkingLevel: { sync: true, handler: (m, p) => operationSessionCycleThinkingLevel(m, p) },
    getAvailableThinkingLevels: { sync: true, handler: (m, p) => operationGetAvailableThinkingLevels(m, p) },
    supportsThinking: { sync: true, handler: (m, p) => operationSupportsThinking(m, p) },
  };
}

/* ── Agent messaging operations ───────────────────────────────── */

function buildAgentMessagingOps(_mgr: MultiSessionManager): OpMap {
  return {
    sessionSendUserMessage: { handler: (m, p) => operationSessionSendUserMessage(m, { content: p['content'] as string, deliverAs: p['deliverAs'] as 'steer' | 'followUp' }) },
    sessionSendCustomMessage: { handler: (m, p) => operationSessionSendCustomMessage(m, { customType: p['customType'] as string, content: p['content'] as never, display: p['display'] as boolean, details: p['details'] }) },
    sessionSteer: { handler: (m, p) => operationSessionSteer(m, { text: p['text'] as string }) },
    sessionFollowUp: { handler: (m, p) => operationSessionFollowUp(m, { text: p['text'] as string }) },
    sessionClearQueue: { sync: true, handler: (m, p) => operationSessionClearQueue(m, p) },
    pendingMessageCount: { sync: true, handler: (m, p) => operationPendingMessageCount(m, p) },
    getSteeringMessages: { sync: true, handler: (m, p) => operationGetSteeringMessages(m, p) },
    getFollowUpMessages: { sync: true, handler: (m, p) => operationGetFollowUpMessages(m, p) },
    sessionRecordBashResult: { handler: (m, p) => operationSessionRecordBashResult(m, { command: p['command'] as string, result: p['result'], excludeFromContext: p['excludeFromContext'] as boolean }) },
    sessionAbortBash: { sync: true, handler: (m, p) => operationSessionAbortBash(m, p) },
    isBashRunning: { sync: true, handler: (m, p) => operationIsBashRunning(m, p) },
    hasPendingBashMessages: { sync: true, handler: (m, p) => operationHasPendingBashMessages(m, p) },
    getUserMessagesForForking: { sync: true, handler: (m, p) => operationGetUserMessagesForForking(m, p) },
    getContextUsage: { sync: true, handler: (m, p) => operationGetContextUsage(m, p) },
    getLastAssistantText: { sync: true, handler: (m, p) => operationGetLastAssistantText(m, p) },
    createReplacedSessionContext: { sync: true, handler: (m, p) => operationCreateReplacedSessionContext(m, p) },
    hasExtensionHandlers: { handler: (m, p) => operationHasExtensionHandlers(m, { eventType: p['eventType'] as string }) },
  };
}

/* ── Agent cache/getters operations ───────────────────────────── */

const cacheWarmingOps: OpMap = {
  sessionSetCacheWarmingMode: { handler: (mgr, p) => operationSessionSetCacheWarmingMode(mgr, { mode: p['mode'] as string }) },
  getCacheWarmingStatus: { sync: true, handler: (mgr, p) => operationGetCacheWarmingStatus(mgr, p) },
};

const autoCompactionOps: OpMap = {
  sessionSetAutoCompactionEnabled: { handler: (mgr, p) => operationSessionSetAutoCompactionEnabled(mgr, { enabled: p['enabled'] as boolean }) },
  autoCompactionEnabled: { sync: true, handler: (mgr, p) => operationAutoCompactionEnabled(mgr, p) },
  sessionAbortCompaction: { sync: true, handler: (mgr, p) => operationSessionAbortCompaction(mgr, p) },
  sessionAbortBranchSummary: { sync: true, handler: (mgr, p) => operationSessionAbortBranchSummary(mgr, p) },
};

const autoRetryOps: OpMap = {
  sessionSetAutoRetryEnabled: { handler: (mgr, p) => operationSessionSetAutoRetryEnabled(mgr, { enabled: p['enabled'] as boolean }) },
  autoRetryEnabled: { sync: true, handler: (mgr, p) => operationAutoRetryEnabled(mgr, p) },
  sessionAbortRetry: { sync: true, handler: (mgr, p) => operationSessionAbortRetry(mgr, p) },
};

const modelInfoOps: OpMap = {
  getModelFallbackMessage: { sync: true, handler: (mgr, p) => operationGetModelFallbackMessage(mgr, p) },
  getThinkingLevel: { sync: true, handler: (mgr, p) => operationGetThinkingLevel(mgr, p) },
  getRoutedModel: { sync: true, handler: (mgr, p) => operationGetRoutedModel(mgr, p) },
  getCallableToolNames: { sync: true, handler: (mgr, p) => operationGetCallableToolNames(mgr, p) },
};

const toolOps: OpMap = {
  sessionSetActiveToolsByName: { handler: (mgr, p) => operationSessionSetActiveToolsByName(mgr, { toolNames: p['toolNames'] as string[] }) },
};

const modeOps: OpMap = {
  getSteeringMode: { sync: true, handler: (mgr, p) => operationGetSteeringMode(mgr, p) },
  getFollowUpMode: { sync: true, handler: (mgr, p) => operationGetFollowUpMode(mgr, p) },
  sessionSetSteeringMode: { handler: (mgr, p) => operationSessionSetSteeringMode(mgr, { mode: p['mode'] as 'all' | 'one-at-a-time' }) },
  sessionSetFollowUpMode: { handler: (mgr, p) => operationSessionSetFollowUpMode(mgr, { mode: p['mode'] as 'all' | 'one-at-a-time' }) },
};

const scopedModelOps: OpMap = {
  getScopedModels: { sync: true, handler: (mgr, p) => operationGetScopedModels(mgr, p) },
  sessionSetScopedModels: { handler: (mgr, p) => operationSessionSetScopedModels(mgr, { models: p['models'] as unknown[] }) },
};

const promptTemplateOps: OpMap = {
  getPromptTemplates: { sync: true, handler: (mgr, p) => operationGetPromptTemplates(mgr, p) },
};

function buildAgentCacheGettersOps(_mgr: MultiSessionManager): OpMap {
  return {
    ...cacheWarmingOps,
    ...autoCompactionOps,
    ...autoRetryOps,
    ...modelInfoOps,
    ...toolOps,
    ...modeOps,
    ...scopedModelOps,
    ...promptTemplateOps,
  };
}

/* ── Branch operations ────────────────────────────────────────── */

function buildBranchOps(_mgr: MultiSessionManager): OpMap {
  return {
    branch: { handler: (m, p) => operationBranch(m, { branchFromId: p['branchFromId'] as string }) },
    resetLeaf: { sync: true, handler: (m, p) => operationResetLeaf(m, p) },
    branchWithSummary: { handler: (m, p) => operationBranchWithSummary(m, { branchFromId: p['branchFromId'] as string, summary: p['summary'] as string, details: p['details'], fromHook: p['fromHook'] as boolean, usage: p['usage'] }) },
    createBranchedSession: { handler: (m, p) => operationCreateBranchedSession(m, { leafId: p['leafId'] as string }) },
  };
}

/* ── Entry operations ─────────────────────────────────────────── */

function buildEntryOps(_mgr: MultiSessionManager): OpMap {
  return {
    getEntry: { sync: true, handler: (m, p) => operationGetEntry(m, { id: p['id'] as string }) },
    getEntryChildren: { sync: true, handler: (m, p) => operationGetEntryChildren(m, { parentId: p['parentId'] as string }) },
    getEntryLabel: { sync: true, handler: (m, p) => operationGetEntryLabel(m, { id: p['id'] as string }) },
    getEntryBranch: { sync: true, handler: (m, p) => operationGetEntryBranch(m, { fromId: p['fromId'] as string }) },
    getSessionEntryTree: { sync: true, handler: (m, _p) => operationGetSessionEntryTree(m, {}) },
    getSessionHeader: { sync: true, handler: (m, _p) => operationGetSessionHeader(m, {}) },
    getLeafEntry: { sync: true, handler: (m, _p) => operationGetLeafEntry(m, {}) },
    getEntryCount: { sync: true, handler: (m, _p) => operationGetEntryCount(m, {}) },
  };
}

/* ── Fork / import / lifecycle / navigate / runtime / session-direct ─── */

function buildForkImportOps(_mgr: MultiSessionManager): OpMap {
  return {
    fork: { handler: (m, p) => operationFork(m, { entryId: p['entryId'] as string, position: p['position'] as 'before' | 'at', withSession: p['withSession'] as boolean }) },
    importFromJsonl: { handler: (m, p) => operationImportFromJsonl(m, { inputPath: p['inputPath'] as string, cwdOverride: p['cwdOverride'] as string }) },
    setBeforeSessionInvalidate: { sync: true, handler: (m, p) => operationSetBeforeSessionInvalidate(m, { callback: p['callback'] as string }) },
    setRebindSession: { sync: true, handler: (m, p) => operationSetRebindSession(m, { callback: p['callback'] as string }) },
    takeUnreportedDiagnostics: { sync: true, handler: (m, _p) => operationTakeUnreportedDiagnostics(m, {}) },
  };
}

function buildSessionLifecycleOps(_mgr: MultiSessionManager): OpMap {
  return {
    switchSessionExtended: { handler: (m, p) => operationSwitchSessionExtended(m, { sessionPath: p['sessionId'] as string, cwdOverride: p['cwdOverride'] as string, withSession: p['withSession'] as boolean, projectTrustContextFactory: p['projectTrustContextFactory'] as boolean }) },
    newSessionExtended: { handler: (m, p) => operationNewSessionExtended(m, { parentSession: p['parentSession'] as string, setup: p['setup'] as boolean, withSession: p['withSession'] as boolean }) },
    navigateTree: { handler: (m, p) => operationNavigateTree(m, { targetId: p['targetId'] as string, summarize: p['summarize'] as boolean, customInstructions: p['customInstructions'] as string, replaceInstructions: p['replaceInstructions'] as boolean, label: p['label'] as string }) },
    sessionExecuteBash: { handler: (m, p) => operationSessionExecuteBash(m, { command: p['command'] as string, excludeFromContext: p['excludeFromContext'] as boolean }) },
    sessionCompact: { handler: (m, p) => operationSessionCompact(m, { customInstructions: p['customInstructions'] as string }) },
    sessionSubscribe: { handler: (m, _p) => operationSessionSubscribe(m, {}) },
  };
}

function buildRuntimeOps(_mgr: MultiSessionManager): OpMap {
  return {
    getRuntimeCwd: { sync: true, handler: (m, _p) => operationGetRuntimeCwd(m, {}) },
    getRuntimeServices: { sync: true, handler: (m, _p) => operationGetRuntimeServices(m, {}) },
    getRuntimeDiagnostics: { sync: true, handler: (m, _p) => operationGetRuntimeDiagnostics(m, {}) },
  };
}

function buildSessionManagerOps(_mgr: MultiSessionManager): OpMap {
  return {
    sessionManagerCreate: { handler: (m, p) => operationSessionManagerCreate(m, { cwd: p['cwd'] as string, sessionDir: p['sessionDir'] as string }) },
    sessionManagerOpen: { handler: (m, p) => operationSessionManagerOpen(m, { sessionPath: p['sessionPath'] as string, sessionDir: p['sessionDir'] as string, cwdOverride: p['cwdOverride'] as string }) },
    sessionManagerContinueRecent: { handler: (m, p) => operationSessionManagerContinueRecent(m, { cwd: p['cwd'] as string, sessionDir: p['sessionDir'] as string }) },
    sessionManagerInMemory: { handler: (m, p) => operationSessionManagerInMemory(m, { cwd: p['cwd'] as string, entries: p['entries'] as unknown[] }) },
    sessionManagerForkFrom: { handler: (m, p) => operationSessionManagerForkFrom(m, { sourcePath: p['sourcePath'] as string, targetCwd: p['targetCwd'] as string, sessionDir: p['sessionDir'] as string }) },
    sessionManagerList: { handler: (m, p) => operationSessionManagerList(m, { cwd: p['cwd'] as string, sessionDir: p['sessionDir'] as string }) },
    sessionManagerListAll: { sync: true, handler: (m, _p) => operationSessionManagerListAll(m, {}) },
    sessionManagerFindById: { handler: (m, p) => operationSessionManagerFindById(m, { cwd: p['cwd'] as string, id: p['id'] as string, sessionDir: p['sessionDir'] as string }) },
  };
}

function buildSessionDirectOps(_mgr: MultiSessionManager): OpMap {
  return {
    getSessionName: { sync: true, handler: (m, _p) => operationGetSessionName(m, {}) },
    getEntriesDirect: { sync: true, handler: (m, _p) => operationGetEntries(m, {}) },
    getLeafId: { sync: true, handler: (m, _p) => operationGetLeafId(m, {}) },
    setSessionFile: { handler: (m, p) => operationSetSessionFile(m, { sessionFile: p['sessionFile'] as string }) },
    getSession: { sync: true, handler: (m, _p) => operationGetSession(m, {}) },
    getSessionMessages: { sync: true, handler: (m, _p) => operationGetSessionMessages(m, {}) },
    getSessionId: { sync: true, handler: (m, _p) => operationGetSessionId(m, {}) },
    getSessionFile: { sync: true, handler: (m, _p) => operationGetSessionFile(m, {}) },
    getSessionModel: { sync: true, handler: (m, _p) => operationGetSessionModel(m, {}) },
    getSessionStats: { sync: true, handler: (m, _p) => operationGetSessionStats(m, {}) },
    sessionRefreshContext: { sync: true, handler: (m, _p) => operationSessionRefreshContext(m, {}) },
    sessionPrompt: { handler: (m, p) => operationSessionPrompt(m, { mission: p['mission'] as string }) },
    sessionExportJsonl: { handler: (m, p) => operationSessionExportJsonl(m, { outputPath: p['outputPath'] as string }) },
    sessionExportHtml: { handler: (m, p) => operationSessionExportHtml(m, { outputPath: p['outputPath'] as string, themeName: p['themeName'] as string }) },
    sessionSetName: { handler: (m, p) => operationSessionSetName(m, { name: p['name'] as string }) },
    disposeRuntime: { handler: (m, _p) => operationDisposeRuntime(m, {}) },
    reload: { sync: true, handler: (m, _p) => operationReload(m, {}) },
    waitForIdle: { sync: true, handler: (m, _p) => operationWaitForIdle(m, {}) },
  };
}

function buildOps(_mgr: MultiSessionManager): OpMap {
  return {
    ...buildBasicOps(),
    list: buildListOp(_mgr),
    ...buildGuardOps(_mgr),
    ...buildContextOps(_mgr),
    ...buildAgentToolsStateOps(_mgr),
    ...buildAgentMessagingOps(_mgr),
    ...buildAgentCacheGettersOps(_mgr),
    ...buildBranchOps(_mgr),
    ...buildEntryOps(_mgr),
    ...buildForkImportOps(_mgr),
    ...buildSessionLifecycleOps(_mgr),
    ...buildRuntimeOps(_mgr),
    ...buildSessionManagerOps(_mgr),
    ...buildSessionDirectOps(_mgr),
  };
}

async function runOp(opDef: OpDef, mgr: MultiSessionManager, p: SessionParams): Promise<SessionResult> {
  if (opDef.guard !== undefined) opDef.guard(p);
  const result = await opDef.handler(mgr, p);
  return result as SessionResult;
}

function getOperation(p: SessionParams): string {
  const operation = p['operation'];
  if (typeof operation !== 'string') throw new Error(`Unknown operation: ${String(operation)}`);
  return operation;
}

async function executeOperation(ops: OpMap, p: SessionParams, mgr: MultiSessionManager): Promise<SessionResult> {
  const operation = getOperation(p);
  const opDef = ops[operation];
  if (opDef === undefined) throw new Error(`Unknown operation: ${operation}`);
  return await runOp(opDef, mgr, p);
}

export function createSessionToolRouter(context: SessionToolContext): ToolDefinition {
  return {
    name: 'session',
    label: 'Session Management',
    description: SESSION_TOOL_DESCRIPTION,
    promptSnippet: SESSION_TOOL_PROMPT_SNIPPET,
    promptGuidelines: SESSION_TOOL_PROMPT_GUIDELINES,
    parameters: SESSION_TOOL_PARAMETERS,
    execute: createSessionExecute(context),
  };
}

function createSessionExecute(context: SessionToolContext) {
  return async function execute(
    _toolCallId: string,
    params: unknown,
    _signal?: AbortSignal,
    _onUpdate?: AgentToolUpdateCallback<unknown>,
    _ctx?: ExtensionContext,
  ): Promise<AgentToolResult<unknown>> {
    const p: SessionParams = typeof params === 'object' && params !== null ? (params as Record<string, unknown>) : {};
    const mgr = context.initialize();
    const ops = buildOps(mgr);
    return await executeToolCall(ops, p, mgr);
  };
}

async function executeToolCall(ops: OpMap, p: SessionParams, mgr: MultiSessionManager): Promise<AgentToolResult<unknown>> {
  try {
    const result = await executeOperation(ops, p, mgr);
    return toResult(result);
  } catch (error) {
    const operation = typeof p['operation'] === 'string' ? p['operation'] : undefined;
    const message = error instanceof Error ? error.message : String(error);
    return { content: [{ type: 'text', text: `Error: ${message}` }], details: { operation, error: message }, isError: true };
  }
}
