'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { CORPUS_SUMMARY, NormalizedCorpusRecord } from '@astraflame/science';
import type { Check, GravityChoice, ModelMaterial, Status } from '../lib/model-lab';
import { AuraAvatar, type AuraState } from './aura-avatar';
import { OrbitalChamber3DSvg } from './viz/orbital-chamber-3d-svg';
import { OrbitalSkyBackdrop } from './viz/orbital-sky-backdrop';

export type CorpusSummary = typeof CORPUS_SUMMARY;
export type AtmospherePresetId = 'b20' | 'iss' | 'ea-alt' | 'ea-a';

export type MatrixCell = {
  envId: AtmospherePresetId;
  envName: string;
  subtitle: string;
  o2: number;
  kpa: number;
  ppO2Kpa: number;
  flow: number;
  material: ModelMaterial;
  gravity: Extract<GravityChoice, 'microgravity' | 'lunar'>;
  gateStatus: Status;
  gateLabel: string;
  supportCount: number;
  checks: Check[];
  prediction: { pPct: number; loPct: number; hiPct: number } | null;
  ladderRung: { rung: 1 | 2 | 3 | 4; id: string; label: string; summary: string };
  topSimilarityPct: number;
  abstainRecommended: boolean;
  topMatch: { id: string; testId: string; material: string; oxygenPct: number | null; outcome: string } | null;
  findingQuote: string | null;
};

type Props = {
  summary: CorpusSummary;
  corpus: NormalizedCorpusRecord[];
  matrix: MatrixCell[];
};

const ENV_ORDER: readonly AtmospherePresetId[] = ['b20', 'iss', 'ea-alt', 'ea-a'];
const QUICK_QUERIES = ['B20', 'SIBAL', 'PMMA', 'Saffire', 'LUCI', '34%'] as const;

const TOUR_STOPS: ReadonlyArray<{
  step: number;
  title: string;
  badge: string;
  auraState: AuraState;
  line: string;
  href: string;
  cta: string;
}> = [
  {
    step: 1,
    title: '78-Test NASA Corpus',
    badge: 'BASS-II · Saffire · LUCI',
    auraState: 'cited',
    line: 'Every claim traces to 78 NASA combustion tests and 19 NTRS reports.',
    href: '/atlas',
    cta: 'Open Flight Atlas'
  },
  {
    step: 2,
    title: 'Physics Safety Gate',
    badge: 'Honest Abstention',
    auraState: 'abstained',
    line: 'Refuses extrapolation on untested 34% O₂ EA-A or Lunar 0.17 g habitats.',
    href: '/model-lab',
    cta: 'Test Safety Gate'
  },
  {
    step: 3,
    title: 'Flame Vision Telemetry',
    badge: 'flame-vision-1.0',
    auraState: 'searching',
    line: 'Inspect OpenCV contours, centroids & soot vs. blue-flame pixel splits.',
    href: '/vision',
    cta: 'Launch Flame Vision'
  },
  {
    step: 4,
    title: '3D Flame Lab',
    badge: '0 g vs 0.17 g vs 1 g',
    auraState: 'idle',
    line: 'Compare spherical orbital diffusion flames with buoyant gravity plumes.',
    href: '/lab',
    cta: 'Open 3D Lab'
  },
  {
    step: 5,
    title: 'Ask AURA Live',
    badge: 'Ask 30/30 · Forbidden 0',
    auraState: 'cited',
    line: 'Ask any microgravity fire question with page-cited NASA evidence.',
    href: '/ask',
    cta: 'Ask AURA'
  }
];

const ZIGZAG_POINTS: ReadonlyArray<[number, number]> = [
  [26, 22],
  [84, 58],
  [144, 22],
  [204, 58],
  [264, 22],
];

const experimentHref = (r: NormalizedCorpusRecord) =>
  `/experiments/${r.id === 'bass2-B20' ? 'bass2-b20' : r.id}`;

const formatEnvTag = (family: NormalizedCorpusRecord['family']) =>
  family === 'bass2' ? 'BASS-II' : family === 'saffire' ? 'Saffire' : 'LUCI';

export function MissionControlHero({ summary, corpus, matrix }: Props) {
  const router = useRouter();
  const [tourIdx, setTourIdx] = useState(0);
  const [query, setQuery] = useState('');
  const [family, setFamily] = useState<'all' | 'bass2' | 'saffire' | 'luci'>('all');
  const [material, setMaterial] = useState<ModelMaterial>('SIBAL fabric');
  const [gravity, setGravity] = useState<'microgravity' | 'lunar'>('microgravity');
  const [selectedEnv, setSelectedEnv] = useState<AtmospherePresetId>('b20');

  const stop = TOUR_STOPS[tourIdx] ?? TOUR_STOPS[0]!;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return corpus.filter((r) => {
      if (family !== 'all' && r.family !== family) return false;
      if (!q) return true;
      const o2Str = r.oxygenPct != null ? `${r.oxygenPct}%` : '';
      const hay = `${r.id} ${r.label} ${r.material} ${r.gravity} ${o2Str} ${r.outcome} ${r.sourceId}`.toLowerCase();
      return hay.includes(q);
    });
  }, [corpus, family, query]);

  const visibleRows = useMemo(() => {
    const activeCells = matrix.filter((c) => c.material === material && c.gravity === gravity);
    return ENV_ORDER.map((id) => activeCells.find((c) => c.envId === id)).filter((c): c is MatrixCell => Boolean(c));
  }, [matrix, material, gravity]);

  const activeCell =
    visibleRows.find((c) => c.envId === selectedEnv) ??
    visibleRows[0] ??
    matrix[0]!;

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed && filtered.length === 1 && filtered[0]) {
      router.push(experimentHref(filtered[0]));
      return;
    }
    const qs = trimmed ? `?q=${encodeURIComponent(trimmed)}` : '';
    router.push(`/atlas${qs}`);
  };

  const gateColor =
    activeCell.gateStatus === 'in'
      ? '#34d399'
      : activeCell.gateStatus === 'near'
        ? '#ffb020'
        : '#fb7185';

  return (
    <>
      {/* CONCEPT C EDITORIAL ORBITAL HERO (FITS CLEANLY ABOVE THE FOLD) */}
      <section className="mc-hero c-hero" data-testid="home-hero" aria-labelledby="home-title">
        <OrbitalSkyBackdrop />
        <div className="wrap c-hero-grid">
          {/* LEFT: Bold Display Title + AURA Mascot + 5-Node Zigzag Tour */}
          <div className="c-hero-left">
            <div className="mc-topline">
              <span className="mc-eyebrow">Team Ocean · NASA Space Apps 2026</span>
              <span className="mc-live-pill">
                <span className="mc-pulse-dot" aria-hidden="true" />
                {summary.totalFlightTests} Flight Tests · {summary.sources} NTRS
              </span>
            </div>

            <h1 id="home-title" className="c-title">
              MICROGRAVITY COMBUSTION
            </h1>
            <p className="c-subtitle">
              Evidence-grounded orbital &amp; lunar fire safety with honest physics abstention.
            </p>

            <div className="c-aura-stage">
              <div className="c-aura-bot">
                <AuraAvatar state={stop.auraState} className="c-aura-svg" />
                <span className="aura-cite-pill">{stop.badge}</span>
              </div>

              <div className="c-tour-box">
                <svg
                  viewBox="0 0 290 80"
                  className="c-zigzag-svg"
                  role="tablist"
                  aria-label="AURA 5-step guided tour"
                >
                  <polyline
                    points={ZIGZAG_POINTS.map(([x, y]) => `${x},${y}`).join(' ')}
                    fill="none"
                    stroke="rgba(125, 211, 252, 0.42)"
                    strokeWidth="2.5"
                  />
                  {TOUR_STOPS.map((item, i) => {
                    const [cx, cy] = ZIGZAG_POINTS[i]!;
                    const active = i === tourIdx;
                    return (
                      <g
                        key={item.step}
                        onClick={() => setTourIdx(i)}
                        style={{ cursor: 'pointer' }}
                        role="tab"
                        aria-selected={active}
                        aria-label={`Step ${item.step}: ${item.title}`}
                      >
                        <circle
                          cx={cx}
                          cy={cy}
                          r={active ? 16 : 13}
                          fill={active ? '#34d399' : '#0f1b3d'}
                          stroke={active ? '#a7f3d0' : '#38bdf8'}
                          strokeWidth="2.5"
                        />
                        <text
                          x={cx}
                          y={cy + 4}
                          textAnchor="middle"
                          fontSize="12"
                          fontWeight="800"
                          fontFamily="sans-serif"
                          fill={active ? '#060a17' : '#e0f2fe'}
                        >
                          {item.step}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <div className="c-tour-card">
                  <strong>
                    Step {stop.step}/5 · {stop.title}
                  </strong>
                  <p>“{stop.line}”</p>
                  <div className="c-tour-btns">
                    <Link href={stop.href} className="btn btn-primary btn-sm">
                      {stop.cta}
                    </Link>
                    <button
                      type="button"
                      className="btn btn-quiet btn-sm"
                      onClick={() => setTourIdx((p) => (p + 1) % TOUR_STOPS.length)}
                    >
                      Next →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Two Crisp Concept C Visual Cards (3-Gravity Comparison + Atmosphere Safety Gate) */}
          <div className="c-hero-right">
            <div className="c-card c-grav-card">
              <h2>3-Gravity Flame Physics Comparison</h2>
              <button
                type="button"
                className={`c-grav-row ${gravity === 'microgravity' ? 'is-active' : ''}`}
                onClick={() => setGravity('microgravity')}
              >
                <div>
                  <strong>0 g</strong>
                  <span>Microgravity</span>
                </div>
                <svg viewBox="0 0 64 48" className="c-flame-icon" aria-hidden="true">
                  <defs>
                    <radialGradient id="cg-0g" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#e0f2fe" />
                      <stop offset="55%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#0284c7" stopOpacity="0.2" />
                    </radialGradient>
                  </defs>
                  <circle cx="32" cy="24" r="18" fill="url(#cg-0g)" stroke="#7dd3fc" strokeWidth="1.5" />
                </svg>
              </button>

              <button
                type="button"
                className={`c-grav-row ${gravity === 'lunar' ? 'is-active' : ''}`}
                onClick={() => setGravity('lunar')}
              >
                <div>
                  <strong>0.17 g</strong>
                  <span>Moon</span>
                </div>
                <svg viewBox="0 0 64 48" className="c-flame-icon" aria-hidden="true">
                  <path
                    d="M 12 34 A 20 18 0 0 1 52 34 Z"
                    fill="#38bdf8"
                    fillOpacity="0.82"
                    stroke="#bae6fd"
                    strokeWidth="1.5"
                  />
                  <path d="M 22 34 A 10 9 0 0 1 42 34 Z" fill="#ffb020" />
                </svg>
              </button>

              <Link href="/lab" className="c-grav-row">
                <div>
                  <strong>1 g</strong>
                  <span>Earth</span>
                </div>
                <svg viewBox="0 0 64 48" className="c-flame-icon" aria-hidden="true">
                  <path
                    d="M32 5 C42 18 46 28 41 37 C37 43 27 43 23 37 C18 28 22 18 32 5 Z"
                    fill="#ffb020"
                  />
                  <path
                    d="M32 16 C37 23 39 29 36 35 C34 38 30 38 28 35 C25 29 27 23 32 16 Z"
                    fill="#fef08a"
                  />
                </svg>
              </Link>
            </div>

            <div className="c-card c-gate-card">
              <h2>Atmosphere Safety Gate</h2>
              <div className="c-gate-badge" style={{ background: gateColor, color: '#060a17' }}>
                {activeCell.gateLabel}
              </div>

              <div className="c-gate-pills" role="group" aria-label="Select cabin atmosphere">
                {visibleRows.map((row) => (
                  <button
                    key={row.envId}
                    type="button"
                    className={`c-env-chip ${row.envId === activeCell.envId ? 'is-active' : ''}`}
                    onClick={() => setSelectedEnv(row.envId)}
                  >
                    <span>{row.envName.replace(' Baseline', '')}</span>
                    <b>{row.o2}% O₂</b>
                  </button>
                ))}
              </div>

              {/* Semi-circular telemetry gauge SVG */}
              <svg viewBox="0 0 180 100" className="c-gauge-svg" aria-hidden="true">
                <path
                  d="M 22 86 A 68 68 0 0 1 158 86"
                  fill="none"
                  stroke="rgba(56, 189, 248, 0.2)"
                  strokeWidth="16"
                  strokeLinecap="round"
                />
                <path
                  d="M 22 86 A 68 68 0 0 1 158 86"
                  fill="none"
                  stroke={gateColor}
                  strokeWidth="16"
                  strokeDasharray={activeCell.gateStatus === 'in' ? '185 220' : activeCell.gateStatus === 'near' ? '120 220' : '65 220'}
                  strokeLinecap="round"
                />
                <text x="90" y="68" textAnchor="middle" fill="#f8fafc" fontSize="15" fontWeight="800" fontFamily="monospace">
                  {activeCell.prediction ? `${activeCell.prediction.pPct}%` : 'ABSTAIN'}
                </text>
                <text x="90" y="86" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="700" fontFamily="monospace">
                  {activeCell.o2}% O₂ · {activeCell.kpa} kPa
                </text>
              </svg>

              <div className="c-gate-foot">
                <Link href="/model-lab" className="btn btn-primary btn-sm" style={{ width: '100%' }}>
                  Open Safety Gate →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BELOW-THE-FOLD: Organized Corpus Search, Cutaway 3D Glovebox & Full Risk Inspector */}
      <section className="discover-workbench-band" aria-label="Corpus Search and 3D Glovebox Telemetry">
        <div className="wrap discover-workbench-grid">
          <div className="mc-search-panel" role="search" aria-label="Instant NASA corpus search">
            <div className="mc-matrix-head">
              <div>
                <span className="mc-matrix-eyebrow">78-Test NASA Corpus Explorer</span>
                <h2>Search BASS-II, Saffire &amp; LUCI Records</h2>
              </div>
              <Link href="/atlas" className="btn btn-quiet btn-sm">
                Full Atlas →
              </Link>
            </div>

            <form className="mc-search-form" onSubmit={handleSearchSubmit}>
              <label htmlFor="mc-corpus-search" className="sr-only">
                Search 78 NASA combustion records
              </label>
              <input
                id="mc-corpus-search"
                className="mc-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter 78 tests by ID, material, % O₂, or NTRS report (e.g. B20, Saffire, PMMA)…"
              />
              <button className="mc-search-btn" type="submit">
                Atlas ({filtered.length})
              </button>
            </form>

            <div className="mc-filter-bar">
              <div className="mc-family-pills" role="group" aria-label="Filter corpus by program">
                {(
                  [
                    ['all', `All (${summary.totalFlightTests})`],
                    ['bass2', `BASS-II (${summary.bassTests})`],
                    ['saffire', `Saffire (${summary.saffireRuns})`],
                    ['luci', `LUCI (${summary.luciRuns})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={family === key}
                    className={`mc-pill ${family === key ? 'is-active' : ''}`}
                    onClick={() => setFamily(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="mc-quick-chips" aria-label="Quick query presets">
                {QUICK_QUERIES.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    className="mc-chip"
                    onClick={() => setQuery(chip)}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            <ul className="mc-results" aria-label="Matching NASA flight records">
              {filtered.slice(0, 4).map((r) => (
                <li key={r.id}>
                  <Link href={experimentHref(r)} className="mc-result-link">
                    <span className="mc-result-id">
                      <em className={`mc-fam mc-fam-${r.family}`}>{formatEnvTag(r.family)}</em>
                      <strong>{r.label}</strong>
                    </span>
                    <span className="mc-result-meta">
                      {r.material} · {r.oxygenPct != null ? `${r.oxygenPct}% O₂` : 'O₂ n/s'} ·{' '}
                      {r.pressureKpa != null ? `${r.pressureKpa} kPa` : 'pressure n/s'}
                    </span>
                    <span className="mc-result-go" aria-hidden="true">
                      Inspect →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="stack" style={{ gap: 16 }}>
            <div className="mc-matrix-card" style={{ padding: 16 }}>
              <div className="mc-matrix-controls" style={{ marginBottom: 12 }}>
                <div className="mc-toggle-group" role="group" aria-label="Select fuel material">
                  {(['SIBAL fabric', 'PMMA'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={material === m}
                      className={`mc-toggle ${material === m ? 'is-active' : ''}`}
                      onClick={() => setMaterial(m)}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <div className="mc-toggle-group" role="group" aria-label="Select gravity regime">
                  <button
                    type="button"
                    aria-pressed={gravity === 'microgravity'}
                    className={`mc-toggle ${gravity === 'microgravity' ? 'is-active' : ''}`}
                    onClick={() => setGravity('microgravity')}
                  >
                    Orbital (~0 g)
                  </button>
                  <button
                    type="button"
                    aria-pressed={gravity === 'lunar'}
                    className={`mc-toggle ${gravity === 'lunar' ? 'is-active' : ''}`}
                    onClick={() => setGravity('lunar')}
                  >
                    Lunar (0.17 g)
                  </button>
                </div>
              </div>

              <OrbitalChamber3DSvg
                envName={activeCell.envName}
                o2Pct={activeCell.o2}
                kpa={activeCell.kpa}
                flowCmS={activeCell.flow}
                gravity={activeCell.gravity}
                gateStatus={activeCell.gateStatus}
                material={activeCell.material}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
