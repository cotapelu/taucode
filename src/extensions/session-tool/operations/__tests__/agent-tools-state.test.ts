import { describe, it, expect, vi, beforeEach } from 'vitest';

const mgr = vi.hoisted(() => ({
  getActiveToolNames: vi.fn(() => ['read', 'write']),
  getAllTools: vi.fn(() => [{ name: 'read' }, { name: 'write' }]),
  getToolDefinition: vi.fn(() => ({ name: 'read', type: 'function' })),
  getExtensionRunner: vi.fn(() => ({ run: vi.fn() })),
  get isStreaming(): boolean { return (mgr as any)._streaming; },
  _streaming: false,
  get isIdle(): boolean { return (mgr as any)._idle; },
  _idle: true,
  get isCompacting(): boolean { return (mgr as any)._compacting; },
  _compacting: false,
  get isRetrying(): boolean { return (mgr as any)._retrying; },
  _retrying: false,
  abort: vi.fn(),
  waitForIdle: vi.fn(),
  sessionSetModel: vi.fn(),
  sessionCycleModel: vi.fn(() => ({ model: 'kilo-chat', modelId: 'kilo-chat', isScoped: false })),
  sessionSetThinkingLevel: vi.fn(),
  sessionCycleThinkingLevel: vi.fn(() => 'high'),
  getAvailableThinkingLevels: vi.fn(() => ['off', 'minimal', 'low', 'medium', 'high']),
  supportsThinking: vi.fn(() => true),
  getModelFallbackMessage: vi.fn(() => undefined),
  getThinkingLevel: vi.fn(() => 'medium'),
  getRoutedModel: vi.fn(() => ({ provider: 'kilo', modelId: 'kilo-chat' })),
  getCallableToolNames: vi.fn(() => ['read', 'write']),
  sessionSetActiveToolsByName: vi.fn(),
  getSteeringMode: vi.fn(() => 'all'),
  getFollowUpMode: vi.fn(() => 'one-at-a-time'),
  getScopedModels: vi.fn(() => []),
  sessionSetScopedModels: vi.fn(),
  getPromptTemplates: vi.fn(() => []),
  sessionSetSteeringMode: vi.fn(),
  sessionSetFollowUpMode: vi.fn(),
}));

// mock path resolves relative to THIS file (three levels down)
vi.mock('../../manager.js', () => ({ MultiSessionManager: vi.fn() }));

const {
  operationGetActiveToolNames,
  operationGetAllTools,
  operationGetToolDefinition,
  operationGetExtensionRunner,
  operationIsStreaming,
  operationIsIdle,
  operationIsCompacting,
  operationIsRetrying,
  operationAbort,
  operationWaitForIdleAgent,
  operationSessionSetModel,
  operationSessionCycleModel,
  operationSessionSetThinkingLevel,
  operationSessionCycleThinkingLevel,
  operationGetAvailableThinkingLevels,
  operationSupportsThinking,
} = await import('../agent-tools-state.ts');

beforeEach(() => {
  vi.clearAllMocks();
  (mgr as any)._streaming = false;
  (mgr as any)._idle = true;
  (mgr as any)._compacting = false;
  (mgr as any)._retrying = false;
});

describe('agent-tools-state operations', () => {
  describe('operationGetActiveToolNames', () => {
    it('returns active tool names', () => {
      const result = operationGetActiveToolNames(mgr as any, {});
      expect(mgr.getActiveToolNames).toHaveBeenCalled();
      expect(result.details.tools).toEqual(['read', 'write']);
    });
  });

  describe('operationGetAllTools', () => {
    it('returns all tools', () => {
      const result = operationGetAllTools(mgr as any, {});
      expect(mgr.getAllTools).toHaveBeenCalled();
      expect(result.details.count).toBe(2);
      expect(result.details.tools).toHaveLength(2);
    });
  });

  describe('operationGetToolDefinition', () => {
    it('returns tool definition', () => {
      const result = operationGetToolDefinition(mgr as any, { name: 'read' });
      expect(mgr.getToolDefinition).toHaveBeenCalledWith('read');
      expect(result.details.name).toBe('read');
    });
    it('throws when name is missing', () => {
      expect(() => operationGetToolDefinition(mgr as any, {})).toThrow('name is required');
    });
  });

  describe('operationGetExtensionRunner', () => {
    it('returns extension runner', () => {
      const result = operationGetExtensionRunner(mgr as any, {});
      expect(mgr.getExtensionRunner).toHaveBeenCalled();
      expect(result.details.extensionRunner).toBeDefined();
    });
  });

  describe('operationIsStreaming', () => {
    it('returns streaming state', () => {
      (mgr as any)._streaming = true;
      const result = operationIsStreaming(mgr as any, {});
      expect(result.details.isStreaming).toBe(true);
    });
  });

  describe('operationIsIdle', () => {
    it('returns idle state', () => {
      const result = operationIsIdle(mgr as any, {});
      expect(result.details.isIdle).toBe(true);
    });
  });

  describe('operationIsCompacting', () => {
    it('returns compacting state', () => {
      (mgr as any)._compacting = true;
      const result = operationIsCompacting(mgr as any, {});
      expect(result.details.isCompacting).toBe(true);
    });
  });

  describe('operationIsRetrying', () => {
    it('returns retrying state', () => {
      (mgr as any)._retrying = true;
      const result = operationIsRetrying(mgr as any, {});
      expect(result.details.isRetrying).toBe(true);
    });
  });

  describe('operationAbort', () => {
    it('aborts agent', async () => {
      const result = await operationAbort(mgr as any, {});
      expect(mgr.abort).toHaveBeenCalled();
      expect(result.details.operation).toBe('abort');
    });
  });

  describe('operationWaitForIdleAgent', () => {
    it('waits for idle', () => {
      const result = operationWaitForIdleAgent(mgr as any, {});
      expect(mgr.waitForIdle).toHaveBeenCalled();
      expect(result.details.operation).toBe('waitForIdleAgent');
    });
  });

  describe('operationSessionSetModel', () => {
    it('sets model', async () => {
      const result = await operationSessionSetModel(mgr as any, { modelId: 'kilo-chat', persist: true });
      expect(mgr.sessionSetModel).toHaveBeenCalledWith('kilo-chat', true);
      expect(result.details.modelId).toBe('kilo-chat');
      expect(result.details.persist).toBe(true);
    });
    it('throws when modelId is missing', async () => {
      await expect(operationSessionSetModel(mgr as any, {})).rejects.toThrow('modelId is required');
    });
  });

  describe('operationSessionCycleModel', () => {
    it('cycles model', async () => {
      const result = await operationSessionCycleModel(mgr as any, { direction: 'forward' });
      expect(mgr.sessionCycleModel).toHaveBeenCalledWith('forward');
      expect(result.details.direction).toBe('forward');
    });
  });

  describe('operationSessionSetThinkingLevel', () => {
    it('sets thinking level', () => {
      const result = operationSessionSetThinkingLevel(mgr as any, { level: 'high', persist: true });
      expect(mgr.sessionSetThinkingLevel).toHaveBeenCalledWith('high', true);
      expect(result.details.level).toBe('high');
    });
    it('throws when level is missing', () => {
      expect(() => operationSessionSetThinkingLevel(mgr as any, {})).toThrow('level is required');
    });
  });

  describe('operationSessionCycleThinkingLevel', () => {
    it('cycles thinking level', () => {
      const result = operationSessionCycleThinkingLevel(mgr as any, {});
      expect(mgr.sessionCycleThinkingLevel).toHaveBeenCalled();
      expect(result.details.level).toBe('high');
    });
  });

  describe('operationGetAvailableThinkingLevels', () => {
    it('returns available levels', () => {
      const result = operationGetAvailableThinkingLevels(mgr as any, {});
      expect(mgr.getAvailableThinkingLevels).toHaveBeenCalled();
      expect(result.details.levels).toContain('high');
    });
  });

  describe('operationSupportsThinking', () => {
    it('returns supports thinking', () => {
      const result = operationSupportsThinking(mgr as any, {});
      expect(mgr.supportsThinking).toHaveBeenCalled();
      expect(result.details.supportsThinking).toBe(true);
    });
  });
});
