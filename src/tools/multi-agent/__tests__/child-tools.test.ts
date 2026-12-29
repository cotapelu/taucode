import { describe, it, expect, vi, beforeEach } from 'vitest';

const messageBusMock = vi.hoisted(() => ({
  sendToParent: vi.fn(),
  onIncomingMessage: vi.fn(() => vi.fn()),
}));

vi.mock('../message-bus.js', () => ({ messageBus: messageBusMock }));

import {
  setCurrentChildId, getCurrentChildId, reportProgress, askQuestion,
  complete, error, emitFinding, childTools,
} from '../child-tools.ts';

describe('child-tools', () => {
  // Reset module-level child id state between tests
  beforeEach(() => {
    setCurrentChildId(null as any);
  });

  describe('setCurrentChildId / getCurrentChildId', () => {
    it('sets and gets child id', () => {
      setCurrentChildId('child-1');
      expect(getCurrentChildId()).toBe('child-1');
      setCurrentChildId(null as any);
      expect(getCurrentChildId()).toBeNull();
    });
  });

  describe('reportProgress', () => {
    it('sends progress and returns content', () => {
      setCurrentChildId('child-1');
      expect(getCurrentChildId()).toBe('child-1');
      const result = reportProgress({ checkpoint: 'step-1', details: 'working' });
      expect(messageBusMock.sendToParent).toHaveBeenCalled();
      const call = messageBusMock.sendToParent.mock.calls[0];
      expect(call[0]).toEqual({ type: 'progress', payload: { checkpoint: 'step-1', details: 'working' } });
      expect(call[1]).toBe('child-1');
      expect(result.content[0].text).toContain('step-1');
    });
  });

  describe('complete', () => {
    it('sends result and returns completion', () => {
      setCurrentChildId('child-1');
      const result = complete({ result: 'done', artifacts: [], status: 'success' });
      expect(messageBusMock.sendToParent).toHaveBeenCalled();
      const call = messageBusMock.sendToParent.mock.calls[0];
      expect(call[0]).toEqual({ type: 'result', payload: { result: 'done', artifacts: [], status: 'success' } });
      expect(call[1]).toBe('child-1');
      expect(result.content[0].text).toBe('Completed');
    });
  });

  describe('error', () => {
    it('sends error message', () => {
      setCurrentChildId('child-1');
      const result = error({ message: 'failed', errorType: 'runtime', stack: 'trace' });
      expect(messageBusMock.sendToParent).toHaveBeenCalled();
      const call = messageBusMock.sendToParent.mock.calls[0];
      expect(call[0]).toEqual({ type: 'error', payload: { message: 'failed', errorType: 'runtime', stack: 'trace' } });
      expect(call[1]).toBe('child-1');
      expect(result.content[0].text).toContain('failed');
    });
  });

  describe('emitFinding', () => {
    it('emits finding with childId', () => {
      setCurrentChildId('child-1');
      const result = emitFinding({ file: 'src/a.ts', line: 5, snippet: 'x', severity: 'high', message: 'bug' });
      expect(messageBusMock.sendToParent).toHaveBeenCalled();
      const call = messageBusMock.sendToParent.mock.calls[0];
      expect(call[0]).toEqual({ type: 'finding', payload: { file: 'src/a.ts', line: 5, snippet: 'x', severity: 'high', message: 'bug', childId: 'child-1' } });
      expect(call[1]).toBe('child-1');
      expect(result.content[0].text).toContain('src/a.ts');
    });
  });

  describe('askQuestion', () => {
    it('sends question and waits for input', async () => {
      setCurrentChildId('child-1');
      const promise = askQuestion({ question: 'what now?', details: 'need input' });
      expect(messageBusMock.sendToParent).toHaveBeenCalledWith({ type: 'question', payload: { question: 'what now?', details: 'need input' } }, 'child-1');
      // Simulate parent response
      messageBusMock.onIncomingMessage.mock.calls[0][1]({ type: 'input', payload: 'yes' });
      const result = await promise;
      expect(result.content[0].text).toBe('yes');
    });
    it('times out after default timeout', async () => {
      vi.useFakeTimers();
      setCurrentChildId('child-1');
      const promise = askQuestion({ question: 'q', details: 'd' });
      vi.advanceTimersByTime(120000);
      const result = await promise;
      expect(result.content[0].text).toBe('timeout');
      vi.useRealTimers();
    });
  });

  describe('childTools object', () => {
    it('exposes all five tools', () => {
      expect(childTools.reportProgress).toBeDefined();
      expect(childTools.askQuestion).toBeDefined();
      expect(childTools.complete).toBeDefined();
      expect(childTools.error).toBeDefined();
      expect(childTools.emitFinding).toBeDefined();
    });
  });
});
