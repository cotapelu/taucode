import type { MultiSessionManager } from '../manager.js';

export async function operationFork(
  mgr: MultiSessionManager,
  params: { entryId?: string; position?: 'before' | 'at'; withSession?: boolean }
): Promise<{ content: { type: string; text: string }[]; details: { operation: string; entryId: string; position: string } }> {
  const forkOpts: { position?: 'before' | 'at'; withSession?: boolean } = {};
  if (params.position !== undefined) forkOpts.position = params.position;
  if (params.withSession !== undefined) forkOpts.withSession = params.withSession;
  const result = await mgr.fork(params.entryId ?? '', forkOpts);
  return {
    content: [{ type: 'text', text: `🍴 Forked: ${params.entryId ?? 'current'} (${result.cancelled ? 'cancelled' : 'done'})` }],
    details: { operation: 'fork', entryId: params.entryId ?? '', position: params.position ?? 'at' },
  };
}
