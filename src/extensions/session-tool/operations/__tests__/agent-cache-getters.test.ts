import { describe, it, expect, vi, beforeEach } from 'vitest';

const mgr = vi.hoisted(() => {
  const obj: Record<string, unknown> = {
    sessionSetCacheWarmingMode: vi.fn(),
    getCacheWarmingStatus: vi.fn(() => ({ enabled: true, warmed: 3 })),
    sessionAbortCompaction: vi.fn(),
    sessionAbortBranchSummary: vi.fn(),
    sessionAbortRetry: vi.fn(),
    getModelFallbackMessage: vi.fn(() => undefined),
    getThinkingLevel: vi.fn(() => 'medium'),
    getRoutedModel: vi.fn(() => ({ provider: 'kilo', modelId: 'kilo-chat' })),
    getCallableToolNames: vi.fn(() => ['read', 'write']),
    sessionSetActiveToolsByName: vi.fn(),
    getSteeringMode: vi.fn(() => 'all'),
    getFollowUpMode: vi.fn(() => 'one-at-a-time'),
    getScopedModels: vi.fn(() => [{ id: 'm1' }]),
    sessionSetScopedModels: vi.fn(),
    getPromptTemplates: vi.fn(() => [{ name: 't1' }]),
    sessionSetSteeringMode: vi.fn(),
    sessionSetFollowUpMode: vi.fn(),
    _autoCompaction: false,
    _autoRetry: false,
  };
  Object.defineProperty(obj, 'sessionSetAutoCompactionEnabled', {
    value: vi.fn((enabled: boolean) => { obj._autoCompaction = enabled; }),
    writable: true,
  });
  Object.defineProperty(obj, 'autoCompactionEnabled', {
    get: function () { return obj._autoCompaction; },
    enumerable: true,
  });
  Object.defineProperty(obj, 'sessionSetAutoRetryEnabled', {
    value: vi.fn((enabled: boolean) => { obj._autoRetry = enabled; }),
    writable: true,
  });
  Object.defineProperty(obj, 'autoRetryEnabled', {
    get: function () { return obj._autoRetry; },
    enumerable: true,
  });
  return obj;
});

// mock path resolves relative to THIS file (three levels down from src/extensions/session-tool/operations/__tests__)
vi.mock('../../manager.js', () => ({ MultiSessionManager: vi.fn() }));

const {
  operationSessionSetCacheWarmingMode,
  operationGetCacheWarmingStatus,
  operationSessionSetAutoCompactionEnabled,
  operationAutoCompactionEnabled,
  operationSessionAbortCompaction,
  operationSessionAbortBranchSummary,
  operationSessionSetAutoRetryEnabled,
  operationAutoRetryEnabled,
  operationSessionAbortRetry,
  operationGetModelFallbackMessage,
  operationGetThinkingLevel,
  operationGetRoutedModel,
  operationGetCallableToolNames,
  operationSessionSetActiveToolsByName,
  operationGetSteeringMode,
  operationGetFollowUpMode,
  operationGetScopedModels,
  operationSessionSetScopedModels,
  operationGetPromptTemplates,
  operationSessionSetSteeringMode,
  operationSessionSetFollowUpMode,
} = await import('../agent-cache-getters.ts');

beforeEach(() => {
  vi.clearAllMocks();
  (mgr as any)._autoCompaction = false;
  (mgr as any)._autoRetry = false;
});

describe('agent-cache-getters operations', () => {
  describe('operationSessionSetCacheWarmingMode', () => {
    it('sets mode and returns success response', () => {
      const result = operationSessionSetCacheWarmingMode(mgr as any, { mode: 'aggressive' });
      expect(mgr.sessionSetCacheWarmingMode).toHaveBeenCalledWith('aggressive');
      expect(result.content[0].text).toContain('aggressive');
      expect(result.details.operation).toBe('sessionSetCacheWarmingMode');
      expect(result.details.mode).toBe('aggressive');
    });
    it('throws when mode is missing', () => {
      expect(() => operationSessionSetCacheWarmingMode(mgr as any, {})).toThrow('mode is required');
    });
  });

  describe('operationGetCacheWarmingStatus', () => {
    it('returns warming status', () => {
      const result = operationGetCacheWarmingStatus(mgr as any, {});
      expect(mgr.getCacheWarmingStatus).toHaveBeenCalled();
      expect(result.details.operation).toBe('getCacheWarmingStatus');
    });
  });

  describe('operationSessionSetAutoCompactionEnabled', () => {
    it('sets enabled and returns response', () => {
      const result = operationSessionSetAutoCompactionEnabled(mgr as any, { enabled: true });
      expect(mgr.sessionSetAutoCompactionEnabled).toHaveBeenCalledWith(true);
      expect((mgr as any)._autoCompaction).toBe(true);
      expect(result.details.enabled).toBe(true);
    });
    it('throws when enabled is undefined', () => {
      expect(() => operationSessionSetAutoCompactionEnabled(mgr as any, {})).toThrow('enabled is required');
    });
  });

  describe('operationAutoCompactionEnabled', () => {
    it('returns auto compaction enabled flag', () => {
      (mgr as any)._autoCompaction = true;
      const result = operationAutoCompactionEnabled(mgr as any, {});
      expect(result.details.autoCompactionEnabled).toBe(true);
    });
  });

  describe('operationSessionAbortCompaction', () => {
    it('aborts compaction', () => {
      const result = operationSessionAbortCompaction(mgr as any, {});
      expect(mgr.sessionAbortCompaction).toHaveBeenCalled();
      expect(result.details.operation).toBe('sessionAbortCompaction');
    });
  });

  describe('operationSessionAbortBranchSummary', () => {
    it('aborts branch summary', () => {
      const result = operationSessionAbortBranchSummary(mgr as any, {});
      expect(mgr.sessionAbortBranchSummary).toHaveBeenCalled();
      expect(result.details.operation).toBe('sessionAbortBranchSummary');
    });
  });

  describe('operationSessionSetAutoRetryEnabled', () => {
    it('sets retry enabled', () => {
      const result = operationSessionSetAutoRetryEnabled(mgr as any, { enabled: true });
      expect(mgr.sessionSetAutoRetryEnabled).toHaveBeenCalledWith(true);
      expect((mgr as any)._autoRetry).toBe(true);
    });
    it('throws when enabled is undefined', () => {
      expect(() => operationSessionSetAutoRetryEnabled(mgr as any, {})).toThrow('enabled is required');
    });
  });

  describe('operationAutoRetryEnabled', () => {
    it('returns auto retry enabled flag', () => {
      (mgr as any)._autoRetry = true;
      const result = operationAutoRetryEnabled(mgr as any, {});
      expect(result.details.autoRetryEnabled).toBe(true);
    });
  });

  describe('operationSessionAbortRetry', () => {
    it('aborts retry', () => {
      const result = operationSessionAbortRetry(mgr as any, {});
      expect(mgr.sessionAbortRetry).toHaveBeenCalled();
      expect(result.details.operation).toBe('sessionAbortRetry');
    });
  });

  describe('remaining getters', () => {
    it('operationGetModelFallbackMessage', () => {
      const result = operationGetModelFallbackMessage(mgr as any, {});
      expect(mgr.getModelFallbackMessage).toHaveBeenCalled();
      expect(result.details.operation).toBe('getModelFallbackMessage');
    });
    it('operationGetThinkingLevel', () => {
      const result = operationGetThinkingLevel(mgr as any, {});
      expect(mgr.getThinkingLevel).toHaveBeenCalled();
      expect(result.details.level).toBe('medium');
    });
    it('operationGetRoutedModel', () => {
      const result = operationGetRoutedModel(mgr as any, {});
      expect(mgr.getRoutedModel).toHaveBeenCalled();
      expect(result.details.model).toEqual({ provider: 'kilo', modelId: 'kilo-chat' });
    });
    it('operationGetCallableToolNames', () => {
      const result = operationGetCallableToolNames(mgr as any, {});
      expect(mgr.getCallableToolNames).toHaveBeenCalled();
      expect(result.details.tools).toEqual(['read', 'write']);
    });
    it('operationSessionSetActiveToolsByName', () => {
      const result = operationSessionSetActiveToolsByName(mgr as any, { toolNames: ['read', 'write'] });
      expect(mgr.sessionSetActiveToolsByName).toHaveBeenCalledWith(['read', 'write']);
      expect(result.details.toolNames).toEqual(['read', 'write']);
    });
    it('throws when toolNames is not an array', () => {
      expect(() => operationSessionSetActiveToolsByName(mgr as any, {})).toThrow('toolNames');
    });
    it('operationGetSteeringMode', () => {
      const result = operationGetSteeringMode(mgr as any, {});
      expect(result.details.mode).toBe('all');
    });
    it('operationGetFollowUpMode', () => {
      const result = operationGetFollowUpMode(mgr as any, {});
      expect(result.details.mode).toBe('one-at-a-time');
    });
    it('operationGetScopedModels', () => {
      const result = operationGetScopedModels(mgr as any, {});
      expect(result.details.models).toEqual([{ id: 'm1' }]);
    });
    it('operationSessionSetScopedModels', () => {
      const result = operationSessionSetScopedModels(mgr as any, { models: [{ id: 'm1' }] });
      expect(mgr.sessionSetScopedModels).toHaveBeenCalledWith([{ id: 'm1' }]);
      expect(result.details.count).toBe(1);
    });
    it('throws when models is not an array', () => {
      expect(() => operationSessionSetScopedModels(mgr as any, {})).toThrow('models');
    });
    it('operationGetPromptTemplates', () => {
      const result = operationGetPromptTemplates(mgr as any, {});
      expect(result.details.templates).toEqual([{ name: 't1' }]);
    });
    it('operationSessionSetSteeringMode', () => {
      const result = operationSessionSetSteeringMode(mgr as any, { mode: 'one-at-a-time' });
      expect(mgr.sessionSetSteeringMode).toHaveBeenCalledWith('one-at-a-time');
      expect(result.details.mode).toBe('one-at-a-time');
    });
    it('throws when mode is missing', () => {
      expect(() => operationSessionSetSteeringMode(mgr as any, {})).toThrow('mode is required');
    });
    it('operationSessionSetFollowUpMode', () => {
      const result = operationSessionSetFollowUpMode(mgr as any, { mode: 'all' });
      expect(mgr.sessionSetFollowUpMode).toHaveBeenCalledWith('all');
      expect(result.details.mode).toBe('all');
    });
    it('throws when followUp mode is missing', () => {
      expect(() => operationSessionSetFollowUpMode(mgr as any, {})).toThrow('mode is required');
    });
  });
});
