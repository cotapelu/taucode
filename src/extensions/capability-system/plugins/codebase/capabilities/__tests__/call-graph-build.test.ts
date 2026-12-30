/**
 * call-graph-build.ts — branch-complete suite.
 *
 * Pure resolution/graph-assembly logic — no mocks. Fixtures: two files under
 * /proj/src (a.ts imports a helper from ./b); absToFuncs keyed by the
 * resolved candidate paths importCandidates produces.
 */
import { describe, it, expect } from 'vitest';

import {
  edgeFor, buildAbsToFuncs, buildEdges, collectUniqueNodes, buildResult,
} from '../call-graph-build.ts';
import type { CallGraphNode, ParsedFile } from '../call-graph-core.js';

const fn = (name: string, file: string, line = 1): CallGraphNode => ({ kind: 'function', name, file, line });

const pf = (
  fileAbs: string,
  fileRel: string,
  funcs: CallGraphNode[],
  imports: Record<string, { source: string; original: string }> = {},
  calls: Array<{ callerKey: string; calleeLocal: string }> = [],
): ParsedFile => ({
  fileAbs,
  fileRel,
  funcs: new Map(funcs.map((n) => [`${fileRel}:${n.name}`, n])),
  imports: new Map(Object.entries(imports)),
  calls,
});

const A_ABS = '/proj/src/a.ts';
const B_ABS = '/proj/src/b.ts';

/** a.ts: caller imports { helper } from './b' and calls it. */
const fileA = (calls: Array<{ callerKey: string; calleeLocal: string }> = [
  { callerKey: 'a.ts:caller', calleeLocal: 'helper' },
]) => pf(A_ABS, 'a.ts', [fn('caller', 'a.ts')], { helper: { source: './b', original: 'helperFn' } }, calls);

const fileB = () => pf(B_ABS, 'b.ts', [fn('helperFn', 'b.ts', 10)]);

const absToFuncsOf = (...files: ParsedFile[]) => buildAbsToFuncs(files);

describe('edgeFor — resolution', () => {
  it('resolves a local callee within the same file', () => {
    const a = pf(A_ABS, 'a.ts', [fn('caller', 'a.ts'), fn('localHelper', 'a.ts')], {}, [
      { callerKey: 'a.ts:caller', calleeLocal: 'localHelper' },
    ]);
    const edge = edgeFor(a, a.calls[0], absToFuncsOf(a));
    expect(edge).toMatchObject({ from: { name: 'caller' }, to: { name: 'localHelper' } });
  });

  it('resolves an imported callee through absToFuncs + importCandidates', () => {
    const a = fileA();
    const b = fileB();
    const edge = edgeFor(a, a.calls[0], absToFuncsOf(a, b));
    expect(edge).toMatchObject({ from: { name: 'caller' }, to: { name: 'helperFn', line: 10 } });
  });

  it('returns null when the callee resolves to nothing (unknown local name)', () => {
    const a = pf(A_ABS, 'a.ts', [fn('caller', 'a.ts')], {}, [
      { callerKey: 'a.ts:caller', calleeLocal: 'ghost' },
    ]);
    expect(edgeFor(a, a.calls[0], absToFuncsOf(a))).toBeNull();
  });

  it('returns null when the import exists but no candidate carries the original name', () => {
    const a = pf(A_ABS, 'a.ts', [fn('caller', 'a.ts')], { helper: { source: './b', original: 'wrongName' } }, [
      { callerKey: 'a.ts:caller', calleeLocal: 'helper' },
    ]);
    const b = fileB();
    expect(edgeFor(a, a.calls[0], absToFuncsOf(a, b))).toBeNull();
  });

  it('returns null when no candidate file is in absToFuncs', () => {
    const a = fileA(); // imports ./b, but b is absent from the index
    expect(edgeFor(a, a.calls[0], absToFuncsOf(a))).toBeNull();
  });

  it('returns null when the caller key is missing from funcs (edge filtered)', () => {
    const a = pf(A_ABS, 'a.ts', [fn('caller', 'a.ts')], { helper: { source: './b', original: 'helperFn' } }, [
      { callerKey: 'a.ts:nowhere', calleeLocal: 'helper' },
    ]);
    const b = fileB();
    expect(edgeFor(a, a.calls[0], absToFuncsOf(a, b))).toBeNull();
  });
});

describe('edgeFor — nameFilter', () => {
  const setup = () => {
    const a = fileA();
    const b = fileB();
    return { a, index: absToFuncsOf(a, b) };
  };

  it('passes every callee when no filter is given', () => {
    const { a, index } = setup();
    expect(edgeFor(a, a.calls[0], index)).not.toBeNull();
  });

  it('keeps edges whose target matches the regex', () => {
    const { a, index } = setup();
    expect(edgeFor(a, a.calls[0], index, 'helper.*')).not.toBeNull();
  });

  it('drops edges whose target does not match', () => {
    const { a, index } = setup();
    expect(edgeFor(a, a.calls[0], index, 'nope')).toBeNull();
  });

  it('falls back to exact match for an invalid regex pattern', () => {
    const { a, index } = setup();
    // '[' is not a valid regex → matchesName catches → name === pattern.
    expect(edgeFor(a, a.calls[0], index, '[')).toBeNull();
    // Exact-match fallback SUCCEEDS when the pattern equals the name literally.
    expect(edgeFor(a, a.calls[0], index, 'helperFn')).not.toBeNull();
  });

  it('exact-match fallback rescues names that are invalid regexes themselves', () => {
    const weird = fn('odd[name', 'b.ts');
    const a = pf(A_ABS, 'a.ts', [fn('caller', 'a.ts')], { helper: { source: './b', original: 'odd[name' } }, [
      { callerKey: 'a.ts:caller', calleeLocal: 'helper' },
    ]);
    const b = pf(B_ABS, 'b.ts', [weird]);
    // Pattern 'odd[name' is an invalid regex; exact match must still connect.
    expect(edgeFor(a, a.calls[0], absToFuncsOf(a, b), 'odd[name')).not.toBeNull();
  });
});

describe('buildEdges', () => {
  it('collects resolvable edges and skips unresolvable calls', () => {
    const a = fileA([
      { callerKey: 'a.ts:caller', calleeLocal: 'helper' },   // resolves
      { callerKey: 'a.ts:caller', calleeLocal: 'ghost' },     // filtered (null)
    ]);
    const b = fileB();
    const edges = buildEdges([a, b], absToFuncsOf(a, b));
    expect(edges).toHaveLength(1);
    expect(edges[0]).toMatchObject({ from: { name: 'caller' }, to: { name: 'helperFn' } });
  });

  it('truncates to the limit when more edges exist', () => {
    const a = fileA([
      { callerKey: 'a.ts:caller', calleeLocal: 'helper' },
      { callerKey: 'a.ts:caller', calleeLocal: 'helper' },
      { callerKey: 'a.ts:caller', calleeLocal: 'helper' },
    ]);
    const b = fileB();
    expect(buildEdges([a, b], absToFuncsOf(a, b), undefined, 2)).toHaveLength(2);
  });

  it('does not truncate when limit is falsy (0/undefined) or under the edge count', () => {
    const a = fileA([
      { callerKey: 'a.ts:caller', calleeLocal: 'helper' },
      { callerKey: 'a.ts:caller', calleeLocal: 'helper' },
    ]);
    const b = fileB();
    const index = absToFuncsOf(a, b);
    expect(buildEdges([a, b], index)).toHaveLength(2);
    expect(buildEdges([a, b], index, undefined, 0)).toHaveLength(2);
    expect(buildEdges([a, b], index, undefined, 5)).toHaveLength(2);
  });
});

describe('collectUniqueNodes', () => {
  it('deduplicates nodes sharing a file:name key across files', () => {
    const shared = fn('dup', 'shared.ts');
    const p1 = pf('/proj/src/p1.ts', 'p1.ts', [shared]);
    const p2 = pf('/proj/src/p2.ts', 'p2.ts', [shared]);
    const set = collectUniqueNodes([p1, p2], []);
    expect(set.size).toBe(1);
  });

  it('adds edge endpoints that no file enumeration produced, and skips known ones', () => {
    const b = fileB();
    const a = fileA();
    const edges = buildEdges([a, b], absToFuncsOf(a, b));
    // Only fileB enumerated → edge endpoint 'a.ts:caller' is new (true arm);
    // helperFn is enumerated from b (false arm).
    const set = collectUniqueNodes([b], edges);
    expect(set.has('b.ts:helperFn')).toBe(true);
    expect(set.has('a.ts:caller')).toBe(true);
    expect(set.size).toBe(2);
  });
});

describe('buildResult', () => {
  it('wraps nodes/edges with stats', () => {
    const b = fileB();
    const a = fileA();
    const edges = buildEdges([a, b], absToFuncsOf(a, b));
    const set = collectUniqueNodes([a, b], edges);
    const result = buildResult(set, edges);
    expect(result.nodes).toHaveLength(2);
    expect(result.edges).toHaveLength(1);
    expect(result.stats).toEqual({ nodeCount: 2, edgeCount: 1 });
  });

  it('handles empty inputs', () => {
    const result = buildResult(new Map(), []);
    expect(result.stats).toEqual({ nodeCount: 0, edgeCount: 0 });
  });
});