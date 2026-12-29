import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock path resolves relative to THIS file:
// src/project-profile/__tests__/detect.test.ts
// Module under test: src/project-profile/detect.ts

const sizeMock = vi.hoisted(() => ({ detectSize: vi.fn() }));
const riskMock = vi.hoisted(() => ({ detectRisk: vi.fn() }));
const deploymentMock = vi.hoisted(() => ({ detectDeployment: vi.fn() }));
const teamMock = vi.hoisted(() => ({ detectTeam: vi.fn() }));
const bootMarkMock = vi.hoisted(() => ({ bootMark: vi.fn() }));

vi.mock('../size.js', () => ({ detectSize: sizeMock.detectSize }));
vi.mock('../risk.js', () => ({ detectRisk: riskMock.detectRisk }));
vi.mock('../deployment.js', () => ({ detectDeployment: deploymentMock.detectDeployment }));
vi.mock('../team.js', () => ({ detectTeam: teamMock.detectTeam }));
vi.mock('../../utils/boot-mark.js', () => ({ bootMark: bootMarkMock.bootMark }));

const { detectProjectProfile } = await import('../detect.ts');

describe('detectProjectProfile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sizeMock.detectSize.mockResolvedValue({ category: 'medium', loc: 5000 } as any);
    riskMock.detectRisk.mockResolvedValue({ level: 'low', keywords: {} } as any);
    deploymentMock.detectDeployment.mockResolvedValue({ type: 'cloud', provider: 'gcp' } as any);
    teamMock.detectTeam.mockResolvedValue({ authors: 3, commits: 100 } as any);
  });

  it('runs all four detectors and returns combined profile', async () => {
    const result = await detectProjectProfile('/home/user/project');
    expect(sizeMock.detectSize).toHaveBeenCalled();
    expect(riskMock.detectRisk).toHaveBeenCalled();
    expect(deploymentMock.detectDeployment).toHaveBeenCalled();
    expect(teamMock.detectTeam).toHaveBeenCalled();
    expect(result.size).toEqual({ category: 'medium', loc: 5000 });
    expect(result.risk).toEqual({ level: 'low', keywords: {} });
    expect(result.deployment).toEqual({ type: 'cloud', provider: 'gcp' });
    expect(result.team).toEqual({ authors: 3, commits: 100 });
    expect(result.evidence).toBeDefined();
  });

  it('marks boot stages in order', async () => {
    await detectProjectProfile('/home/user/project');
    const calls = bootMarkMock.bootMark.mock.calls.map(c => c[0]);
    expect(calls).toContain('detectProfile-start');
    expect(calls).toContain('detectSize');
    expect(calls).toContain('detectRisk');
    expect(calls).toContain('detectDeployment');
    expect(calls).toContain('detectTeam');
    expect(calls).toContain('detectProfile-end');
  });

  it('passes cwd to each detector', async () => {
    await detectProjectProfile('/custom/cwd');
    expect(sizeMock.detectSize).toHaveBeenCalledWith('/custom/cwd', expect.anything());
    expect(riskMock.detectRisk).toHaveBeenCalledWith('/custom/cwd', expect.anything());
    expect(deploymentMock.detectDeployment).toHaveBeenCalledWith('/custom/cwd', expect.anything());
    expect(teamMock.detectTeam).toHaveBeenCalledWith('/custom/cwd', expect.anything());
  });

  it('passes the same evidence object to all detectors', async () => {
    await detectProjectProfile('/home/user/project');
    const evidenceArg = sizeMock.detectSize.mock.calls[0][1];
    expect(riskMock.detectRisk).toHaveBeenCalledWith(expect.anything(), evidenceArg);
    expect(deploymentMock.detectDeployment).toHaveBeenCalledWith(expect.anything(), evidenceArg);
    expect(teamMock.detectTeam).toHaveBeenCalledWith(expect.anything(), evidenceArg);
  });
});
