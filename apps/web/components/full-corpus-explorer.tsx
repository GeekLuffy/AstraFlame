'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { FAMILIES, type EvidenceRecord } from '../lib/ontology';

export function FullCorpusExplorer({ records }: { records: EvidenceRecord[] }) {
  const [query, setQuery] = useState('');
  const [family, setFamily] = useState<string>('all');

  const families = useMemo(() => ['all', ...new Set(records.map((r) => r.family))], [records]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((r) => {
      if (family !== 'all' && r.family !== family) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.label.toLowerCase().includes(q) ||
        r.material.toLowerCase().includes(q) ||
        r.outcomeLabel.toLowerCase().includes(q)
      );
    });
  }, [records, query, family]);

  return (
    <section className="corpus-explorer-card" aria-labelledby="corpus-explorer-title">
      <div className="corpus-explorer-head">
        <div>
          <p className="eyebrow">Complete NASA Microgravity Corpus</p>
          <h2 id="corpus-explorer-title">All {records.length} Flight &amp; Suborbital Test Records</h2>
        </div>
        <div className="corpus-explorer-actions">
          <input
            className="corpus-search-input"
            type="search"
            placeholder="Filter by test ID, material, outcome…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Filter flight records"
          />
          <a
            className="btn btn-sm btn-quiet"
            href={`/api/corpus?format=csv${family !== 'all' ? `&family=${encodeURIComponent(family)}` : ''}${query.trim() ? `&q=${encodeURIComponent(query.trim())}` : ''}`}
            download="astraflame-nasa-corpus.csv"
          >
            Export CSV ↓
          </a>
        </div>
      </div>

      <div className="corpus-family-pills" role="group" aria-label="Filter by NASA program">
        {families.map((f) => {
          const count = f === 'all' ? records.length : records.filter((r) => r.family === f).length;
          const label = f === 'all' ? 'All Programs' : FAMILIES[f as keyof typeof FAMILIES]?.name ?? f;
          return (
            <button
              key={f}
              type="button"
              className={`scatter-pill${family === f ? ' is-active' : ''}`}
              onClick={() => setFamily(f)}
            >
              {label} ({count})
            </button>
          );
        })}
      </div>

      <p className="meta" style={{ margin: 0 }}>
        Showing <strong>{filtered.length}</strong> of {records.length} mapped flight records
      </p>

      <div className="corpus-table-wrap">
        <table className="conditions corpus-table">
          <thead>
            <tr>
              <th>Test</th>
              <th>Program</th>
              <th>Material</th>
              <th>Gravity</th>
              <th className="num">O₂ (%)</th>
              <th className="num">Flow</th>
              <th>Outcome</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id}>
                <td>
                  <Link href={`/experiments/${r.id === 'bass2-B20' ? 'bass2-b20' : r.id}`}>
                    <strong>{r.label}</strong>
                  </Link>
                </td>
                <td>{FAMILIES[r.family]?.name ?? r.family}</td>
                <td>{r.material}</td>
                <td>{r.gravity}</td>
                <td className="num">{r.oxygen != null ? `${r.oxygen}%` : 'n/s'}</td>
                <td className="num">{r.flowCmS != null ? `${r.flowCmS} cm/s` : 'n/s'}</td>
                <td>{r.outcomeLabel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
