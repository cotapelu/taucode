import type { MultiSessionManager } from '../manager.js';

export function operationSetBeforeSessionInvalidate(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string } } {
  mgr.setBeforeSessionInvalidate(() => { /* callback registered */ });
  return {
    content: [{ type: 'text', text: '🔒 Before session invalidate callback set' }],
    details: { operation: 'setBeforeSessionInvalidate' },
  };
}

export function operationSetRebindSession(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string } } {
  mgr.setRebindSession(async () => { /* callback registered */ });
  return {
    content: [{ type: 'text', text: '🔄 Rebind session callback set' }],
    details: { operation: 'setRebindSession' },
  };
}

export function operationTakeUnreportedDiagnostics(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; diagnostics: unknown } } {
  const diagnostics = mgr.takeUnreportedDiagnostics();
  return {
    content: [{ type: 'text', text: `📋 Unreported diagnostics: ${JSON.stringify(diagnostics)}` }],
    details: { operation: 'takeUnreportedDiagnostics', diagnostics },
  };
}

export async function operationSwitchSessionExtended(
  mgr: MultiSessionManager,
  params: { sessionPath?: string; cwdOverride?: string; withSession?: boolean; projectTrustContextFactory?: boolean }
): Promise<{ content: { type: string; text: string }[]; details: { operation: string; sessionPath: string; cancelled: boolean } }> {
  const sessionPath = params.sessionPath;
  if (!sessionPath) {
    throw new Error('sessionPath is required for switchSessionExtended');
  }
  const switchOpts: { cwdOverride?: string; withSession?: boolean; projectTrustContextFactory?: boolean } = {};
  if (params.cwdOverride !== undefined) switchOpts.cwdOverride = params.cwdOverride;
  if (params.withSession !== undefined) switchOpts.withSession = params.withSession;
  if (params.projectTrustContextFactory !== undefined) switchOpts.projectTrustContextFactory = params.projectTrustContextFactory;
  const result = await mgr.switchSessionExtended(sessionPath, switchOpts);
  return {
    content: [{ type: 'text', text: `🔄 Switched session extended: ${sessionPath} (cancelled: ${result.cancelled})` }],
    details: { operation: 'switchSessionExtended', sessionPath, cancelled: result.cancelled },
  };
}

export async function operationNewSessionExtended(
  mgr: MultiSessionManager,
  params: { parentSession?: string; setup?: boolean; withSession?: boolean }
): Promise<{ content: { type: string; text: string }[]; details: { operation: string; parentSession: string | undefined; cancelled: boolean } }> {
  const newOpts: { parentSession?: string; setup?: boolean; withSession?: boolean } = {};
  if (params.parentSession !== undefined) newOpts.parentSession = params.parentSession;
  if (params.setup !== undefined) newOpts.setup = params.setup;
  if (params.withSession !== undefined) newOpts.withSession = params.withSession;
  const result = await mgr.newSessionExtended(newOpts);
  return {
    content: [{ type: 'text', text: `🆕 New session extended (cancelled: ${result.cancelled})` }],
    details: { operation: 'newSessionExtended', parentSession: params.parentSession, cancelled: result.cancelled },
  };
}
