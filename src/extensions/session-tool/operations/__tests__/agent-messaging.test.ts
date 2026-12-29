import { describe, it, expect, vi, beforeEach } from 'vitest';

const mgr = vi.hoisted(() => ({
  sessionSendUserMessage: vi.fn(),
  sessionSendCustomMessage: vi.fn(),
  sessionSteer: vi.fn(() => ({ disposition: 'queued' })),
  sessionFollowUp: vi.fn(() => ({ disposition: 'queued' })),
  sessionClearQueue: vi.fn(() => ({ steering: [], followUp: [] })),
  get pendingMessageCount(): number { return (mgr as any)._pendingCount; },
  _pendingCount: 0,
  getSteeringMessages: vi.fn(() => ['steer-1']),
  getFollowUpMessages: vi.fn(() => ['follow-1']),
  sessionRecordBashResult: vi.fn(),
  sessionAbortBash: vi.fn(),
  get isBashRunning(): boolean { return (mgr as any)._bashRunning; },
  _bashRunning: false,
  get hasPendingBashMessages(): boolean { return (mgr as any)._pendingBash; },
  _pendingBash: false,
  getUserMessagesForForking: vi.fn(() => [{ entryId: 'e1', text: 'hello' }]),
  getContextUsage: vi.fn(() => ({ used: 100, total: 1000 })),
  getLastAssistantText: vi.fn(() => 'last text'),
  createReplacedSessionContext: vi.fn(() => ({ replaced: true })),
  hasExtensionHandlers: vi.fn(() => true),
}));

// mock path resolves relative to THIS file (three levels down)
vi.mock('../../manager.js', () => ({ MultiSessionManager: vi.fn() }));

const {
  operationSessionSendUserMessage,
  operationSessionSendCustomMessage,
  operationSessionSteer,
  operationSessionFollowUp,
  operationSessionClearQueue,
  operationPendingMessageCount,
  operationGetSteeringMessages,
  operationGetFollowUpMessages,
  operationSessionRecordBashResult,
  operationSessionAbortBash,
  operationIsBashRunning,
  operationHasPendingBashMessages,
  operationGetUserMessagesForForking,
  operationGetContextUsage,
  operationGetLastAssistantText,
  operationCreateReplacedSessionContext,
  operationHasExtensionHandlers,
} = await import('../agent-messaging.ts');

beforeEach(() => {
  vi.clearAllMocks();
  (mgr as any)._pendingCount = 0;
  (mgr as any)._bashRunning = false;
  (mgr as any)._pendingBash = false;
});

describe('agent-messaging operations', () => {
  describe('operationSessionSendUserMessage', () => {
    it('sends message and returns response', async () => {
      const result = await operationSessionSendUserMessage(mgr as any, { content: 'hello', deliverAs: 'steer' });
      expect(mgr.sessionSendUserMessage).toHaveBeenCalledWith('hello', 'steer');
      expect(result.content[0].text).toContain('hello');
      expect(result.details.content).toBe('hello');
      expect(result.details.deliverAs).toBe('steer');
    });
    it('throws when content is missing', async () => {
      await expect(operationSessionSendUserMessage(mgr as any, {})).rejects.toThrow('content is required');
    });
  });

  describe('operationSessionSendCustomMessage', () => {
    it('sends custom message and returns response', async () => {
      const result = await operationSessionSendCustomMessage(mgr as any, {
        customType: 'alert', content: 'hi', display: true, details: { foo: 'bar' },
      });
      expect(mgr.sessionSendCustomMessage).toHaveBeenCalledWith('alert', 'hi', true, { foo: 'bar' });
      expect(result.details.customType).toBe('alert');
      expect(result.details.display).toBe(true);
    });
    it('throws when customType/content/display missing', async () => {
      await expect(operationSessionSendCustomMessage(mgr as any, { customType: 'alert', content: 'hi' })).rejects.toThrow();
    });
  });

  describe('operationSessionSteer', () => {
    it('steers and returns disposition', async () => {
      const result = await operationSessionSteer(mgr as any, { text: 'focus on tests' });
      expect(mgr.sessionSteer).toHaveBeenCalledWith('focus on tests');
      expect(result.details.disposition).toBe('queued');
    });
    it('throws when text is missing', async () => {
      await expect(operationSessionSteer(mgr as any, {})).rejects.toThrow('text is required');
    });
  });

  describe('operationSessionFollowUp', () => {
    it('follows up and returns disposition', async () => {
      const result = await operationSessionFollowUp(mgr as any, { text: 'check later' });
      expect(mgr.sessionFollowUp).toHaveBeenCalledWith('check later');
      expect(result.details.disposition).toBe('queued');
    });
    it('throws when text is missing', async () => {
      await expect(operationSessionFollowUp(mgr as any, {})).rejects.toThrow('text is required');
    });
  });

  describe('operationSessionClearQueue', () => {
    it('clears queue and returns counts', () => {
      const result = operationSessionClearQueue(mgr as any, {});
      expect(mgr.sessionClearQueue).toHaveBeenCalled();
      expect(result.details.steering).toEqual([]);
      expect(result.details.followUp).toEqual([]);
    });
  });

  describe('operationPendingMessageCount', () => {
    it('returns pending count', () => {
      (mgr as any)._pendingCount = 5;
      const result = operationPendingMessageCount(mgr as any, {});
      expect(result.details.count).toBe(5);
    });
  });

  describe('operationGetSteeringMessages', () => {
    it('returns steering messages', () => {
      const result = operationGetSteeringMessages(mgr as any, {});
      expect(mgr.getSteeringMessages).toHaveBeenCalled();
      expect(result.details.messages).toEqual(['steer-1']);
    });
  });

  describe('operationGetFollowUpMessages', () => {
    it('returns follow-up messages', () => {
      const result = operationGetFollowUpMessages(mgr as any, {});
      expect(mgr.getFollowUpMessages).toHaveBeenCalled();
      expect(result.details.messages).toEqual(['follow-1']);
    });
  });

  describe('operationSessionRecordBashResult', () => {
    it('records bash result', () => {
      const result = operationSessionRecordBashResult(mgr as any, { command: 'ls', result: 'ok', excludeFromContext: false });
      expect(mgr.sessionRecordBashResult).toHaveBeenCalledWith('ls', 'ok', false);
      expect(result.details.command).toBe('ls');
    });
    it('throws when command is missing', () => {
      expect(() => operationSessionRecordBashResult(mgr as any, {})).toThrow('command is required');
    });
  });

  describe('operationSessionAbortBash', () => {
    it('aborts bash', () => {
      const result = operationSessionAbortBash(mgr as any, {});
      expect(mgr.sessionAbortBash).toHaveBeenCalled();
      expect(result.details.operation).toBe('sessionAbortBash');
    });
  });

  describe('operationIsBashRunning', () => {
    it('returns bash running state', () => {
      (mgr as any)._bashRunning = true;
      const result = operationIsBashRunning(mgr as any, {});
      expect(result.details.isBashRunning).toBe(true);
    });
  });

  describe('operationHasPendingBashMessages', () => {
    it('returns pending bash state', () => {
      (mgr as any)._pendingBash = true;
      const result = operationHasPendingBashMessages(mgr as any, {});
      expect(result.details.hasPendingBashMessages).toBe(true);
    });
  });

  describe('operationGetUserMessagesForForking', () => {
    it('returns user messages for forking', () => {
      const result = operationGetUserMessagesForForking(mgr as any, {});
      expect(mgr.getUserMessagesForForking).toHaveBeenCalled();
      expect(result.details.messages).toEqual([{ entryId: 'e1', text: 'hello' }]);
    });
  });

  describe('operationGetContextUsage', () => {
    it('returns context usage', () => {
      const result = operationGetContextUsage(mgr as any, {});
      expect(mgr.getContextUsage).toHaveBeenCalled();
      expect(result.details.contextUsage).toEqual({ used: 100, total: 1000 });
    });
  });

  describe('operationGetLastAssistantText', () => {
    it('returns last assistant text', () => {
      const result = operationGetLastAssistantText(mgr as any, {});
      expect(mgr.getLastAssistantText).toHaveBeenCalled();
      expect(result.details.text).toBe('last text');
    });
  });

  describe('operationCreateReplacedSessionContext', () => {
    it('creates replaced session context', () => {
      const result = operationCreateReplacedSessionContext(mgr as any, {});
      expect(mgr.createReplacedSessionContext).toHaveBeenCalled();
      expect(result.details.context).toEqual({ replaced: true });
    });
  });

  describe('operationHasExtensionHandlers', () => {
    it('checks extension handlers', () => {
      const result = operationHasExtensionHandlers(mgr as any, { eventType: 'session_start' });
      expect(mgr.hasExtensionHandlers).toHaveBeenCalledWith('session_start');
      expect(result.details.hasHandlers).toBe(true);
    });
    it('throws when eventType is missing', () => {
      expect(() => operationHasExtensionHandlers(mgr as any, {})).toThrow('eventType is required');
    });
  });
});
