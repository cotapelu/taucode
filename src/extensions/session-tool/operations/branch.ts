import type { MultiSessionManager } from '../manager.js';

export async function operationBranch(
  mgr: MultiSessionManager,
  params: { branchFromId?: string }
): Promise<{ content: { type: string; text: string }[]; details: { operation: string; branchFromId: string } }> {
  await mgr.branch(params.branchFromId ?? '');
  return {
    content: [{ type: 'text', text: `🌿 Branched from: ${params.branchFromId ?? 'current'}` }],
    details: { operation: 'branch', branchFromId: params.branchFromId ?? '' },
  };
}

export async function operationResetLeaf(
  mgr: MultiSessionManager,
  _params: unknown
): Promise<{ content: { type: string; text: string }[]; details: { operation: string } }> {
  await mgr.resetLeaf();
  return {
    content: [{ type: 'text', text: '🍃 Leaf reset' }],
    details: { operation: 'resetLeaf' },
  };
}

export async function operationBranchWithSummary(
  mgr: MultiSessionManager,
  params: { branchFromId?: string; summary?: string; details?: unknown; fromHook?: boolean; usage?: unknown }
): Promise<{ content: { type: string; text: string }[]; details: { operation: string; branchFromId: string; summary: string } }> {
  await mgr.branchWithSummary(params.branchFromId ?? null, params.summary ?? '', params.details, params.fromHook ?? false, params.usage);
  return {
    content: [{ type: 'text', text: `🌿 Branch with summary: ${params.summary ?? '(none)'}` }],
    details: { operation: 'branchWithSummary', branchFromId: params.branchFromId ?? '', summary: params.summary ?? '' },
  };
}

export async function operationCreateBranchedSession(
  mgr: MultiSessionManager,
  params: { leafId?: string }
): Promise<{ content: { type: string; text: string }[]; details: { operation: string; leafId: string } }> {
  await mgr.createBranchedSession(params.leafId ?? '');
  return {
    content: [{ type: 'text', text: `🌿 Branched session from leaf: ${params.leafId ?? 'current'}` }],
    details: { operation: 'createBranchedSession', leafId: params.leafId ?? '' },
  };
}
