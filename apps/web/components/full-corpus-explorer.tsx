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
    <section className="panel" style={{ marginTop: 28 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <p className="eyebrow">Complete NASA Microgravity Corpus</p>
          <h3>All {records.length} Flight &amp; Suborbital Test Records</h3>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input
            type="search"
            placeholder="Filter by test ID, material, outcome..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Filter flight records"
          />
          <select value={family} onChange={(e) => setFamily(e.target.value)} aria-label="Filter by NASA program">
            {families.map((f) => (
              <option key={f} value={f}>
                {f === 'all' ? `All Programs (${records.length})` : FAMILIES[f as keyof typeof FAMILIES]?.name ?? f}
              </option>
            ))}
          </select>
          <a
            className="btn btn-sm btn-quiet"
            href={`/api/corpus?format=csv${family !== 'all' ? `&family=${encodeURIComponent(family)}` : ''}${query.trim() ? `&q=${encodeURIComponent(query.trim())}` : ''}`}
            download="astraflame-nasa-corpus.csv"
          >
            Export CSV
          </a>
        </div>
      </div>

      <p className="meta" style={{ marginBottom: 10 }}>Showing {filtered.length} of {records.length} records</p>

      <div className="table-scroll">
        <table className="conditions">
          <thead>
            <tr>
              <th>Test</th>
              <th>Program</th>
              <th>Material</th>
              <th>Gravity</th>
              <th>O₂ (%)</th>
              <th>Flow</th>
              <th>Outcome</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id}>
                <td><Link href={`/experiments/${r.id}`}><strong>{r.label}</strong></Link></td>
                <td>{FAMILIES[r.family].name}</td>
                <td>{r.material}</td>
                <td>{r.gravity}</td>
                <td>{r.oxygen != null ? `${r.oxygen}%` : 'n/s'}</td>
                <td>{r.flowCmS != null ? `${r.flowCmS} cm/s` : 'n/s'}</td>
                <td>{r.outcomeLabel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
