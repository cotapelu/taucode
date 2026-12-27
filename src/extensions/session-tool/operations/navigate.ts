import type { MultiSessionManager } from '../manager.js';

export async function operationNavigateTree(
  mgr: MultiSessionManager,
  params: { targetId?: string; summarize?: boolean; customInstructions?: string; replaceInstructions?: boolean; label?: string }
): Promise<{ content: { type: string; text: string }[]; details: { operation: string; targetId: string; cancelled: boolean } }> {
  const targetId = params.targetId;
  if (!targetId) {
    throw new Error('targetId is required for navigateTree');
  }
  const navOpts: { summarize?: boolean; customInstructions?: string; replaceInstructions?: boolean; label?: string } = {};
  if (params.summarize !== undefined) navOpts.summarize = params.summarize;
  if (params.customInstructions !== undefined) navOpts.customInstructions = params.customInstructions;
  if (params.replaceInstructions !== undefined) navOpts.replaceInstructions = params.replaceInstructions;
  if (params.label !== undefined) navOpts.label = params.label;
  const result = await mgr.navigateTree(targetId, navOpts);
  return {
    content: [{ type: 'text', text: `🌳 Navigated to: ${targetId} (cancelled: ${result.cancelled})` }],
    details: { operation: 'navigateTree', targetId, cancelled: result.cancelled },
  };
}
