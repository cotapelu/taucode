import type { MultiSessionManager } from '../manager.js';

/* ── Session name / entries / leaf ────────────────────────────── */

export function operationGetSessionName(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; name: string } } {
  const name = mgr.getSessionName();
  return {
    content: [{ type: 'text', text: `📛 Session name: ${name ?? '(none)'}` }],
    details: { operation: 'getSessionName', name: name ?? '' },
  };
}

export function operationGetEntries(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; count: number } } {
  const entries = mgr.getEntries();
  return {
    content: [{ type: 'text', text: `📋 Session entries: ${entries.length}` }],
    details: { operation: 'getEntries', count: entries.length },
  };
}

export function operationGetLeafId(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; leafId: string } } {
  const leafId = mgr.getLeafId();
  return {
    content: [{ type: 'text', text: `🍃 Leaf ID: ${leafId ?? '(none)'}` }],
    details: { operation: 'getLeafId', leafId: leafId ?? '' },
  };
}

export function operationSetSessionFile(
  mgr: MultiSessionManager,
  params: { sessionFile?: string }
): { content: { type: string; text: string }[]; details: { operation: string; sessionFile: string } } {
  const sessionFile = params.sessionFile;
  if (!sessionFile) {
    throw new Error('sessionFile is required for setSessionFile');
  }
  mgr.setSessionFile(sessionFile);
  return {
    content: [{ type: 'text', text: `📂 Session file set to: ${sessionFile}` }],
    details: { operation: 'setSessionFile', sessionFile },
  };
}

export function operationGetSession(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string } } {
  const session = mgr.getSession();
  return {
    content: [{ type: 'text', text: `📱 Session: ${JSON.stringify(session)}` }],
    details: { operation: 'getSession' },
  };
}

export function operationGetSessionMessages(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; count: number } } {
  const messages = mgr.getSessionMessages();
  return {
    content: [{ type: 'text', text: `💬 Session messages: ${messages.length}` }],
    details: { operation: 'getSessionMessages', count: messages.length },
  };
}

export function operationGetSessionId(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; sessionId: string } } {
  const sessionId = mgr.getSessionId();
  return {
    content: [{ type: 'text', text: `🆔 Session ID: ${sessionId}` }],
    details: { operation: 'getSessionId', sessionId },
  };
}

export function operationGetSessionFile(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; sessionFile: string } } {
  const sessionFile = mgr.getSessionFile();
  return {
    content: [{ type: 'text', text: `📄 Session file: ${sessionFile ?? '(none)'}` }],
    details: { operation: 'getSessionFile', sessionFile: sessionFile ?? '' },
  };
}

export function operationGetSessionModel(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; model: unknown } } {
  const model = mgr.getSessionModel();
  return {
    content: [{ type: 'text', text: `🧠 Session model: ${JSON.stringify(model)}` }],
    details: { operation: 'getSessionModel', model },
  };
}

export function operationGetSessionStats(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; stats: unknown } } {
  const stats = mgr.getSessionStats();
  return {
    content: [{ type: 'text', text: `📊 Session stats: ${JSON.stringify(stats)}` }],
    details: { operation: 'getSessionStats', stats },
  };
}

export function operationSessionRefreshContext(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string } } {
  mgr.sessionRefreshContext();
  return {
    content: [{ type: 'text', text: '🔄 Session context refreshed' }],
    details: { operation: 'sessionRefreshContext' },
  };
}

export async function operationSessionPrompt(
  mgr: MultiSessionManager,
  params: { mission?: string }
): Promise<{ content: { type: string; text: string }[]; details: { operation: string; mission: string } }> {
  const mission = params.mission;
  if (!mission) {
    throw new Error('mission is required for sessionPrompt');
  }
  await mgr.sessionPrompt(mission);
  return {
    content: [{ type: 'text', text: `📝 Prompt sent: ${mission}` }],
    details: { operation: 'sessionPrompt', mission },
  };
}

export function operationSessionExportJsonl(
  mgr: MultiSessionManager,
  params: { outputPath?: string }
): { content: { type: string; text: string }[]; details: { operation: string; outputPath: string } } {
  const outputPath = params.outputPath;
  if (!outputPath) {
    throw new Error('outputPath is required for sessionExportJsonl');
  }
  const writtenPath = mgr.sessionExportJsonl(outputPath);
  return {
    content: [{ type: 'text', text: `📤 Session exported to JSONL: ${writtenPath}` }],
    details: { operation: 'sessionExportJsonl', outputPath: writtenPath },
  };
}

export async function operationSessionExportHtml(
  mgr: MultiSessionManager,
  params: { outputPath?: string; themeName?: string }
): Promise<{ content: { type: string; text: string }[]; details: { operation: string; outputPath: string } }> {
  const outputPath = params.outputPath;
  if (!outputPath) {
    throw new Error('outputPath is required for sessionExportHtml');
  }
  const writtenPath = await mgr.sessionExportHtml(outputPath, params.themeName);
  return {
    content: [{ type: 'text', text: `📤 Session exported to HTML: ${writtenPath}` }],
    details: { operation: 'sessionExportHtml', outputPath: writtenPath },
  };
}

export function operationSessionSetName(
  mgr: MultiSessionManager,
  params: { name?: string }
): { content: { type: string; text: string }[]; details: { operation: string; name: string } } {
  const name = params.name;
  if (!name) {
    throw new Error('name is required for sessionSetName');
  }
  mgr.sessionSetName(name);
  return {
    content: [{ type: 'text', text: `📛 Session name set to: ${name}` }],
    details: { operation: 'sessionSetName', name },
  };
}

export async function operationDisposeRuntime(
  mgr: MultiSessionManager,
  _params: unknown
): Promise<{ content: { type: string; text: string }[]; details: { operation: string } }> {
  await mgr.disposeRuntime();
  return {
    content: [{ type: 'text', text: '🗑️ Runtime disposed' }],
    details: { operation: 'disposeRuntime' },
  };
}

export function operationReload(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string } } {
  mgr.reload();
  return {
    content: [{ type: 'text', text: '🔄 Reloaded' }],
    details: { operation: 'reload' },
  };
}

export function operationWaitForIdle(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string } } {
  mgr.waitForIdle();
  return {
    content: [{ type: 'text', text: '⏳ Waiting for idle' }],
    details: { operation: 'waitForIdle' },
  };
}
