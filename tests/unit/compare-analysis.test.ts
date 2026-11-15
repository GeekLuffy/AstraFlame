import { describe, it, expect } from 'vitest';
import { analyze, type CompareRecord } from '../../apps/web/lib/compare';

function makeRecord(overrides: Partial<CompareRecord> = {}): CompareRecord {
  return {
    id: 'test-1',
    family: 'bass2',
    label: 'BASS-II B20',
    href: '/experiments/test-1',
    material: 'SIBAL fabric',
    thicknessMm: 0.2,
    widthMm: 10,
    flowDirection: 'concurrent',
    airflow: '5 cm/s',
    airflowCmS: 5,
    oxygen: 17.4,
    pressureKpa: [99.3, 99.3],
    outcome: 'sustained',
    outcomeCode: 'sustained_no_blowoff',
    outcomeLabel: 'Sustained ignition',
    note: 'Steady flame',
    cite: null,
    ...overrides,
  };
}

describe('Controlled Comparison Analysis', () => {
  it('identifies a single changed variable as a controlled fair test', () => {
    const a = makeRecord({ id: 'a', label: 'Test A', oxygen: 17.4, outcome: 'sustained', outcomeLabel: 'Sustained' });
    const b = makeRecord({ id: 'b', label: 'Test B', oxygen: 15.0, outcome: 'extinguished', outcomeLabel: 'Extinguished' });

    const result = analyze([a, b]);

    expect(result.changed).toHaveLength(1);
    expect(result.changed[0]!.label).toBe('Oxygen');
    expect(result.held.map((h) => h.label)).toContain('Material');
    expect(result.held.map((h) => h.label)).toContain('Airflow');
    expect(result.canSay).toEqual(
      expect.arrayContaining([expect.stringContaining('The recorded outcome changed when the recorded oxygen changed')])
    );
  });

  it('flags confounded tests when multiple variables differ simultaneously', () => {
    const a = makeRecord({ id: 'a', label: 'Test A', oxygen: 17.4, airflowCmS: 5 });
    const b = makeRecord({ id: 'b', label: 'Test B', oxygen: 21.0, airflowCmS: 12, material: 'PMMA' });

    const result = analyze([a, b]);

    expect(result.changed.length).toBeGreaterThanOrEqual(3);
    expect(result.cantSay).toEqual(
      expect.arrayContaining([expect.stringContaining('Which of the')])
    );
  });

  it('warns when comparisons cross physical experimental families (BASS-II vs Saffire)', () => {
    const a = makeRecord({ id: 'a', family: 'bass2' });
    const b = makeRecord({ id: 'b', family: 'saffire' });

    const result = analyze([a, b]);

    expect(result.crossFamily).not.toBeNull();
    expect(result.cantSay).toEqual(
      expect.arrayContaining([expect.stringContaining('different experiments with different sample sizes')])
    );
  });
});
