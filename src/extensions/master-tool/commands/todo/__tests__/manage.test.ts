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
