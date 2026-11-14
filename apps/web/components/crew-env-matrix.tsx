'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { investigationLibrary } from '@astraflame/science';

type LibraryItem = ReturnType<typeof investigationLibrary>[number];
type CrewEnvId = 'iss' | 'gateway' | 'lunar' | 'mars';

const CREW_ENVS: Record<
  CrewEnvId,
  { id: CrewEnvId; label: string; gravity: string; atmosphere: string; gapNote: string }
> = {
  iss: {
    id: 'iss',
    label: 'ISS Orbital (~0 g)',
    gravity: 'microgravity',
    atmosphere: '21% O₂ @ 101.3 kPa',
    gapNote: 'Direct orbital applicability for BASS-II and Saffire solid-fuel tests.',
  },
  gateway: {
    id: 'gateway',
    label: 'Lunar Gateway (~0 g)',
    gravity: 'microgravity',
    atmosphere: '34% O₂ @ 56.5 kPa (EA-A)',
    gapNote: 'Microgravity regime matches ISS, but 34% O₂ / 56.5 kPa requires reduced-pressure verification.',
  },
  lunar: {
    id: 'lunar',
    label: 'Lunar Surface (0.17 g)',
    gravity: 'lunar',
    atmosphere: '28.5–34% O₂ @ 56.5–66.2 kPa',
    gapNote: 'Partial gravity alters buoyant entrainment; only 2 suborbital LUCI runs exist in the corpus.',
  },
  mars: {
    id: 'mars',
    label: 'Mars Transit / Surface (0.38 g)',
    gravity: 'martian',
    atmosphere: '34% O₂ @ 56.5 kPa',
    gapNote: 'Zero 0.38 g flight combustion records exist; orbital & lunar evidence are mechanistic analogies only.',
  },
};

function scoreInvestigation(item: LibraryItem, env: CrewEnvId) {
  const reasons: { points: number; text: string }[] = [];
  const text = `${item.program} ${item.focus} ${item.platformContext}`.toLowerCase();

  if (env === 'iss' || env === 'gateway') {
    if (text.includes('iss') || text.includes('glovebox') || text.includes('cygnus') || text.includes('orbit')) {
      reasons.push({ points: 35, text: 'Microgravity (~0 g) flight platform matches orbital environment' });
    }
  } else if (env === 'lunar' && text.includes('lunar')) {
    reasons.push({ points: 35, text: 'Explicitly targets lunar partial-gravity regime' });
  } else {
    reasons.push({ points: 10, text: 'Cross-gravity mechanistic baseline only (regime differs)' });
  }

  if (item.fuelPhase === 'solid') {
    reasons.push({ points: 25, text: 'Solid-fuel cabin material flammability relevance' });
  } else {
    reasons.push({ points: 15, text: `${item.fuelPhase} combustion mechanism insight` });
  }

  if (item.admittedExperimentIds.length > 0) {
    reasons.push({
      points: 25,
      text: `${item.admittedExperimentIds.length} admitted flight record(s) linked`,
    });
  } else if (item.dataset) {
    reasons.push({ points: 15, text: `Published dataset metadata (${item.dataset.id})` });
  }

  if (env === 'gateway' && text.includes('saffire')) {
    reasons.push({ points: 15, text: 'Saffire IV–VI explored reduced-pressure / elevated-O₂ conditions' });
  }

  const total = reasons.reduce((s, r) => s + r.points, 0);
  return { total, reasons };
}

export function CrewEnvMatrix({ items }: { items: LibraryItem[] }) {
  const [env, setEnv] = useState<CrewEnvId>('iss');
  const [phaseFilter, setPhaseFilter] = useState<'all' | 'solid' | 'liquid' | 'gas'>('all');

  const scored = useMemo(() => {
    return items
      .filter((i) => phaseFilter === 'all' || i.fuelPhase === phaseFilter)
      .map((item) => ({ item, ...scoreInvestigation(item, env) }))
      .sort((a, b) => b.total - a.total);
  }, [items, env, phaseFilter]);

  const activeEnv = CREW_ENVS[env];

  return (
    <section className="env-matrix-card" aria-labelledby="env-matrix-title">
      <div className="env-matrix-head">
        <div>
          <span className="mc-eyebrow">Crew-Environment Relevance Rubric</span>
          <h2 id="env-matrix-title">Score NASA Investigations by Exploration Habitat</h2>
        </div>
        <div className="mc-toggle-group" role="group" aria-label="Filter by fuel phase">
          {(['all', 'solid', 'liquid', 'gas'] as const).map((p) => (
            <button
              key={p}
              type="button"
              className={phaseFilter === p ? 'is-active' : ''}
              onClick={() => setPhaseFilter(p)}
            >
              {p === 'all' ? 'All fuels' : p}
            </button>
          ))}
        </div>
      </div>

      <div className="hw-presets" role="group" aria-label="Select crew habitat environment">
        {(Object.keys(CREW_ENVS) as CrewEnvId[]).map((id) => (
          <button
            key={id}
            type="button"
            className={`mc-pill ${env === id ? 'is-active' : ''}`}
            onClick={() => setEnv(id)}
          >
            {CREW_ENVS[id].label}
          </button>
        ))}
      </div>

      <div className="env-banner">
        <b>{activeEnv.label}</b> · Target envelope: <code>{activeEnv.atmosphere}</code> — {activeEnv.gapNote}
      </div>

      <div className="env-grid">
        {scored.map(({ item, total, reasons }) => (
          <article key={item.id} className="env-row-card">
            <div className="env-row-top">
              <div>
                <span className="mc-fam mc-fam-bass2">{item.program}</span>
                <h3>
                  <Link href={`/investigations/${item.id}`}>{item.focus}</Link>
                </h3>
              </div>
              <div className="env-score-pill">
                <b>{total}</b>
                <span>pts</span>
              </div>
            </div>
            <p className="env-meta">
              {item.platformContext} · {item.fuelPhase} fuel
            </p>
            <ul className="env-reasons">
              {reasons.map((r) => (
                <li key={r.text}>
                  <b>+{r.points}</b> {r.text}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <p className="cs-why" style={{ marginTop: 10 }}>
        Relevance points follow a transparent rubric of platform gravity, fuel phase, and admitted run lineage;
        they do not measure fire risk or certify habitat safety.
      </p>
    </section>
  );
}
