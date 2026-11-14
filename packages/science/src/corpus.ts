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
  gravity?: 'microgravity' | 'lunar' | 'martian' | undefined;
  material?: string | undefined;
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

export interface NormalizedCorpusRecord {
  id: string;
  family: 'bass2' | 'saffire' | 'luci';
  label: string;
  material: string;
  gravity: 'microgravity' | 'lunar';
  oxygenPct: number | null;
  pressureKpa: number | null;
  flowCmS: number | null;
  outcome: string;
  sourceId: string;
}

export interface CorpusSearchFilter {
  family?: 'bass2' | 'saffire' | 'luci' | undefined;
  material?: string | undefined;
  minO2?: number | undefined;
  maxO2?: number | undefined;
  q?: string | undefined;
  limit?: number | undefined;
}

/** Normalize all 78 NASA flight records (56 BASS-II, 20 Saffire, 2 LUCI) into a uniform queryable view. */
export function normalizeFullCorpus(): NormalizedCorpusRecord[] {
  const bass: NormalizedCorpusRecord[] = fullExperiments.map((e) => {
    const [pLo = 101.3, pHi = 101.3] = Array.isArray(e.pressure_kpa_range) ? e.pressure_kpa_range : [];
    const pressureKpa = e.pressure_kpa ?? (Array.isArray(e.pressure_kpa_range) ? (pLo + pHi) / 2 : null);
    return {
      id: e.id,
      family: 'bass2',
      label: e.test_id,
      material: e.material,
      gravity: 'microgravity',
      oxygenPct: e.oxygen_vol_pct ?? null,
      pressureKpa,
      flowCmS: e.flow_initial_cm_s ?? e.flow_final_cm_s ?? null,
      outcome: (e as { outcome_verbatim?: string }).outcome_verbatim ?? e.outcome ?? 'recorded',
      sourceId: (e as { source_id?: string }).source_id ?? 'nasa-bass-ii-20210011385',
    };
  });
  const saffire: NormalizedCorpusRecord[] = fullSaffireRuns.map((s) => ({
    id: s.id,
    family: 'saffire',
    label: `${s.flight} · ${s.sample}`,
    material: s.material,
    gravity: 'microgravity',
    oxygenPct: (s as { oxygen_vol_pct?: number }).oxygen_vol_pct ?? null,
    pressureKpa: s.pressure_kpa ?? null,
    flowCmS: s.flow_cm_s ?? null,
    outcome: (s as { outcome_verbatim?: string; outcome?: string }).outcome_verbatim ?? (s as { outcome?: string }).outcome ?? 'recorded',
    sourceId: (s as { source_id?: string }).source_id ?? 'nasa-saffire',
  }));
  const luci: NormalizedCorpusRecord[] = fullLuciRuns.map((l) => ({
    id: l.id,
    family: 'luci',
    label: l.sample,
    material: l.material,
    gravity: 'lunar',
    oxygenPct: l.o2_start_pct ?? null,
    pressureKpa: l.pressure_kpa ?? null,
    flowCmS: null,
    outcome: (l as { outcome_verbatim?: string }).outcome_verbatim ?? `${l.o2_start_pct}–${l.o2_end_pct}% O2`,
    sourceId: (l as { source_id?: string }).source_id ?? 'nasa-luci',
  }));
  return [...bass, ...saffire, ...luci];
}

export function searchFullCorpus(filter: CorpusSearchFilter = {}): NormalizedCorpusRecord[] {
  const q = filter.q?.trim().toLowerCase();
  const mat = filter.material?.trim().toLowerCase();
  const rows = normalizeFullCorpus().filter((r) => {
    if (filter.family && r.family !== filter.family) return false;
    if (mat && !r.material.toLowerCase().includes(mat)) return false;
    if (filter.minO2 != null && (r.oxygenPct == null || r.oxygenPct < filter.minO2)) return false;
    if (filter.maxO2 != null && (r.oxygenPct == null || r.oxygenPct > filter.maxO2)) return false;
    if (q) {
      const hay = `${r.id} ${r.label} ${r.material} ${r.outcome} ${r.sourceId}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  return filter.limit != null ? rows.slice(0, Math.max(1, filter.limit)) : rows;
}

/** RFC 4180 CSV serialization for Open Science export with NASA source provenance. */
export function corpusToCsv(records: NormalizedCorpusRecord[]): string {
  const esc = (v: string | number | null) => {
    if (v == null) return '';
    const s = String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = 'id,family,label,material,gravity,oxygen_pct,pressure_kpa,flow_cm_s,outcome,source_id';
  const lines = records.map((r) =>
    [r.id, r.family, r.label, r.material, r.gravity, r.oxygenPct, r.pressureKpa, r.flowCmS, r.outcome, r.sourceId]
      .map(esc)
      .join(',')
  );
  return [header, ...lines].join('\n');
}

/** 4-Rung Evidence Ladder verdict + top ranked corpus tests and matching NASA findings. */
export function assessCorpusEvidence(query: CorpusRankQuery, limit = 5) {
  const ranked = rankCorpusExperiments(query).slice(0, Math.max(1, limit));
  const topSim = ranked[0]?.similarity ?? 0;
  const isUntestedPartialG = query.gravity === 'lunar' || query.gravity === 'martian';
  const rung =
    isUntestedPartialG && query.oxygenPct > 25
      ? EVIDENCE_LADDER_RUNGS[3]
      : topSim >= 0.85
        ? EVIDENCE_LADDER_RUNGS[0]
        : topSim >= 0.55
          ? EVIDENCE_LADDER_RUNGS[1]
          : EVIDENCE_LADDER_RUNGS[2];

  const mat = query.material?.toLowerCase() ?? '';
  const matchedFindings = fullFindings
    .filter((f) => {
      const text = `${f.quote} ${f.topics.join(' ')}`.toLowerCase();
      return (mat && text.includes(mat)) || text.includes('oxygen') || text.includes('flow');
    })
    .slice(0, 4);

  return {
    ladderRung: rung,
    topSimilarity: Number(topSim.toFixed(4)),
    abstainRecommended: rung.id === 'gap',
    ranked: ranked.map((r) => ({
      id: r.experiment.id,
      testId: r.experiment.test_id,
      material: r.experiment.material,
      oxygenPct: r.experiment.oxygen_vol_pct ?? null,
      flowCmS: r.experiment.flow_initial_cm_s ?? r.experiment.flow_final_cm_s ?? null,
      outcome: (r.experiment as { outcome_verbatim?: string }).outcome_verbatim ?? r.experiment.outcome ?? 'recorded',
      similarity: Number(r.similarity.toFixed(4)),
      distance: Number(r.distance.toFixed(4)),
    })),
    findings: matchedFindings.map((f) => ({
      id: f.id,
      claim: f.quote,
      sourceId: f.source_id,
      page: f.pdf_page ?? null,
    })),
  };
}
