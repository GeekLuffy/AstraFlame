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
              <ul style={{ paddingLeft: 18 }}>
                {pred.contributions.map((ct) => (
                  <li key={ct.feature} className="meta">
                    {ct.feature} ({ct.value}): {ct.logOdds >= 0 ? '+' : ''}{ct.logOdds.toFixed(2)} log-odds
                  </li>
                ))}
              </ul>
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
