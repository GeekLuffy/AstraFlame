import {
  CORPUS_SUMMARY,
  EXPLORATION_ATMOSPHERES,
  assessCorpusEvidence,
  coverage,
  fullExperiments,
  fullLuciRuns,
  fullSaffireRuns,
  normalizeFullCorpus,
} from '@astraflame/science';
import { TrustStrip } from '../components/home-sections';
import { HomeWorkbench } from '../components/home-workbench';
import { LabSwitcher, type LabDomain } from '../components/lab-switcher';
import {
  MissionControlHero,
  type AtmospherePresetId,
  type MatrixCell,
} from '../components/mission-control-hero';
import { experiments as webExperiments } from '../lib/data';
import {
  MODEL_MATERIALS,
  STATUS_LABEL,
  deployedSnapshot,
  gate,
  predict,
  type Query,
} from '../lib/model-lab';

const PRESET_ENVS: ReadonlyArray<{
  id: AtmospherePresetId;
  name: string;
  subtitle: string;
  o2: number;
  kpa: number;
  flow: number;
}> = [
  { id: 'b20', name: 'BASS-II B20', subtitle: 'Calibrated Orbital Limit', o2: 17.4, kpa: 99.3, flow: 14 },
  { id: 'iss', name: 'ISS Cabin', subtitle: 'Standard Orbital Air', o2: 21.0, kpa: 101.3, flow: 14 },
  { id: 'ea-alt', name: 'EA-Alt', subtitle: 'Intermediate Exploration', o2: 28.5, kpa: 66.2, flow: 14 },
  { id: 'ea-a', name: 'EA-A Baseline', subtitle: 'Artemis / Transit Target', o2: 34.0, kpa: 56.5, flow: 14 },
];

const RUNG_NUM: Record<string, 1 | 2 | 3 | 4> = {
  direct: 1,
  analogous: 2,
  mechanistic: 3,
  gap: 4,
};

function buildRiskMatrix(): MatrixCell[] {
  const snapshot = deployedSnapshot(webExperiments);
  const cells: MatrixCell[] = [];

  for (const env of PRESET_ENVS) {
    for (const material of MODEL_MATERIALS) {
      for (const gravity of ['microgravity', 'lunar'] as const) {
        const q: Query = { material, gravity, o2: env.o2, kpa: env.kpa, flow: env.flow };
        const g = gate(snapshot, q);
        const pred = g.status === 'in' || g.status === 'near' ? predict(snapshot, q) : null;
        const evidence = assessCorpusEvidence(
          {
            oxygenPct: env.o2,
            flowCmS: env.flow,
            pressureKpa: env.kpa,
            material,
            gravity,
          },
          3
        );
        const top = evidence.ranked[0] ?? null;

        cells.push({
          envId: env.id,
          envName: env.name,
          subtitle: env.subtitle,
          o2: env.o2,
          kpa: env.kpa,
          ppO2Kpa: (env.o2 / 100) * env.kpa,
          flow: env.flow,
          material,
          gravity,
          gateStatus: g.status,
          gateLabel: STATUS_LABEL[g.status],
          supportCount: g.support,
          checks: g.checks,
          prediction: pred
            ? {
                pPct: Math.round(pred.p * 100),
                loPct: Math.round(pred.lo * 100),
                hiPct: Math.round(pred.hi * 100),
              }
            : null,
          ladderRung: {
            rung: RUNG_NUM[evidence.ladderRung.id] ?? 4,
            id: evidence.ladderRung.id,
            label: evidence.ladderRung.label,
            summary: evidence.ladderRung.description,
          },
          topSimilarityPct: Math.round(evidence.topSimilarity * 100),
          abstainRecommended: evidence.abstainRecommended,
          topMatch: top
            ? {
                id: top.id,
                testId: top.testId,
                material: top.material,
                oxygenPct: top.oxygenPct,
                outcome: top.outcome,
              }
            : null,
          findingQuote: evidence.findings[0]?.claim ?? null,
        });
      }
    }
  }
  return cells;
}

export default function Home() {
  const cov = coverage();
  const corpus = normalizeFullCorpus();
  const matrix = buildRiskMatrix();

  const domains: LabDomain[] = [
    {
      id: 'bass2',
      tab: `BASS-II Orbital (${CORPUS_SUMMARY.bassTests})`,
      eyebrow: 'ISS Microgravity Science Glovebox',
      title: 'BASS-II Solid Fuel Flow-Duct Tests',
      summary:
        'Orbital PMMA, cotton-fiberglass (SIBAL), and Nomex burns under controlled opposed and concurrent ventilation, including calibrated B20 (17.4% O₂).',
      metrics: [
        { label: 'Flight Tests', value: `${CORPUS_SUMMARY.bassTests}` },
        { label: 'Calibrated B20 O₂', value: '17.4 vol%' },
        { label: 'Gravity Regime', value: 'Microgravity (~0 g)' },
        { label: 'NTRS Corpus', value: `${CORPUS_SUMMARY.sources} Reports` },
      ],
      records: fullExperiments.slice(0, 3).map((r) => ({
        id: r.id,
        label: r.test_id,
        detail: `${r.material} · ${r.oxygen_vol_pct ?? 'n/s'}% O₂ · ${r.geometry}`,
        href: `/experiments/${r.id === 'bass2-B20' ? 'bass2-b20' : r.id}`,
      })),
      primaryHref: '/lab',
      primaryLabel: 'Open 3D Flame Lab',
      secondaryHref: '/atlas',
      secondaryLabel: 'Browse All 78 Records',
    },
    {
      id: 'saffire',
      tab: `Saffire Spacecraft (${CORPUS_SUMMARY.saffireRuns})`,
      eyebrow: 'Cygnus Large-Scale Vehicle Burns',
      title: 'Saffire I–VI Large-Scale Spacecraft Fires',
      summary:
        'Full-scale ducted fabric and PMMA burns aboard uncrewed Cygnus cargo vehicles, spanning normal ISS air down to reduced-pressure exploration atmospheres.',
      metrics: [
        { label: 'Spacecraft Runs', value: `${CORPUS_SUMMARY.saffireRuns}` },
        { label: 'Campaigns', value: 'Saffire I – VI' },
        { label: 'Pressure Span', value: '56.5 – 101.3 kPa' },
        { label: 'Verified Findings', value: `${CORPUS_SUMMARY.findings}` },
      ],
      records: fullSaffireRuns.slice(0, 3).map((r) => ({
        id: r.id,
        label: `${r.flight} · ${r.sample}`,
        detail: `${r.material} · ${r.flow_cm_s} cm/s · ${r.pressure_kpa ?? 'n/s'} kPa`,
        href: `/experiments/${r.id}`,
      })),
      primaryHref: '/compare',
      primaryLabel: 'Compare BASS-II vs Saffire',
      secondaryHref: '/atlas',
      secondaryLabel: 'Open Flight Atlas',
    },
    {
      id: 'luci',
      tab: `LUCI Lunar-g (${CORPUS_SUMMARY.luciRuns})`,
      eyebrow: 'Suborbital Partial-Gravity Tests',
      title: 'LUCI Simulated Lunar Gravity (0.17 g)',
      summary:
        'Suborbital partial-gravity flame spread experiments bridging the buoyancy gap between orbital microgravity and Earth 1 g.',
      metrics: [
        { label: 'Lunar-g Runs', value: `${CORPUS_SUMMARY.luciRuns}` },
        { label: 'Gravity Level', value: '0.166 – 0.17 g' },
        { label: 'Lunar EA-A Coverage', value: 'Partial / Gap' },
        { label: 'Safety Gate', value: 'Abstains on Extrapolation' },
      ],
      records: fullLuciRuns.slice(0, 2).map((r) => ({
        id: r.id,
        label: r.sample,
        detail: `${r.material} · ${r.o2_start_pct}–${r.o2_end_pct}% O₂ · ${r.pressure_kpa} kPa`,
        href: `/experiments/${r.id}`,
      })),
      primaryHref: '/model-lab',
      primaryLabel: 'Test ML Safety Gate',
      secondaryHref: '/gaps',
      secondaryLabel: 'Inspect Frontier Gaps',
    },
    {
      id: 'ea',
      tab: 'Exploration Atmospheres',
      eyebrow: 'Artemis & Mars Transit Design',
      title: 'EA-A (34% O₂) & EA-Alt (28.5% O₂) Assessment',
      summary:
        'Evaluates NASA proposed Exploration Atmospheres against all 78 flight records, exposing exact domain gaps where no orbital or lunar test exists.',
      metrics: [
        {
          label: 'EA-A Target',
          value: `${EXPLORATION_ATMOSPHERES[0]?.oxygenPct ?? 34}% O₂ @ ${EXPLORATION_ATMOSPHERES[0]?.pressureKpa ?? 56.5} kPa`,
        },
        {
          label: 'EA-Alt Target',
          value: `${EXPLORATION_ATMOSPHERES[1]?.oxygenPct ?? 28.5}% O₂ @ ${EXPLORATION_ATMOSPHERES[1]?.pressureKpa ?? 66.2} kPa`,
        },
        { label: 'Bootstrap CIs', value: 'N = 1,000' },
        { label: 'SI Pipeline', value: '9 Stages' },
      ],
      records: [
        {
          id: 'ea-a',
          label: 'EA-A Baseline (34% O₂ / 56.5 kPa)',
          detail: 'Elevated oxygen, reduced cabin pressure',
          href: '/challenge',
        },
        {
          id: 'ea-alt',
          label: 'EA-Alt (28.5% O₂ / 66.2 kPa)',
          detail: 'Intermediate exploration envelope',
          href: '/gaps',
        },
        {
          id: 'brief',
          label: 'Mission Evidence Brief',
          detail: 'Printable Team Ocean NASA evidence summary',
          href: '/brief',
        },
      ],
      primaryHref: '/challenge',
      primaryLabel: 'Launch 9-Stage SI Pipeline',
      secondaryHref: '/impact',
      secondaryLabel: 'Space-to-Earth Impact',
    },
  ];

  return (
    <>
      <MissionControlHero summary={CORPUS_SUMMARY} corpus={corpus} matrix={matrix} />
      <HomeWorkbench />
      <LabSwitcher domains={domains} />
      <TrustStrip
        flightTests={CORPUS_SUMMARY.totalFlightTests}
        sources={CORPUS_SUMMARY.sources}
        findings={CORPUS_SUMMARY.findings}
        quarantined={cov.quarantinedCandidates}
      />
    </>
  );
}
