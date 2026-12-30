import { describe, it, expect, vi, beforeEach } from 'vitest';

const fsMock = vi.hoisted(() => ({
  readFile: vi.fn(),
  writeFile: vi.fn(),
  mkdir: vi.fn(),
  rename: vi.fn(),
}));

vi.mock('fs', () => ({ promises: fsMock }));
vi.mock('../../utils/mutex.js', () => ({
  Mutex: vi.fn(() => ({ lock: vi.fn(async () => vi.fn()) })),
}));

import { TodoState, execute, metadata, schema } from '../manage.ts';

const makeCtx = (cwd: string) => ({ cwd } as any);

describe('todo.manage command', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('TodoState', () => {
    it('adds a task', async () => {
      const state = new TodoState();
      const item = await state.add('Buy milk');
      expect(item.content).toBe('Buy milk');
      expect(item.done).toBe(false);
      expect(item.id).toBe(1);
      expect(state.isDirty).toBe(true);
    });
    it('toggles a task', async () => {
      const state = new TodoState();
      await state.add('Task 1');
      const toggled = await state.toggle(1);
      expect(toggled).toBe(true);
      expect(state.tasks[0].done).toBe(true);
    });
    it('toggle returns false for missing id', async () => {
      const state = new TodoState();
      expect(await state.toggle(99)).toBe(false);
    });
    it('removes a task', async () => {
      const state = new TodoState();
      await state.add('Task 1');
      const removed = await state.remove(1);
      expect(removed).toBe(true);
      expect(state.tasks).toHaveLength(0);
    });
    it('remove returns false for missing id', async () => {
      const state = new TodoState();
      expect(await state.remove(99)).toBe(false);
    });
    it('getSnapshot clones tasks', async () => {
      const state = new TodoState();
      await state.add('Task 1');
      const snap = state.getSnapshot();
      expect(snap.tasks).toHaveLength(1);
      expect(snap.nextId).toBe(2);
    });
    it('subscribe/notifies listeners', () => {
      const state = new TodoState();
      const listener = vi.fn();
      const unsubscribe = state.subscribe(listener);
      state.markDirty();
      expect(listener).toHaveBeenCalled();
      unsubscribe();
      state.markDirty();
      expect(listener).toHaveBeenCalledTimes(1);
    });
  });

  describe('metadata', () => {
    it('has expected fields', () => {
      expect(metadata.name).toBe('todo.manage');
      expect(metadata.category).toBe('productivity');
    });
  });

  describe('execute', () => {
    it('adds a task', async () => {
      const state = new TodoState();
      const result = await execute({ action: 'add', content: 'Buy milk' }, '/tmp', undefined, { commandState: state });
      expect(result.code).toBe(0);
      expect(result.stdout).toContain('Added task');
    });
    it('lists tasks', async () => {
      const state = new TodoState();
      await state.add('Task 1');
      const result = await execute({ action: 'list' }, '/tmp', undefined, { commandState: state });
      expect(result.code).toBe(0);
      expect(result.stdout).toContain('Task 1');
    });
    it('toggles a task', async () => {
      const state = new TodoState();
      await state.add('Task 1');
      const result = await execute({ action: 'toggle', id: 1 }, '/tmp', undefined, { commandState: state });
      expect(result.code).toBe(0);
      expect(result.stdout).toContain('Toggled');
    });
    it('removes a task', async () => {
      const state = new TodoState();
      await state.add('Task 1');
      const result = await execute({ action: 'remove', id: 1 }, '/tmp', undefined, { commandState: state });
      expect(result.code).toBe(0);
      expect(result.stdout).toContain('Removed');
    });
    it('returns state_missing when no state', async () => {
      const result = await execute({ action: 'add', content: 'x' }, '/tmp', undefined, undefined);
      expect(result.code).toBe(1);
      expect(result.stderr).toContain('State not initialized');
    });
    it('add without content returns validation error', async () => {
      const state = new TodoState();
      const result = await execute({ action: 'add' }, '/tmp', undefined, { commandState: state });
      expect(result.code).toBe(1);
      expect(result.stderr).toContain('content required');
    });
  });
});

// ---------------------------------------------------------------------------
// Branch-complete additions: load/save persistence, execute error paths,
// handleList edges, and the renderResult switch (content-asserted via
// Text.render — the info.test.ts pattern only asserts toBeDefined, which is
// Test Theater; these assert the rendered strings).
// ---------------------------------------------------------------------------

import { renderResult } from '../manage.ts';
import { join } from 'path';

/**
 * Theme mock: fg() results must (a) concatenate as strings, (b) support
 * .bold() chaining (renderList), and (c) survive being passed DIRECTLY to
 * new Text() (renderDefault/error banner pass the fg result unwrapped) —
 * so a plain object fails Text.render's this.text.trim(). A String object
 * with a bold method satisfies all three.
 */
function makeTheme() {
  const fg = (_key: string, s: string): String & { bold: () => string } => {
    const out = new String(s) as String & { bold: () => string };
    out.bold = () => s;
    return out;
  };
  // Theme#bold exists on the real contract (Cycle 88): renderList styles its
  // header via theme.fg(color, theme.bold(text)) — the mock must provide it.
  return { fg, bold: (s: string) => `\x1b[1m${s}\x1b[22m` } as any;
}

// Text.render pads each line to the requested width — trimEnd keeps exact
// assertions meaningful; toContain assertions are padding-insensitive anyway.
const rendered = (text: { render: (w: number) => string[] }) => text.render(100).join('\n').trimEnd();

describe('TodoState.load', () => {
  beforeEach(() => vi.clearAllMocks());

  it('restores tasks from a valid file and marks clean', async () => {
    const path = join('/proj', '.piclaw', 'commands', 'todo.manage.json');
    fsMock.readFile.mockResolvedValue(JSON.stringify({
      tasks: [{ id: 5, content: 'x', done: true, createdAt: 123 }],
      nextId: 6,
    }));
    const state = new TodoState();

    expect(await state.load(makeCtx('/proj'))).toBe(true);
    expect(fsMock.readFile).toHaveBeenCalledWith(path, 'utf-8');
    expect(state.tasks).toHaveLength(1);
    expect(state.getSnapshot().nextId).toBe(6);
    expect(state.isDirty).toBe(false);
  });

  it('falls back to empty tasks / nextId 1 for a bare object (?? arms)', async () => {
    fsMock.readFile.mockResolvedValue('{}');
    const state = new TodoState();

    expect(await state.load(makeCtx('/proj'))).toBe(true);
    expect(state.tasks).toEqual([]);
    expect(state.getSnapshot().nextId).toBe(1);
  });

  it('stamps createdAt on restored tasks missing it (?? Date.now() arm)', async () => {
    fsMock.readFile.mockResolvedValue(JSON.stringify({ tasks: [{ id: 1, content: 'a', done: false }] }));
    const state = new TodoState();

    await state.load(makeCtx('/proj'));

    expect(typeof state.tasks[0].createdAt).toBe('number');
  });

  it('returns false and resets to fresh state when the file is missing', async () => {
    fsMock.readFile.mockRejectedValue(new Error('ENOENT'));
    const state = new TodoState();
    await state.add('pre-existing');

    expect(await state.load(makeCtx('/proj'))).toBe(false);
    expect(state.tasks).toEqual([]);
    expect(state.isDirty).toBe(false);
  });

  it('returns false and resets when the file is corrupt JSON', async () => {
    fsMock.readFile.mockResolvedValue('{not json');
    const state = new TodoState();

    expect(await state.load(makeCtx('/proj'))).toBe(false);
    expect(state.tasks).toEqual([]);
  });
});

describe('TodoState.save', () => {
  beforeEach(() => vi.clearAllMocks());

  it('skips all filesystem work when clean (early-return arm)', async () => {
    const state = new TodoState();

    await state.save(makeCtx('/proj'));

    expect(fsMock.mkdir).not.toHaveBeenCalled();
    expect(fsMock.writeFile).not.toHaveBeenCalled();
    expect(fsMock.rename).not.toHaveBeenCalled();
  });

  it('writes atomically (mkdir → temp write → rename) and marks clean when dirty', async () => {
    const state = new TodoState();
    await state.add('Buy milk');
    const filePath = join('/proj', '.piclaw', 'commands', 'todo.manage.json');

    await state.save(makeCtx('/proj'));

    expect(fsMock.mkdir).toHaveBeenCalledWith(join('/proj', '.piclaw', 'commands'), { recursive: true });
    const [tempPath, payload] = fsMock.writeFile.mock.calls[0];
    expect(tempPath).toMatch(/^.*\.tmp\.\d+\.\d+\.json$/);
    expect(JSON.parse(payload)).toMatchObject({ tasks: [{ content: 'Buy milk', done: false }], nextId: 2 });
    expect(fsMock.rename).toHaveBeenCalledWith(tempPath, filePath);
    expect(state.isDirty).toBe(false);
  });
});

describe('execute — error paths and action edges', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns the cancelled result for an aborted signal', async () => {
    const state = new TodoState();
    const ac = new AbortController();
    ac.abort();

    const result = await execute({ action: 'list' }, '/tmp', ac.signal, { commandState: state });

    expect(result).toMatchObject({ code: 1, stderr: 'Operation cancelled', data: { error: 'cancelled' } });
  });

  it('reports unknown actions (switch default arm)', async () => {
    const state = new TodoState();
    const result = await execute({ action: 'bogus' as never }, '/tmp', undefined, { commandState: state });
    expect(result.code).toBe(1);
    expect(result.stderr).toContain('Unknown action: bogus');
    expect(result.data).toMatchObject({ error: 'unknown_action' });
  });

  it('validates toggle/remove id presence', async () => {
    const state = new TodoState();
    const toggleNoId = await execute({ action: 'toggle' }, '/tmp', undefined, { commandState: state });
    const removeNoId = await execute({ action: 'remove' }, '/tmp', undefined, { commandState: state });
    expect(toggleNoId.stderr).toContain('id required for toggle action');
    expect(removeNoId.stderr).toContain('id required for remove action');
  });

  it('reports not_found for toggle/remove of unknown ids', async () => {
    const state = new TodoState();
    const toggle = await execute({ action: 'toggle', id: 99 }, '/tmp', undefined, { commandState: state });
    const remove = await execute({ action: 'remove', id: 99 }, '/tmp', undefined, { commandState: state });
    expect(toggle).toMatchObject({ code: 1, data: { error: 'not_found' } });
    expect(toggle.stderr).toContain('Task #99 not found');
    expect(remove.stderr).toContain('Task #99 not found');
  });

  it('toggle output reflects the new state (done and pending arms)', async () => {
    const state = new TodoState();
    await state.add('Task 1');
    const on = await execute({ action: 'toggle', id: 1 }, '/tmp', undefined, { commandState: state });
    const off = await execute({ action: 'toggle', id: 1 }, '/tmp', undefined, { commandState: state });
    expect(on.stdout).toContain('done');
    expect(off.stdout).toContain('pending');
  });

  it('wraps a thrown Error from the action layer', async () => {
    const state = new TodoState();
    vi.spyOn(state, 'add').mockRejectedValue(new Error('db down'));

    const result = await execute({ action: 'add', content: 'x' }, '/tmp', undefined, { commandState: state });

    expect(result).toMatchObject({ code: 1, stderr: 'Error: db down', data: { error: 'db down' } });
  });

  it('stringifies a non-Error throw (catch arm)', async () => {
    const state = new TodoState();
    vi.spyOn(state, 'add').mockRejectedValue('str-fail');

    const result = await execute({ action: 'add', content: 'x' }, '/tmp', undefined, { commandState: state });

    expect(result.stderr).toBe('Error: str-fail');
  });

  it('lists an empty state with the add hint (empty-list arm)', async () => {
    const state = new TodoState();
    const result = await execute({ action: 'list' }, '/tmp', undefined, { commandState: state });
    expect(result.stdout).toContain("No tasks. Add one with action='add'.");
  });

  it('REGRESSION: task lines are separated by REAL newlines, not literal backslash-n', async () => {
    // The list body used `'...\\n'` (escaped backslash) while the header used
    // real `\n` — stdout showed literal \n sequences between tasks.
    const state = new TodoState();
    await state.add('hello');
    await state.add('world');

    const result = await execute({ action: 'list' }, '/tmp', undefined, { commandState: state });

    expect(result.stdout).toContain('⏳ [1] hello\n⏳ [2] world');
    expect(result.stdout).not.toContain('\\n');
  });

  it('lists pending and done tasks with their icons (both ternary arms)', async () => {
    const state = new TodoState();
    await state.add('pending one');
    await state.add('done one');
    await state.toggle(2);

    const result = await execute({ action: 'list' }, '/tmp', undefined, { commandState: state });

    expect(result.stdout).toContain('⏳ [1] pending one');
    expect(result.stdout).toContain('✅ [2] done one');
    expect(result.data).toMatchObject({ stats: { total: 2, done: 1, pending: 1 } });
  });
});

describe('renderResult — content-asserted', () => {
  const theme = makeTheme();

  it('renders the error banner for failing results (code !== 0 arm)', () => {
    const text = renderResult({ code: 1, stdout: '', stderr: 'boom', data: undefined }, undefined, theme);
    expect(rendered(text)).toContain('❌ boom');
  });

  it('renders plain stdout when data is absent (!data arm)', () => {
    const text = renderResult({ code: 0, stdout: 'plain output', stderr: '', data: undefined }, undefined, theme);
    expect(rendered(text)).toBe('plain output');
  });

  it('renders the add confirmation', () => {
    const text = renderResult({ code: 0, stdout: '', stderr: '', data: { action: 'add', item: { id: 7, content: 'buy milk', done: false } } }, undefined, theme);
    const out = rendered(text);
    expect(out).toContain('✓ Added todo');
    expect(out).toContain('#7: buy milk');
  });

  it('renders the list with stats and task icons', () => {
    const text = renderResult({
      code: 0, stdout: '', stderr: '',
      data: { action: 'list', tasks: [{ id: 1, content: 'a', done: false }, { id: 2, content: 'b', done: true }], stats: { total: 2, done: 1, pending: 1 } },
    }, undefined, theme);
    const out = rendered(text);
    expect(out).toContain('📝 Todo List');
    expect(out).toContain('Total: 2');
    expect(out).toContain('⏳ [1] a');
    expect(out).toContain('✅ [2] b');
  });

  it('renders the list overflow hint beyond MAX_RECENT_TASKS', () => {
    const tasks = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, content: `t${i + 1}`, done: false }));
    const text = renderResult({
      code: 0, stdout: '', stderr: '',
      data: { action: 'list', tasks, stats: { total: 12, done: 0, pending: 12 } },
    }, undefined, theme);
    const out = rendered(text);
    expect(out).toContain('... and 2 more');
    expect(out).toContain('[12] t12'); // most recent kept
    expect(out).not.toContain('[1] t1'); // oldest sliced away
  });

  it('renders the empty-list hint', () => {
    const text = renderResult({
      code: 0, stdout: '', stderr: '',
      data: { action: 'list', tasks: [], stats: { total: 0, done: 0, pending: 0 } },
    }, undefined, theme);
    expect(rendered(text)).toContain("No tasks yet. Add one with action='add'.");
  });

  it('styles the list header via Theme#bold — never literal <b> tags (Cycle 88)', () => {
    // Faithful-to-contract mock: fg/bold return primitive ANSI strings. A
    // regression to `fg(...).bold()` would hit String.prototype.bold and emit
    // <b>…</b> — pi-tui does not strip HTML, so the tags would be visible.
    const faithful = {
      fg: (_k: string, s: string) => `\x1b[36m${s}\x1b[39m`,
      bold: (s: string) => `\x1b[1m${s}\x1b[22m`,
    };
    const text = renderResult({
      code: 0, stdout: '', stderr: '',
      data: { action: 'list', tasks: [], stats: { total: 0, done: 0, pending: 0 } },
    }, undefined, faithful as never);
    const out = rendered(text);
    expect(out).not.toContain('<b>');
    expect(out).toContain('\x1b[1m');
    expect(out).toContain('📝 Todo List');
  });

  it('renders toggle DONE with the success color arm', () => {
    const text = renderResult({ code: 0, stdout: '', stderr: '', data: { action: 'toggle', id: 3, done: true } }, undefined, theme);
    const out = rendered(text);
    expect(out).toContain('✓ Toggled task #3');
    expect(out).toContain('Status: DONE');
  });

  it('renders toggle PENDING with the text color arm', () => {
    const text = renderResult({ code: 0, stdout: '', stderr: '', data: { action: 'toggle', id: 4, done: false } }, undefined, theme);
    expect(rendered(text)).toContain('Status: PENDING');
  });

  it('renders the remove confirmation', () => {
    const text = renderResult({ code: 0, stdout: '', stderr: '', data: { action: 'remove', id: 3 } }, undefined, theme);
    expect(rendered(text)).toContain('🗑️  Removed task #3');
  });

  it('falls back to plain stdout for unknown data actions (default arm)', () => {
    const text = renderResult({ code: 0, stdout: 'fallback text', stderr: '', data: { action: 'mystery' } }, undefined, theme);
    expect(rendered(text)).toBe('fallback text');
  });
});

// [NOT TESTABLE: handleToggle's `!taskAfter` re-check arm — state.toggle()
// returns true only after mutating an existing task, so the follow-up find
// cannot miss it. Defensive re-validation, unreachable through execute().]
