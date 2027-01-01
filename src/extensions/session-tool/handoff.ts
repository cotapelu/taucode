export const DEFAULT_HANDOFF_DIR = 'docs/session_handoffs';
export const DEFAULT_CONTRACT_FILE = 'docs/CONTRACT.md';
export const DEFAULT_BUS_FILE = 'docs/SESSION_BUS.md';

export function extractSessionIdFromPath(sessionFilePath: string): string {
  const filename = sessionFilePath.split('/').filter(Boolean).pop() ?? '';
  const base = filename.replace(/\.jsonl$/, '').replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
  return base !== '' ? `session_${base}` : `session_${filename}`;
}

export function buildHandoffBusPaths(sessionId: string): { sessionId: string; busFile: string; outputFile: string; statusFile: string } {
  const safe = sessionId.replace(/[^a-zA-Z0-9_-]/g, '_');
  // Test seam (same pattern as OFM_DATA_DIR): tests redirect the handoff bus
  // tree to a temp dir so the handoff operations run end-to-end without
  // writing into the repo's docs/. Default behaviour is unchanged.
  const root = process.env["SESSION_HANDOFF_DIR"] ?? DEFAULT_HANDOFF_DIR;
  return {
    sessionId: safe,
    busFile: `${root}/${safe}/bus.md`,
    outputFile: `${root}/${safe}/output.md`,
    statusFile: `${root}/${safe}/status.json`,
  };
}
