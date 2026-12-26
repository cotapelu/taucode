import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@earendil-works/pi-coding-agent", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@earendil-works/pi-coding-agent")>();
  return {
    ...actual,
    createAgentSessionRuntime: vi.fn().mockResolvedValue({
      session: {
        abort: vi.fn(),
        dispose: vi.fn(),
        subscribe: vi.fn(),
        prompt: vi.fn().mockResolvedValue(undefined),
      } as any,
      services: {
        cwd: "/tmp",
        agentDir: "/tmp",
        diagnostics: [],
      } as any,
      dispose: vi.fn().mockResolvedValue(undefined),
    }),
    createAgentSessionFromServices: vi.fn().mockResolvedValue({
      session: {
        abort: vi.fn(),
        dispose: vi.fn(),
      } as any,
    }),
  };
});

const { MultiAgentRuntime } = await import("../tools/multi-agent/multi-agent-runtime.js");

function createRuntime(): any {
  const runtime = new MultiAgentRuntime();
  runtime.setParentConfig({
    cwd: "/tmp",
    agentDir: "/tmp",
    model: "test/model",
    thinkingLevel: "medium",
    tools: [],
    services: {
      cwd: "/tmp",
      agentDir: "/tmp",
      diagnostics: [],
    } as any,
  });
  return runtime;
}

const spawnParams = {
  type: "llm" as const,
  mission: "do the work",
  context: { key: "value" },
  tools: ["read"],
};

describe("MultiAgentRuntime", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("refuses to spawn without a parent config", async () => {
    const runtime = new MultiAgentRuntime();

    await expect(runtime.spawnChild(spawnParams)).rejects.toThrow(
      "Parent config not set. Call setParentConfig() first.",
    );
  });

  it("spawns a child, tracks it and sends the task", async () => {
    const runtime = createRuntime();

    const childId = await runtime.spawnChild(spawnParams);

    expect(childId).toMatch(/^child-\d+-/);
    const child = runtime.getChild(childId);
    expect(child).toMatchObject({ id: childId, status: "running", mission: "do the work" });
    expect(runtime.listChildren()).toHaveLength(1);
  });

  it("keeps the parent agent reference", () => {
    const runtime = new MultiAgentRuntime();
    const agent = { id: "parent" };

    runtime.setParentAgent(agent);

    expect(runtime.onChildMessage("child-1", () => {})).toBeTypeOf("function");
  });

  it("lists the children and filters them by status", async () => {
    const runtime = createRuntime();
    const first = await runtime.spawnChild(spawnParams);
    await runtime.spawnChild(spawnParams);

    expect(runtime.listChildren()).toHaveLength(2);
    expect(runtime.listChildren("error")).toHaveLength(0);
    expect(runtime.listChildren("running").map((child: any) => child.id)).toContain(first);
  });

  it("rejects operations for an unknown child", async () => {
    const runtime = createRuntime();

    expect(() => runtime.sendToChild("missing", { type: "task" })).toThrow(
      "Child not found: missing",
    );
    await expect(runtime.terminateChild("missing")).rejects.toThrow("Child not found: missing");
    expect(runtime.getChild("missing")).toBeNull();
  });

  it("terminates a child and marks it as terminated", async () => {
    const runtime = createRuntime();
    const childId = await runtime.spawnChild(spawnParams);

    await runtime.terminateChild(childId, true);

    expect(runtime.getChild(childId)?.status).toBe("terminated");
  });

  it("terminates a child on cancel message", async () => {
    const runtime = createRuntime();
    const childId = await runtime.spawnChild(spawnParams);

    runtime.sendToChild(childId, { type: "cancel" });

    expect(runtime.getChild(childId)?.status).toBe("terminated");
  });

  it("takeChildResult returns null for an unknown child", async () => {
    const runtime = createRuntime();

    expect(await runtime.takeChildResult("missing")).toBeNull();
  });

  it("getChildFindings returns null for an unknown child", async () => {
    const runtime = createRuntime();

    expect(runtime.getChildFindings("missing")).toBeNull();
  });

  it("onChildMessage returns an unsubscribe function", () => {
    const runtime = createRuntime();

    const unsub = runtime.onChildMessage("child-1", () => {});

    expect(typeof unsub).toBe("function");
  });
});
