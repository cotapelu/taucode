import { messageBus } from './message-bus.js';
import type { ToolDefinition } from '@earendil-works/pi-coding-agent';
import type {
  AskQuestionParams,
  ChildErrorParams,
  ChildToParentMessage,
  CompleteParams,
  EmitFindingParams,
  ReportProgressParams,
} from './types.js';

/**
 * Current child agent ID (set by runtime when entering child context)
 */
let currentChildId: string | null = null;

const DEFAULT_CHILD_TIMEOUT_MS = 120000;

/**
 * Set the current child agent ID. Internal use only.
 * @param childId - The child session ID
 */
export function setCurrentChildId(childId: string): void {
  currentChildId = childId;
}

/**
 * Get the current child agent ID.
 * @returns The child session ID if inside child context, null otherwise
 */
export function getCurrentChildId(): string | null {
  return currentChildId;
}

/**
 * Get current child ID or throw if not in child context.
 * @throws {Error} If not inside a child agent
 */
function getCurrentChildIdOrThrow(): string {
  const id = currentChildId;
  if (id === null || id === '') throw new Error('Not inside child agent');
  return id;
}

/**
 * Send a message to the parent agent AS an explicit child id.
 *
 * Cycle 93: the id-explicit core. Tool DEFINITIONS built by
 * buildChildToolDefinitions() bind the child id at construction, so their
 * routing is correct even when concurrent children churn the global pointer
 * (the old pointer-only mechanism misattributed parallel children's messages).
 */
function sendToParentAs(childId: string, message: ChildToParentMessage): void {
  messageBus.sendToParent(message, childId);
}

/**
 * Report progress update to the parent agent.
 *
 * Displays a checkpoint message and sends progress details upstream.
 *
 * @param params - Progress parameters (checkpoint, details, etc.)
 * @returns Tool result with progress content
 */
function reportProgressAs(childId: string, params: ReportProgressParams): { content: { type: 'text'; text: string }[]; details: ReportProgressParams } {
  sendToParentAs(childId, { type: 'progress', payload: params });
  return { content: [{ type: 'text' as const, text: `Progress: ${params.checkpoint}` }], details: params };
}

export function reportProgress(params: ReportProgressParams): { content: { type: 'text'; text: string }[]; details: ReportProgressParams } {
  return reportProgressAs(getCurrentChildIdOrThrow(), params);
}

/**
 * Ask a question to the parent agent and wait for a response.
 *
 * Blocks (up to 120s) for parent input. Used for interactive child agents.
 *
 * @param params - Question parameters (question, details, etc.)
 * @returns Promise resolving to parent's response text
 * @throws {Error} If not called from within child context
 */
function askQuestionAs(childId: string, params: AskQuestionParams): Promise<{ content: { type: 'text'; text: string }[] }> {
  sendToParentAs(childId, { type: 'question', payload: params });

  return new Promise<{ content: { type: 'text'; text: string }[] }>((resolve) => {
    const timer = setTimeout(() => resolve({ content: [{ type: 'text', text: 'timeout' }] }), DEFAULT_CHILD_TIMEOUT_MS);

    // Subscribe on the BOUND id: with the old pointer-only mechanism a
    // concurrent child could overwrite currentChildId between the question
    // and the parent's answer, delivering the answer to the wrong child.
    const unsub = messageBus.onIncomingMessage(childId, (msg) => {
      if (msg.type === 'input') {
        clearTimeout(timer);
        unsub();
        const payload = (msg as { payload?: unknown }).payload;
        const text = typeof payload === 'string' ? payload : JSON.stringify(payload);
        resolve({ content: [{ type: 'text', text }] });
      }
    });
  });
}

export function askQuestion(params: AskQuestionParams): Promise<{ content: { type: 'text'; text: string }[] }> {
  return askQuestionAs(getCurrentChildIdOrThrow(), params);
}

/**
 * Signal successful completion of a child agent task.
 *
 * Sends a result message to the parent and returns a completion confirmation.
 *
 * @param params - Completion parameters (result, artifacts, status, etc.)
 * @returns Tool result with completion details
 */
function completeAs(childId: string, params: CompleteParams): { content: { type: 'text'; text: string }[]; details: CompleteParams } {
  sendToParentAs(childId, { type: 'result', payload: params });
  return { content: [{ type: 'text' as const, text: 'Completed' }], details: params };
}

export function complete(params: CompleteParams): { content: { type: 'text'; text: string }[]; details: CompleteParams } {
  return completeAs(getCurrentChildIdOrThrow(), params);
}

/**
 * Signal error/failed completion from child agent.
 *
 * Sends an error message to the parent with failure details.
 *
 * @param params - Error parameters (message, error type, stack, etc.)
 * @returns Tool result with error details
 */
function errorAs(childId: string, params: ChildErrorParams): { content: { type: 'text'; text: string }[]; details: ChildErrorParams } {
  sendToParentAs(childId, { type: 'error', payload: params });
  return { content: [{ type: 'text' as const, text: `Error: ${params.message}` }], details: params };
}

export function error(params: ChildErrorParams): { content: { type: 'text'; text: string }[]; details: ChildErrorParams } {
  return errorAs(getCurrentChildIdOrThrow(), params);
}

/**
 * Emit a finding to the parent agent immediately.
 *
 * Child calls this every time it discovers something (e.g. a bug, a suspicious file,
 * a security issue) instead of waiting until the end to dump everything.
 *
 * @param params - Finding parameters (file, line, snippet, severity, message)
 * @returns Tool result with finding content
 */
function emitFindingAs(childId: string, params: EmitFindingParams): { content: { type: 'text'; text: string }[]; details: EmitFindingParams } {
  sendToParentAs(childId, { type: 'finding', payload: { ...params, childId } });
  return { content: [{ type: 'text' as const, text: `Finding emitted: ${params.file}` }], details: params };
}

export function emitFinding(params: EmitFindingParams): { content: { type: 'text'; text: string }[]; details: EmitFindingParams } {
  return emitFindingAs(getCurrentChildIdOrThrow(), params);
}

/**
 * Child agent tool set for communication with parent.
 *
 * Provides: reportProgress, askQuestion, complete, error, emitFinding
 */
export const childTools = { reportProgress, askQuestion, complete, error, emitFinding };

/**
 * Build the child session's ToolDefinitions with the child id BOUND in each
 * execute closure (Cycle 93).
 *
 * Why definitions instead of the bare functions: the runtime passes these via
 * `customTools` when creating the child session, so the advertised child->
 * parent channel (reportProgress / askQuestion / complete / error /
 * emitFinding) actually exists for the child agent — previously the functions
 * were exported but never registered, and the child prompt told it to call
 * emitFinding while the tool was absent from its toolset. Binding the id at
 * construction also removes the global-pointer race: concurrent children can
 * churn `currentChildId` without misrouting each other's messages.
 */

function reportProgressDefinition(childId: string): ToolDefinition {
  return {
    name: 'reportProgress',
    label: 'Report Progress',
    description: 'Send a progress checkpoint to the parent agent. Call this at meaningful milestones so the parent can track your work without blocking.',
    parameters: {
      type: 'object',
      properties: {
        checkpoint: { type: 'string', description: 'Short checkpoint label (what just completed)' },
        data: { type: 'object', description: 'Optional structured data for the checkpoint' },
      },
      required: ['checkpoint'],
    },
    execute: (_toolCallId: string, params: unknown) =>
      Promise.resolve(reportProgressAs(childId, params as ReportProgressParams)),
  };
}

function askQuestionDefinition(childId: string): ToolDefinition {
  return {
    name: 'askQuestion',
    label: 'Ask Question',
    description: 'Ask the parent agent a question and wait (up to 120s) for the answer. Use when you are blocked or a decision needs the parent.',
    parameters: {
      type: 'object',
      properties: {
        question: { type: 'string', description: 'The question to ask' },
        options: { type: 'array', items: { type: 'string' }, description: 'Optional selectable options' },
      },
      required: ['question'],
    },
    // AgentToolResult requires `details`; askQuestionAs keeps its historical
    // {content}-only contract for the pointer path, so the DEFINITION wraps.
    execute: async (_toolCallId: string, params: unknown) => {
      const result = await askQuestionAs(childId, params as AskQuestionParams);
      return { ...result, details: params };
    },
  };
}

function completeDefinition(childId: string): ToolDefinition {
  return {
    name: 'complete',
    label: 'Complete Task',
    description: 'Signal that the task is finished. Sends the final result to the parent agent.',
    parameters: {
      type: 'object',
      properties: {
        output: { type: 'object', description: 'The final output/result of the task' },
        artifacts: { type: 'array', items: { type: 'string' }, description: 'Optional artifact paths/ids produced' },
      },
      required: ['output'],
    },
    execute: (_toolCallId: string, params: unknown) =>
      Promise.resolve(completeAs(childId, params as CompleteParams)),
  };
}

function errorDefinition(childId: string): ToolDefinition {
  return {
    name: 'error',
    label: 'Report Error',
    description: 'Signal a task failure to the parent agent with the error details.',
    parameters: {
      type: 'object',
      properties: {
        message: { type: 'string', description: 'What failed' },
        recoverable: { type: 'boolean', description: 'Whether the failure can be recovered/retried' },
      },
      required: ['message', 'recoverable'],
    },
    execute: (_toolCallId: string, params: unknown) =>
      Promise.resolve(errorAs(childId, params as ChildErrorParams)),
  };
}

function emitFindingDefinition(childId: string): ToolDefinition {
  return {
    name: 'emitFinding',
    label: 'Emit Finding',
    description: 'Emit a discovery (bug, suspicious file, security issue) to the parent IMMEDIATELY, without waiting for task end.',
    parameters: {
      type: 'object',
      properties: {
        file: { type: 'string', description: 'File the finding refers to' },
        line: { type: 'number', description: 'Optional line number' },
        snippet: { type: 'string', description: 'Optional code snippet' },
        severity: { type: 'string', enum: ['info', 'warning', 'error'], description: 'Finding severity' },
        message: { type: 'string', description: 'The finding' },
      },
      required: ['file', 'severity', 'message'],
    },
    execute: (_toolCallId: string, params: unknown) =>
      Promise.resolve(emitFindingAs(childId, params as EmitFindingParams)),
  };
}

export function buildChildToolDefinitions(childId: string): ToolDefinition[] {
  return [
    reportProgressDefinition(childId),
    askQuestionDefinition(childId),
    completeDefinition(childId),
    errorDefinition(childId),
    emitFindingDefinition(childId),
  ];
}
