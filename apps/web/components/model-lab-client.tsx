'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  BOOTSTRAPS,
  gate,
  predict,
  STATUS_LABEL,
  type Evaluation,
  type GravityChoice,
  type Query,
  type Snapshot,
} from '../lib/model-lab';

export function ModelLabClient({
  snapshot,
  evals,
  pickedModelId,
  excludedCount,
}: {
  snapshot: Snapshot;
  evals: Evaluation[];
  pickedModelId: string | null;
  excludedCount: number;
}) {
  const [query, setQuery] = useState<Query>({
    material: 'PMMA',
    gravity: 'microgravity',
    o2: 17.4,
    kpa: 99.3,
    flow: 5,
  });

  const g = gate(snapshot, query);
  const pred = predict(snapshot, query);

  const applyPreset = (q: Query) => setQuery(q);

  return (
    <div className="stack" style={{ gap: 24 }}>
      <section className="panel">
        <p className="eyebrow">Physics Domain Safety Gate · Interactive Query</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '10px 0 16px' }}>
          <button
            type="button"
            className="btn btn-sm btn-quiet"
            onClick={() => applyPreset({ material: 'PMMA', gravity: 'microgravity', o2: 17.4, kpa: 99.3, flow: 5 })}
          >
            Preset: B20 Calibrated (17.4% O₂)
          </button>
          <button
            type="button"
            className="btn btn-sm btn-quiet"
            onClick={() => applyPreset({ material: 'SIBAL fabric', gravity: 'microgravity', o2: 19.0, kpa: 100.0, flow: 4 })}
          >
            Preset: ISS SIBAL (19% O₂)
          </button>
          <button
            type="button"
            className="btn btn-sm btn-quiet"
            onClick={() => applyPreset({ material: 'PMMA', gravity: 'lunar', o2: 34.0, kpa: 56.5, flow: 3 })}
          >
            Preset: Lunar EA-A (Abstain Test)
          </button>
          <button
            type="button"
            className="btn btn-sm btn-quiet"
            onClick={() => applyPreset({ material: 'Nomex', gravity: 'martian', o2: 28.5, kpa: 66.2, flow: 5 })}
          >
            Preset: Unseen Material (Abstain Test)
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
          <label className="stack" style={{ gap: 4 }}>
            <span className="meta">Material</span>
            <select
              value={query.material}
              onChange={(e) => setQuery({ ...query, material: e.target.value })}
            >
              <option value="PMMA">PMMA</option>
              <option value="SIBAL fabric">SIBAL fabric</option>
              <option value="Nomex">Nomex (unseen)</option>
              <option value="Cotton">Cotton (unseen)</option>
            </select>
          </label>
          <label className="stack" style={{ gap: 4 }}>
            <span className="meta">Gravity Regime</span>
            <select
              value={query.gravity}
              onChange={(e) => setQuery({ ...query, gravity: e.target.value as GravityChoice })}
            >
              <option value="microgravity">Microgravity (ISS)</option>
              <option value="lunar">Lunar (0.166 g)</option>
              <option value="martian">Martian (0.38 g)</option>
              <option value="earth">Earth (1.0 g)</option>
            </select>
          </label>
          <label className="stack" style={{ gap: 4 }}>
            <span className="meta">Oxygen (vol%)</span>
            <input
              type="number"
              step="0.1"
              min="10"
              max="50"
              value={query.o2}
              onChange={(e) => setQuery({ ...query, o2: Number(e.target.value) })}
            />
          </label>
          <label className="stack" style={{ gap: 4 }}>
            <span className="meta">Pressure (kPa)</span>
            <input
              type="number"
              step="0.5"
              min="30"
              max="120"
              value={query.kpa}
              onChange={(e) => setQuery({ ...query, kpa: Number(e.target.value) })}
            />
          </label>
          <label className="stack" style={{ gap: 4 }}>
            <span className="meta">Airflow (cm/s)</span>
            <input
              type="number"
              step="0.5"
              min="0"
              max="40"
              value={query.flow}
              onChange={(e) => setQuery({ ...query, flow: Number(e.target.value) })}
            />
          </label>
        </div>
      </section>

      <div className="boundaries">
        <section className="panel">
          <p className="eyebrow">Domain Gate Verdict</p>
          <h3>{STATUS_LABEL[g.status]}</h3>
          <ul style={{ marginTop: 10, paddingLeft: 18 }}>
            {g.checks.map((c) => (
              <li key={c.dim} style={{ marginBottom: 6 }}>
                <strong>{c.dim}</strong> ({STATUS_LABEL[c.status]}): {c.text}
              </li>
            ))}
          </ul>
        </section>

        <section className="panel" style={!pred ? { borderStyle: 'dashed' } : undefined}>
          <p className="eyebrow">L2 Logistic Predictor (N={BOOTSTRAPS} Bootstraps)</p>
          {pred ? (
            <div className="stack" style={{ gap: 8 }}>
              <span className="big">{(pred.p * 100).toFixed(1)}%</span>
              <p>
                90% Bootstrap Interval (N={BOOTSTRAPS}):{' '}
                <strong>{(pred.lo * 100).toFixed(1)}% – {(pred.hi * 100).toFixed(1)}%</strong>
              </p>
              <p className="meta">
                Predicts probability of flame establishment after ignition within the ISS BASS-II training domain ({snapshot.rows.length} tests).
              </p>
              <div style={{ marginTop: 6 }}>
                <p className="meta" style={{ marginBottom: 6, color: '#38bdf8', fontWeight: 700 }}>
                  XAI Log-Odds Feature Waterfall
                </p>
                <svg
                  viewBox={`0 0 420 ${Math.max(40, pred.contributions.length * 32 + 16)}`}
                  style={{ width: '100%', height: 'auto', display: 'block', background: 'rgba(6, 10, 23, 0.85)', borderRadius: 12, border: '1px solid rgba(125, 211, 252, 0.18)' }}
                  role="img"
                  aria-label="XAI Log-Odds Feature Contributions"
                >
                  <line x1={210} y1={8} x2={210} y2={pred.contributions.length * 32 + 8} stroke="rgba(148, 163, 184, 0.4)" strokeDasharray="4 4" />
                  {pred.contributions.map((ct, idx) => {
                    const y = 12 + idx * 32;
                    const maxAbs = Math.max(1.5, ...pred.contributions.map((c) => Math.abs(c.logOdds)));
                    const barW = Math.min(125, (Math.abs(ct.logOdds) / maxAbs) * 125);
                    const x = ct.logOdds >= 0 ? 210 : 210 - barW;
                    const fill = ct.logOdds >= 0 ? '#ffb020' : '#34d399';
                    return (
                      <g key={ct.feature}>
                        <text x={10} y={y + 15} fill="#e2e8f0" fontSize="11" fontFamily="monospace">
                          {ct.feature} ({ct.value})
                        </text>
                        <rect x={x} y={y + 4} width={Math.max(3, barW)} height={14} rx={4} fill={fill} />
                        <text
                          x={ct.logOdds >= 0 ? 216 + barW : 204 - barW}
                          y={y + 15}
                          textAnchor={ct.logOdds >= 0 ? 'start' : 'end'}
                          fill={fill}
                          fontSize="11"
                          fontWeight="700"
                          fontFamily="monospace"
                        >
                          {ct.logOdds >= 0 ? '+' : ''}
                          {ct.logOdds.toFixed(2)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          ) : (
            <div className="stack" style={{ gap: 8 }}>
              <h3>Prediction Blocked — Honest Abstention</h3>
              <p>
                The Physics Domain Safety Gate refused to emit a flammability number because this query falls outside the verified BASS-II microgravity envelope. No probability is fabricated for untested lunar/Martian habitats or unseen materials.
              </p>
            </div>
          )}
        </section>
      </div>

      <section className="panel">
        <p className="eyebrow">Exploration Envelope Stress Matrix · Live Gate &amp; Predictor</p>
        <p className="meta" style={{ marginBottom: 12 }}>
          Click any spacecraft atmosphere preset to inspect how the L2 model &amp; Physics Safety Gate behave across NASA operating envelopes for <strong>{query.material}</strong>.
        </p>
        <div className="table-scroll">
          <table className="conditions">
            <thead>
              <tr>
                <th>Envelope</th>
                <th>O₂ / Pressure</th>
                <th>Gravity</th>
                <th>Safety Gate</th>
                <th>Est. Prob (90% CI)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {(
                [
                  { id: 'b20', label: 'B20 Calibrated', q: { material: query.material, gravity: 'microgravity' as const, o2: 17.4, kpa: 99.3, flow: 5 } },
                  { id: 'iss', label: 'ISS Nominal', q: { material: query.material, gravity: 'microgravity' as const, o2: 21.0, kpa: 101.3, flow: 5 } },
                  { id: 'ea-alt', label: 'EA-Alt Gateway', q: { material: query.material, gravity: 'microgravity' as const, o2: 28.5, kpa: 66.2, flow: 5 } },
                  { id: 'ea-a', label: 'EA-A Lunar Transit', q: { material: query.material, gravity: 'microgravity' as const, o2: 34.0, kpa: 56.5, flow: 5 } },
                  { id: 'lunar', label: 'Lunar Surface (0.17 g)', q: { material: query.material, gravity: 'lunar' as const, o2: 34.0, kpa: 56.5, flow: 5 } }
                ] as const
              ).map((row) => {
                const rg = gate(snapshot, row.q);
                const rp = predict(snapshot, row.q);
                return (
                  <tr key={row.id}>
                    <td><strong>{row.label}</strong></td>
                    <td>{row.q.o2}% O₂ · {row.q.kpa} kPa</td>
                    <td>{row.q.gravity}</td>
                    <td>{STATUS_LABEL[rg.status]}</td>
                    <td>
                      {rp ? `${(rp.p * 100).toFixed(1)}% (${(rp.lo * 100).toFixed(0)}–${(rp.hi * 100).toFixed(0)}%)` : 'Abstained (Out of Envelope)'}
                    </td>
                    <td>
                      <button type="button" className="btn btn-sm btn-quiet" onClick={() => applyPreset(row.q)}>
                        Load
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <p className="eyebrow">Nearest NASA Training Records</p>
        <div className="table-scroll" style={{ marginTop: 8 }}>
          <table className="conditions">
            <thead>
              <tr>
                <th>Test ID</th>
                <th>Material</th>
                <th>O₂ (%)</th>
                <th>Flow (cm/s)</th>
                <th>Established</th>
              </tr>
            </thead>
            <tbody>
              {g.neighbors.map((n) => (
                <tr key={n.row.id}>
                  <td><Link href={`/experiments/${n.row.id}`}>{n.row.test}</Link></td>
                  <td>{n.row.material}</td>
                  <td>{n.row.o2}</td>
                  <td>{n.row.flow}</td>
                  <td>{n.row.y === 1 ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <p className="eyebrow">Model Benchmark (Leave-One-Crew-Session-Out CV)</p>
        <p className="meta" style={{ marginBottom: 12 }}>
          Deployed model: <code>{pickedModelId ?? 'none'}</code> · Training rows: {snapshot.rows.length} · Excluded rows: {excludedCount}
        </p>
        <div className="table-scroll">
          <table className="conditions">
            <thead>
              <tr>
                <th>Model</th>
                <th>Grouped AUC (95% CI)</th>
                <th>Brier Score</th>
                <th>Log Loss</th>
              </tr>
            </thead>
            <tbody>
              {evals.map((ev) => (
                <tr key={ev.id}>
                  <th scope="row">{ev.name}</th>
                  <td>
                    {ev.grouped.ci.auc && ev.grouped.auc != null
                      ? `${ev.grouped.auc.toFixed(2)} (${ev.grouped.ci.auc.lo.toFixed(2)}–${ev.grouped.ci.auc.hi.toFixed(2)})`
                      : 'N/A (baseline)'}
                  </td>
                  <td>{ev.grouped.brier.toFixed(3)}</td>
                  <td>{ev.grouped.logLoss.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
