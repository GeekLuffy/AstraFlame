import type { Metadata } from 'next';
import { PageHero, Sheet } from '../../components/page-kit';
import { ChallengeMode, type ChallengeStageSummary } from '../../components/challenge-mode';
import { evidenceRecords, experiments, findings, luciRuns, saffireRuns, sources } from '../../lib/data';
import { rank } from '../../lib/relevance';
import { rankFindings } from '../../lib/finding-relevance';
import { ATMOSPHERES } from '../../lib/atmospheres';
import type { ChallengeAtmosphere } from '../../lib/challenge';

export const metadata: Metadata = {
  title: 'Challenge Mode',
  description: 'Nine-stage SI-powered microgravity fire safety pipeline across 78 NASA flight tests and 62 verified findings.',
};

function summarizeAtmosphere(atm: ChallengeAtmosphere): ChallengeStageSummary {
  const profile = atm === 'ea-a'
    ? ATMOSPHERES.find((a) => a.id === 'ea-a')
    : ATMOSPHERES.find((a) => a.id === 'ea-alt');

  const oxygenPct = profile?.o2 ?? (atm === 'ea-a' ? 34.0 : 28.5);
  const pressureKpa = profile?.kpa ?? (atm === 'ea-a' ? 56.5 : 66.2);

  const scenario = {
    gravity: 'lunar' as const,
    oxygen: oxygenPct,
    flow: 3,
    pressureKpa,
    material: 'PMMA',
  };

  const ranked = rank(experiments, scenario).slice(0, 4);
  const rankedF = rankFindings(findings, evidenceRecords, { scenario }).slice(0, 4);
  const findingById = new Map(findings.map((f) => [f.id, f]));

  return {
    atm,
    label: profile?.name ?? (atm === 'ea-a' ? 'Exploration Atmosphere A' : 'Alternate Exploration Atmosphere'),
    oxygenPct,
    pressureKpa,
    questionText: `What does NASA evidence show for PMMA combustion under ${oxygenPct}% O₂ at ${pressureKpa} kPa in lunar-equivalent gravity?`,
    corpusCounts: {
      bass: experiments.length,
      saffire: saffireRuns.length,
      luci: luciRuns.length,
      findings: findings.length,
      sources: sources.length,
    },
    topRecords: ranked.map((r) => ({
      id: r.experiment.id,
      label: `BASS-II ${r.experiment.test_id}`,
      family: r.experiment.family,
      oxygenPct: r.experiment.oxygen_vol_pct,
      flowCmS: r.experiment.flow_verbatim,
      outcome: r.experiment.outcome_label,
      score: r.score,
    })),
    topFindings: rankedF.map((rf) => {
      const f = findingById.get(rf.findingId);
      return {
        id: rf.findingId,
        claim: f?.quote ?? rf.whyRelevant.join(' '),
        sourceId: rf.sourceId,
        page: f?.pdf_page ?? null,
        score: rf.relevance,
      };
    }),
    gaps: [
      { dimension: 'Material (PMMA)', target: 'PMMA solid/film', status: 'Direct', note: 'Tested in BASS-II opposed/concurrent flow and Saffire-VI.' },
      { dimension: 'Gravity Regime', target: 'Lunar (0.166 g)', status: 'Analogous / Simulated', note: 'LUCI provides 2 centrifuge-simulated runs; orbital tests are microgravity (~10⁻⁶ g).' },
      { dimension: 'Oxygen Concentration', target: `${oxygenPct}% O₂`, status: 'Gap', note: `No BASS-II or Saffire flight test in this corpus reaches ${oxygenPct}% O₂ (max calibrated BASS-II O₂ is ~21.7%).` },
      { dimension: 'Total Pressure', target: `${pressureKpa} kPa`, status: 'Gap', note: 'ISS CIR runs were recorded near 99.2–102 kPa; reduced-pressure exploration data is limited to ground studies.' },
    ],
    abstentionReason: `Asked for an ignition probability at ${oxygenPct}% O₂ and ${pressureKpa} kPa in lunar gravity, AstraFlame's Physics Domain Safety Gate abstains: zero flight tests in the 78-record corpus combine elevated O₂ (${oxygenPct}%), reduced pressure (${pressureKpa} kPa), and 0.166 g. Closest analog records and mismatches are surfaced instead of fabricated probabilities.`,
  };
}

export default function Page() {
  const eaA = summarizeAtmosphere('ea-a');
  const eaAlt = summarizeAtmosphere('ea-alt');

  return (
    <>
      <PageHero
        compact
        eyebrow="Challenge Mode · Flame in Freefall"
        title="Nine-stage SI evidence pipeline."
        lede="Toggle between NASA's Exploration Atmosphere A (34% O₂ / 56.5 kPa) and Alternate Atmosphere (28.5% O₂ / 66.2 kPa) to trace how AstraFlame finds, ranks, interprets, and bounds fire-safety evidence."
      />
      <Sheet>
        <ChallengeMode eaA={eaA} eaAlt={eaAlt} />
      </Sheet>
    </>
  );
}
