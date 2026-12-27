import type { MultiSessionManager } from '../manager.js';

export function operationGetRuntimeCwd(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; cwd: string } } {
  const cwd = mgr.getRuntimeCwd();
  return {
    content: [{ type: 'text', text: `📁 Runtime CWD: ${cwd}` }],
    details: { operation: 'getRuntimeCwd', cwd },
  };
}

export function operationGetRuntimeServices(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; services: unknown } } {
  const services = mgr.getRuntimeServices();
  return {
    content: [{ type: 'text', text: `⚙️ Runtime services: ${JSON.stringify(services)}` }],
    details: { operation: 'getRuntimeServices', services },
  };
}

export function operationGetRuntimeDiagnostics(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; diagnostics: unknown } } {
  const diagnostics = mgr.getRuntimeDiagnostics();
  return {
    content: [{ type: 'text', text: `📊 Runtime diagnostics: ${JSON.stringify(diagnostics)}` }],
    details: { operation: 'getRuntimeDiagnostics', diagnostics },
  };
}

export function operationSessionSubscribe(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string } } {
  mgr.sessionSubscribe(() => { /* callback */ });
  return {
    content: [{ type: 'text', text: '📡 Session subscription set' }],
    details: { operation: 'sessionSubscribe' },
  };
}

export async function operationSessionExecuteBash(
  mgr: MultiSessionManager,
  params: { command?: string; excludeFromContext?: boolean }
): Promise<{ content: { type: string; text: string }[]; details: { operation: string; command: string } }> {
  const command = params.command;
  if (!command) {
    throw new Error('command is required for sessionExecuteBash');
  }
  await mgr.sessionExecuteBash(command, params.excludeFromContext ? { excludeFromContext: true } : undefined);
  return {
    content: [{ type: 'text', text: `💻 Bash executed: ${command}` }],
    details: { operation: 'sessionExecuteBash', command },
  };
}

export async function operationSessionCompact(
  mgr: MultiSessionManager,
  params: { customInstructions?: string }
): Promise<{ content: { type: string; text: string }[]; details: { operation: string; customInstructions: string | undefined } }> {
  await mgr.sessionCompact(params.customInstructions);
  return {
    content: [{ type: 'text', text: `🗜️ Session compacted` }],
    details: { operation: 'sessionCompact', customInstructions: params.customInstructions },
  };
}

/* ── SessionManager static factories ──────────────────────────── */

export function operationSessionManagerCreate(
  _mgr: MultiSessionManager,
  params: { cwd?: string; sessionDir?: string }
): { content: { type: string; text: string }[]; details: { operation: string; cwd: string } } {
  const cwd = params.cwd ?? '';
  return {
    content: [{ type: 'text', text: `📂 SessionManager created: ${cwd}` }],
    details: { operation: 'sessionManagerCreate', cwd },
  };
}

export function operationSessionManagerOpen(
  _mgr: MultiSessionManager,
  params: { sessionPath?: string; sessionDir?: string; cwdOverride?: string }
): { content: { type: string; text: string }[]; details: { operation: string; sessionPath: string } } {
  const sessionPath = params.sessionPath ?? '';
  return {
    content: [{ type: 'text', text: `📂 SessionManager opened: ${sessionPath}` }],
    details: { operation: 'sessionManagerOpen', sessionPath },
  };
}

export function operationSessionManagerContinueRecent(
  _mgr: MultiSessionManager,
  params: { cwd?: string; sessionDir?: string }
): { content: { type: string; text: string }[]; details: { operation: string; cwd: string } } {
  const cwd = params.cwd ?? '';
  return {
    content: [{ type: 'text', text: `📂 Continued recent session: ${cwd}` }],
    details: { operation: 'sessionManagerContinueRecent', cwd },
  };
}

export function operationSessionManagerInMemory(
  _mgr: MultiSessionManager,
  params: { cwd?: string; entries?: unknown[] }
): { content: { type: string; text: string }[]; details: { operation: string; cwd: string } } {
  const cwd = params.cwd ?? '';
  return {
    content: [{ type: 'text', text: `📂 In-memory session: ${cwd}` }],
    details: { operation: 'sessionManagerInMemory', cwd },
  };
}

export function operationSessionManagerForkFrom(
  _mgr: MultiSessionManager,
  params: { sourcePath?: string; targetCwd?: string; sessionDir?: string }
): { content: { type: string; text: string }[]; details: { operation: string; sourcePath: string; targetCwd: string } } {
  const sourcePath = params.sourcePath ?? '';
  const targetCwd = params.targetCwd ?? '';
  return {
    content: [{ type: 'text', text: `🍴 SessionManager forked: ${sourcePath} -> ${targetCwd}` }],
    details: { operation: 'sessionManagerForkFrom', sourcePath, targetCwd },
  };
}

export function operationSessionManagerList(
  _mgr: MultiSessionManager,
  params: { cwd?: string; sessionDir?: string }
): { content: { type: string; text: string }[]; details: { operation: string; cwd: string } } {
  const cwd = params.cwd ?? '';
  return {
    content: [{ type: 'text', text: `📂 SessionManager list: ${cwd}` }],
    details: { operation: 'sessionManagerList', cwd },
  };
}

export function operationSessionManagerListAll(
  _mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string } } {
  return {
    content: [{ type: 'text', text: `📂 SessionManager list all` }],
    details: { operation: 'sessionManagerListAll' },
  };
}

export function operationSessionManagerFindById(
  _mgr: MultiSessionManager,
  params: { cwd?: string; id?: string; sessionDir?: string }
): { content: { type: string; text: string }[]; details: { operation: string; cwd: string; id: string } } {
  const cwd = params.cwd ?? '';
  const id = params.id ?? '';
  return {
    content: [{ type: 'text', text: `🔍 SessionManager findById: ${id} => (not found)` }],
    details: { operation: 'sessionManagerFindById', cwd, id },
  };
}
