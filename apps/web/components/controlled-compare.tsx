'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { analyze, type CompareRecord } from '../lib/compare';

export function ControlledCompare({ records }: { records: CompareRecord[] }) {
  const [idA, setIdA] = useState(records.find((r) => r.id === 'bass2-B20')?.id ?? records[0]?.id ?? '');
  const [idB, setIdB] = useState(records.find((r) => r.id === 'bass2-B16')?.id ?? records[1]?.id ?? '');

  const recA = records.find((r) => r.id === idA);
  const recB = records.find((r) => r.id === idB);

  const analysis = useMemo(() => {
    if (!recA || !recB) return null;
    return analyze([recA, recB]);
  }, [recA, recB]);

  return (
    <section className="panel" style={{ marginTop: 28 }}>
      <p className="eyebrow">Controlled Corpus Comparison ({records.length} BASS-II &amp; Saffire Records)</p>
      <h3>Compare Any Two NASA Flight Tests</h3>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, margin: '14px 0 18px' }}>
        <label className="stack" style={{ gap: 4 }}>
          <span className="meta">Record A</span>
          <select value={idA} onChange={(e) => setIdA(e.target.value)}>
            {records.map((r) => (
              <option key={r.id} value={r.id}>{r.label} · {r.material} · {r.oxygen ?? '?'}% O₂</option>
            ))}
          </select>
        </label>
        <label className="stack" style={{ gap: 4 }}>
          <span className="meta">Record B</span>
          <select value={idB} onChange={(e) => setIdB(e.target.value)}>
            {records.map((r) => (
              <option key={r.id} value={r.id}>{r.label} · {r.material} · {r.oxygen ?? '?'}% O₂</option>
            ))}
          </select>
        </label>
      </div>

      {analysis && recA && recB && (
        <div className="stack" style={{ gap: 16 }}>
          {analysis.cantSay.length > 0 && (
            <div className="panel" style={{ borderStyle: 'dashed' }}>
              <strong>Interpretation &amp; Comparability Boundaries</strong>
              <ul style={{ marginTop: 6, paddingLeft: 18 }}>
                {analysis.cantSay.map((w, i) => <li key={i} className="meta">{w}</li>)}
              </ul>
            </div>
          )}

          <div className="boundaries">
            <div>
              <h4>Held Constant</h4>
              {analysis.held.length === 0 ? <p className="meta">No shared constant conditions.</p> : (
                <ul style={{ paddingLeft: 18 }}>
                  {analysis.held.map((h) => <li key={h.label}><strong>{h.label}:</strong> {h.value}</li>)}
                </ul>
              )}
            </div>
            <div>
              <h4>Changed Between Runs</h4>
              {analysis.changed.length === 0 ? <p className="meta">Identical conditions.</p> : (
                <ul style={{ paddingLeft: 18 }}>
                  {analysis.changed.map((c) => (
                    <li key={c.label}>
                      <strong>{c.label}:</strong> {c.values.map((v) => `${v.label} = ${v.value}`).join(' vs ')}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="actions">
            <Link className="btn btn-sm btn-quiet" href={`/experiments/${recA.id}`}>Open {recA.label} dossier</Link>
            <Link className="btn btn-sm btn-quiet" href={`/experiments/${recB.id}`}>Open {recB.label} dossier</Link>
          </div>
        </div>
      )}
    </section>
  );
}
