import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  CORPUS_SUMMARY,
  EVIDENCE_LADDER_RUNGS,
  EXPLORATION_ATMOSPHERES,
  assessCorpusEvidence,
  corpusToCsv,
  fullExperiments,
  rankCorpusExperiments,
  searchFullCorpus,
} from '@astraflame/science';
import { BOOTSTRAPS, deployedSnapshot, gate, predict } from '../../apps/web/lib/model-lab';
import { classifyRegime } from '../../apps/web/lib/flame-lab';
import { experiments } from '../../apps/web/lib/data';

describe('AstraFlame Corpus, Calibration & Safety Gate', () => {
  it('loads the complete 78-test NASA corpus, 62 findings, and 19 NTRS sources', () => {
    expect(CORPUS_SUMMARY.bassTests).toBe(56);
    expect(CORPUS_SUMMARY.saffireRuns).toBe(20);
    expect(CORPUS_SUMMARY.luciRuns).toBe(2);
    expect(CORPUS_SUMMARY.totalFlightTests).toBe(78);
    expect(CORPUS_SUMMARY.findings).toBe(62);
    expect(CORPUS_SUMMARY.sources).toBe(19);
    expect(EVIDENCE_LADDER_RUNGS).toHaveLength(4);
    expect(EXPLORATION_ATMOSPHERES).toHaveLength(2);
  });

  it('calibrates BASS-II B20 to 17.4 vol% O2 with Table A.1 citation and no UTF-8 BOM', () => {
    const raw = readFileSync(resolve('apps/web/data/experiments.json'));
    expect(raw[0] === 0xef && raw[1] === 0xbb && raw[2] === 0xbf).toBe(false);

    const b20 = fullExperiments.find((e) => e.id === 'bass2-B20');
    expect(b20).toBeDefined();
    expect(b20?.oxygen_vol_pct).toBe(17.4);
    expect(b20?.provenance?.notes?.oxygen_vol_pct).toContain('Table A.1');
    expect(b20?.provenance?.notes?.oxygen_vol_pct).toContain('112');
    expect(b20?.provenance?.notes?.oxygen_vol_pct).toContain('104');
  });

  it('ranks closer O2/flow/material conditions higher in multi-criteria ranker', () => {
    const ranked = rankCorpusExperiments({
      oxygenPct: 17.4,
      flowCmS: 5,
      pressureKpa: 99.3,
      gravity: 'microgravity',
      material: 'PMMA',
    });
    expect(ranked[0]?.similarity).toBeGreaterThan(0.8);
    expect(ranked[0]?.similarity).toBeGreaterThanOrEqual(ranked[1]?.similarity ?? 0);
  });

  it('uses N=1000 bootstraps and honestly abstains outside the physics domain', () => {
    expect(BOOTSTRAPS).toBe(1000);
    const snap = deployedSnapshot(experiments);

    const inDomain = { material: 'PMMA', gravity: 'microgravity' as const, o2: 17.4, kpa: 99.3, flow: 5 };
    expect(gate(snap, inDomain).status).toBe('in');
    const predIn = predict(snap, inDomain);
    expect(predIn).not.toBeNull();
    expect(predIn!.lo).toBeLessThanOrEqual(predIn!.p);
    expect(predIn!.p).toBeLessThanOrEqual(predIn!.hi);

    const lunarEaA = { material: 'PMMA', gravity: 'lunar' as const, o2: 34.0, kpa: 56.5, flow: 3 };
    expect(gate(snap, lunarEaA).status).toBe('out');
    expect(predict(snap, lunarEaA)).toBeNull();
  });

  it('classifies combustion regimes consistently across microgravity, blow-off, and Earth 1g', () => {
    expect(classifyRegime({ gravity: 'orbit', o2: 16.5, kpa: 101.3, flow: 1, material: 'PMMA' }, 'extinguished', false).id).toBe('radiative-extinction');
    expect(classifyRegime({ gravity: 'orbit', o2: 18.0, kpa: 101.3, flow: 20, material: 'PMMA' }, 'extinguished', true).id).toBe('convective-blowoff');
    expect(classifyRegime({ gravity: 'orbit', o2: 18.5, kpa: 101.3, flow: 4, material: 'PMMA' }, 'sustained').id).toBe('oscillatory-flicker');
    expect(classifyRegime({ gravity: 'earth', o2: 21, kpa: 101.3, flow: 0, material: 'PMMA' }, 'sustained').id).toBe('soot-forming');
    expect(classifyRegime({ gravity: 'orbit', o2: 13.5, kpa: 101.3, flow: 5, material: 'PMMA' }, 'not_ignited').id).toBe('below-limit');
  });

  it('searches all 78 corpus records, serializes CSV, and assesses 4-rung evidence ladder', () => {
    const all = searchFullCorpus();
    expect(all).toHaveLength(78);
    expect(searchFullCorpus({ family: 'saffire' })).toHaveLength(20);
    expect(searchFullCorpus({ family: 'luci' })).toHaveLength(2);

    const csv = corpusToCsv(all.slice(0, 2));
    expect(csv.split('\n')).toHaveLength(3);
    expect(csv).toContain('id,family,label,material');

    const directVerdict = assessCorpusEvidence({ oxygenPct: 17.4, flowCmS: 5, pressureKpa: 101.3, gravity: 'microgravity', material: 'PMMA' });
    expect(directVerdict.ladderRung.id).toBe('direct');
    expect(directVerdict.abstainRecommended).toBe(false);

    const gapVerdict = assessCorpusEvidence({ oxygenPct: 34.0, flowCmS: 20, pressureKpa: 56.5, gravity: 'lunar', material: 'PMMA' });
    expect(gapVerdict.ladderRung.id).toBe('gap');
    expect(gapVerdict.abstainRecommended).toBe(true);
  });
});
