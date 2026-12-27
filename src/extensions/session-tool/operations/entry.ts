import type { MultiSessionManager } from '../manager.js';

export function operationGetEntry(
  mgr: MultiSessionManager,
  params: { id?: string }
): { content: { type: string; text: string }[]; details: { operation: string; id: string } } {
  const id = params.id;
  if (!id) {
    throw new Error('id is required for getEntry');
  }
  const meta = mgr.getEntry(id);
  return {
    content: [{ type: 'text', text: `📄 Entry: ${id} (${meta?.name ?? '(unnamed)'})` }],
    details: { operation: 'getEntry', id },
  };
}

export function operationGetEntryChildren(
  mgr: MultiSessionManager,
  params: { parentId?: string }
): { content: { type: string; text: string }[]; details: { operation: string; parentId: string; count: number } } {
  const parentId = params.parentId ?? '';
  const children = mgr.getEntryChildren(parentId);
  return {
    content: [{ type: 'text', text: `👥 Children of ${parentId}: ${children.length}` }],
    details: { operation: 'getEntryChildren', parentId, count: children.length },
  };
}

export function operationGetEntryLabel(
  mgr: MultiSessionManager,
  params: { id?: string }
): { content: { type: string; text: string }[]; details: { operation: string; id: string; label: string } } {
  const id = params.id;
  if (!id) {
    throw new Error('id is required for getEntryLabel');
  }
  const label = mgr.getEntryLabel(id);
  return {
    content: [{ type: 'text', text: `🏷️ Label for ${id}: ${label ?? '(none)'}` }],
    details: { operation: 'getEntryLabel', id, label: label ?? '' },
  };
}

export function operationGetEntryBranch(
  mgr: MultiSessionManager,
  params: { fromId?: string }
): { content: { type: string; text: string }[]; details: { operation: string; fromId: string; count: number } } {
  const fromId = params.fromId ?? '';
  const branch = mgr.getEntryBranch(fromId);
  return {
    content: [{ type: 'text', text: `🌿 Branch from ${fromId}: ${branch.length} entries` }],
    details: { operation: 'getEntryBranch', fromId, count: branch.length },
  };
}

export function operationGetSessionEntryTree(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; roots: number } } {
  const tree = mgr.getSessionEntryTree();
  return {
    content: [{ type: 'text', text: `🌳 Session tree: ${tree.roots.length} roots` }],
    details: { operation: 'getSessionEntryTree', roots: tree.roots.length },
  };
}

export function operationGetSessionHeader(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string } } {
  const header = mgr.getSessionHeader();
  return {
    content: [{ type: 'text', text: `📋 Session header: ${JSON.stringify(header)}` }],
    details: { operation: 'getSessionHeader' },
  };
}

export function operationGetLeafEntry(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string } } {
  const leaf = mgr.getLeafEntry();
  return {
    content: [{ type: 'text', text: `🍃 Leaf entry: ${leaf?.id ?? '(none)'}` }],
    details: { operation: 'getLeafEntry' },
  };
}

export function operationGetEntryCount(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; count: number } } {
  const count = mgr.getEntryCount();
  return {
    content: [{ type: 'text', text: `🔢 Entry count: ${count}` }],
    details: { operation: 'getEntryCount', count },
  };
}
