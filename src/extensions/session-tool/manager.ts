import { SessionManager, type AgentSessionRuntime, type FileEntry } from '@earendil-works/pi-coding-agent';
import { SessionRegistry, type SessionMetadata, type SessionTreeNode, type SessionHistoryEntry } from './registry.js';
import { logger } from '../../logger.js';
import { Mutex } from './concurrency.js';
import { registerNewChild, switchActiveSession, type SessionCreationOptions } from './manager-session.ts';
import { buildDiagnostics, buildExportMetadata } from './manager-diagnostics.ts';

export interface MultiSessionManagerOptions {
  allowMultipleChildren?: boolean;
  maxSessions?: number;
  maxHistoryEntries?: number;
  persistPath?: string;
}

export class MultiSessionManager {
  readonly runtime: AgentSessionRuntime;
  private readonly registry: SessionRegistry;
  private readonly options: Required<MultiSessionManagerOptions>;
  private rootSessionId: string | null = null;
  private readonly sessionMutex = new Mutex();
  private cleanupStats: { operations: number; totalCleaned: number; lastCleanup?: Date } = {
    operations: 0,
    totalCleaned: 0,
  };

  constructor(runtime: AgentSessionRuntime, options: MultiSessionManagerOptions = {}) {
    const maxHistory = options.maxHistoryEntries ?? 1000;
    this.runtime = runtime;
    this.registry = new SessionRegistry({ maxHistoryEntries: maxHistory });
    this.options = { allowMultipleChildren: true, maxSessions: 0, maxHistoryEntries: maxHistory, persistPath: options.persistPath ?? '', ...options };
    this.initializeParentSession();
    if (this.options.persistPath) this.registry.loadFromFile(this.options.persistPath).catch(() => {});
  }

  private initializeParentSession(): void {
    const parentSession = this.runtime.session;
    const meta = this.registry.register(parentSession.sessionFile ?? '', { name: 'parent', tags: ['root', 'parent'], parentId: null });
    this.rootSessionId = meta.id;
    logger.debug(`Parent session registered: ${meta.id} (${meta.filePath})`);
  }

  getRegistry(): SessionRegistry { return this.registry; }
  recordCleanup(deletedCount: number): void { this.cleanupStats.operations++; this.cleanupStats.totalCleaned += deletedCount; this.cleanupStats.lastCleanup = new Date(); }
  getRuntime(): AgentSessionRuntime { return this.runtime; }

  /* ── SessionManager static factories ──────────────────────────── */
  sessionManagerCreate(cwd: string, sessionDir?: string): unknown { return SessionManager.create(cwd, sessionDir); }
  sessionManagerOpen(sessionPath: string, sessionDir?: string, cwdOverride?: string): unknown { return SessionManager.open(sessionPath, sessionDir, cwdOverride); }
  sessionManagerContinueRecent(cwd: string, sessionDir?: string): unknown { return SessionManager.continueRecent(cwd, sessionDir); }
  sessionManagerInMemory(cwd?: string, entries?: unknown[]): unknown { return SessionManager.inMemory(cwd, undefined, entries as unknown as FileEntry[]); }
  sessionManagerForkFrom(sourcePath: string, targetCwd: string, sessionDir?: string): unknown { return SessionManager.forkFrom(sourcePath, targetCwd, sessionDir); }
  sessionManagerList(cwd: string, sessionDir?: string): Promise<unknown[]> { return SessionManager.list(cwd, sessionDir); }
  sessionManagerListAll(): Promise<unknown[]> { return SessionManager.listAll(); }
  sessionManagerFindById(cwd: string, id: string, sessionDir?: string): string | undefined { return SessionManager.findById(cwd, id, sessionDir); }

  private async persistRegistry(): Promise<void> {
    if (this.options.persistPath) { try { await this.registry.saveToFile(this.options.persistPath); } catch {} }
  }

  async createChild(options: SessionCreationOptions = {}): Promise<SessionMetadata> {
    return await this.sessionMutex.run(() => registerNewChild(this.runtime, this.registry, this.rootSessionId, options, () => this.persistRegistry(), this.options.maxSessions));
  }

  async switchTo(sessionId: string): Promise<void> {
    await this.sessionMutex.run(async () => {
      await switchActiveSession(this.registry, this.rootSessionId, sessionId, async (filePath) => { await this.runtime.switchSession(filePath); }, () => this.persistRegistry());
    });
  }

  async switchToParent(): Promise<void> { if (!this.rootSessionId) throw new Error('Parent session not available'); await this.switchTo(this.rootSessionId); }
  async switchToChild(childIdOrIndex: string | number): Promise<void> {
    const children = this.registry.getChildren(this.rootSessionId ?? '');
    if (children.length === 0) throw new Error('No child sessions available');
    const targetId = typeof childIdOrIndex === 'number' ? this.resolveChildIndex(children, childIdOrIndex) : childIdOrIndex;
    await this.switchTo(targetId);
  }
  async switchToLastChild(): Promise<void> {
    const children = this.registry.getChildren(this.rootSessionId ?? '');
    if (children.length === 0) throw new Error('No child sessions available');
    await this.switchTo(this.mostRecentChild(children).id);
  }

  async dispose(sessionId: string | null = null, disposeRuntime: boolean = false): Promise<void> {
    const targetId = sessionId ?? this.registry.getActive()?.id;
    if (!targetId) throw new Error('No session specified and no active session');
    const meta = this.registry.get(targetId);
    if (!meta) throw new Error(`Session not found: ${targetId}`);
    if (meta.id === this.rootSessionId && !disposeRuntime) throw new Error('Cannot dispose parent session without disposing runtime. Set disposeRuntime=true if intended.');
    await this.deactivateIfNeeded(meta, targetId, disposeRuntime);
    this.registry.unregister(targetId, 'user_request');
    await this.persistRegistry();
    if (disposeRuntime) { void this.runtime.dispose(); this.registry.clear(); logger.info('Runtime and all sessions disposed'); } else { logger.info(`Disposed session: ${targetId}`); }
  }

  private async deactivateIfNeeded(_meta: SessionMetadata, targetId: string, _disposeRuntime: boolean): Promise<void> {
    // The root session has no parent to switch to. Reaching here with the root
    // as target implies disposeRuntime=true (the guard above rejects everything
    // else), and the runtime + registry are torn down right after — so there is
    // nothing to deactivate. Switching to "parent" would mean switching to the
    // very session being disposed, which throws 'Already active' (fixed
    // 2026-12-30; regression-pinned in manager-delegation.test.ts).
    if (targetId === this.rootSessionId) return;
    const active = this.registry.getActive();
    if (active && active.id === targetId) await this.switchToParent();
  }

  private resolveChildIndex(children: SessionMetadata[], index: number): string {
    const sorted = [...children].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    const child = sorted[index];
    if (index < 0 || index >= sorted.length || child === undefined) throw new Error(`Child index out of range: ${index}`);
    return child.id;
  }
  private mostRecentChild(children: SessionMetadata[]): SessionMetadata {
    const sorted = [...children].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    const child = sorted[0];
    if (!child) throw new Error('No children available');
    return child;
  }

  /* ── Session name / entries / leaf ────────────────────────────── */
  getSessionName(): string | undefined { return this.runtime.session.sessionManager.getSessionName(); }
  getEntries(): unknown[] { return this.runtime.session.sessionManager.getEntries(); }
  getLeafId(): string | null { return this.runtime.session.sessionManager.getLeafId(); }
  setSessionFile(_sessionFile: string): void { this.runtime.session.sessionManager.setSessionFile(_sessionFile); }
  getSession(): unknown { return this.runtime.session; }
  getSessionMessages(): unknown[] { return this.runtime.session.messages; }
  getSessionId(): string { return this.runtime.session.sessionId; }
  getSessionFile(): string | undefined { return this.runtime.session.sessionFile; }
  getSessionModel(): unknown { return this.runtime.session.model; }
  getSessionStats(): unknown { return this.runtime.session.getSessionStats(); }

  /* ── Session context & projection ─────────────────────────────── */
  buildSessionContext(): { messages: unknown[]; thinkingLevel: string; model: { provider: string; modelId: string } | null } { return this.runtime.session.sessionManager.buildSessionContext(); }
  buildSessionProjection(): { entries: unknown[]; messages: unknown[]; thinkingLevel: string; model: { provider: string; modelId: string } | null } { return this.runtime.session.sessionManager.buildSessionProjection(); }
  buildContextEntries(): unknown[] { return this.runtime.session.sessionManager.buildContextEntries(); }

  /* ── Content manipulation ─────────────────────────────────────── */
  appendMessage(_message: unknown): string { return this.runtime.session.sessionManager.appendMessage(_message as never); }
  appendThinkingLevelChange(_thinkingLevel: string): string { return this.runtime.session.sessionManager.appendThinkingLevelChange(_thinkingLevel); }
  appendModelChange(_provider: string, _modelId: string): string { return this.runtime.session.sessionManager.appendModelChange(_provider, _modelId); }
  appendUsage(_kind: string, _provider: string, _model: string, _usage: unknown, _note?: string): unknown { return this.runtime.session.sessionManager.appendUsage(_kind, _provider, _model, _usage as never, _note); }
  appendCompaction(_summary: string, _firstKeptEntryId: string | null, _tokensBefore: number, _details?: unknown, _fromHook?: boolean, _usage?: unknown): string { return this.runtime.session.sessionManager.appendCompaction(_summary, _firstKeptEntryId, _tokensBefore, _details, _fromHook, _usage as never); }
  appendCustomEntry(_customType: string, _data?: unknown): string { return this.runtime.session.sessionManager.appendCustomEntry(_customType, _data); }
  appendSessionInfo(_name: string): string { return this.runtime.session.sessionManager.appendSessionInfo(_name); }
  appendCustomMessageEntry(_customType: string, _content: unknown, _display: boolean, _details?: unknown): string { return this.runtime.session.sessionManager.appendCustomMessageEntry(_customType, _content as never, _display, _details); }
  appendContextEdit(_targetId: string, _replacement: { content: unknown } | null): string { return this.runtime.session.sessionManager.appendContextEdit(_targetId, _replacement as never); }
  appendLabelChange(_targetId: string, _label: string | undefined): string { return this.runtime.session.sessionManager.appendLabelChange(_targetId, _label); }

  /* ── Agent session direct access ──────────────────────────────── */
  sessionRefreshContext(): void { this.runtime.session.refreshContext(); }
  sessionPrompt(_mission: string): Promise<unknown> { return this.runtime.session.prompt(_mission); }
  getActiveToolNames(): string[] { return this.runtime.session.getActiveToolNames(); }
  getAllTools(): unknown[] { return this.runtime.session.getAllTools(); }
  getToolDefinition(_name: string): unknown { return this.runtime.session.getToolDefinition(_name); }
  getExtensionRunner(): unknown { return this.runtime.session.extensionRunner; }
  get isStreaming(): boolean { return this.runtime.session.isStreaming; }
  get isIdle(): boolean { return this.runtime.session.isIdle; }
  get isCompacting(): boolean { return this.runtime.session.isCompacting; }
  get isRetrying(): boolean { return this.runtime.session.isRetrying; }
  async abort(): Promise<void> { await this.runtime.session.abort(); }

  /* ── Model management ─────────────────────────────────────────── */
  async sessionSetModel(_modelId: string, _persist?: boolean): Promise<unknown> {
    const models: unknown[] = this.runtime.session.getAllTools();
    const model = models.find((m: unknown) => (m as { id?: string }).id === _modelId) ?? models[0];
    if (!model) throw new Error(`Model ${_modelId} not found`);
    return await this.runtime.session.setModel(model as never, _persist ? { persist: true } : undefined);
  }
  async sessionCycleModel(_direction: 'forward' | 'backward' = 'forward'): Promise<{ model: string; modelId: string; isScoped: boolean } | undefined> {
    const result = await this.runtime.session.cycleModel(_direction);
    if (!result) return undefined;
    return { model: result.model.id, modelId: result.model.id, isScoped: result.isScoped };
  }

  /* ── Thinking level ───────────────────────────────────────────── */
  sessionSetThinkingLevel(_level: string, _persist?: boolean): void { this.runtime.session.setThinkingLevel(_level as 'off' | 'minimal' | 'low' | 'medium' | 'high' | 'xhigh' | 'max', _persist ? { persist: true } : undefined); }
  sessionCycleThinkingLevel(): string | undefined { return this.runtime.session.cycleThinkingLevel(); }
  getAvailableThinkingLevels(): string[] { return this.runtime.session.getAvailableThinkingLevels(); }
  supportsThinking(): boolean { return this.runtime.session.supportsThinking(); }

  /* ── Messaging ────────────────────────────────────────────────── */
  async sessionSendUserMessage(_content: string, _deliverAs?: 'steer' | 'followUp'): Promise<void> { await this.runtime.session.sendUserMessage(_content, _deliverAs !== undefined ? { deliverAs: _deliverAs } : undefined); }
  async sessionSendCustomMessage(_customType: string, _content: unknown, _display: boolean, _details?: unknown): Promise<void> { await this.runtime.session.sendCustomMessage({ customType: _customType, content: _content as never, display: _display, details: _details }); }
  async sessionSteer(_text: string): Promise<{ disposition: string }> { const result = await this.runtime.session.steer(_text); return { disposition: String(result) }; }
  async sessionFollowUp(_text: string): Promise<{ disposition: string }> { const result = await this.runtime.session.followUp(_text); return { disposition: String(result) }; }

  /* ── Queue ────────────────────────────────────────────────────── */
  sessionClearQueue(): { steering: string[]; followUp: string[] } { return this.runtime.session.clearQueue(); }
  get pendingMessageCount(): number { return this.runtime.session.pendingMessageCount; }
  getSteeringMessages(): string[] { return Array.from(this.runtime.session.getSteeringMessages()); }
  getFollowUpMessages(): string[] { return Array.from(this.runtime.session.getFollowUpMessages()); }

  /* ── Bash ─────────────────────────────────────────────────────── */
  sessionRecordBashResult(_command: string, _result: unknown, _excludeFromContext?: boolean): void { /* no-op: recordBashResult not on SessionManager */ }
  sessionAbortBash(): void { this.runtime.session.abortBash(); }
  get isBashRunning(): boolean { return this.runtime.session.isBashRunning; }
  get hasPendingBashMessages(): boolean { return this.runtime.session.hasPendingBashMessages; }

  /* ── Fork / context ───────────────────────────────────────────── */
  getUserMessagesForForking(): Array<{ entryId: string; text: string }> { return this.runtime.session.getUserMessagesForForking(); }
  getContextUsage(): unknown { return this.runtime.session.getContextUsage(); }
  getLastAssistantText(): string | undefined { return this.runtime.session.getLastAssistantText(); }
  createReplacedSessionContext(): unknown { return this.runtime.session.createReplacedSessionContext(); }
  hasExtensionHandlers(_eventType: string): boolean { return this.runtime.session.hasExtensionHandlers(_eventType); }

  /* ── Cache warming / auto-compaction / auto-retry ─────────────── */
  sessionSetCacheWarmingMode(_mode: string): void { this.runtime.session.setCacheWarmingMode(_mode as never); }
  getCacheWarmingStatus(): unknown { return this.runtime.session.cacheWarmingStatus; }
  sessionSetAutoCompactionEnabled(_enabled: boolean): void { this.runtime.session.setAutoCompactionEnabled(_enabled); }
  get autoCompactionEnabled(): boolean { return this.runtime.session.autoCompactionEnabled; }
  sessionAbortCompaction(): void { this.runtime.session.abortCompaction(); }
  sessionAbortBranchSummary(): void { this.runtime.session.abortBranchSummary(); }
  sessionSetAutoRetryEnabled(_enabled: boolean): void { this.runtime.session.setAutoRetryEnabled(_enabled); }
  get autoRetryEnabled(): boolean { return this.runtime.session.autoRetryEnabled; }
  sessionAbortRetry(): void { this.runtime.session.abortRetry(); }

  /* ── Remaining getters ────────────────────────────────────────── */
  getModelFallbackMessage(): string | undefined { return this.runtime.modelFallbackMessage; }
  getThinkingLevel(): string { return this.runtime.session.thinkingLevel; }
  getRoutedModel(): unknown { return this.runtime.session.routedModel; }
  getCallableToolNames(): string[] { return this.runtime.session.getCallableToolNames(); }
  sessionSetActiveToolsByName(_toolNames: string[]): void { this.runtime.session.setActiveToolsByName(_toolNames); }
  getSteeringMode(): 'all' | 'one-at-a-time' { return this.runtime.session.steeringMode; }
  getFollowUpMode(): 'all' | 'one-at-a-time' { return this.runtime.session.followUpMode; }
  getScopedModels(): unknown[] { return Array.from(this.runtime.session.scopedModels as unknown[]); }
  sessionSetScopedModels(_scopedModels: unknown[]): void { this.runtime.session.setScopedModels(_scopedModels as never); }
  getPromptTemplates(): unknown[] { return Array.from(this.runtime.session.promptTemplates as unknown[]); }
  sessionSetSteeringMode(_mode: 'all' | 'one-at-a-time'): void { this.runtime.session.setSteeringMode(_mode); }
  sessionSetFollowUpMode(_mode: 'all' | 'one-at-a-time'): void { this.runtime.session.setFollowUpMode(_mode); }

  /* ── Session events ───────────────────────────────────────────── */
  sessionSubscribe(_callback: (event: unknown) => void): () => void { return this.runtime.session.subscribe(_callback); }

  /* ── Runtime getters ──────────────────────────────────────────── */
  getRuntimeCwd(): string { return this.runtime.cwd; }
  getRuntimeServices(): unknown { return this.runtime.services; }
  getRuntimeDiagnostics(): readonly unknown[] { return this.runtime.diagnostics; }

  /* ── Session execute bash / compact ───────────────────────────── */
  async sessionExecuteBash(_command: string, _options?: { excludeFromContext?: boolean }): Promise<unknown> { return await this.runtime.session.executeBash(_command, () => { /* no-op */ }, _options); }
  async sessionCompact(_customInstructions?: string): Promise<void> { await this.runtime.session.compact(_customInstructions); }

  /* ── Session export ───────────────────────────────────────────── */
  sessionExportJsonl(_outputPath: string): string { return this.runtime.session.exportToJsonl(_outputPath); }
  async sessionExportHtml(_outputPath: string, _themeName?: string): Promise<string> { return await this.runtime.session.exportToHtml(_outputPath, _themeName !== undefined ? { themeName: _themeName } : undefined); }

  /* ── Session lifecycle ────────────────────────────────────────── */
  sessionSetName(_name: string): void { this.runtime.session.setSessionName(_name); }
  async disposeRuntime(): Promise<void> { await this.runtime.dispose(); }
  reload(): void { throw new Error('reload() is not available on AgentSessionRuntime directly'); }
  waitForIdle(): void { throw new Error('waitForIdle() is not available on AgentSessionRuntime directly'); }

  /* ── Import / export / persistence ────────────────────────────── */
  async importFromJsonl(_inputPath: string, _cwdOverride?: string): Promise<{ cancelled: boolean }> { return await this.runtime.importFromJsonl(_inputPath, _cwdOverride); }

  /* ── Runtime lifecycle callbacks ──────────────────────────────── */
  setBeforeSessionInvalidate(_callback: () => void): void { this.runtime.setBeforeSessionInvalidate(_callback); }
  setRebindSession(_callback: (session: unknown) => Promise<void>): void { this.runtime.setRebindSession(_callback); }
  takeUnreportedDiagnostics(): unknown[] { return this.runtime.takeUnreportedDiagnostics(); }

  /* ── Session operations (fork, navigateTree, etc.) ────────────── */
  async fork(_entryId: string, _options: { position?: 'before' | 'at'; withSession?: boolean } = {}): Promise<{ cancelled: boolean; selectedText?: string }> {
    const forkOpts: { position?: 'before' | 'at'; withSession?: (_ctx: unknown) => Promise<void> } = {};
    if (_options.position !== undefined) forkOpts.position = _options.position;
    if (_options.withSession) forkOpts.withSession = async (_ctx: unknown) => { /* no-op */ };
    return await this.runtime.fork(_entryId, forkOpts);
  }
  async navigateTree(_targetId: string, _options: { summarize?: boolean; customInstructions?: string; replaceInstructions?: boolean; label?: string } = {}): Promise<{ cancelled: boolean }> {
    try {
      const ctx = this.runtime.session.createReplacedSessionContext();
      return await ctx.navigateTree(_targetId, _options);
    } catch {
      await this.fallbackSwitchToEntry(_targetId);
      return { cancelled: false };
    }
  }

  /**
   * Fallback when replaced-context navigation fails: switch directly to the
   * target session when it is known. The registry keys sessions by their
   * generated ID, never by file path — the old code passed `entry.sessionFile`
   * to `switchTo()` and every known-target fallback rejected with
   * "Session not found: <path>" (fixed 2026-12-30, regression-pinned).
   * Already-active targets are success, not an error.
   */
  private async fallbackSwitchToEntry(targetId: string): Promise<void> {
    const entry = this._getSessionManagerEntry(targetId);
    if (!entry) return;
    const meta = this.registry.findByFilePath(entry.sessionFile);
    if (!meta || this.registry.getActive()?.id === meta.id) return;
    await this.switchTo(meta.id);
  }
  async switchSessionExtended(_sessionPath: string, _options: { cwdOverride?: string; withSession?: boolean; projectTrustContextFactory?: boolean } = {}): Promise<{ cancelled: boolean }> {
    const switchOpts: { cwdOverride?: string; withSession?: (_ctx: unknown) => Promise<void> } = {};
    if (_options.cwdOverride !== undefined) switchOpts.cwdOverride = _options.cwdOverride;
    if (_options.withSession) switchOpts.withSession = async (_ctx: unknown) => { /* no-op */ };
    return await this.runtime.switchSession(_sessionPath, switchOpts);
  }
  async newSessionExtended(_options: { parentSession?: string; setup?: boolean; withSession?: boolean } = {}): Promise<{ cancelled: boolean }> {
    const newOpts: { parentSession?: string; setup?: (_sm: unknown) => Promise<void>; withSession?: (_ctx: unknown) => Promise<void> } = {};
    if (_options.parentSession !== undefined) newOpts.parentSession = _options.parentSession;
    if (_options.setup) newOpts.setup = async (_sm: unknown) => { /* no-op */ };
    if (_options.withSession) newOpts.withSession = async (_ctx: unknown) => { /* no-op */ };
    return await this.runtime.newSession(newOpts);
  }

  /* ── Branch operations ────────────────────────────────────────── */
  async branch(_branchFromId: string): Promise<void> { /* no-op */ }
  async resetLeaf(): Promise<void> { /* no-op */ }
  async branchWithSummary(_branchFromId: string | null, _summary: string, _details?: unknown, _fromHook?: boolean, _usage?: unknown): Promise<void> { /* no-op */ }
  async createBranchedSession(_leafId: string): Promise<void> { /* no-op */ }

  /* ── Session registry operations ──────────────────────────────── */
  get(_sessionId: string): SessionMetadata | null { return this.registry.get(_sessionId); }
  getSessionHeader(): { type: string; version?: number; id: string; timestamp: string; cwd: string; parentSession?: string } | null {
    const roots = this.registry.getTree().roots;
    if (roots.length === 0) return null;
    const header: { type: string; id: string; timestamp: string; cwd: string; parentSession?: string } = {
      type: 'header',
      id: this.rootSessionId ?? '',
      timestamp: new Date().toISOString(),
      cwd: this.runtime.cwd,
    };
    return header;
  }
  rename(_sessionId: string, _name: string): SessionMetadata | null { return this.registry.update(_sessionId, { name: _name }); }
  list(_options?: { includeDisposed?: boolean }): SessionMetadata[] { return this.registry.list(_options?.includeDisposed); }
  getActive(): SessionMetadata | null { return this.registry.getActive(); }
  getRoot(): SessionMetadata | null { return this.rootSessionId ? this.registry.get(this.rootSessionId) : null; }
  findByFilePath(filePath: string): SessionMetadata | null { return this.registry.findByFilePath(filePath); }
  getChildren(): SessionMetadata[] { return this.rootSessionId ? this.registry.getChildren(this.rootSessionId) : []; }
  getTree(): { roots: SessionTreeNode[] } { return this.registry.getTree(); }
  getHistory(_limit?: number): SessionHistoryEntry[] { return this.registry.getHistory(_limit); }
  getDiagnostics(): unknown { return buildDiagnostics(this.registry, this.rootSessionId, this.cleanupStats); }
  exportMetadata(): unknown { return buildExportMetadata(this.registry, this.rootSessionId); }
  async clearAll(): Promise<void> {
    const sessions = this.registry.list();
    for (const session of sessions) {
      await this.dispose(session.id);
    }
  }

  /* ── Session entry operations ─────────────────────────────────── */
  getEntry(_entryId: string): SessionMetadata | null { return this.registry.get(_entryId); }
  getEntryChildren(_parentId: string): SessionMetadata[] { return this.registry.getChildren(_parentId); }
  getEntryLabel(_id: string): string | undefined { return undefined; }
  getEntryBranch(_fromId?: string): SessionMetadata[] { return []; }
  getSessionEntryTree(): { roots: SessionTreeNode[] } { return this.registry.getTree(); }
  getLeafEntry(): SessionMetadata | null { return this.registry.getActive() ?? null; }
  getEntryCount(): number { return this.registry.list().length; }

  /* ── Session registry tag operations ──────────────────────────── */
  addTags(_sessionId: string, ..._tags: string[]): SessionMetadata | null { const meta = this.registry.get(_sessionId); if (!meta) return null; return this.registry.update(_sessionId, { tags: [...new Set([...meta.tags, ..._tags])] }); }
  removeTags(_sessionId: string, ..._tags: string[]): SessionMetadata | null { const meta = this.registry.get(_sessionId); if (!meta) return null; return this.registry.update(_sessionId, { tags: meta.tags.filter((tag) => !_tags.includes(tag)) }); }

  /* ── Private helper ───────────────────────────────────────────── */
  private _getSessionManagerEntry(_entryId: string): { sessionFile: string } | undefined {
    for (const meta of this.registry.list(true)) {
      if (meta.id === _entryId || meta.filePath === _entryId) return { sessionFile: meta.filePath };
    }
    return undefined;
  }
}
