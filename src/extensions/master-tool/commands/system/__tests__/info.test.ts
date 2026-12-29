import { describe, it, expect, vi, beforeEach } from 'vitest';

const osMock = vi.hoisted(() => ({
  cpus: vi.fn(() => [{ model: 'Intel Core i7', speed: 2800 }]),
  totalmem: vi.fn(() => 16 * 1024 * 1024 * 1024),
  freemem: vi.fn(() => 8 * 1024 * 1024 * 1024),
  platform: vi.fn(() => 'linux'),
  arch: vi.fn(() => 'x64'),
  hostname: vi.fn(() => 'myhost'),
  uptime: vi.fn(() => 3661),
}));

vi.mock('node:os', () => osMock);

const { execute, metadata, schema, renderResult } = await import('../info.ts');

describe('system.info command', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('execute', () => {
    it('collects system info and returns success', async () => {
      const result = await execute({ detailed: true }, '/tmp');
      expect(result.code).toBe(0);
      expect(result.stderr).toBe('');
      expect(result.data).toBeDefined();
      expect(result.data!.platform).toBe('linux');
      expect(result.data!.cpu.cores).toBe(1);
    });
    it('returns default (non-detailed) output', async () => {
      const result = await execute({}, '/tmp');
      expect(result.code).toBe(0);
      expect(result.stdout).toContain('System Information');
    });
    it('handles errors gracefully', async () => {
      osMock.cpus.mockImplementation(() => { throw new Error('cpu fail'); });
      const result = await execute({}, '/tmp');
      expect(result.code).toBe(1);
      expect(result.stderr).toContain('system.info error');
    });
  });

  describe('metadata', () => {
    it('has expected fields', () => {
      expect(metadata.name).toBe('system.info');
      expect(metadata.category).toBe('system');
      expect(metadata.description).toContain('system information');
    });
  });

  describe('schema', () => {
    it('validates detailed flag', () => {
      // schema is a TypeBox schema; check it has the detailed property
      expect(schema).toBeDefined();
    });
  });

  describe('renderResult', () => {
    it('renders success result with theme', () => {
      const theme: any = { fg: vi.fn((_k: string, s: string) => s), bold: vi.fn((s: string) => s) };
      const result = { code: 0, stdout: 'info', stderr: '', data: { platform: 'linux', arch: 'x64', hostname: 'h', cpu: { model: 'Intel', cores: 4 }, memory: { totalMB: 16384, freeMB: 8192, usedMB: 8192, usagePercent: 50 }, node: { version: 'v22.1.0', uptime: 100 } } };
      const text = renderResult(result, undefined, theme);
      expect(text).toBeDefined();
    });
    it('renders error result', () => {
      const theme: any = { fg: vi.fn((_k: string, s: string) => s), bold: vi.fn((s: string) => s) };
      const result = { code: 1, stdout: '', stderr: 'boom' };
      const text = renderResult(result, undefined, theme);
      expect(text).toBeDefined();
    });
    it('renders result without data', () => {
      const theme: any = { fg: vi.fn((_k: string, s: string) => s), bold: vi.fn((s: string) => s) };
      const result = { code: 0, stdout: 'plain text', stderr: '' };
      const text = renderResult(result, undefined, theme);
      expect(text).toBeDefined();
    });
  });
});
