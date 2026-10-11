import experimentsData from '../../../data/experiments.json';
import saffireData from '../../../data/saffire.json';
import luciData from '../../../data/luci.json';
import sourcesData from '../../../data/sources.json';
import findingsData from '../../../data/findings.json';

export const fullExperiments = experimentsData;
export const fullSaffireRuns = saffireData;
export const fullLuciRuns = luciData;
export const fullSources = sourcesData;
export const fullFindings = findingsData;

export const CORPUS_SUMMARY = {
  bassTests: fullExperiments.length,
  saffireRuns: fullSaffireRuns.length,
  luciRuns: fullLuciRuns.length,
  totalFlightTests: fullExperiments.length + fullSaffireRuns.length + fullLuciRuns.length,
  sources: fullSources.length,
  findings: fullFindings.length,
} as const;

export const EVIDENCE_LADDER_RUNGS = [
  { id: 'direct', label: 'Direct Evidence', description: 'NASA flight test matching target gravity, atmosphere, flow, and material.' },
  { id: 'analogous', label: 'Analogous Evidence', description: 'Same material or gravity regime under nearby oxygen/pressure conditions.' },
  { id: 'mechanistic', label: 'Mechanistic Physics', description: 'Transport/extinction physics from ACME, FLEX, or ground drop towers.' },
  { id: 'gap', label: 'Research Gap', description: 'Untested combination; requires new flight data rather than extrapolation.' },
] as const;

export const EXPLORATION_ATMOSPHERES = [
  {
    id: 'ea-a',
    name: 'Exploration Atmosphere A (EA-A)',
    oxygenPct: 34.0,
    pressureKpa: 56.5,
    reference: 'NASA Exploration Atmospheres Study (NTRS 20220009546)',
    notes: 'Normoxic-equivalent lunar/transit habitat target; exceeds standard BASS-II/Saffire O2 test envelope.',
  },
  {
    id: 'ea-alt',
    name: 'Alternate Exploration Atmosphere (EA-Alt)',
    oxygenPct: 28.5,
    pressureKpa: 66.2,
    reference: 'NASA Exploration Atmosphere Tests 3-4 & 6 (NTRS 20240013238 / 20260003261)',
    notes: 'Intermediate elevated-O2 habitat configuration; partially bridged by ISS reduced-pressure context.',
  },
] as const;

export interface CorpusRankQuery {
  oxygenPct: number;
  flowCmS: number;
  pressureKpa: number;
  gravity?: 'microgravity' | 'lunar' | 'martian';
  material?: string;
}

/** Multi-criteria weighted Euclidean-Gaussian similarity ranker across the 56 BASS-II tests. */
export function rankCorpusExperiments(query: CorpusRankQuery) {
  const weights = { o2: 0.35, flow: 0.25, pressure: 0.15, gravity: 0.15, material: 0.10 };
  const scales = { o2: 4.0, flow: 6.0, pressure: 15.0 };

  return fullExperiments
    .map((exp) => {
      const o2Diff = exp.oxygen_vol_pct != null ? (exp.oxygen_vol_pct - query.oxygenPct) / scales.o2 : 2.0;
      const flowVal = exp.flow_initial_cm_s ?? exp.flow_final_cm_s;
      const flowDiff = flowVal != null ? (flowVal - query.flowCmS) / scales.flow : 2.0;
      const [pLo = 101.3, pHi = 101.3] = Array.isArray(exp.pressure_kpa_range) ? exp.pressure_kpa_range : [];
      const pVal = exp.pressure_kpa ?? (Array.isArray(exp.pressure_kpa_range) ? (pLo + pHi) / 2 : null);
      const pDiff = pVal != null ? (pVal - query.pressureKpa) / scales.pressure : 1.5;

      const gravMatch = !query.gravity || query.gravity === 'microgravity' ? 0 : 1.5;
      const matMatch = !query.material || exp.material.toLowerCase().includes(query.material.toLowerCase()) ? 0 : 1.2;

      const distSq =
        weights.o2 * o2Diff * o2Diff +
        weights.flow * flowDiff * flowDiff +
        weights.pressure * pDiff * pDiff +
        weights.gravity * gravMatch * gravMatch +
        weights.material * matMatch * matMatch;

      const similarity = Math.exp(-distSq);
      return { experiment: exp, similarity, distance: Math.sqrt(distSq) };
    })
    .sort((a, b) => b.similarity - a.similarity);
}
