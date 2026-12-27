import type { MultiSessionManager } from '../manager.js';
import type { ImageContent, TextContent } from '@earendil-works/pi-ai';

/* ── Messaging ─────────────────────────────────────────────────── */

export async function operationSessionSendUserMessage(
  mgr: MultiSessionManager,
  params: { content?: string; deliverAs?: 'steer' | 'followUp' }
): Promise<{ content: { type: string; text: string }[]; details: { operation: string; content: string; deliverAs: string | undefined } }> {
  const content = params.content;
  if (!content) {
    throw new Error('content is required for sessionSendUserMessage');
  }
  await mgr.sessionSendUserMessage(content, params.deliverAs);
  return {
    content: [{ type: 'text', text: `📨 User message sent: ${content}` }],
    details: { operation: 'sessionSendUserMessage', content, deliverAs: params.deliverAs },
  };
}

export async function operationSessionSendCustomMessage(
  mgr: MultiSessionManager,
  params: { customType?: string; content?: string | (TextContent | ImageContent)[]; display?: boolean; details?: unknown }
): Promise<{ content: { type: string; text: string }[]; details: { operation: string; customType: string; display: boolean } }> {
  if (!params.customType || params.content === undefined || params.display === undefined) {
    throw new Error('customType, content, and display are required for sessionSendCustomMessage');
  }
  await mgr.sessionSendCustomMessage(params.customType, params.content, params.display, params.details);
  return {
    content: [{ type: 'text', text: `💌 Custom message sent: ${params.customType}` }],
    details: { operation: 'sessionSendCustomMessage', customType: params.customType, display: params.display },
  };
}

export async function operationSessionSteer(
  mgr: MultiSessionManager,
  params: { text?: string }
): Promise<{ content: { type: string; text: string }[]; details: { operation: string; text: string; disposition: string } }> {
  const text = params.text;
  if (!text) {
    throw new Error('text is required for sessionSteer');
  }
  const result = await mgr.sessionSteer(text);
  return {
    content: [{ type: 'text', text: `🎯 Steer queued: ${result.disposition}` }],
    details: { operation: 'sessionSteer', text, disposition: result.disposition },
  };
}

export async function operationSessionFollowUp(
  mgr: MultiSessionManager,
  params: { text?: string }
): Promise<{ content: { type: string; text: string }[]; details: { operation: string; text: string; disposition: string } }> {
  const text = params.text;
  if (!text) {
    throw new Error('text is required for sessionFollowUp');
  }
  const result = await mgr.sessionFollowUp(text);
  return {
    content: [{ type: 'text', text: `⏭️ Follow-up queued: ${result.disposition}` }],
    details: { operation: 'sessionFollowUp', text, disposition: result.disposition },
  };
}

/* ── Queue ─────────────────────────────────────────────────────── */

export function operationSessionClearQueue(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; steering: string[]; followUp: string[] } } {
  const result = mgr.sessionClearQueue();
  return {
    content: [{ type: 'text', text: `🗑️ Queue cleared: ${result.steering.length} steering, ${result.followUp.length} follow-up` }],
    details: { operation: 'sessionClearQueue', steering: result.steering, followUp: result.followUp },
  };
}

export function operationPendingMessageCount(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; count: number } } {
  const count = mgr.pendingMessageCount;
  return {
    content: [{ type: 'text', text: `📬 Pending messages: ${count}` }],
    details: { operation: 'pendingMessageCount', count },
  };
}

export function operationGetSteeringMessages(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; messages: string[] } } {
  const messages = mgr.getSteeringMessages();
  return {
    content: [{ type: 'text', text: `🎯 Steering messages: ${messages.length}` }],
    details: { operation: 'getSteeringMessages', messages },
  };
}

export function operationGetFollowUpMessages(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; messages: string[] } } {
  const messages = mgr.getFollowUpMessages();
  return {
    content: [{ type: 'text', text: `⏭️ Follow-up messages: ${messages.length}` }],
    details: { operation: 'getFollowUpMessages', messages },
  };
}

/* ── Bash ──────────────────────────────────────────────────────── */

export function operationSessionRecordBashResult(
  mgr: MultiSessionManager,
  params: { command?: string; result?: unknown; excludeFromContext?: boolean }
): { content: { type: string; text: string }[]; details: { operation: string; command: string } } {
  const command = params.command;
  if (!command) {
    throw new Error('command is required for sessionRecordBashResult');
  }
  mgr.sessionRecordBashResult(command, params.result, params.excludeFromContext);
  return {
    content: [{ type: 'text', text: `💾 Bash result recorded: ${command}` }],
    details: { operation: 'sessionRecordBashResult', command },
  };
}

export function operationSessionAbortBash(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string } } {
  mgr.sessionAbortBash();
  return {
    content: [{ type: 'text', text: '🛑 Bash aborted' }],
    details: { operation: 'sessionAbortBash' },
  };
}

export function operationIsBashRunning(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; isBashRunning: boolean } } {
  const running = mgr.isBashRunning;
  return {
    content: [{ type: 'text', text: `💻 Is bash running: ${running}` }],
    details: { operation: 'isBashRunning', isBashRunning: running },
  };
}

export function operationHasPendingBashMessages(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; hasPendingBashMessages: boolean } } {
  const pending = mgr.hasPendingBashMessages;
  return {
    content: [{ type: 'text', text: `📬 Has pending bash messages: ${pending}` }],
    details: { operation: 'hasPendingBashMessages', hasPendingBashMessages: pending },
  };
}

/* ── Fork / context ───────────────────────────────────────────── */

export function operationGetUserMessagesForForking(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; messages: Array<{ entryId: string; text: string }> } } {
  const messages = mgr.getUserMessagesForForking();
  return {
    content: [{ type: 'text', text: `🍴 User messages for forking: ${messages.length}` }],
    details: { operation: 'getUserMessagesForForking', messages },
  };
}

export function operationGetContextUsage(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; contextUsage: unknown } } {
  const usage = mgr.getContextUsage();
  return {
    content: [{ type: 'text', text: `📊 Context usage: ${JSON.stringify(usage)}` }],
    details: { operation: 'getContextUsage', contextUsage: usage },
  };
}

export function operationGetLastAssistantText(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; text: string | undefined } } {
  const text = mgr.getLastAssistantText();
  return {
    content: [{ type: 'text', text: `💬 Last assistant text: ${text ?? '(none)'}` }],
    details: { operation: 'getLastAssistantText', text },
  };
}

/* ── Extension context ─────────────────────────────────────────── */

export function operationCreateReplacedSessionContext(
  mgr: MultiSessionManager,
  _params: unknown
): { content: { type: string; text: string }[]; details: { operation: string; context: unknown } } {
  const ctx = mgr.createReplacedSessionContext();
  return {
    content: [{ type: 'text', text: `🔄 Replaced session context created` }],
    details: { operation: 'createReplacedSessionContext', context: ctx },
  };
}

export function operationHasExtensionHandlers(
  mgr: MultiSessionManager,
  params: { eventType?: string }
): { content: { type: string; text: string }[]; details: { operation: string; eventType: string; hasHandlers: boolean } } {
  const eventType = params.eventType;
  if (!eventType) {
    throw new Error('eventType is required for hasExtensionHandlers');
  }
  const has = mgr.hasExtensionHandlers(eventType);
  return {
    content: [{ type: 'text', text: `🔌 Has extension handlers for ${eventType}: ${has}` }],
    details: { operation: 'hasExtensionHandlers', eventType, hasHandlers: has },
  };
}
