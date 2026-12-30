/**
 * MultiSessionManager — delegation surface suite.
 *
 * manager.test.ts pins the lifecycle core (create/switch/dispose/tags/
 * diagnostics). This file covers the delegation-heavy regions the per-file
 * coverage scan flagged: model/thinking/messaging option mapping, the
 * extended session operations (fork/navigateTree/switchSessionExtended/
 * newSessionExtended option shims), getSessionHeader, and the constructor's
 * nullish sessionFile arm.
 *
 * Includes the REGRESSION test for the navigateTree fallback bug fixed
 * 2026-12-30: the catch path used to pass `entry.sessionFile` (a file path)
 * to `switchTo()`, which resolves by generated session ID — every known-target
 * fallback rejected with "Session not found: <path>" instead of degrading.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MultiSessionManager } from '../manager.js';
import type { AgentSessionRuntime } from '@earendil-works/pi-coding-agent';

/** Runtime stub: `session` is held BY REFERENCE so newSession's file updates are visible. */
function createRuntime(overrides: Record<string, unknown> = {}) {
  const state: Record<string, unknown> = { sessionFile: '/sessions/root.jsonl' };
  let n = 0;
  return {
    session: state,
    newSession: vi.fn(async () => { n += 1; state.sessionFile = `/sessions/child-${n}.jsonl`; return {}; }),
    switchSession: vi.fn(async () => {}),
    dispose: vi.fn(async () => {}),
    fork: vi.fn(async () => ({ cancelled: false })),
    cwd: '/proj',
    ...overrides,
  } as unknown as AgentSessionRuntime;
}

/** Give the stub session the methods the delegation surface under test needs. */
function withSessionMethods(runtime: ReturnType<typeof createRuntime>, methods: Record<string, unknown>) {
  Object.assign((runtime as unknown as { session: Record<string, unknown> }).session, methods);
  return runtime;
}

function build(options: Record<string, unknown> = {}, runtime = createRuntime()) {
  return { mgr: new MultiSessionManager(runtime, options as never), runtime };
}

describe('constructor — nullish sessionFile', () => {
  it('registers the root with an empty path when sessionFile is undefined', () => {
    // `sessionFile ?? ''` — the nullish arm (undefined), distinct from the
    // empty-string arm already pinned in manager.test.ts.
    const runtime = {
      session: { sessionFile: undefined },
      newSession: vi.fn(), switchSession: vi.fn(), dispose: vi.fn(), cwd: '/proj',
    } as unknown as AgentSessionRuntime;
    const mgr = new MultiSessionManager(runtime);
    expect(mgr.getRoot()?.filePath).toBe('');
  });
});

describe('navigateTree — regression + branches', () => {
  /** ctx whose navigateTree always fails, forcing the fallback path. */
  function failingCtxRuntime() {
    return withSessionMethods(createRuntime(), {
      createReplacedSessionContext: vi.fn(() => ({
        navigateTree: vi.fn(async () => { throw new Error('ctx broke'); }),
      })),
    });
  }

  it('REGRESSION: falls back to switching to a known child session instead of rejecting', async () => {
    const { mgr, runtime } = build({}, failingCtxRuntime());
    const child = await mgr.createChild({ name: 'c1' });
    await mgr.switchToParent(); // move OFF the child so the fallback has work to do
    (runtime as unknown as { switchSession: ReturnType<typeof vi.fn> }).switchSession.mockClear();

    const result = await mgr.navigateTree(child.id);

    expect(result).toEqual({ cancelled: false });
    expect(mgr.getActive()?.id).toBe(child.id);
    expect((runtime as unknown as { switchSession: ReturnType<typeof vi.fn> }).switchSession)
      .toHaveBeenCalledWith('/sessions/child-1.jsonl');
  });

  it('REGRESSION: matches the target by file path too (second arm of the entry lookup)', async () => {
    const { mgr } = build({}, failingCtxRuntime());
    const child = await mgr.createChild({ name: 'c1' });
    await mgr.switchToParent();

    const result = await mgr.navigateTree('/sessions/child-1.jsonl');

    expect(result).toEqual({ cancelled: false });
    expect(mgr.getActive()?.id).toBe(child.id);
  });

  it('treats an already-active target as success, not an error', async () => {
    const { mgr } = build({}, failingCtxRuntime());
    const child = await mgr.createChild({ name: 'c1' }); // child is active right after creation

    const result = await mgr.navigateTree(child.id);

    expect(result).toEqual({ cancelled: false });
    expect(mgr.getActive()?.id).toBe(child.id);
  });

  it('degrades gracefully for an unknown target (no switch, no throw)', async () => {
    const { mgr, runtime } = build({}, failingCtxRuntime());

    const result = await mgr.navigateTree('ghost');

    expect(result).toEqual({ cancelled: false });
    expect((runtime as unknown as { switchSession: ReturnType<typeof vi.fn> }).switchSession).not.toHaveBeenCalled();
  });

  it('delegates to the replaced context on the happy path', async () => {
    const navigateTree = vi.fn(async () => ({ cancelled: true }));
    const { mgr } = build({}, withSessionMethods(createRuntime(), {
      createReplacedSessionContext: vi.fn(() => ({ navigateTree })),
    }));

    const result = await mgr.navigateTree('target-1', { summarize: true });

    expect(navigateTree).toHaveBeenCalledWith('target-1', { summarize: true });
    expect(result).toEqual({ cancelled: true });
  });

  it('passes an empty options object when called without one (default-arg arm)', async () => {
    const navigateTree = vi.fn(async () => ({ cancelled: false }));
    const { mgr } = build({}, withSessionMethods(createRuntime(), {
      createReplacedSessionContext: vi.fn(() => ({ navigateTree })),
    }));

    await mgr.navigateTree('target-1');

    expect(navigateTree).toHaveBeenCalledWith('target-1', {});
  });
});

describe('fork — option shims', () => {
  it('forwards an empty options object when called without one', async () => {
    const { mgr, runtime } = build();
    const result = await mgr.fork('entry-1');
    expect(runtime.fork).toHaveBeenCalledWith('entry-1', {});
    expect(result).toEqual({ cancelled: false });
  });

  it('maps position and withSession into the runtime call', async () => {
    const { mgr, runtime } = build();
    await mgr.fork('entry-1', { position: 'before', withSession: true });
    const [, opts] = (runtime.fork as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(opts.position).toBe('before');
    expect(typeof opts.withSession).toBe('function');
  });

  it('omits position when undefined but keeps withSession', async () => {
    const { mgr, runtime } = build();
    await mgr.fork('entry-1', { withSession: true });
    const [, opts] = (runtime.fork as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(opts).not.toHaveProperty('position');
    expect(typeof opts.withSession).toBe('function');
  });
});

describe('switchSessionExtended / newSessionExtended — option shims', () => {
  it('switchSessionExtended forwards an empty options object by default', async () => {
    const { mgr, runtime } = build();
    await mgr.switchSessionExtended('/sessions/x.jsonl');
    expect(runtime.switchSession).toHaveBeenCalledWith('/sessions/x.jsonl', {});
  });

  it('switchSessionExtended maps cwdOverride and withSession', async () => {
    const { mgr, runtime } = build();
    await mgr.switchSessionExtended('/p', { cwdOverride: '/elsewhere', withSession: true });
    const [, opts] = (runtime.switchSession as ReturnType<typeof vi.fn>).mock.calls.at(-1)!;
    expect(opts.cwdOverride).toBe('/elsewhere');
    expect(typeof opts.withSession).toBe('function');
  });

  it('newSessionExtended forwards an empty options object by default', async () => {
    const { mgr, runtime } = build();
    await mgr.newSessionExtended();
    expect(runtime.newSession).toHaveBeenCalledWith({});
  });

  it('newSessionExtended maps parentSession, setup and withSession', async () => {
    const { mgr, runtime } = build();
    await mgr.newSessionExtended({ parentSession: '/p/parent.jsonl', setup: true, withSession: true });
    const [opts] = (runtime.newSession as ReturnType<typeof vi.fn>).mock.calls.at(-1)!;
    expect(opts.parentSession).toBe('/p/parent.jsonl');
    expect(typeof opts.setup).toBe('function');
    expect(typeof opts.withSession).toBe('function');
  });
});

describe('model management', () => {
  it('sessionSetModel picks the model by id and passes no persist flag by default', async () => {
    const setModel = vi.fn(async () => ({}));
    const { mgr } = build({}, withSessionMethods(createRuntime(), {
      getAllTools: () => [{ id: 'a' }, { id: 'b' }],
      setModel,
    }));

    await mgr.sessionSetModel('b');

    expect(setModel).toHaveBeenCalledWith({ id: 'b' }, undefined);
  });

  it('sessionSetModel falls back to the first model when the id does not match', async () => {
    const setModel = vi.fn(async () => ({}));
    const { mgr } = build({}, withSessionMethods(createRuntime(), {
      getAllTools: () => [{ id: 'a' }, { id: 'b' }],
      setModel,
    }));

    await mgr.sessionSetModel('nope');

    expect(setModel).toHaveBeenCalledWith({ id: 'a' }, undefined);
  });

  it('sessionSetModel throws when there are no models at all', async () => {
    const { mgr } = build({}, withSessionMethods(createRuntime(), { getAllTools: () => [] }));
    await expect(mgr.sessionSetModel('x')).rejects.toThrow('Model x not found');
  });

  it('sessionSetModel maps persist=true into the options object', async () => {
    const setModel = vi.fn(async () => ({}));
    const { mgr } = build({}, withSessionMethods(createRuntime(), {
      getAllTools: () => [{ id: 'a' }],
      setModel,
    }));

    await mgr.sessionSetModel('a', true);

    expect(setModel).toHaveBeenCalledWith({ id: 'a' }, { persist: true });
  });

  it('sessionCycleModel defaults to forward and maps the result', async () => {
    const cycleModel = vi.fn(async () => ({ model: { id: 'm1' }, isScoped: true }));
    const { mgr } = build({}, withSessionMethods(createRuntime(), { cycleModel }));

    const result = await mgr.sessionCycleModel();

    expect(cycleModel).toHaveBeenCalledWith('forward');
    expect(result).toEqual({ model: 'm1', modelId: 'm1', isScoped: true });
  });

  it('sessionCycleModel returns undefined when the runtime cycles nothing', async () => {
    const { mgr } = build({}, withSessionMethods(createRuntime(), { cycleModel: vi.fn(async () => null) }));
    await expect(mgr.sessionCycleModel('backward')).resolves.toBeUndefined();
  });
});

describe('thinking / messaging / export option mapping', () => {
  it('sessionSetThinkingLevel passes undefined without persist and {persist:true} with it', () => {
    const setThinkingLevel = vi.fn();
    const { mgr } = build({}, withSessionMethods(createRuntime(), { setThinkingLevel }));

    mgr.sessionSetThinkingLevel('high');
    mgr.sessionSetThinkingLevel('low', true);

    expect(setThinkingLevel).toHaveBeenNthCalledWith(1, 'high', undefined);
    expect(setThinkingLevel).toHaveBeenNthCalledWith(2, 'low', { persist: true });
  });

  it('sessionSendUserMessage forwards deliverAs only when given', async () => {
    const sendUserMessage = vi.fn(async () => {});
    const { mgr } = build({}, withSessionMethods(createRuntime(), { sendUserMessage }));

    await mgr.sessionSendUserMessage('hi');
    await mgr.sessionSendUserMessage('hi', 'steer');

    expect(sendUserMessage).toHaveBeenNthCalledWith(1, 'hi', undefined);
    expect(sendUserMessage).toHaveBeenNthCalledWith(2, 'hi', { deliverAs: 'steer' });
  });

  it('sessionExportHtml forwards themeName only when given', async () => {
    const exportToHtml = vi.fn(async () => '<html/>');
    const { mgr } = build({}, withSessionMethods(createRuntime(), { exportToHtml }));

    await mgr.sessionExportHtml('/out.html');
    await mgr.sessionExportHtml('/out.html', 'dark');

    expect(exportToHtml).toHaveBeenNthCalledWith(1, '/out.html', undefined);
    expect(exportToHtml).toHaveBeenNthCalledWith(2, '/out.html', { themeName: 'dark' });
  });
});

describe('getSessionHeader / getLeafEntry', () => {
  it('builds a header from the root session while the registry has roots', () => {
    const { mgr } = build();
    const header = mgr.getSessionHeader();
    expect(header).toMatchObject({ type: 'header', id: mgr.getRoot()!.id, cwd: '/proj' });
    expect(header?.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('returns null when the registry has no roots (after a runtime dispose)', async () => {
    const { mgr } = build();
    await mgr.dispose(mgr.getRoot()!.id, true); // clears the registry
    expect(mgr.getSessionHeader()).toBeNull();
  });

  it('REGRESSION: dispose(root, true) works on a fresh manager (root active, no children)', async () => {
    // deactivateIfNeeded used to "switch to parent" for the active target —
    // for the root that means switching to itself, which threw
    // 'Already active on session' even though disposeRuntime=true is exactly
    // the sanctioned way to dispose the root.
    const { mgr, runtime } = build();
    expect(mgr.getActive()?.id).toBe(mgr.getRoot()!.id); // root is active

    await mgr.dispose(mgr.getRoot()!.id, true);

    expect(runtime.dispose).toHaveBeenCalledTimes(1);
    expect(mgr.list({ includeDisposed: true })).toHaveLength(0);
  });

  it('getLeafEntry coerces a missing active session to null', () => {
    const { mgr } = build();
    vi.spyOn(mgr.getRegistry(), 'getActive').mockReturnValue(undefined as never);
    expect(mgr.getLeafEntry()).toBeNull();
  });
});