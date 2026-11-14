import Link from 'next/link';
import {
  CORPUS_SUMMARY,
  EXPLORATION_ATMOSPHERES,
  catalog,
  coverage,
  fullExperiments,
  fullLuciRuns,
  fullSaffireRuns,
} from '@astraflame/science';
import { HomeHero, type Station } from '../components/home-hero';
import { GravityDuel, TrustStrip } from '../components/home-sections';
import { LabSwitcher, type LabDomain } from '../components/lab-switcher';
import { Ignition } from '../components/ignition/ignition';
import { locatorText, value } from '../components/page-kit';
import { BAY_TOUR } from '../components/routes';
import { campaignPlayable } from '../lib/campaign-flags';

export default function Home() {
  const playable = campaignPlayable();
  const e = catalog.experiments[0]!;
  const cov = coverage();
  const href = `/experiments/${e.id}`;
  // What PIX says at each station: guidance only, with counts straight from the catalog (no new science).
  const stations: Station[] = [
    { title: 'Experiment Atlas', href: '/atlas', description: 'Browse real flame experiments.', mood: 'guide',
      pix: `These are the flame records in this catalog. Only checked ones count: ${cov.validatedExperiments} admitted, ${cov.quarantinedCandidates} still in quarantine.` },
    { title: `${e.testId} evidence dossier`, href, description: 'Every value with its NASA page.', mood: 'cite',
      pix: `${e.testId} is a real NASA test. Every value in its dossier links to the page it came from.` },
    { title: 'Evidence Workstation', href: '/dashboard', description: 'Trace a question to where confidence ends.', mood: 'guide',
      pix: 'Bring me a question and we will trace it, step by step, to where the evidence ends.' },
    { title: 'Ask AURA', href: '/ask', description: 'Cited answers, or an honest “not known”.', mood: 'cite',
      pix: 'Ask me about fire in space. I answer only from admitted records, with the page, or I say it is not known.' },
    { title: 'Research Frontier', href: '/gaps', description: 'See what this catalog does and does not document.', mood: 'gap',
      pix: 'This is where the records stop. I mark the gaps instead of guessing.' },
    playable
      ? { title: 'Play the missions', href: '/missions/play', description: 'Five server-checked missions and a Research Passport.', mood: 'guide',
          pix: 'Five missions put the B20 evidence to work. Every step is checked on the server, and your Passport keeps the sources.' }
      : { title: 'Mission map', href: '/missions', description: 'Mission previews and the 3D training bay · none playable yet.', mood: 'guide',
          pix: 'Five missions are on the map. None is playable yet, but the training bay is open for a tour.' }
  ];
  const steps = [
    { title: 'Start here', what: 'A judge-friendly guide through science, games and evidence', href: '/judge-guide' },
    { title: 'Discover', what: 'See gravity reshape a flame', href: '#gravity-lens' },
    { title: 'Explore the evidence', what: 'The Experiment Atlas', href: '/atlas' },
    { title: 'Check a real test', what: `${e.testId}, from NASA's BASS-II report`, href },
    { title: 'Enter the laboratory', what: '3D Glovebox & Telemetry Workbench', href: '/lab' },
    { title: 'Space-to-Earth impact', what: 'Wildfires, clean burn & sensor fusion', href: '/impact' },
    playable ? { title: 'Prepare for the mission', what: 'Play the five missions', href: '/missions/play' } : { title: 'Prepare for the mission', what: 'Five missions on the map', href: '/missions', locked: 'Not playable yet' }
  ];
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
        { label: 'EA-A Target', value: `${EXPLORATION_ATMOSPHERES[0]?.oxygenPct ?? 34}% O₂ @ ${EXPLORATION_ATMOSPHERES[0]?.pressureKpa ?? 56.5} kPa` },
        { label: 'EA-Alt Target', value: `${EXPLORATION_ATMOSPHERES[1]?.oxygenPct ?? 28.5}% O₂ @ ${EXPLORATION_ATMOSPHERES[1]?.pressureKpa ?? 66.2} kPa` },
        { label: 'Bootstrap CIs', value: 'N = 1,000' },
        { label: 'SI Pipeline', value: '9 Stages' },
      ],
      records: [
        { id: 'ea-a', label: 'EA-A Baseline (34% O₂ / 56.5 kPa)', detail: 'Elevated oxygen, reduced cabin pressure', href: '/challenge' },
        { id: 'ea-alt', label: 'EA-Alt (28.5% O₂ / 66.2 kPa)', detail: 'Intermediate exploration envelope', href: '/gaps' },
        { id: 'brief', label: 'Mission Evidence Brief', detail: 'Printable Team Ocean NASA evidence summary', href: '/brief' },
      ],
      primaryHref: '/challenge',
      primaryLabel: 'Launch 9-Stage SI Pipeline',
      secondaryHref: '/impact',
      secondaryLabel: 'Space-to-Earth Impact',
    },
  ];

  return <>
    <Ignition />
    <HomeHero testId={e.testId} stations={stations}
      record={{ href, title: e.title, flowDirection: value(e, 'flowDirection'), initialFlow: value(e, 'flowCmS'), locator: locatorText(e) }}
      trail={<nav className="wrap home-trail" aria-label="Your route through AstraFlame">
        <h2>Your route through AstraFlame</h2>
        <ol>{steps.map((s, i) => <li key={s.title}>
          <Link className="sticker" href={s.href} prefetch={s.href !== BAY_TOUR} data-locked={!!s.locked}>
            <span className="sticker-num" aria-hidden="true">{i + 1}</span>
            <b>{s.title}</b><span>{s.what}</span>{s.locked && <em>{s.locked}</em>}
          </Link>
        </li>)}</ol>
      </nav>}>
      <h1 id="home-title">Fire, without the weight of gravity.</h1>
      <p className="lede">See how gravity can change a flame in still air. Then inspect a real NASA experiment with opposed airflow.</p>
    </HomeHero>
    <LabSwitcher domains={domains} />
    <GravityDuel recordHref={href} />
    <TrustStrip admitted={cov.validatedExperiments} sources={cov.validatedSources} quarantined={cov.quarantinedCandidates} />
  </>;
}
