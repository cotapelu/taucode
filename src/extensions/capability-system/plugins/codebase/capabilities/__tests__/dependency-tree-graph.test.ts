/**
 * dependency-tree-graph.ts — branch-complete suite.
 *
 * Pure graph algorithms (cycle DFS, dedup, BFS reachability, filtering) —
 * no mocks. The MAX_CYCLES cap (100) is exercised with a 101-disjoint-cycle
 * fixture; the `!toNode` and `start === -1` arms are proven unreachable and
 * documented at the bottom.
 */
import { describe, it, expect } from 'vitest';

import {
  createNodes, resolveImports, buildEdgesArray, detectCycles, deduplicateCycles,
  bfs, computeReachable, filterNodes, filterEdges, filterCycles, toReportNode, buildGraph,
  type NodeInfo,
} from '../dependency-tree-graph.ts';
import type { FileModuleInfo } from '../dependency-tree-core.js';

const node = (id: string, imports: Record<string, string[]> = {}, exports: string[] = []): NodeInfo => ({
  id,
  file: id,
  exports: new Set(exports),
  imports: new Map(Object.entries(imports)),
  incoming: new Set(),
});

const mapOf = (...nodes: NodeInfo[]): Map<string, NodeInfo> =>
  new Map(nodes.map((n) => [n.id, n]));

const file = (f: string, exports: string[], imports: Record<string, string[]>): FileModuleInfo => ({
  file: f,
  exports,
  imports: new Map(Object.entries(imports)),
});

describe('createNodes', () => {
  it('builds one node per file info with exports copied into a Set', () => {
    const nodes = createNodes([file('/a.ts', ['x', 'y'], {})]);
    expect(nodes.get('/a.ts')).toMatchObject({ id: '/a.ts', file: '/a.ts' });
    expect(Array.from(nodes.get('/a.ts')!.exports)).toEqual(['x', 'y']);
    expect(nodes.get('/a.ts')!.incoming.size).toBe(0);
  });
});

describe('resolveImports', () => {
  const allFiles = new Set(['/dir/a.ts', '/dir/b.ts', '/dir/missing-twin.ts']);

  it('links a resolvable relative import and records incoming', () => {
    const nodes = mapOf(node('/dir/a.ts', {}, ['x']), node('/dir/b.ts'));
    resolveImports(nodes, [file('/dir/a.ts', ['x'], { './b': ['sym'] })], allFiles);

    expect(Array.from(nodes.get('/dir/a.ts')!.imports.keys())).toContain('/dir/b.ts');
    expect(nodes.get('/dir/b.ts')!.incoming.has('/dir/a.ts')).toBe(true);
  });

  it('skips a file whose node is absent from the map (early return)', () => {
    const nodes = new Map<string, NodeInfo>(); // empty — fromNode missing
    expect(() => resolveImports(nodes, [file('/ghost.ts', [], { './b': [] })], allFiles)).not.toThrow();
    expect(nodes.size).toBe(0);
  });

  it('ignores a relative specifier that resolves to nothing', () => {
    const nodes = mapOf(node('/dir/a.ts'));
    resolveImports(nodes, [file('/dir/a.ts', [], { './nowhere': ['s'] })], allFiles);
    expect(nodes.get('/dir/a.ts')!.imports.size).toBe(0);
  });

  it('ignores a resolved target that is not a node in the graph', () => {
    // '/dir/b.ts' resolves (it is in allFiles) but has no node → nodes.has fails.
    const nodes = mapOf(node('/dir/a.ts'));
    resolveImports(nodes, [file('/dir/a.ts', [], { './b': ['s'] })], allFiles);
    expect(nodes.get('/dir/a.ts')!.imports.size).toBe(0);
  });

  it('skips non-relative specifiers entirely', () => {
    const nodes = mapOf(node('/dir/a.ts'), node('/dir/b.ts'));
    resolveImports(nodes, [file('/dir/a.ts', [], { 'lodash': ['debounce'] })], allFiles);
    expect(nodes.get('/dir/a.ts')!.imports.size).toBe(0);
  });
});

describe('buildEdgesArray', () => {
  it('flattens every import map entry into an edge', () => {
    const nodes = mapOf(node('/a', { '/b': ['x'], '/c': [] }));
    expect(buildEdgesArray(nodes)).toEqual([
      { from: '/a', to: '/b', symbols: ['x'] },
      { from: '/a', to: '/c', symbols: [] },
    ]);
  });
});

describe('detectCycles', () => {
  it('records a simple two-node cycle', () => {
    const nodes = mapOf(node('/a', { '/b': [] }), node('/b', { '/a': [] }));
    const cycles = detectCycles(nodes);
    expect(cycles).toHaveLength(1);
    expect(cycles[0]).toEqual(['/a', '/b', '/a']);
  });

  it('records a self-cycle', () => {
    const nodes = mapOf(node('/a', { '/a': [] }));
    expect(detectCycles(nodes)).toEqual([['/a', '/a']]);
  });

  it('returns no cycles for a DAG', () => {
    const nodes = mapOf(node('/a', { '/b': [] }), node('/b', { '/c': [] }), node('/c'));
    expect(detectCycles(nodes)).toEqual([]);
  });

  it('does not record a cycle for a cross edge to an already-completed node', () => {
    // a→b→d, a→c→d: d is visited and POPPED via b before c explores it —
    // a visited-but-not-on-stack target must NOT be recorded as a cycle
    // (the else-if false arm).
    const nodes = mapOf(
      node('/a', { '/b': [], '/c': [] }),
      node('/b', { '/d': [] }),
      node('/c', { '/d': [] }),
      node('/d'),
    );
    expect(detectCycles(nodes)).toEqual([]);
  });

  it('does not re-report a cycle from the other direction (single recording)', () => {
    // a→b→a and b→a: the back edge is recorded once per distinct traversal;
    // whichever start the map iterates first pins the reported rotation.
    const nodes = mapOf(node('/a', { '/b': [] }), node('/b', { '/a': [] }));
    const cycles = detectCycles(nodes);
    expect(cycles).toHaveLength(1);
  });

  it('caps at MAX_CYCLES (100): loop-head break AND mid-explore break', () => {
    const nodes = new Map<string, NodeInfo>();
    // 99 disjoint 2-cycles first → 99 recorded.
    for (let i = 0; i < 99; i++) {
      nodes.set(`/a${i}`, node(`/a${i}`, { [`/b${i}`]: [] }));
      nodes.set(`/b${i}`, node(`/b${i}`, { [`/a${i}`]: [] }));
    }
    // Hub explored AFTER the 99: its first import (/p→/m→/p) closes cycle
    // #100, so the loop's mid-explore cap check skips /q (exploreImports
    // break arm); the outer loop then breaks at /n (loop-head break arm).
    nodes.set('/hub', node('/hub', { '/p': [], '/q': [] }));
    nodes.set('/m', node('/m', { '/p': [] }));
    nodes.set('/p', node('/p', { '/m': [] }));
    nodes.set('/n', node('/n', { '/q': [] }));
    nodes.set('/q', node('/q', { '/n': [] }));

    const cycles = detectCycles(nodes);
    expect(cycles).toHaveLength(100); // capped — #101 never recorded
  });

  it('survives an import pointing at a node absent from the map', () => {
    const nodes = mapOf(node('/a', { '/ghost': [] })); // /ghost has no node
    expect(() => detectCycles(nodes)).not.toThrow();
    expect(detectCycles(nodes)).toEqual([]);
  });
});

describe('deduplicateCycles', () => {
  it('collapses rotations of the same cycle, keeps distinct ones', () => {
    const cycles = [
      ['/a', '/b', '/a'],
      ['/b', '/a', '/b'], // rotation of the same 2-cycle → same sorted key
      ['/c', '/d', '/c'], // distinct cycle
    ];
    expect(deduplicateCycles(cycles)).toEqual([['/a', '/b', '/a'], ['/c', '/d', '/c']]);
  });

  it('keeps the first representative of a duplicate group', () => {
    const result = deduplicateCycles([['/x', '/y', '/x'], ['/y', '/x', '/y']]);
    expect(result).toEqual([['/x', '/y', '/x']]);
  });
});

describe('bfs', () => {
  it('walks the import graph transitively from the start set', () => {
    const nodes = mapOf(node('/a', { '/b': [] }), node('/b', { '/c': [] }), node('/c'));
    expect(Array.from(bfs(new Set(['/a']), nodes)).sort()).toEqual(['/a', '/b', '/c']);
  });

  it('skips a falsy (empty-string) queue entry', () => {
    const nodes = mapOf(node('/a'));
    const result = bfs(new Set(['', '/a']), nodes);
    expect(result.has('/a')).toBe(true);
  });

  it('includes a start node absent from the graph but explores nothing from it', () => {
    const nodes = mapOf(node('/a'));
    const result = bfs(new Set(['/ghost']), nodes);
    expect(result).toEqual(new Set(['/ghost']));
  });

  it('visits a shared target once (diamond)', () => {
    const nodes = mapOf(node('/a', { '/c': [] }), node('/b', { '/c': [] }), node('/c', { '/d': [] }), node('/d'));
    const result = bfs(new Set(['/a', '/b']), nodes);
    expect(Array.from(result).sort()).toEqual(['/a', '/b', '/c', '/d']);
  });
});

describe('computeReachable', () => {
  const nodes = mapOf(node('/a', { '/b': [] }), node('/b'), node('/c'));

  it('returns every node when no entry points are given', () => {
    expect(Array.from(computeReachable(nodes)).sort()).toEqual(['/a', '/b', '/c']);
  });

  it('treats an empty entry-point list as "no entry points"', () => {
    expect(Array.from(computeReachable(nodes, [])).sort()).toEqual(['/a', '/b', '/c']);
  });

  it('filters out entry points that are not nodes, then walks', () => {
    const result = computeReachable(nodes, ['/ghost', '/a']);
    expect(Array.from(result).sort()).toEqual(['/a', '/b']);
  });
});

describe('filterNodes / filterEdges / filterCycles / toReportNode', () => {
  const nodes = mapOf(node('/a', { '/b': ['s'] }, ['x']), node('/b'), node('/orphan'));
  const reachable = new Set(['/a', '/b']);

  it('filterNodes keeps only reachable ids', () => {
    expect(Array.from(filterNodes(nodes, reachable).keys())).toEqual(['/a', '/b']);
  });

  it('filterEdges keeps only edges with both ends reachable', () => {
    const edges = [
      { from: '/a', to: '/b', symbols: ['s'] },
      { from: '/orphan', to: '/a', symbols: [] },
      { from: '/a', to: '/gone', symbols: [] },
    ];
    expect(filterEdges(edges, reachable)).toEqual([{ from: '/a', to: '/b', symbols: ['s'] }]);
  });

  it('filterCycles keeps cycles whose members are all reachable', () => {
    const cycles = [['/a', '/b', '/a'], ['/orphan', '/orphan'], ['/ghost', '/a', '/ghost']];
    expect(filterCycles(cycles, reachable)).toEqual([['/a', '/b', '/a']]);
  });

  it('toReportNode flattens exports and import targets', () => {
    expect(toReportNode(nodes.get('/a')!)).toEqual({
      id: '/a', file: '/a', exports: ['x'], imports: ['/b'],
    });
  });
});

describe('buildGraph — end to end', () => {
  it('reports filtered nodes/edges/cycles and summary counts', () => {
    const fileInfos = [
      file('/dir/a.ts', ['x'], { './b': ['s'] }),
      file('/dir/b.ts', [], { './a': [] }),          // cycle a↔b
      file('/dir/c.ts', [], {}),                       // unreachable island
    ];
    const allFiles = new Set(['/dir/a.ts', '/dir/b.ts', '/dir/c.ts']);

    const result = buildGraph(fileInfos, allFiles, ['/dir/a.ts']);

    expect(result.nodes.map((n) => n.id).sort()).toEqual(['/dir/a.ts', '/dir/b.ts']);
    expect(result.edges).toHaveLength(2);
    expect(result.cycles).toHaveLength(1);
    expect(result.summary).toEqual({ totalFiles: 2, totalEdges: 2, cycleCount: 1 });
  });

  it('without entry points, every file is reachable (island included)', () => {
    const fileInfos = [file('/dir/a.ts', [], {}), file('/dir/c.ts', [], {})];
    const result = buildGraph(fileInfos, new Set(['/dir/a.ts', '/dir/c.ts']));
    expect(result.summary.totalFiles).toBe(2);
  });
});

// [NOT TESTABLE — the arms left in dependency-tree-graph.ts, each proven
// unreachable by construction:
//  1. processFileImports' `if (!toNode) continue` (line ~63): the two lines
//     above gate on `nodes.has(targetId)`, so nodes.get(targetId) cannot be
//     undefined when the continue is evaluated.
//  2. recordCycle's `start === -1` return: recordCycle is called only from
//     visitNode's `onStack.has(toId)` branch, and stack/onStack are pushed
//     and popped in lockstep — a node on the stack always has indexOf ≥ 0.
//     The cycle tests above exercise the complementary `start !== -1` path.
//  3. dfsDetectCycle's entry cap check (`cycles.length >= MAX_CYCLES return`):
//     every caller (detectCycles loop head, exploreImports loop) re-checks the
//     cap synchronously immediately before the call, and cycles.length can only
//     change INSIDE the synchronous dfs — so at entry the length always equals
//     the value the caller just verified as < MAX_CYCLES. The two REACHABLE cap
//     arms (loop-head break, mid-explore break) are exercised by the hub
//     fixture; the assertion is on the capped OUTCOME (exactly 100 cycles),
//     which is the contract.]
// [MUTATION-EQUIVALENT survivors (Cycle 87 gate run, measured — documented,
// not "fixed" with theater tests):
//  - comparison@92/@108/@123 (the three MAX_CYCLES checks): the cap is checked
//    at THREE points (detectCycles loop head, dfs entry, exploreImports loop).
//    A single-point `>=`→`>` swap is absorbed by the other two checks — the
//    hub-fixture outcome (exactly 100 cycles) is unchanged, because whichever
//    check is mutated, a remaining check still blocks the 101st cycle. Only a
//    SIMULTANEOUS swap of all three would change behavior, which single-mutant
//    testing cannot express. This is the defense-in-depth pattern working as
//    designed, made visible by mutation testing.
//  - numeric+1@103 (`start === -1` → `start === -2`): recordCycle is only
//    reached when onStack.has(toId), and stack/onStack move in lockstep, so
//    indexOf is always ≥ 0 — the branch is dead, and -1 vs -2 is unobservable.
//    (Same dead-branch proof as the NOT TESTABLE block above.)]
