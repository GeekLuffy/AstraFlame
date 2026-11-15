import Link from 'next/link';
import { fullExperiments, fullFindings, fullSources } from '@astraflame/science';
import { JudgeGuideClient, type JudgeStep } from './judge-guide-client';
import styles from './page.module.css';

export const metadata = {
  title: 'Start Here · Judge Guide',
  description:
    'Interactive 3-minute evaluation guide for NASA Space Apps judges: 78 flight tests, 3D combustion labs, ML safety gate, and 5 playable missions.',
};

const STEPS: readonly JudgeStep[] = [
  {
    number: '01',
    track: 'quick',
    duration: '~30 sec',
    title: 'Mission Control & Gravity Lens',
    purpose:
      'See how removing buoyant convection transforms flame shape, oxygen transport, and spacecraft fire-detection needs.',
    href: '/',
    action: 'Open Mission Control',
    lookFor: 'Interactive 3D orbital pod + live flight-corpus metrics on the landing page.',
  },
  {
    number: '02',
    track: 'quick',
    duration: '~45 sec',
    title: 'Interactive 3D Flame Lab & IR Mode',
    purpose:
      'Adjust gravity (0 g to 1 g), airflow (1–15 cm/s), and oxygen (15–34%) inside a real-time 3D BASS-II glovebox chamber.',
    href: '/lab',
    action: 'Launch 3D Flame Lab',
    lookFor: 'Toggle IR Thermal view, watch live Thermocouple/Radiometer/O₂ traces, and export CSV notebook telemetry.',
  },
  {
    number: '03',
    track: 'quick',
    duration: '~45 sec',
    title: 'Fair-Test Comparator & NASA Video',
    purpose:
      'Compare orbital BASS-II benchtop tests side-by-side against full-scale Cygnus Saffire-V / VI duct burns.',
    href: '/compare',
    action: 'Open Comparator',
    lookFor: 'Real NASA flight imagery side-by-side, plus automatic controlled-vs-confounded detection.',
  },
  {
    number: '04',
    track: 'science',
    duration: '~60 sec',
    title: '78-Test Corpus & Evidence Workstation',
    purpose:
      'Search across 56 BASS-II, 20 Saffire, and 2 LUCI tests, inspect primary citations, and test where evidence stops.',
    href: '/atlas',
    action: 'Inspect 78-Test Atlas',
    lookFor: 'Every condition links to its NASA source report; unrecorded fields stay marked Unknown.',
  },
  {
    number: '05',
    track: 'science',
    duration: '~45 sec',
    title: 'ML Safety Gate & Bootstrap XAI',
    purpose:
      'Run logistic regression with N=1,000 bootstrap confidence intervals and log-odds feature attribution inside verified ISS bounds.',
    href: '/model-lab',
    action: 'Open Model Lab',
    lookFor: 'Try an out-of-domain lunar pressure/gravity input — the Physics Domain Safety Gate abstains.',
  },
  {
    number: '06',
    track: 'campaign',
    duration: '~2 min',
    title: 'Play All 5 Missions & Export Passport',
    purpose:
      'Assemble BASS-II in 3D, lock a prediction before observation, try claims in Evidence Court, and assess a lunar habitat.',
    href: '/missions/play',
    action: 'Play 5-Mission Campaign',
    lookFor: 'Every completed step mints a source-linked Passport artifact saved locally and exportable as JSON.',
  },
];

const CAPABILITIES = [
  {
    badge: 'Corpus & Search',
    title: '78 NASA Flight Tests',
    body: '56 BASS-II, 20 Saffire, and 2 LUCI tests unified with ISS vs. EA-Alt vs. EA-A fire-safety gate checks.',
    href: '/dashboard',
    cta: 'Open Workstation',
  },
  {
    badge: '3D Simulation',
    title: 'WebGL Glovebox + IR Telemetry',
    body: 'Interactive 3D BASS-II chamber with IR Thermal mode, protocol sequence rail, and CSV telemetry export.',
    href: '/lab',
    cta: 'Open 3D Flame Lab',
  },
  {
    badge: 'Fair Comparison',
    title: '0 g → 1 g Sweep & Flight Media',
    body: 'Controlled vs. confounded variable detector, oxygen ladder (15–34% O₂), and real NASA flight video.',
    href: '/compare',
    cta: 'Open Comparator',
  },
  {
    badge: 'Explainable ML',
    title: 'Safety Gate & N=1,000 Bootstrap',
    body: 'Transparent log-odds attribution with strict domain abstention whenever conditions leave verified ISS bounds.',
    href: '/model-lab',
    cta: 'Open Model Lab',
  },
  {
    badge: 'Habitat Relevance',
    title: 'ISS · Gateway · Moon · Mars',
    body: 'Deterministic relevance matrix scoring NASA records across 0 g orbital, 0.17 g lunar, and 0.38 g Martian regimes.',
    href: '/investigations',
    cta: 'Open Investigations',
  },
  {
    badge: 'Earth Impact',
    title: 'Wildfires, Lean Burn & Sensors',
    body: 'How microgravity extinction limits and Saffire duct diagnostics transfer to smoldering models and industrial sensors.',
    href: '/impact',
    cta: 'Open Space-to-Earth',
  },
] as const;

export default function JudgeGuidePage() {
  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroTop}>
          <span className={styles.eyebrow}>NASA Space Apps Challenge 2026 · Judge Evaluation Guide</span>
          <span className={styles.livePill}>All 5 Missions Live · 3D + ML Active</span>
        </div>

        <h1>Evaluate AstraFlame in 3 Minutes.</h1>
        <p className={styles.heroLede}>
          AstraFlame turns {fullExperiments.length} real NASA microgravity combustion tests ({fullSources.length} primary
          reports, {fullFindings.length} verified findings) into an interactive 3D observatory, an explainable ML safety
          gate, and a 5-mission investigation campaign — with zero hallucinated safety claims.
        </p>

        <div className={styles.metrics} aria-label="Platform scope metrics">
          <div>
            <strong>{fullExperiments.length}</strong>
            <span>NASA Flight Tests</span>
          </div>
          <div>
            <strong>5 / 5</strong>
            <span>Playable Missions</span>
          </div>
          <div>
            <strong>3D + IR</strong>
            <span>WebGL Glovebox</span>
          </div>
          <div>
            <strong>N=1,000</strong>
            <span>Bootstrap ML XAI</span>
          </div>
        </div>

        <div className={styles.actions}>
          <Link className="btn btn-primary" href="/missions/play">
            Play 5-Mission Campaign →
          </Link>
          <Link className="btn" href="/lab">
            Launch 3D Flame Lab →
          </Link>
          <Link className="btn" href="/dashboard">
            Open Evidence Workstation →
          </Link>
        </div>

        <p className={styles.truth}>
          <b>Scientific Grounding:</b> Every condition, citation, and limitation traces back to primary NASA records
          (BASS-II, Saffire, LUCI). AURA is a deterministic citation guide — not an ungrounded chatbot — and AstraFlame
          explicitly abstains outside verified ISS bounds.
        </p>
      </header>

      <JudgeGuideClient steps={STEPS} />

      <section className={styles.guidance} aria-labelledby="judge-map">
        <span className={styles.kicker}>Architecture at a Glance</span>
        <h2 id="judge-map">Complete Feature Map for Technical Review</h2>
        <div className={styles.rules}>
          {CAPABILITIES.map((c) => (
            <article key={c.title} className={styles.capCard}>
              <span className={styles.capBadge}>{c.badge}</span>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
              <Link className={styles.stepLink} href={c.href}>
                {c.cta} →
              </Link>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
