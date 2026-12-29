import { describe, it, expect, vi, beforeEach } from 'vitest';

const mgr = vi.hoisted(() => ({
  buildSessionContext: vi.fn(() => ({ messages: [{ id: 'm1' }], thinkingLevel: 'medium' })),
  buildSessionProjection: vi.fn(() => ({ entries: [{ id: 'e1' }], messages: [{ id: 'm1' }] })),
  buildContextEntries: vi.fn(() => [{ id: 'e1' }, { id: 'e2' }]),
  appendMessage: vi.fn(() => 'entry-1'),
  appendThinkingLevelChange: vi.fn(() => 'entry-2'),
  appendModelChange: vi.fn(() => 'entry-3'),
  appendUsage: vi.fn(() => 'entry-4'),
  appendCompaction: vi.fn(() => 'entry-5'),
  appendCustomEntry: vi.fn(() => 'entry-6'),
  appendSessionInfo: vi.fn(() => 'entry-7'),
  appendCustomMessageEntry: vi.fn(() => 'entry-8'),
  appendContextEdit: vi.fn(() => 'entry-9'),
  appendLabelChange: vi.fn(() => 'entry-10'),
}));

// mock path resolves relative to THIS file (three levels down)
vi.mock('../../manager.js', () => ({ MultiSessionManager: vi.fn() }));

const {
  operationBuildSessionContext,
  operationBuildSessionProjection,
  operationBuildContextEntries,
  operationAppendMessage,
  operationAppendThinkingLevelChange,
  operationAppendModelChange,
  operationAppendUsage,
  operationAppendCompaction,
  operationAppendCustomEntry,
  operationAppendSessionInfo,
  operationAppendCustomMessageEntry,
  operationAppendContextEdit,
  operationAppendLabelChange,
} = await import('../context.ts');

beforeEach(() => {
  vi.clearAllMocks();
});

describe('context operations', () => {
  it('operationBuildSessionContext', () => {
    const result = operationBuildSessionContext(mgr as any, {});
    expect(mgr.buildSessionContext).toHaveBeenCalled();
    expect(result.details.messages).toBe(1);
    expect(result.details.thinkingLevel).toBe('medium');
  });
  it('operationBuildSessionProjection', () => {
    const result = operationBuildSessionProjection(mgr as any, {});
    expect(mgr.buildSessionProjection).toHaveBeenCalled();
    expect(result.details.entries).toBe(1);
    expect(result.details.messages).toBe(1);
  });
  it('operationBuildContextEntries', () => {
    const result = operationBuildContextEntries(mgr as any, {});
    expect(mgr.buildContextEntries).toHaveBeenCalled();
    expect(result.details.count).toBe(2);
  });
  it('operationAppendMessage', () => {
    const result = operationAppendMessage(mgr as any, { role: 'assistant', content: 'hi' });
    expect(mgr.appendMessage).toHaveBeenCalledWith({ role: 'assistant', content: 'hi' });
    expect(result.details.role).toBe('assistant');
  });
  it('operationAppendMessage defaults', () => {
    const result = operationAppendMessage(mgr as any, {});
    expect(mgr.appendMessage).toHaveBeenCalledWith({ role: 'user', content: '' });
    expect(result.details.role).toBe('user');
  });
  it('operationAppendThinkingLevelChange', () => {
    const result = operationAppendThinkingLevelChange(mgr as any, { thinkingLevel: 'high' });
    expect(mgr.appendThinkingLevelChange).toHaveBeenCalledWith('high');
    expect(result.details.thinkingLevel).toBe('high');
  });
  it('operationAppendThinkingLevelChange defaults', () => {
    const result = operationAppendThinkingLevelChange(mgr as any, {});
    expect(mgr.appendThinkingLevelChange).toHaveBeenCalledWith('off');
    expect(result.details.thinkingLevel).toBe('off');
  });
  it('operationAppendModelChange', () => {
    const result = operationAppendModelChange(mgr as any, { provider: 'kilo', modelId: 'kilo-chat' });
    expect(mgr.appendModelChange).toHaveBeenCalledWith('kilo', 'kilo-chat');
    expect(result.details.provider).toBe('kilo');
    expect(result.details.modelId).toBe('kilo-chat');
  });
  it('operationAppendModelChange defaults', () => {
    const result = operationAppendModelChange(mgr as any, {});
    expect(mgr.appendModelChange).toHaveBeenCalledWith('', '');
    expect(result.details.provider).toBe('');
    expect(result.details.modelId).toBe('');
  });
  it('operationAppendUsage', () => {
    const result = operationAppendUsage(mgr as any, { kind: 'tokens', provider: 'kilo', model: 'm1', usage: { a: 1 }, note: 'test' });
    expect(mgr.appendUsage).toHaveBeenCalledWith('tokens', 'kilo', 'm1', { a: 1 }, 'test');
    expect(result.details.kind).toBe('tokens');
  });
  it('operationAppendUsage defaults', () => {
    const result = operationAppendUsage(mgr as any, {});
    expect(mgr.appendUsage).toHaveBeenCalledWith('', '', '', {}, '');
    expect(result.details.kind).toBe('');
  });
  it('operationAppendCompaction', () => {
    const result = operationAppendCompaction(mgr as any, { summary: 'sum', firstKeptEntryId: 'e1', tokensBefore: 100, details: { d: 1 }, fromHook: true, usage: { u: 1 } });
    expect(mgr.appendCompaction).toHaveBeenCalledWith('sum', 'e1', 100, { d: 1 }, true, { u: 1 });
    expect(result.details.tokensBefore).toBe(100);
  });
  it('operationAppendCompaction defaults', () => {
    const result = operationAppendCompaction(mgr as any, {});
    expect(mgr.appendCompaction).toHaveBeenCalledWith('', null, 0, undefined, undefined, undefined);
    expect(result.details.tokensBefore).toBe(0);
  });
  it('operationAppendCustomEntry', () => {
    const result = operationAppendCustomEntry(mgr as any, { customType: 'note', data: { x: 1 } });
    expect(mgr.appendCustomEntry).toHaveBeenCalledWith('note', { x: 1 });
    expect(result.details.customType).toBe('note');
  });
  it('operationAppendCustomEntry defaults', () => {
    const result = operationAppendCustomEntry(mgr as any, {});
    expect(mgr.appendCustomEntry).toHaveBeenCalledWith('', undefined);
    expect(result.details.customType).toBe('');
  });
  it('operationAppendSessionInfo', () => {
    const result = operationAppendSessionInfo(mgr as any, { name: 'my-session' });
    expect(mgr.appendSessionInfo).toHaveBeenCalledWith('my-session');
    expect(result.details.name).toBe('my-session');
  });
  it('operationAppendSessionInfo defaults', () => {
    const result = operationAppendSessionInfo(mgr as any, {});
    expect(mgr.appendSessionInfo).toHaveBeenCalledWith('');
    expect(result.details.name).toBe('');
  });
  it('operationAppendCustomMessageEntry', () => {
    const result = operationAppendCustomMessageEntry(mgr as any, { customType: 'alert', content: 'hi', display: true, details: { d: 1 } });
    expect(mgr.appendCustomMessageEntry).toHaveBeenCalledWith('alert', 'hi', true, { d: 1 });
    expect(result.details.customType).toBe('alert');
    expect(result.details.display).toBe(true);
  });
  it('operationAppendCustomMessageEntry throws when missing', () => {
    expect(() => operationAppendCustomMessageEntry(mgr as any, { customType: 'alert' })).toThrow('customType, content, and display are required');
  });
  it('operationAppendContextEdit', () => {
    const result = operationAppendContextEdit(mgr as any, { targetId: 't1', replacement: { content: 'new' } });
    expect(mgr.appendContextEdit).toHaveBeenCalledWith('t1', { content: 'new' });
    expect(result.details.targetId).toBe('t1');
  });
  it('operationAppendContextEdit throws when targetId missing', () => {
    expect(() => operationAppendContextEdit(mgr as any, {})).toThrow('targetId is required');
  });
  it('operationAppendLabelChange', () => {
    const result = operationAppendLabelChange(mgr as any, { targetId: 't1', label: 'important' });
    expect(mgr.appendLabelChange).toHaveBeenCalledWith('t1', 'important');
    expect(result.details.targetId).toBe('t1');
    expect(result.details.label).toBe('important');
  });
  it('operationAppendLabelChange throws when targetId missing', () => {
    expect(() => operationAppendLabelChange(mgr as any, {})).toThrow('targetId is required');
  });
});
