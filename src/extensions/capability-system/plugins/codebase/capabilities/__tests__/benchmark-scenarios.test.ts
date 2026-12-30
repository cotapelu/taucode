import { describe, it, expect, vi, beforeEach } from 'vitest';

const parseInWorkerMock = vi.hoisted(() => ({ parseInWorker: vi.fn() }));
const fspMock = vi.hoisted(() => ({
  readdir: vi.fn(() => ['safe_edit.ts']),
  readFile: vi.fn(() => Promise.resolve('export const x = 1;')),
  writeFile: vi.fn(() => Promise.resolve()),
  mkdtemp: vi.fn(() => Promise.resolve('/tmp/bench-safe-edit-abc')),
  rm: vi.fn(() => Promise.resolve()),
}));

vi.mock('../parser-worker.js', () => ({ parseInWorker: parseInWorkerMock.parseInWorker }));
vi.mock('fs', () => ({ promises: fspMock }));

const {
  capabilitiesDirCandidates,
  capabilitiesDir,
  benchAnalyzeFile,
  benchSafeEdit,
  benchCallGraph,
  benchDependencyTree,
  benchCustom,
  benchmarkScenarios,
  runIteration,
} = await import('../benchmark-scenarios.ts');

describe('benchmark-scenarios', () => {
  beforeEach(() => {
    parseInWorkerMock.parseInWorker.mockClear();
    fspMock.readdir.mockClear();
    fspMock.readFile.mockClear();
    fspMock.writeFile.mockClear();
    fspMock.mkdtemp.mockClear();
    fspMock.rm.mockClear();
    parseInWorkerMock.parseInWorker.mockResolvedValue({ type: 'Program' });
    fspMock.readdir.mockResolvedValue(['safe_edit.ts']);
    fspMock.readFile.mockResolvedValue('export const x = 1;');
    fspMock.writeFile.mockResolvedValue(undefined);
    fspMock.mkdtemp.mockResolvedValue('/tmp/bench-safe-edit-abc');
    fspMock.rm.mockResolvedValue(undefined);
  });

  describe('capabilitiesDirCandidates', () => {
    it('returns selfDir and nested dir', () => {
      const dirs = capabilitiesDirCandidates();
      expect(dirs).toHaveLength(2);
      expect(dirs[1]).toContain('extensions/capability-system/plugins/codebase/capabilities');
    });
  });

  describe('capabilitiesDir', () => {
    it('returns first dir that has .ts files', async () => {
      const dir = await capabilitiesDir();
      expect(dir).toContain('capabilities');
    });
    it('falls back to first candidate when no dir has .ts', async () => {
      fspMock.readdir.mockRejectedValue(new Error('ENOENT'));
      const dir = await capabilitiesDir();
      expect(dir).toBe(capabilitiesDirCandidates()[0]);
    });
  });

  describe('benchAnalyzeFile', () => {
    it('parses a .ts file from capabilities dir', async () => {
      await benchAnalyzeFile();
      expect(fspMock.readFile).toHaveBeenCalled();
      expect(parseInWorkerMock.parseInWorker).toHaveBeenCalledWith('export const x = 1;');
    });
    it('returns early when no target file', async () => {
      fspMock.readdir.mockResolvedValue(['test-file.ts']);
      await benchAnalyzeFile();
      expect(parseInWorkerMock.parseInWorker).not.toHaveBeenCalled();
    });
  });

  describe('benchSafeEdit', () => {
    it('runs safe edit scenario', async () => {
      const execMock = vi.fn().mockResolvedValue({ code: 0, stdout: '', stderr: '' });
      const ctx = { exec: execMock };
      await benchSafeEdit('/tmp', ctx as any);
      expect(fspMock.mkdtemp).toHaveBeenCalled();
      expect(fspMock.writeFile).toHaveBeenCalled();
      expect(fspMock.rm).toHaveBeenCalled();
    });
  });

  describe('benchCallGraph', () => {
    it('runs call graph scenario', async () => {
      // Cycle-94 test-quality: smoke-by-design (bench fns return void); make
      // the contract explicit — resolves cleanly on representative input.
      await expect(benchCallGraph('/tmp', {} as any, 'safe_edit.ts')).resolves.toBeUndefined();
    });
  });

  describe('benchDependencyTree', () => {
    it('runs dependency tree scenario', async () => {
      // Cycle-94: smoke-by-design — explicit resolves contract (see above).
      await expect(benchDependencyTree('/tmp', {} as any)).resolves.toBeUndefined();
    });
  });

  describe('benchCustom', () => {
    it('throws when customFile missing', async () => {
      await expect(benchCustom('')).rejects.toThrow("Scenario 'custom' requires");
    });
    it('parses the custom file', async () => {
      fspMock.readFile.mockResolvedValueOnce('const x = 1;');
      await benchCustom('/some/file.ts');
      expect(fspMock.readFile).toHaveBeenCalledWith('/some/file.ts', 'utf-8');
      expect(parseInWorkerMock.parseInWorker).toHaveBeenCalledWith('const x = 1;');
    });
  });

  describe('benchmarkScenarios', () => {
    it('returns all scenario keys', () => {
      const scenarios = benchmarkScenarios('/tmp', undefined, {} as any);
      expect(scenarios.analyze_file).toBeDefined();
      expect(scenarios.safe_edit).toBeDefined();
      expect(scenarios.call_graph_small).toBeDefined();
      expect(scenarios.call_graph_large).toBeDefined();
      expect(scenarios.dependency_tree_deep).toBeDefined();
      expect(scenarios.custom).toBeDefined();
    });
    it('custom throws when no customFile', () => {
      const scenarios = benchmarkScenarios('/tmp', undefined, {} as any);
      expect(() => scenarios.custom()).toThrow("Scenario 'custom' requires");
    });
  });

  describe('runIteration', () => {
    it('runs known scenario', async () => {
      // Cycle-94: smoke-by-design — explicit resolves contract; the unknown
      // scenario's rejection is asserted in the next test.
      await expect(runIteration('analyze_file', '/tmp')).resolves.toBeUndefined();
    });
    it('throws on unknown scenario', async () => {
      await expect(runIteration('unknown_scenario', '/tmp')).rejects.toThrow('Unknown scenario');
    });
  });
});
