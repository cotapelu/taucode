/**
 * PluginLoader — branch-complete suite.
 *
 * Pre-analysis:
 * - Export Map: PluginLoader class, createPluginLoader, set/getGlobalLoader,
 *   waitForInitialization, default export.
 * - Seams: REAL tmpdir fixtures (FS is the module's core behaviour — access/
 *   readFile/readdir/dynamic import), REAL capability registry (reset between
 *   tests via the resetCapabilityRegistry seam), fake timers for the debounce/
 *   backoff paths. Private watch internals are driven directly (established
 *   repo pattern) because fs.watch event delivery is not deterministic.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import { join } from 'node:path';

import {
  PluginLoader, createPluginLoader, setGlobalLoader, getGlobalLoader, waitForInitialization,
} from '../plugin-loader.js';
import { getCapabilityRegistry, resetCapabilityRegistry } from '../registry.js';
import { MANIFEST_FILENAME } from '../types.js';

const EXECUTE_OK = `
export async function execute(params, ctx) {
  return { content: [{ type: 'text', text: 'ok' }], details: { foo: 1 } };
}
`;

function manifest(overrides: Record<string, unknown> = {}, capOverrides: Record<string, unknown> = {}) {
  return {
    id: 'good-plugin',
    name: 'Good Plugin',
    description: 'A plugin that loads',
    version: '1.0.0',
    capabilities: [{
      id: 'cap1',
      name: 'Cap One',
      description: 'does a thing',
      execute: 'execute.mjs',
      inputSchema: { type: 'object', properties: {} },
      ...capOverrides,
    }],
    ...overrides,
  };
}

async function makeTmp(): Promise<string> {
  return fs.mkdtemp(join(os.tmpdir(), 'plugloader-'));
}

async function writePlugin(
  root: string, folder: string, man: unknown, files: Record<string, string> = {},
): Promise<string> {
  const pluginPath = join(root, folder);
  await fs.mkdir(pluginPath, { recursive: true });
  await fs.writeFile(join(pluginPath, MANIFEST_FILENAME), typeof man === 'string' ? man : JSON.stringify(man));
  for (const [name, content] of Object.entries(files)) {
    await fs.writeFile(join(pluginPath, name), content);
  }
  return pluginPath;
}

let tmpRoot: string;
let pluginsDir: string;

beforeEach(async () => {
  resetCapabilityRegistry();
  setGlobalLoader(null as never);
  tmpRoot = await makeTmp();
  pluginsDir = join(tmpRoot, 'plugins');
  await fs.mkdir(pluginsDir, { recursive: true });
});

afterEach(async () => {
  setGlobalLoader(null as never);
  resetCapabilityRegistry();
  await fs.rm(tmpRoot, { recursive: true, force: true });
  vi.useRealTimers();
});

/** A loader pointed at the tmp plugins dir, with callback spies. */
function loaderWith(options: Record<string, unknown> = {}) {
  const onPluginLoaded = vi.fn();
  const onPluginUnloaded = vi.fn();
  const loader = new PluginLoader({ pluginsDir, onPluginLoaded, onPluginUnloaded, ...options });
  return { loader, onPluginLoaded, onPluginUnloaded };
}

describe('constructor', () => {
  it('falls back to the built-in plugins dir when none is given (default arm)', async () => {
    const loader = new PluginLoader();
    // The default dir does not exist in this checkout → empty stats, no throw.
    const stats = await loader.loadAll();
    expect(stats).toEqual({ totalPlugins: 0, totalCapabilities: 0, loadTimeMs: 0, errors: [] });
  });

  it('createPluginLoader returns a PluginLoader instance', () => {
    expect(createPluginLoader()).toBeInstanceOf(PluginLoader);
  });

  it('loads a real plugin with NO callbacks configured (noop fallbacks are invoked)', async () => {
    // Every other loading test passes explicit spies; this one exercises the
    // `?? (() => {})` fallbacks being CALLED by registerAndNotify/unloadPlugin.
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const loader = new PluginLoader({ pluginsDir });

    await expect(loader.loadAll()).resolves.toMatchObject({ totalPlugins: 1 });
    loader.unloadAll();
  });
});

describe('loadAll', () => {
  it('returns empty stats when the plugins dir does not exist', async () => {
    const loader = new PluginLoader({ pluginsDir: join(tmpRoot, 'missing') });
    await expect(loader.loadAll()).resolves.toEqual({ totalPlugins: 0, totalCapabilities: 0, loadTimeMs: 0, errors: [] });
  });

  it('loads a real plugin: stats, registry registration, and the loaded callback', async () => {
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const { loader, onPluginLoaded } = loaderWith();

    const stats = await loader.loadAll();

    expect(stats).toMatchObject({ totalPlugins: 1, totalCapabilities: 1, errors: [] });
    expect(getCapabilityRegistry().get('good-plugin.cap1')).toBeDefined();
    expect(onPluginLoaded).toHaveBeenCalledTimes(1);
    expect(onPluginLoaded.mock.calls[0][0].id).toBe('good-plugin');
  });

  it('second loadAll is served from the loaded cache (isLoaded arm)', async () => {
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const { loader } = loaderWith();
    await loader.loadAll();

    const again = await loader.loadAll();
    expect(again).toEqual(loader.getStats());
    expect(loader.getLoadedPlugins()).toHaveLength(1); // not duplicated
  });

  it('concurrent loadAll calls share one in-flight promise', async () => {
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const { loader } = loaderWith();

    const [a, b] = await Promise.all([loader.loadAll(), loader.loadAll()]);

    expect(a.totalPlugins).toBe(1);
    expect(b.totalPlugins).toBe(1);
    expect(loader.getLoadedPlugins()).toHaveLength(1);
  });

  it('drops the cached promise on failure so a retry can succeed', async () => {
    // A FILE where the plugins dir should be: access() passes, readdir() throws.
    const blocker = join(tmpRoot, 'blocker');
    await fs.writeFile(blocker, 'not a dir');
    const loader = new PluginLoader({ pluginsDir: blocker });

    await expect(loader.loadAll()).rejects.toThrow();

    await fs.rm(blocker);
    await fs.mkdir(blocker);
    await writePlugin(blocker, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    await expect(loader.loadAll()).resolves.toMatchObject({ totalPlugins: 1 });
  });

  it('collects per-plugin errors without aborting the rest', async () => {
    await writePlugin(pluginsDir, 'broken-plugin', manifest({ id: 'Broken ID' })); // invalid id format
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const { loader } = loaderWith();

    const stats = await loader.loadAll();

    expect(stats.totalPlugins).toBe(1);
    expect(stats.errors).toHaveLength(1);
    expect(stats.errors[0].pluginId).toBe('broken-plugin');
    expect(stats.errors[0].error).toContain('Invalid plugin ID');
  });
});

describe('waitForLoad', () => {
  it('returns current stats when already loaded', async () => {
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const { loader } = loaderWith();
    await loader.loadAll();

    await expect(loader.waitForLoad()).resolves.toMatchObject({ totalPlugins: 1 });
  });

  it('triggers the load when nothing has loaded yet', async () => {
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const { loader } = loaderWith();

    await expect(loader.waitForLoad()).resolves.toMatchObject({ totalPlugins: 1 });
  });

  it('joins an in-flight load instead of starting a second one', async () => {
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const { loader } = loaderWith();

    // waitForLoad called while loadPromise is set but isLoaded is still false.
    const loading = loader.loadAll();
    const waited = loader.waitForLoad();

    const [loadStats, waitStats] = await Promise.all([loading, waited]);
    expect(waitStats).toEqual(loadStats);
    expect(loader.getLoadedPlugins()).toHaveLength(1);
  });
});

describe('loadPlugin — manifest validation', () => {
  it('throws when the manifest file is missing', async () => {
    await fs.mkdir(join(pluginsDir, 'empty-plugin'), { recursive: true });
    const { loader } = loaderWith();
    await expect(loader.loadPlugin('empty-plugin')).rejects.toThrow(`Missing ${MANIFEST_FILENAME}`);
  });

  it('throws on malformed JSON', async () => {
    await writePlugin(pluginsDir, 'bad-json', '{not json');
    const { loader } = loaderWith();
    await expect(loader.loadPlugin('bad-json')).rejects.toThrow();
  });

  it.each([
    [{ id: '' }, "Missing 'id'"],
    [{ name: '' }, "Missing 'name'"],
    [{ description: '' }, "Missing 'description'"],
    [{ version: '' }, "Missing 'version'"],
    [{ capabilities: undefined }, "Missing 'capabilities'"],
    [{ capabilities: [] }, 'At least one capability required'],
  ])('rejects manifest %j with %s', async (over, expected) => {
    await writePlugin(pluginsDir, 'bad-plugin', manifest(over));
    const { loader } = loaderWith();
    await expect(loader.loadPlugin('bad-plugin')).rejects.toThrow(expected);
  });

  it.each(['BadID', 'has space', '1startsWithDigit'])('rejects invalid plugin id %j', async (id) => {
    await writePlugin(pluginsDir, 'bad-id', manifest({ id }));
    const { loader } = loaderWith();
    await expect(loader.loadPlugin('bad-id')).rejects.toThrow(`Invalid plugin ID: ${id}`);
  });

  it('rejects a capability missing id/execute', async () => {
    await writePlugin(pluginsDir, 'bad-cap', manifest(undefined, { id: '', execute: '' }));
    const { loader } = loaderWith();
    await expect(loader.loadPlugin('bad-cap')).rejects.toThrow('Capability missing id/execute');
  });

  it('rejects an invalid capability id', async () => {
    await writePlugin(pluginsDir, 'bad-cap-id', manifest(undefined, { id: 'BadCap' }));
    const { loader } = loaderWith();
    await expect(loader.loadPlugin('bad-cap-id')).rejects.toThrow('Invalid capability ID: BadCap');
  });

  it('stringifies a non-string capability id before format-checking it', async () => {
    await writePlugin(pluginsDir, 'num-cap-id', manifest(undefined, { id: 42 }));
    const { loader } = loaderWith();
    await expect(loader.loadPlugin('num-cap-id')).rejects.toThrow('Invalid capability ID: 42');
  });
});

describe('loadPlugin — capability modules', () => {
  it('wraps a missing execute export with the capability id', async () => {
    await writePlugin(pluginsDir, 'no-exec', manifest(), { 'execute.mjs': 'export const unrelated = 1;' });
    const { loader } = loaderWith();
    await expect(loader.loadPlugin('no-exec')).rejects.toThrow("Capability 'cap1' failed: Missing execute function");
  });

  it('accepts a default export as the execute function', async () => {
    await writePlugin(pluginsDir, 'default-exec', manifest(), {
      'execute.mjs': 'export default async function () { return { content: [{ type: "text", text: "d" }] }; };',
    });
    const { loader } = loaderWith();
    const plugin = await loader.loadPlugin('default-exec');
    expect(plugin.capabilities[0].execute).toBeTypeOf('function');
  });

  it('attaches renderResult when the renderer module exports it', async () => {
    await writePlugin(pluginsDir, 'with-renderer', manifest(undefined, { renderer: 'renderer.mjs' }), {
      'execute.mjs': EXECUTE_OK,
      'renderer.mjs': 'export function renderResult(result) { return { content: result.content }; };',
    });
    const { loader } = loaderWith();
    const plugin = await loader.loadPlugin('with-renderer');
    expect(plugin.capabilities[0].renderResult).toBeTypeOf('function');
  });

  it('accepts a default-export renderer module', async () => {
    await writePlugin(pluginsDir, 'default-renderer', manifest(undefined, { renderer: 'renderer.mjs' }), {
      'execute.mjs': EXECUTE_OK,
      'renderer.mjs': 'export default function render(r) { return { content: r.content }; };',
    });
    const { loader } = loaderWith();
    const plugin = await loader.loadPlugin('default-renderer');
    expect(plugin.capabilities[0].renderResult).toBeTypeOf('function');
  });

  it('omits renderResult when the declared renderer file does not exist', async () => {
    await writePlugin(pluginsDir, 'missing-renderer', manifest(undefined, { renderer: 'nope.mjs' }), { 'execute.mjs': EXECUTE_OK });
    const { loader } = loaderWith();
    const plugin = await loader.loadPlugin('missing-renderer');
    expect(plugin.capabilities[0].renderResult).toBeUndefined();
  });

  it('omits renderResult when the renderer module throws on import', async () => {
    await writePlugin(pluginsDir, 'throwing-renderer', manifest(undefined, { renderer: 'renderer.mjs' }), {
      'execute.mjs': EXECUTE_OK,
      'renderer.mjs': 'throw new Error("renderer boom");',
    });
    const { loader } = loaderWith();
    const plugin = await loader.loadPlugin('throwing-renderer');
    expect(plugin.capabilities[0].renderResult).toBeUndefined();
  });

  it('builds outputSchema/permissions only when the manifest declares them', async () => {
    await writePlugin(pluginsDir, 'schema-plugin', manifest(undefined, {
      outputSchema: { type: 'object' },
      permissions: ['read'],
      promptGuidelines: ['do the thing'],
    }), { 'execute.mjs': EXECUTE_OK });
    const { loader } = loaderWith();
    const plugin = await loader.loadPlugin('schema-plugin');
    const cap = plugin.capabilities[0];
    expect(cap.outputSchema).toEqual({ type: 'object' });
    expect(cap.permissions).toEqual(['read']);
    expect(Array.isArray(cap.promptGuidelines)).toBe(true);

    await writePlugin(pluginsDir, 'plain-plugin', manifest(undefined, {
      outputSchema: undefined, permissions: undefined, promptGuidelines: undefined,
    }), { 'execute.mjs': EXECUTE_OK });
    const plain = await loader.loadPlugin('plain-plugin');
    expect(plain.capabilities[0]).not.toHaveProperty('outputSchema');
    expect(plain.capabilities[0]).not.toHaveProperty('permissions');
  });
});

describe('capability execute handler', () => {
  async function loadedCapability(folder = 'good-plugin', files: Record<string, string> = { 'execute.mjs': EXECUTE_OK }) {
    // The manifest id must follow the folder, or capabilityId pins to the
    // default 'good-plugin' regardless of the fixture actually loaded.
    await writePlugin(pluginsDir, folder, manifest({ id: folder }), files);
    const { loader } = loaderWith();
    await loader.loadAll();
    return loader.getLoadedPlugins()[0].capabilities[0];
  }

  const CTX = {} as never;

  it('tags object details with the capability id, preserving existing keys', async () => {
    const cap = await loadedCapability();
    const result = await cap.execute('call-1', {}, null, null, CTX);
    expect(result.details).toMatchObject({ foo: 1, capabilityId: 'good-plugin.cap1' });
  });

  it('replaces array details with a bare capabilityId bag', async () => {
    await writePlugin(pluginsDir, 'array-details', manifest({ id: 'array-details' }), {
      'execute.mjs': 'export async function execute() { return { content: [], details: [1, 2] }; };',
    });
    const { loader } = loaderWith();
    await loader.loadAll();
    const cap = loader.getLoadedPlugins()[0].capabilities[0];
    const result = await cap.execute('call-1', {}, null, null, CTX);
    expect(result.details).toEqual({ capabilityId: 'array-details.cap1' });
  });

  it('replaces non-object details with a bare capabilityId bag', async () => {
    await writePlugin(pluginsDir, 'str-details', manifest({ id: 'str-details' }), {
      'execute.mjs': 'export async function execute() { return { content: [], details: "oops" }; };',
    });
    const { loader } = loaderWith();
    await loader.loadAll();
    const cap = loader.getLoadedPlugins()[0].capabilities[0];
    const result = await cap.execute('call-1', {}, null, null, CTX);
    expect(result.details).toEqual({ capabilityId: 'str-details.cap1' });
  });

  it('converts a thrown Error into an isError result (no throw escapes)', async () => {
    const cap = await loadedCapability('fail-plugin', {
      'execute.mjs': 'export async function execute() { throw new Error("boom"); };',
    });
    const result = await cap.execute('call-1', {}, null, null, CTX);
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('❌ fail-plugin.cap1 error: boom');
    expect(result.details).toMatchObject({ error: 'boom', capabilityId: 'fail-plugin.cap1' });
  });

  it('stringifies a non-Error throw', async () => {
    const cap = await loadedCapability('str-fail', {
      'execute.mjs': 'export async function execute() { throw "plain string"; };',
    });
    const result = await cap.execute('call-1', {}, null, null, CTX);
    expect(result.isError).toBe(true);
    expect(result.details.error).toBe('plain string');
  });
});

describe('plugin lifecycle — reload / unload / duplicate load', () => {
  it('reloads in place: registry keeps exactly one registration', async () => {
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const { loader } = loaderWith();
    await loader.loadAll();
    const plugin = loader.getLoadedPlugins()[0];

    await plugin.reload();

    expect(loader.getLoadedPlugins()).toHaveLength(1);
    expect(getCapabilityRegistry().get('good-plugin.cap1')).toBeDefined();
  });

  it('unloads: capability unregistered and the callback fires', async () => {
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const { loader, onPluginUnloaded } = loaderWith();
    await loader.loadAll();

    loader.getLoadedPlugins()[0].unload();

    expect(getCapabilityRegistry().get('good-plugin.cap1')).toBeUndefined();
    expect(onPluginUnloaded).toHaveBeenCalledWith('good-plugin');
  });

  it('double unload is a no-op (unknown-plugin early return)', async () => {
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const { loader } = loaderWith();
    await loader.loadAll();
    const plugin = loader.getLoadedPlugins()[0];

    plugin.unload();
    expect(() => plugin.unload()).not.toThrow();
  });

  it('reloading the same id unloads the previous registration first', async () => {
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const { loader } = loaderWith();
    await loader.loadPlugin('good-plugin');
    await loader.loadPlugin('good-plugin');
    expect(loader.getLoadedPlugins()).toHaveLength(1);
  });

  it('unloadAll clears plugins, registry entries, and is idempotent', async () => {
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const { loader } = loaderWith();
    await loader.loadAll();

    loader.unloadAll();
    loader.unloadAll();

    expect(loader.getLoadedPlugins()).toHaveLength(0);
    expect(getCapabilityRegistry().get('good-plugin.cap1')).toBeUndefined();
  });
});

describe('watch mode internals (driven directly — fs.watch delivery is non-deterministic)', () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  type Privates = any;

  it('handleRootWatchEvent ignores null filename and non-rename events', async () => {
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const { loader } = loaderWith();
    await loader.loadAll();
    const priv = loader as unknown as Privates;

    await priv.handleRootWatchEvent(pluginsDir, 'rename', null);
    await priv.handleRootWatchEvent(pluginsDir, 'change', 'good-plugin');

    expect(priv.newPluginTimers.size).toBe(0);
    expect(loader.getLoadedPlugins()).toHaveLength(1); // still loaded, untouched
  });

  it('handleRootWatchEvent schedules a debounced load for a folder that appeared AFTER load', async () => {
    // REAL timers: the debounce callback chains into real FS + dynamic-import IO
    // that advanceTimersByTimeAsync would not wait for. waitFor gives it a bounded real wait.
    // The folder must NOT exist at load time, otherwise loadAll already loaded it
    // and the watch path would prove nothing.
    const { loader } = loaderWith();
    await loader.loadAll();
    expect(loader.getLoadedPlugins()).toHaveLength(0);
    const priv = loader as unknown as Privates;

    await writePlugin(pluginsDir, 'fresh-plugin', manifest({ id: 'fresh-plugin' }), { 'execute.mjs': EXECUTE_OK });
    await priv.handleRootWatchEvent(pluginsDir, 'rename', 'fresh-plugin');
    expect(priv.newPluginTimers.size).toBe(1);

    await vi.waitFor(() => {
      expect(loader.getLoadedPlugins().map((p: { manifest: { id: string } }) => p.manifest.id)).toContain('fresh-plugin');
    }, { timeout: 5000 });
  });

  it('handleRootWatchEvent unloads a deleted folder (rename + missing path)', async () => {
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const { loader } = loaderWith();
    await loader.loadAll();
    const priv = loader as unknown as Privates;

    await fs.rm(join(pluginsDir, 'good-plugin'), { recursive: true });
    await priv.handleRootWatchEvent(pluginsDir, 'rename', 'good-plugin');

    expect(loader.getLoadedPlugins()).toHaveLength(0);
  });

  it('scheduleNewPluginLoad debounces: a second event clears the first timer', async () => {
    vi.useFakeTimers();
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const { loader } = loaderWith();
    const priv = loader as unknown as Privates;

    priv.scheduleNewPluginLoad('good-plugin');
    priv.scheduleNewPluginLoad('good-plugin');

    expect(priv.newPluginTimers.size).toBe(1);
  });

  it('tryLoadNewPlugin loads immediately when the manifest is present', async () => {
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const { loader } = loaderWith();
    const priv = loader as unknown as Privates;
    const manifestPath = join(pluginsDir, 'good-plugin', MANIFEST_FILENAME);

    await priv.tryLoadNewPlugin('good-plugin', manifestPath, 0);

    expect(loader.getLoadedPlugins()).toHaveLength(1);
  });

  it('tryLoadNewPlugin swallows a load failure and keeps waiting gracefully', async () => {
    await writePlugin(pluginsDir, 'bad-plugin', manifest({ id: 'Bad ID' })); // manifest exists, plugin invalid
    const { loader } = loaderWith();
    const priv = loader as unknown as Privates;
    const manifestPath = join(pluginsDir, 'bad-plugin', MANIFEST_FILENAME);

    await expect(priv.tryLoadNewPlugin('bad-plugin', manifestPath, 0)).resolves.toBeUndefined();
    expect(loader.getLoadedPlugins()).toHaveLength(0);
  });

  it('tryLoadNewPlugin schedules exponential backoff while the manifest is absent', async () => {
    vi.useFakeTimers();
    const { loader } = loaderWith();
    const priv = loader as unknown as Privates;

    // retries=0 < MAX_LOAD_RETRIES → the backoff timer is scheduled synchronously
    // after the access() check; it is never advanced, so afterEach discards it.
    await priv.tryLoadNewPlugin('ghost', join(pluginsDir, 'ghost', MANIFEST_FILENAME), 0);

    expect(vi.getTimerCount()).toBe(1);
    expect(loader.getLoadedPlugins()).toHaveLength(0);
  });

  it('tryLoadNewPlugin gives up once retries are exhausted (no further timer)', async () => {
    vi.useFakeTimers(); // vi.getTimerCount() requires the fake-timer clock
    const { loader } = loaderWith();
    const priv = loader as unknown as Privates;

    // retries === MAX_LOAD_RETRIES → the give-up branch: warn + return, no timer.
    await expect(priv.tryLoadNewPlugin('ghost', join(pluginsDir, 'ghost', MANIFEST_FILENAME), 5))
      .resolves.toBeUndefined();

    expect(vi.getTimerCount()).toBe(0);
    expect(loader.getLoadedPlugins()).toHaveLength(0);
  });

  it('scheduleReload reloads a known plugin and ignores unknown ids', async () => {
    // REAL timers for the same reason as the debounced-load test above.
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const { loader } = loaderWith();
    await loader.loadAll();
    const priv = loader as unknown as Privates;

    // Debounce clearing is PER pluginId: same key twice → the first timer is
    // cleared (size 1); distinct keys coexist (size 2).
    priv.scheduleReload('good-plugin');
    priv.scheduleReload('good-plugin');
    expect(priv.reloadTimers.size).toBe(1);

    await vi.waitFor(() => {
      expect(priv.reloadTimers.size).toBe(0); // timer fired
      expect(loader.getLoadedPlugins()).toHaveLength(1); // reloaded in place, no duplicate
    }, { timeout: 5000 });

    // Unknown id: the timer fires but the loadedPlugins.has() guard skips reload.
    priv.scheduleReload('unknown-plugin');
    await vi.waitFor(() => expect(priv.reloadTimers.size).toBe(0), { timeout: 5000 });
    expect(loader.getLoadedPlugins()).toHaveLength(1); // nothing added
  });

  it('watchSinglePlugin registers a handle that unloadAll closes', async () => {
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const { loader } = loaderWith({ watchMode: true });
    await loader.loadAll(); // finalizePlugin → maybeWatchPlugin → watchSinglePlugin
    const priv = loader as unknown as Privates;

    expect(priv.watchHandles.size).toBe(1);
    loader.unloadAll();
    expect(priv.watchHandles.size).toBe(0);
  });

  // [NOT TESTABLE — the 10 arms left at 90.9% branch coverage, each verified
  // unreachable or nondeterministic:
  //  A. loadPlugins' and loadCapabilities' `String(err)` arm (lines ~142/~204):
  //     every throw source downstream (JSON.parse → SyntaxError, validateManifest
  //     → Error, dynamic import → Error, explicit throws → Error) produces an
  //     Error instance, so the non-Error branch cannot fire through the loader.
  //  B. The root watcher's catch-log arm (`filename ?? 'unknown'`, line ~362):
  //     lives inside the fs.watch listener — delivery is OS/scheduler dependent.
  //     handleRootWatchEvent itself IS covered by the direct-drive tests above.
  //  C. watchSinglePlugin's callback filter arms (`!filename`, node_modules/.git
  //     skip, line ~432/433): same fs.watch nondeterminism. The debounce/reload
  //     path they feed IS covered by the scheduleReload tests above.]
});

describe('global loader + waitForInitialization', () => {
  it('setGlobalLoader/getGlobalLoader round-trip', () => {
    expect(getGlobalLoader()).toBeNull();
    const loader = createPluginLoader();
    setGlobalLoader(loader);
    expect(getGlobalLoader()).toBe(loader);
  });

  it('waitForInitialization throws when no loader is set', async () => {
    await expect(waitForInitialization()).rejects.toThrow('Capability system not initialized');
  });

  it('waitForInitialization resolves once the global loader finished loading', async () => {
    await writePlugin(pluginsDir, 'good-plugin', manifest(), { 'execute.mjs': EXECUTE_OK });
    const { loader } = loaderWith();
    setGlobalLoader(loader);

    await expect(waitForInitialization()).resolves.toBeUndefined();
    expect(loader.getLoadedPlugins()).toHaveLength(1);
  });
});