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
  const [probeO2, setProbeO2] = useState(34.0);
  const [probeKpa, setProbeKpa] = useState(56.5);
  const [probeFlow, setProbeFlow] = useState(5);
  const [probeMaterial, setProbeMaterial] = useState('PMMA');
  const [probeGravity, setProbeGravity] = useState<'microgravity' | 'lunar' | 'martian'>('microgravity');
  const [probeLoading, setProbeLoading] = useState(false);
  const [probeError, setProbeError] = useState<string | null>(null);
  const [probeResult, setProbeResult] = useState<{
    abstained: boolean;
    gateStatus: string;
    probPct: number | null;
    ladderLabel: string;
    topMatches: Array<{ id: string; label: string; score: number }>;
  } | null>(null);

  const data = selected === 'ea-a' ? eaA : eaAlt;

  function downloadEvidenceBrief() {
    const payload = {
      exportedAt: new Date().toISOString(),
      scenario: data,
      customProbe: probeResult
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `astraflame-${data.atm}-evidence-brief.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function runCustomProbe() {
    setProbeLoading(true);
    setProbeError(null);
    try {
      const [rankRes, predRes] = await Promise.all([
        fetch('/api/corpus/rank', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            oxygenPct: probeO2,
            pressureKpa: probeKpa,
            flowCmS: probeFlow,
            gravity: probeGravity,
            material: probeMaterial,
            limit: 4
          })
        }),
        fetch('/api/predict', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            material: probeMaterial,
            gravity: probeGravity,
            o2: probeO2,
            kpa: probeKpa,
            flow: probeFlow
          })
        })
      ]);

      if (!rankRes.ok || !predRes.ok) {
        throw new Error(`Probe request failed (${rankRes.status}/${predRes.status})`);
      }

      const rankJson = (await rankRes.json()) as {
        data?: {
          ladder?: { label?: string };
          topRecords?: Array<{ id: string; label: string; score: number }>;
        };
      };
      const predJson = (await predRes.json()) as {
        data?: {
          abstained?: boolean;
          gate?: { status?: string };
          prediction?: { p?: number } | null;
        };
      };

      setProbeResult({
        abstained: Boolean(predJson.data?.abstained),
        gateStatus: predJson.data?.gate?.status ?? 'unknown',
        probPct: predJson.data?.prediction?.p != null ? predJson.data.prediction.p * 100 : null,
        ladderLabel: rankJson.data?.ladder?.label ?? 'Evidence Ladder evaluated',
        topMatches: (rankJson.data?.topRecords ?? []).slice(0, 4)
      });
    } catch (err) {
      setProbeError(err instanceof Error ? err.message : 'Unable to execute probe.');
    } finally {
      setProbeLoading(false);
    }
  }

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="panel" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p className="eyebrow">Exploration Atmosphere Scenario</p>
          <strong style={{ fontSize: 'var(--step-1)' }}>{data.label}</strong>
          <p className="meta" style={{ marginTop: 4 }}>{data.questionText}</p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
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
          <button type="button" className="btn btn-sm btn-quiet" onClick={downloadEvidenceBrief}>
            Export Evidence JSON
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

      <section className="panel">
        <p className="eyebrow">Live Custom Atmosphere Probe · /api/corpus/rank + /api/predict</p>
        <h3>Test Any Spacecraft Atmosphere Live</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginTop: 12 }}>
          <label className="stack" style={{ gap: 4 }}>
            <span className="meta">Material</span>
            <select value={probeMaterial} onChange={(e) => setProbeMaterial(e.target.value)}>
              <option value="PMMA">PMMA</option>
              <option value="SIBAL fabric">SIBAL fabric</option>
              <option value="Nomex">Nomex (unseen)</option>
            </select>
          </label>
          <label className="stack" style={{ gap: 4 }}>
            <span className="meta">Gravity</span>
            <select value={probeGravity} onChange={(e) => setProbeGravity(e.target.value as 'microgravity' | 'lunar' | 'martian')}>
              <option value="microgravity">Microgravity (0 g)</option>
              <option value="lunar">Lunar (0.166 g)</option>
              <option value="martian">Martian (0.38 g)</option>
            </select>
          </label>
          <label className="stack" style={{ gap: 4 }}>
            <span className="meta">O₂ (%)</span>
            <input type="number" step="0.5" min="10" max="50" value={probeO2} onChange={(e) => setProbeO2(Number(e.target.value))} />
          </label>
          <label className="stack" style={{ gap: 4 }}>
            <span className="meta">Pressure (kPa)</span>
            <input type="number" step="0.5" min="30" max="120" value={probeKpa} onChange={(e) => setProbeKpa(Number(e.target.value))} />
          </label>
          <label className="stack" style={{ gap: 4 }}>
            <span className="meta">Flow (cm/s)</span>
            <input type="number" step="0.5" min="0" max="40" value={probeFlow} onChange={(e) => setProbeFlow(Number(e.target.value))} />
          </label>
        </div>

        <div style={{ marginTop: 14, display: 'flex', gap: 10, alignItems: 'center' }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={runCustomProbe} disabled={probeLoading}>
            {probeLoading ? 'Running 9-Stage Probe…' : 'Run Live SI Probe'}
          </button>
          {probeError && <span className="meta" style={{ color: '#fb7185' }}>{probeError}</span>}
        </div>

        {probeResult && (
          <div style={{ marginTop: 14, padding: 14, borderRadius: 12, background: 'rgba(15, 24, 50, 0.72)', border: '1px solid rgba(125, 211, 252, 0.2)' }}>
            <p className="meta" style={{ marginBottom: 8 }}>
              <strong>Gate:</strong> {probeResult.gateStatus} ·{' '}
              <strong>Predictor:</strong>{' '}
              {probeResult.abstained || probeResult.probPct == null
                ? 'Abstained (Out of Envelope)'
                : `${probeResult.probPct.toFixed(1)}% establishment probability`}{' '}
              · <strong>Evidence Ladder:</strong> {probeResult.ladderLabel}
            </p>
            <ul style={{ paddingLeft: 18, margin: 0 }}>
              {probeResult.topMatches.map((m) => (
                <li key={m.id} className="meta">
                  <Link href={`/experiments/${m.id}`}>{m.label}</Link> (score {m.score.toFixed(2)})
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
