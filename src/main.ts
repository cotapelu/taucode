/**
 * Agent entry point.
 *
 * Bootstraps the AgentSessionRuntime via `src/runtime/` and starts the
 * InteractiveMode TUI. All runtime-related logic lives in `src/runtime/`.
 *
 * `InteractiveMode` from `@earendil-works/pi-coding-agent` requires the real
 * `AgentSessionRuntime`, so we pass it directly.
 */

import { InteractiveMode } from '@earendil-works/pi-coding-agent';

import { createLogger, getRunId } from './logger.js';
import { createRuntime, type RuntimeOptions } from './runtime/index.js';
import { bootMark } from './utils/boot-mark.js';

const logger = createLogger('main');

/**
 * Khởi động agent với cwd tùy chọn
 */
export async function main(cwd: string = process.cwd()): Promise<void> {
  bootMark('main-start');
  const correlationId = getRunId();
  logger.info('Agent starting', { cwd, correlationId });
  const runtime = await createRuntime({ cwd });
  bootMark('main-after-createRuntime');
  bootMark('main-before-interactiveMode');
  await new InteractiveMode(runtime, {}).run();
  bootMark('main-after-interactiveMode-run');
  logger.info('Agent stopped', { correlationId });
}

/**
 * Tạo runtime cho CLI, tôn trọng session được yêu cầu resume.
 * Re-exported from `src/runtime/lifecycle.js` for backward compatibility.
 */
export { createRuntime, type RuntimeOptions };
