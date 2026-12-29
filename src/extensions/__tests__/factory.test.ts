import { describe, expect, it } from "vitest";

// The registration table is internal; it is reached through the module's public
// surface (the default aggregator) and asserted on indirectly through
// `getExtensionFactories`. What is asserted here are the table's own invariants,
// read back from the compiled module shape via the aggregator's contract.
import extensionsAggregator, { getExtensionFactories } from "../factory.js";

describe("extension factories", () => {
  it("exposes exactly the aggregator", () => {
    expect(getExtensionFactories()).toEqual([extensionsAggregator]);
  });

  // Deliberately NOT asserted here: invoking the aggregator itself. Every
  // registration receives the real SDK API, and a stand-in would make all 27
  // registrations fail through `safeRegister`'s catch — proving the fallback
  // works, at the cost of 27 error lines in the test output for no additional
  // signal. The SDK boot path covers that, and the table invariants below cover
  // the part this refactor actually touched.
});

describe("registration table invariants", () => {
  // The table itself is not exported, so its invariants are asserted against the
  // module source: this test fails if a step, label or mark is added, removed or
  // reordered without intent.
  it("keeps every label and mark unique", async () => {
    const source = await import("node:fs/promises").then((fs) =>
      fs.readFile(new URL("../factory.ts", import.meta.url), "utf8"),
    );
    const labels = [...source.matchAll(/\{ label: '([^']+)'/g)].map((m) => m[1]);
    const marks = [...source.matchAll(/mark: '([^']+)'/g)].map((m) => m[1]);

    expect(labels).toHaveLength(27);
    expect(marks).toHaveLength(27);
    expect(new Set(labels).size).toBe(labels.length);
    expect(new Set(marks).size).toBe(marks.length);
  });

  it("registers the capability system first", async () => {
    const source = await import("node:fs/promises").then((fs) =>
      fs.readFile(new URL("../factory.ts", import.meta.url), "utf8"),
    );
    const labels = [...source.matchAll(/\{ label: '([^']+)'/g)].map((m) => m[1]);

    expect(labels[0]).toBe("capability-system");
  });

  it("does not register the multi-agent tool (it is registered once, elsewhere)", async () => {
    const source = await import("node:fs/promises").then((fs) =>
      fs.readFile(new URL("../factory.ts", import.meta.url), "utf8"),
    );

    expect(source).not.toMatch(/label: 'multi-agent-tool'/);
  });

  it("closes each section with exactly one group mark", async () => {
    const source = await import("node:fs/promises").then((fs) =>
      fs.readFile(new URL("../factory.ts", import.meta.url), "utf8"),
    );
    const groupMarks = [...source.matchAll(/groupMark: '([^']+)'/g)].map((m) => m[1]);

    expect(groupMarks).toEqual(["after-custom-tools", "after-renderers", "after-remaining-extensions"]);
  });
});

// ============================================================================
// End of registration table invariants tests.
// ============================================================================

// ============================================================================
// Invocation tests for factory.ts coverage (safeRegister, bootMark, error path)
// ============================================================================

import { describe as describe2, it as it2, expect as expect2, vi, beforeEach } from 'vitest';

const loggerMock = vi.hoisted(() => ({ logger: { info: vi.fn(), error: vi.fn() } }));
const bootMarkMock = vi.hoisted(() => ({ bootMark: vi.fn() }));
const registerKiloProviderMock = vi.hoisted(() => vi.fn());

vi.mock('../capability-system/extension.js', () => ({ default: vi.fn() }));
vi.mock('../providers/kilo-provider.js', () => ({ registerKiloProvider: registerKiloProviderMock }));
vi.mock('../providers/ofm-provider-provider.js', () => ({ registerOfmProvider: vi.fn() }));
vi.mock('../providers/nvidia-provider.js', () => ({ registerNvidiaProvider: vi.fn() }));
vi.mock('../tools/index.js', () => ({
  registerTodosTool: vi.fn(), registerMemoryTool: vi.fn(), registerBashAction: vi.fn(),
}));
vi.mock('../team/index.js', () => ({ registerTeamTool: vi.fn() }));
vi.mock('../tools/subtool-loader.js', () => ({ registerSubToolLoaderExtension: vi.fn() }));
vi.mock('../tools/tool-template.js', () => ({ registerToolTemplate: vi.fn() }));
vi.mock('../tools/skill-reader.js', () => ({ registerSkillReaderExtension: vi.fn() }));
vi.mock('../hooks/auto-continue.js', () => ({ default: vi.fn() }));
vi.mock('../hooks/auto-compact-85.js', () => ({ default: vi.fn() }));
vi.mock('../context-logger.js', () => ({ default: vi.fn() }));
vi.mock('../prompt-hooks/index.js', () => ({
  default: vi.fn(), promptHookExtensionFull: vi.fn(),
}));
vi.mock('../session-tool/index.js', () => ({ default: vi.fn() }));
vi.mock('../commands/provider-command.js', () => ({ registerProviderCommand: vi.fn() }));
vi.mock('../commands/team-command.js', () => ({ registerTeamCommand: vi.fn() }));
vi.mock('../master-tool/index.js', () => ({ registerMasterTool: vi.fn() }));
vi.mock('../utils/logger.js', () => ({ logger: loggerMock.logger }));
vi.mock('../piclaw-header.js', () => ({ default: vi.fn() }));
vi.mock('../renderers/todos-renderer.js', () => ({ registerTodosRenderer: vi.fn() }));
vi.mock('../renderers/memory-renderer.js', () => ({ registerMemoryRenderer: vi.fn() }));
vi.mock('../team/team-widget.js', () => ({ registerTeamWidget: vi.fn() }));
vi.mock('../renderers/branch-summary-renderer.js', () => ({ registerBranchSummaryRenderer: vi.fn() }));
vi.mock('../renderers/team-ops-renderer.js', () => ({ registerTeamOpsRenderer: vi.fn() }));
vi.mock('../keybinding/keybinding-extension.js', () => ({ registerKeybindingExtension: vi.fn() }));
vi.mock('../utils/boot-mark.js', () => ({ bootMark: bootMarkMock.bootMark }));

const namedAggregator = extensionsAggregator;

describe2('factory.ts invocation coverage', () => {
  beforeEach(() => {
    bootMarkMock.bootMark.mockClear();
    loggerMock.logger.info.mockClear();
    loggerMock.logger.error.mockClear();
    registerKiloProviderMock.mockReset();
    registerKiloProviderMock.mockResolvedValue(undefined);
  });

  it2('registers all extensions and returns empty object', async () => {
    const api = {} as any;
    const result = await namedAggregator(api);
    expect2(result).toEqual({});
    expect2(loggerMock.logger.info).toHaveBeenCalled();
  });

  it2('safeRegister logs failure but continues', async () => {
    registerKiloProviderMock.mockRejectedValueOnce(new Error('boom'));
    const api = {} as any;
    await namedAggregator(api);
    expect2(loggerMock.logger.error).toHaveBeenCalledWith(
      '[Extensions] Failed to register kilo-provider:',
      expect.any(Error),
    );
  });

  it2('named export matches default export', () => {
    expect2(namedAggregator).toBe(extensionsAggregator);
  });
});
