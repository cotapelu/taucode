import { describe, it, expect, vi, beforeEach } from 'vitest';

const mgr = vi.hoisted(() => ({
  getSessionName: vi.fn(() => 'my-session'),
  getEntries: vi.fn(() => [{ id: 'e1' }, { id: 'e2' }]),
  getLeafId: vi.fn(() => 'leaf-1'),
  setSessionFile: vi.fn(),
  getSession: vi.fn(() => ({ sessionId: 's1', messages: [] })),
  getSessionMessages: vi.fn(() => [{ id: 'm1' }, { id: 'm2' }]),
  getSessionId: vi.fn(() => 'session-123'),
  getSessionFile: vi.fn(() => '/sessions/s1.jsonl'),
  getSessionModel: vi.fn(() => ({ provider: 'kilo', modelId: 'kilo-chat' })),
  getSessionStats: vi.fn(() => ({ turns: 5, tokens: 1000 })),
  sessionRefreshContext: vi.fn(),
  sessionPrompt: vi.fn(),
  sessionExportJsonl: vi.fn(() => '/tmp/export.jsonl'),
  sessionExportHtml: vi.fn(() => '/tmp/export.html'),
  sessionSetName: vi.fn(),
  disposeRuntime: vi.fn(),
  reload: vi.fn(),
  waitForIdle: vi.fn(),
}));

// mock path resolves relative to THIS file (three levels down)
vi.mock('../../manager.js', () => ({ MultiSessionManager: vi.fn() }));

const {
  operationGetSessionName,
  operationGetEntries,
  operationGetLeafId,
  operationSetSessionFile,
  operationGetSession,
  operationGetSessionMessages,
  operationGetSessionId,
  operationGetSessionFile,
  operationGetSessionModel,
  operationGetSessionStats,
  operationSessionRefreshContext,
  operationSessionPrompt,
  operationSessionExportJsonl,
  operationSessionExportHtml,
  operationSessionSetName,
  operationDisposeRuntime,
  operationReload,
  operationWaitForIdle,
} = await import('../session-direct.ts');

beforeEach(() => {
  vi.clearAllMocks();
});

describe('session-direct operations', () => {
  it('operationGetSessionName', () => {
    const result = operationGetSessionName(mgr as any, {});
    expect(mgr.getSessionName).toHaveBeenCalled();
    expect(result.details.name).toBe('my-session');
  });
  it('operationGetEntries', () => {
    const result = operationGetEntries(mgr as any, {});
    expect(mgr.getEntries).toHaveBeenCalled();
    expect(result.details.count).toBe(2);
  });
  it('operationGetLeafId', () => {
    const result = operationGetLeafId(mgr as any, {});
    expect(mgr.getLeafId).toHaveBeenCalled();
    expect(result.details.leafId).toBe('leaf-1');
  });
  it('operationSetSessionFile', () => {
    const result = operationSetSessionFile(mgr as any, { sessionFile: '/sessions/new.jsonl' });
    expect(mgr.setSessionFile).toHaveBeenCalledWith('/sessions/new.jsonl');
    expect(result.details.sessionFile).toBe('/sessions/new.jsonl');
  });
  it('operationSetSessionFile throws when sessionFile missing', () => {
    expect(() => operationSetSessionFile(mgr as any, {})).toThrow('sessionFile is required');
  });
  it('operationGetSession', () => {
    const result = operationGetSession(mgr as any, {});
    expect(mgr.getSession).toHaveBeenCalled();
    expect(result.details.operation).toBe('getSession');
  });
  it('operationGetSessionMessages', () => {
    const result = operationGetSessionMessages(mgr as any, {});
    expect(mgr.getSessionMessages).toHaveBeenCalled();
    expect(result.details.count).toBe(2);
  });
  it('operationGetSessionId', () => {
    const result = operationGetSessionId(mgr as any, {});
    expect(mgr.getSessionId).toHaveBeenCalled();
    expect(result.details.sessionId).toBe('session-123');
  });
  it('operationGetSessionFile', () => {
    const result = operationGetSessionFile(mgr as any, {});
    expect(mgr.getSessionFile).toHaveBeenCalled();
    expect(result.details.sessionFile).toBe('/sessions/s1.jsonl');
  });
  it('operationGetSessionModel', () => {
    const result = operationGetSessionModel(mgr as any, {});
    expect(mgr.getSessionModel).toHaveBeenCalled();
    expect(result.details.model).toEqual({ provider: 'kilo', modelId: 'kilo-chat' });
  });
  it('operationGetSessionStats', () => {
    const result = operationGetSessionStats(mgr as any, {});
    expect(mgr.getSessionStats).toHaveBeenCalled();
    expect(result.details.stats).toEqual({ turns: 5, tokens: 1000 });
  });
  it('operationSessionRefreshContext', () => {
    const result = operationSessionRefreshContext(mgr as any, {});
    expect(mgr.sessionRefreshContext).toHaveBeenCalled();
    expect(result.details.operation).toBe('sessionRefreshContext');
  });
  it('operationSessionPrompt', async () => {
    const result = await operationSessionPrompt(mgr as any, { mission: 'review the code' });
    expect(mgr.sessionPrompt).toHaveBeenCalledWith('review the code');
    expect(result.details.mission).toBe('review the code');
  });
  it('operationSessionPrompt throws when mission missing', async () => {
    await expect(operationSessionPrompt(mgr as any, {})).rejects.toThrow('mission is required');
  });
  it('operationSessionExportJsonl', () => {
    const result = operationSessionExportJsonl(mgr as any, { outputPath: '/tmp/out.jsonl' });
    expect(mgr.sessionExportJsonl).toHaveBeenCalledWith('/tmp/out.jsonl');
    expect(result.details.outputPath).toBe('/tmp/export.jsonl');
  });
  it('operationSessionExportJsonl throws when outputPath missing', () => {
    expect(() => operationSessionExportJsonl(mgr as any, {})).toThrow('outputPath is required');
  });
  it('operationSessionExportHtml', async () => {
    const result = await operationSessionExportHtml(mgr as any, { outputPath: '/tmp/out.html', themeName: 'dark' });
    expect(mgr.sessionExportHtml).toHaveBeenCalledWith('/tmp/out.html', 'dark');
    expect(result.details.outputPath).toBe('/tmp/export.html');
  });
  it('operationSessionExportHtml throws when outputPath missing', async () => {
    await expect(operationSessionExportHtml(mgr as any, {})).rejects.toThrow('outputPath is required');
  });
  it('operationSessionSetName', () => {
    const result = operationSessionSetName(mgr as any, { name: 'new-name' });
    expect(mgr.sessionSetName).toHaveBeenCalledWith('new-name');
    expect(result.details.name).toBe('new-name');
  });
  it('operationSessionSetName throws when name missing', () => {
    expect(() => operationSessionSetName(mgr as any, {})).toThrow('name is required');
  });
  it('operationDisposeRuntime', async () => {
    const result = await operationDisposeRuntime(mgr as any, {});
    expect(mgr.disposeRuntime).toHaveBeenCalled();
    expect(result.details.operation).toBe('disposeRuntime');
  });
  it('operationReload', () => {
    const result = operationReload(mgr as any, {});
    expect(mgr.reload).toHaveBeenCalled();
    expect(result.details.operation).toBe('reload');
  });
  it('operationWaitForIdle', () => {
    const result = operationWaitForIdle(mgr as any, {});
    expect(mgr.waitForIdle).toHaveBeenCalled();
    expect(result.details.operation).toBe('waitForIdle');
  });
});
