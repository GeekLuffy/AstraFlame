'use client';
import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { CORPUS_SUMMARY, NormalizedCorpusRecord } from '@astraflame/science';
import type { Check, GravityChoice, ModelMaterial, Status } from '../lib/model-lab';
import { AuraMissionDeck } from './aura-mission-deck';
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

const experimentHref = (r: NormalizedCorpusRecord) =>
  `/experiments/${r.id === 'bass2-B20' ? 'bass2-b20' : r.id}`;

const formatEnvTag = (family: NormalizedCorpusRecord['family']) =>
  family === 'bass2' ? 'BASS-II' : family === 'saffire' ? 'Saffire' : 'LUCI';

export function MissionControlHero({ summary, corpus, matrix }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [family, setFamily] = useState<'all' | 'bass2' | 'saffire' | 'luci'>('all');
  const [material, setMaterial] = useState<ModelMaterial>('SIBAL fabric');
  const [gravity, setGravity] = useState<'microgravity' | 'lunar'>('microgravity');
  const [selectedEnv, setSelectedEnv] = useState<AtmospherePresetId>('ea-a');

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
    visibleRows[visibleRows.length - 1] ??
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

  return (
    <section className="mc-hero" data-testid="home-hero" aria-labelledby="home-title">
      <OrbitalSkyBackdrop />
      <div className="wrap mc-grid">
        {/* LEFT COLUMN: Mission Control Telemetry, Instant Corpus Search & CTAs */}
        <div className="mc-left">
          <div className="mc-topline">
            <span className="mc-eyebrow">Team Ocean · AstraFlame Mission Control</span>
            <span className="mc-live-pill">
              <span className="mc-pulse-dot" aria-hidden="true" />
              {summary.totalFlightTests} Flight Tests Grounded
            </span>
          </div>

          <h1 id="home-title" className="mc-title">
            Microgravity Combustion Telemetry &amp; Exploration Risk Engine
          </h1>
          <p className="mc-lede">
            Evidence-grounded orbital, spacecraft, and partial-gravity combustion intelligence built from{' '}
            {summary.totalFlightTests} NASA flight records and {summary.sources} primary NTRS reports.
            Every prediction enforces a strict Physics Domain Safety Gate and calibrated uncertainty bounds.
          </p>

          <dl className="mc-stats" aria-label="NASA verified corpus telemetry counts">
            <div className="mc-stat">
              <dt>BASS-II Orbital</dt>
              <dd>{summary.bassTests}</dd>
              <span>ISS Glovebox · B20 @ 17.4% O₂</span>
            </div>
            <div className="mc-stat">
              <dt>Saffire Spacecraft</dt>
              <dd>{summary.saffireRuns}</dd>
              <span>Cygnus I–VI Vehicle Burns</span>
            </div>
            <div className="mc-stat">
              <dt>LUCI Lunar-g</dt>
              <dd>{summary.luciRuns}</dd>
              <span>0.17 g Suborbital Tests</span>
            </div>
            <div className="mc-stat">
              <dt>NTRS / Findings</dt>
              <dd>{summary.sources} / {summary.findings}</dd>
              <span>Cited Technical Lineage</span>
            </div>
          </dl>

          <div className="mc-search-panel" role="search" aria-label="Instant NASA corpus search">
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
                    onClick={() => setQuery((cur) => (cur === chip ? '' : chip))}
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
              {filtered.length === 0 && (
                <li className="mc-empty">
                  No matching flight test in the {summary.totalFlightTests}-record NASA corpus.{' '}
                  <button type="button" className="mc-reset" onClick={() => { setQuery(''); setFamily('all'); }}>
                    Clear filter
                  </button>
                </li>
              )}
            </ul>

            <div className="mc-results-foot">
              <span>
                Showing {Math.min(4, filtered.length)} of {filtered.length} matching records
              </span>
              <Link href={query.trim() ? `/atlas?q=${encodeURIComponent(query.trim())}` : '/atlas'}>
                Open full Flight Atlas →
              </Link>
            </div>
          </div>

          <nav className="mc-ctas" aria-label="Primary AstraFlame workbenches">
            <Link className="btn btn-primary" href="/lab">
              Open 3D Flame Lab
            </Link>
            <Link className="btn mc-btn-secondary" href="/vision">
              Flame Vision
            </Link>
            <Link className="btn mc-btn-secondary" href="/model-lab">
              Physics Safety Gate
            </Link>
            <Link className="btn mc-btn-secondary" href="/challenge">
              9-Stage SI Engine
            </Link>
          </nav>

          <AuraMissionDeck />
        </div>

        {/* RIGHT COLUMN: Interactive Exploration Atmosphere Risk Matrix */}
        <aside className="mc-matrix-card" aria-labelledby="matrix-title">
          <div className="mc-matrix-head">
            <div>
              <span className="mc-eyebrow">Live Cabin Envelope Telemetry</span>
              <h2 id="matrix-title">Exploration Atmosphere Risk Matrix</h2>
            </div>
            <span className={`mc-gate-badge mc-gate-${activeCell.gateStatus}`}>
              {activeCell.gateLabel}
            </span>
          </div>

          <div className="mc-matrix-controls">
            <div className="mc-toggle-group" role="group" aria-label="Fuel specimen selection">
              {(['SIBAL fabric', 'PMMA'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={material === m}
                  className={material === m ? 'is-active' : ''}
                  onClick={() => setMaterial(m)}
                >
                  {m}
                </button>
              ))}
            </div>
            <div className="mc-toggle-group" role="group" aria-label="Gravity environment selection">
              <button
                type="button"
                aria-pressed={gravity === 'microgravity'}
                className={gravity === 'microgravity' ? 'is-active' : ''}
                onClick={() => setGravity('microgravity')}
              >
                Orbital (~0 g)
              </button>
              <button
                type="button"
                aria-pressed={gravity === 'lunar'}
                className={gravity === 'lunar' ? 'is-active' : ''}
                onClick={() => setGravity('lunar')}
              >
                Lunar (0.17 g)
              </button>
            </div>
          </div>

          <div className="mc-env-table" role="listbox" aria-label="Compare cabin atmospheres">
            {visibleRows.map((row) => {
              const selected = row.envId === activeCell.envId;
              return (
                <button
                  key={`${row.envId}-${row.material}-${row.gravity}`}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`mc-env-row ${selected ? 'is-selected' : ''}`}
                  onClick={() => setSelectedEnv(row.envId)}
                >
                  <div className="mc-env-main">
                    <strong>{row.envName}</strong>
                    <span>{row.subtitle}</span>
                  </div>
                  <div className="mc-env-telemetry">
                    <b>{row.o2}% O₂</b>
                    <span>{row.kpa} kPa (pO₂ {row.ppO2Kpa.toFixed(1)})</span>
                  </div>
                  <div className="mc-env-verdict">
                    <span className={`mc-gate-pill mc-gate-${row.gateStatus}`}>
                      {row.gateLabel}
                    </span>
                    <span className="mc-ladder-mini">
                      Rung {row.ladderRung.rung}: {row.ladderRung.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mc-inspector" aria-live="polite">
            <div className="mc-inspector-top">
              <div>
                <p className="mc-eyebrow" style={{ marginBottom: 4 }}>
                  Selected Envelope · {activeCell.envName} ({activeCell.material} @{' '}
                  {activeCell.gravity === 'microgravity' ? '~0 g' : '0.17 g'})
                </p>
                {activeCell.prediction ? (
                  <p className="mc-prob-readout">
                    <strong>{activeCell.prediction.pPct}%</strong> flame-established likelihood{' '}
                    <span className="mc-ci-tag">
                      95% bootstrap CI: {activeCell.prediction.loPct}–{activeCell.prediction.hiPct}%
                    </span>
                  </p>
                ) : (
                  <p className="mc-prob-abstain">
                    <strong>Prediction Withheld ({activeCell.gateLabel})</strong> — Safety Gate refuses extrapolation outside calibrated NASA flight domain.
                  </p>
                )}
              </div>
              <div className="mc-sim-box">
                <span>Nearest Match</span>
                <b>{activeCell.topSimilarityPct}%</b>
                <small>{activeCell.topMatch?.testId ?? 'No direct test'}</small>
              </div>
            </div>

            <ul className="mc-checks" aria-label="Physics Domain Safety Gate checks">
              {activeCell.checks.slice(0, 4).map((c) => (
                <li key={c.dim} className={`mc-check-${c.status}`}>
                  <b>{c.dim}:</b> <span>{c.text}</span>
                </li>
              ))}
            </ul>

            {activeCell.findingQuote && (
              <blockquote className="mc-finding-quote">
                <span>NASA Evidence Rung {activeCell.ladderRung.rung}:</span> “{activeCell.findingQuote}”
              </blockquote>
            )}

            <div className="mc-inspector-actions">
              <Link href="/model-lab">Run Custom Condition in Safety Gate →</Link>
              <Link href="/gaps">Inspect Evidence Gaps →</Link>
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
        </aside>
      </div>
    </section>
  );
}
