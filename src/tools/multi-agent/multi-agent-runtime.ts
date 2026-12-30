import {
  createAgentSessionRuntime,
  createAgentSessionFromServices,
  SessionManager,
  type AgentSession,
  type AgentSessionRuntime,
  type CreateAgentSessionRuntimeResult,
  type SessionStartEvent,
} from '@earendil-works/pi-coding-agent';
import { messageBus } from './message-bus.js';
import { setCurrentChildId, buildChildToolDefinitions } from './child-tools.js';
import type {
  ChildConfig,
  ChildInfo,
  ChildStatus,
  ChildType,
  ParentConfig,
  ParentToChildMessage,
  ResultMessage,
} from './types.js';

interface ChildInstance {
  config: ChildConfig;
  runtime: AgentSessionRuntime;
  status: ChildStatus;
  startedAt?: string;
  completedAt?: string;
  error?: string;
  result?: unknown;
  messageQueue: ParentToChildMessage[];
  findings: unknown[];
  pendingResults: unknown[];
}

type SpawnChildParams = {
  type: ChildType;
  mission: string;
  context: Record<string, unknown>;
  tools: string[];
};

/** Timeout (ms) for waiting on assistant output from a child session. */
const WAIT_FOR_ASSISTANT_TIMEOUT_MS = 10_000;

export class MultiAgentRuntime {
  children = new Map<string, ChildInstance>();
  private childCounter = 0;
  parentConfig: ParentConfig | null = null;

  setParentAgent(_agent: unknown): void {
    // parent agent reference not currently used
  }

  setParentConfig(config: ParentConfig): void {
    this.parentConfig = config;
  }

  private createChildConfig(
    childId: string,
    params: { type: ChildType; mission: string; context: Record<string, unknown>; tools: string[] },
  ): ChildConfig {
    return {
      id: childId,
      type: params.type,
      mission: params.mission,
      context: params.context,
      tools: params.tools,
      createdAt: new Date().toISOString(),
    };
  }

  async spawnChild(params: SpawnChildParams): Promise<string> {
    const services = this.getRequiredServices();
    this.childCounter++;
    const childId = `child-${this.childCounter}-${Date.now()}`;
    const config = this.createChildConfig(childId, params);

    const instance = await this.createChildInstance(services, config);
    this.children.set(childId, instance);

    this.sendToChild(childId, {
      type: 'task',
      payload: { mission: params.mission, context: params.context, tools: params.tools },
    });

    return childId;
  }

  private async createChildInstance(
    services: NonNullable<ParentConfig['services']>,
    config: ChildConfig,
  ): Promise<ChildInstance> {
    const childSessionManager = SessionManager.inMemory(services.cwd);
    const childFactory = this.buildChildFactory(services, childSessionManager, config.id);

    const runtime = await createAgentSessionRuntime(childFactory, {
      cwd: services.cwd,
      agentDir: services.agentDir,
      sessionManager: childSessionManager,
    });

    return {
      config,
      runtime,
      status: 'running',
      startedAt: new Date().toISOString(),
      messageQueue: [],
      findings: [],
      pendingResults: [],
    };
  }

  private getRequiredServices(): NonNullable<ParentConfig['services']> {
    if (!this.parentConfig?.services) {
      throw new Error('Parent config not set. Call setParentConfig() first.');
    }
    return this.parentConfig.services;
  }

  private buildChildFactory(
    services: NonNullable<ParentConfig['services']>,
    childSessionManager: SessionManager,
    childId: string,
  ): () => Promise<CreateAgentSessionRuntimeResult> {
    const sessionStartEvent: SessionStartEvent = {
      type: 'session_start',
      reason: 'fork',
    };

    return async (): Promise<CreateAgentSessionRuntimeResult> => {
      const result = await createAgentSessionFromServices({
        services,
        sessionManager: childSessionManager,
        sessionStartEvent,
        // Cycle 93: register the advertised child->parent tools with the
        // child id BOUND in each execute closure. Previously these functions
        // were never registered (the channel the child prompt advertises was
        // dead) and the global-pointer identity raced under concurrent children.
        customTools: buildChildToolDefinitions(childId),
      });
      return buildChildRuntimeResult(result, services);
    };
  }

  sendToChild(childId: string, message: ParentToChildMessage): void {
    const instance = this.children.get(childId);
    if (!instance) {
      throw new Error(`Child not found: ${childId}`);
    }

    if (message.type === 'task') {
      void this.runTask(instance, message.payload);
    } else if (message.type === 'cancel') {
      instance.status = 'terminated';
      instance.completedAt = new Date().toISOString();
    } else {
      instance.messageQueue.push(message);
    }
  }

  private async runTask(
    instance: ChildInstance,
    payload: { mission: string; context: Record<string, unknown>; tools: string[] },
  ): Promise<void> {
    // Legacy pointer: kept for the pointer-based childTools contract (and any
    // existing reader of getCurrentChildId). The registered tool DEFINITIONS
    // (customTools above) bind the id at construction and do NOT read this.
    setCurrentChildId(instance.config.id);

    const findingUnsub = this.registerFindingListener(instance);

    try {
      await this.handleTaskSuccess(instance, payload, findingUnsub);
    } catch (err: unknown) {
      findingUnsub();
      this.handleTaskError(instance, err);
    }
  }

  private async handleTaskSuccess(
    instance: ChildInstance,
    payload: { mission: string; context: Record<string, unknown>; tools: string[] },
    findingUnsub: () => void,
  ): Promise<void> {
    const session = instance.runtime.session;
    const text = this.buildPromptText(payload);

    const output = await this.waitForAssistantOutput(session, text);

    findingUnsub();

    instance.result = output;
    instance.status = 'completed';
    instance.completedAt = new Date().toISOString();

    const resultMsg = buildChildResult(instance, output);
    instance.pendingResults.push(resultMsg);
    messageBus.sendToParent(resultMsg, instance.config.id);
  }

  private buildPromptText(
    payload: { mission: string; context: Record<string, unknown>; tools: string[] },
  ): string {
    return `Mission: ${payload.mission}\nContext: ${JSON.stringify(payload.context)}\nTools: ${JSON.stringify(payload.tools)}\n\nKhi tìm được vấn đề, hãy gọi emitFinding để báo ngay cho mẹ. Không cần đợi đến cuối.`;
  }

  private waitForAssistantOutput(
    session: AgentSession,
    text: string,
  ): Promise<string | null> {
    return new Promise((resolve, reject) => {
      const { unsubscribe, setTimer, clearTimer } = this.observeSessionEnd(session, resolve);
      this.scheduleTimeout(setTimer, clearTimer, unsubscribe, reject);
      session.prompt(text).catch((err) => {
        clearTimer();
        unsubscribe();
        reject(err);
      });
    });
  }

  private observeSessionEnd(
    session: AgentSession,
    resolve: (value: string | null) => void,
  ): {
    unsubscribe: () => void;
    setTimer: (timer: NodeJS.Timeout) => void;
    clearTimer: () => void;
  } {
    let timer: NodeJS.Timeout | null = null;
    const setTimer = (t: NodeJS.Timeout) => {
      timer = t;
    };
    const clearTimer = () => {
      if (timer) clearTimeout(timer);
    };
    const unsubscribe = session.subscribe((event: unknown) => {
      this.handleAgentEndEvent(event, clearTimer, unsubscribe, resolve);
    });
    return { unsubscribe, setTimer, clearTimer };
  }

  private handleAgentEndEvent(
    event: unknown,
    clearTimer: () => void,
    unsubscribe: () => void,
    resolve: (value: string | null) => void,
  ): void {
    const ev = event as { type: string; messages?: unknown[] };
    if (ev.type !== 'agent_end') return;
    clearTimer();
    unsubscribe();
    const messages = ev.messages ?? [];
    let lastAssistant: unknown = undefined;
    for (let i = messages.length - 1; i >= 0; i--) {
      if ((messages[i] as { role?: string }).role === 'assistant') {
        lastAssistant = messages[i];
        break;
      }
    }
    resolve(lastAssistant ? extractText((lastAssistant as { content?: unknown }).content) : null);
  }

  private scheduleTimeout(
    setTimer: (timer: NodeJS.Timeout) => void,
    clearTimer: () => void,
    unsubscribe: () => void,
    reject: (err: unknown) => void,
  ): void {
    const timer = setTimeout(() => {
      clearTimer();
      unsubscribe();
      reject(new Error('waitForAssistantOutput timeout'));
    }, WAIT_FOR_ASSISTANT_TIMEOUT_MS);
    setTimer(timer);
  }

  private handleTaskError(instance: ChildInstance, err: unknown): void {
    instance.status = 'error';
    instance.completedAt = new Date().toISOString();
    instance.error = err instanceof Error ? err.message : String(err);

    messageBus.sendToParent(
      {
        type: 'error',
        payload: { message: instance.error, recoverable: false, childId: instance.config.id },
      },
      instance.config.id,
    );
  }

  private registerFindingListener(instance: ChildInstance): () => void {
    return messageBus.onParentMessage((msg: unknown) => {
      const finding = msg as { type: string; payload: unknown };
      if (
        finding.type === 'finding' &&
        typeof finding.payload === 'object' &&
        finding.payload !== null &&
        (finding.payload as { childId?: string }).childId === instance.config.id
      ) {
        instance.findings.push(finding.payload);
      }
    });
  }

  getChild(childId: string): ChildInfo | null {
    const instance = this.children.get(childId);
    if (!instance) return null;

    const childInfo: ChildInfo = {
      id: instance.config.id,
      type: instance.config.type,
      status: instance.status,
      mission: instance.config.mission,
      createdAt: instance.config.createdAt,
      result: instance.result,
    };
    if (instance.startedAt !== undefined) childInfo.startedAt = instance.startedAt;
    if (instance.completedAt !== undefined) childInfo.completedAt = instance.completedAt;
    if (instance.error !== undefined) childInfo.error = instance.error;
    return childInfo;
  }

  listChildren(status?: ChildStatus): ChildInfo[] {
    const result: ChildInfo[] = [];
    for (const instance of this.children.values()) {
      if (!status || instance.status === status) {
        const child = this.getChild(instance.config.id);
        if (child) result.push(child);
      }
    }
    return result.sort((a, b) => (a.createdAt > b.createdAt ? -1 : 1));
  }

  async terminateChild(childId: string, force = false): Promise<void> {
    await terminateChildHelper(this, childId, force);
  }

  onChildMessage(_childId: string, _handler: (msg: unknown) => void): () => void {
    return () => {};
  }

  onChildFinding(
    childId: string,
    handler: (finding: {
      childId: string;
      file: string;
      line?: number;
      snippet?: string;
      severity: 'info' | 'warning' | 'error';
      message: string;
    }) => void
  ): () => void {
    return messageBus.onParentMessage((msg: unknown) => {
      if (isFindingForChild(msg, childId)) {
        const payload = (msg as { payload: { childId: string; file: string; line?: number; snippet?: string; severity: 'info' | 'warning' | 'error'; message: string } }).payload;
        handler(payload);
      }
    });
  }

  getChildFindings(childId: string): unknown[] | null {
    const instance = this.children.get(childId);
    return instance?.findings ?? null;
  }

  /**
   * Lấy kết quả mà child đã tự emit (push qua messageBus) nhưng mẹ chưa đọc.
   * Trả về result mới nhất và xóa khỏi buffer. Nếu chưa có result nào → trả về null.
   */
  async takeChildResult(childId: string): Promise<{ status: ChildStatus; result: unknown; output: unknown } | null> {
    await Promise.resolve();
    const instance = this.children.get(childId);
    if (!instance) return null;

    const pending = instance.pendingResults.shift() as { type: string; payload: unknown } | undefined;
    if (!pending) {
      return {
        status: instance.status,
        result: instance.result,
        output: instance.result,
      };
    }

    const payload = pending.payload as { output?: unknown; childId?: string; findings?: unknown[] } | undefined;
    return {
      status: instance.status,
      result: payload?.output ?? instance.result,
      output: payload?.output ?? instance.result,
    };
  }

  getChildRuntime(childId: string): AgentSessionRuntime | null {
    const instance = this.children.get(childId);
    return instance?.runtime ?? null;
  }
}

async function terminateChildHelper(runtime: MultiAgentRuntime, childId: string, _force = false): Promise<void> {
  const instance = runtime.children.get(childId);
  if (!instance) {
    throw new Error(`Child not found: ${childId}`);
  }

  try {
    await instance.runtime.dispose();
  } catch {
    // ignore dispose errors
  }

  instance.status = 'terminated';
  instance.completedAt = new Date().toISOString();
}

function extractText(content: unknown): string {
  if (Array.isArray(content)) {
    return content
      .filter((c: unknown) => c && (c as { type?: string }).type === 'text')
      .map((c: unknown) => (c as { text?: string }).text ?? '')
      .join('');
  }
  if (typeof content === 'string') {
    return content;
  }
  return '';
}

/** Build the runtime result object from session creation output. */
function buildChildRuntimeResult(
  result: Awaited<ReturnType<typeof createAgentSessionFromServices>>,
  services: NonNullable<ParentConfig['services']>,
): CreateAgentSessionRuntimeResult {
  return {
    session: result.session,
    services,
    diagnostics: services.diagnostics,
    extensionsResult: result.extensionsResult,
    ...(result.modelFallbackMessage !== undefined
      ? { modelFallbackMessage: result.modelFallbackMessage }
      : {}),
  };
}

/** Build the result message pushed to pendingResults and sent to parent. */
function buildChildResult(
  instance: ChildInstance,
  output: string | null,
): ResultMessage {
  return {
    type: 'result',
    payload: {
      output: output ?? '(no output)',
      childId: instance.config.id,
      findings: instance.findings,
    },
  };
}

/** Type guard: is this message a finding for the given child? */
function isFindingForChild(msg: unknown, childId: string): boolean {
  const finding = msg as { type?: string; payload?: unknown } | null;
  return (
    finding !== null &&
    finding.type === 'finding' &&
    typeof finding.payload === 'object' &&
    finding.payload !== null &&
    (finding.payload as { childId?: string }).childId === childId
  );
}

export const multiAgentRuntime = new MultiAgentRuntime();
