'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { ChallengeAtmosphere } from '../lib/challenge';

export interface ChallengeStageSummary {
  atm: ChallengeAtmosphere;
  label: string;
  oxygenPct: number;
  pressureKpa: number;
  questionText: string;
  corpusCounts: { bass: number; saffire: number; luci: number; findings: number; sources: number };
  topRecords: Array<{
    id: string;
    label: string;
    family: string;
    oxygenPct: number | null;
    flowCmS: string;
    outcome: string;
    score: number;
  }>;
  topFindings: Array<{
    id: string;
    claim: string;
    sourceId: string;
    page: number | null;
    score: number;
  }>;
  gaps: Array<{ dimension: string; target: string; status: string; note: string }>;
  abstentionReason: string;
}

export function ChallengeMode({
  eaA,
  eaAlt,
}: {
  eaA: ChallengeStageSummary;
  eaAlt: ChallengeStageSummary;
}) {
  const [selected, setSelected] = useState<ChallengeAtmosphere>('ea-a');
  const data = selected === 'ea-a' ? eaA : eaAlt;

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="panel" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p className="eyebrow">Exploration Atmosphere Scenario</p>
          <strong style={{ fontSize: 'var(--step-1)' }}>{data.label}</strong>
          <p className="meta" style={{ marginTop: 4 }}>{data.questionText}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`btn btn-sm ${selected === 'ea-a' ? 'btn-primary' : 'btn-quiet'}`}
            onClick={() => setSelected('ea-a')}
          >
            EA-A · 34% O₂ / 56.5 kPa
          </button>
          <button
            type="button"
            className={`btn btn-sm ${selected === 'ea-alt' ? 'btn-primary' : 'btn-quiet'}`}
            onClick={() => setSelected('ea-alt')}
          >
            EA-Alt · 28.5% O₂ / 66.2 kPa
          </button>
        </div>
      </div>

      <div className="boundaries">
        <section className="panel">
          <p className="eyebrow">Stage 1 · Find</p>
          <h3>Multi-family NASA Corpus Searched</h3>
          <p className="meta">
            {data.corpusCounts.bass} BASS-II orbital tests · {data.corpusCounts.saffire} Saffire spacecraft burns ·{' '}
            {data.corpusCounts.luci} LUCI lunar-g simulated runs · {data.corpusCounts.findings} verified findings ·{' '}
            {data.corpusCounts.sources} NTRS reports.
          </p>
        </section>

        <section className="panel">
          <p className="eyebrow">Stage 2–3 · Compare &amp; Rank</p>
          <h3>Closest Flight Records (Euclidean-Gaussian Ranker)</h3>
          <ul style={{ marginTop: 8, paddingLeft: 18 }}>
            {data.topRecords.map((r) => (
              <li key={r.id} style={{ marginBottom: 8 }}>
                <Link href={`/experiments/${r.id}`}><strong>{r.label}</strong></Link> ({r.family}) ·{' '}
                {r.oxygenPct != null ? `${r.oxygenPct}% O₂` : 'O₂ n/s'} · {r.flowCmS} ·{' '}
                <span className="meta">score {r.score.toFixed(2)} — {r.outcome}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="panel">
        <p className="eyebrow">Stage 4–5 · Summarize &amp; Interpret</p>
        <h3>Top Ranked NASA Findings (Cited Verbatim)</h3>
        <div className="stack" style={{ gap: 12, marginTop: 12 }}>
          {data.topFindings.map((f) => (
            <div key={f.id} style={{ borderLeft: '3px solid var(--accent, #2a2bd6)', paddingLeft: 12 }}>
              <p>{f.claim}</p>
              <p className="meta">
                Source: <code>{f.sourceId}</code>{f.page != null ? ` · PDF p. ${f.page}` : ''} · relevance {f.score.toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <p className="eyebrow">Stage 6–8 · Gap Matrix &amp; Next Experiment</p>
        <h3>Condition-by-Condition Coverage for {data.oxygenPct}% O₂ @ {data.pressureKpa} kPa</h3>
        <div className="table-scroll" style={{ marginTop: 12 }}>
          <table className="conditions">
            <thead>
              <tr>
                <th>Dimension</th>
                <th>Target</th>
                <th>Status</th>
                <th>Evidence Boundary</th>
              </tr>
            </thead>
            <tbody>
              {data.gaps.map((g) => (
                <tr key={g.dimension}>
                  <th scope="row">{g.dimension}</th>
                  <td>{g.target}</td>
                  <td><span className="mono">{g.status}</span></td>
                  <td>{g.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel" style={{ borderStyle: 'dashed' }}>
        <p className="eyebrow">Stage 9 · Physics Domain Safety Gate (Honest Abstention)</p>
        <h3>Why AstraFlame Refuses Unverified Safety Ratings</h3>
        <p style={{ marginTop: 6 }}>{data.abstentionReason}</p>
        <div className="actions" style={{ marginTop: 16 }}>
          <Link className="btn btn-primary" href="/model-lab">Test the Physics Domain Gate</Link>
          <Link className="btn btn-quiet" href="/gaps">Explore Full Atmosphere Matrix</Link>
          <Link className="btn btn-quiet" href="/brief">Open Printable Mission Brief</Link>
        </div>
      </section>
    </div>
  );
}
