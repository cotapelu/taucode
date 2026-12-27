import type { MultiSessionManager } from '../manager.js';

export async function operationImportFromJsonl(
  mgr: MultiSessionManager,
  params: { inputPath?: string; cwdOverride?: string }
): Promise<{ content: { type: string; text: string }[]; details: { operation: string; inputPath: string; cancelled: boolean } }> {
  const inputPath = params.inputPath;
  if (!inputPath) {
    throw new Error('inputPath is required for importFromJsonl');
  }
  const result = await mgr.importFromJsonl(inputPath, params.cwdOverride);
  return {
    content: [{ type: 'text', text: `📥 Imported JSONL: ${inputPath} (cancelled: ${result.cancelled})` }],
    details: { operation: 'importFromJsonl', inputPath, cancelled: result.cancelled },
  };
}
