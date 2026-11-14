'use client';

import Link from 'next/link';
import { useState } from 'react';

export interface LabDomain {
  id: 'bass2' | 'saffire' | 'luci' | 'ea';
  tab: string;
  eyebrow: string;
  title: string;
  summary: string;
  metrics: { label: string; value: string }[];
  records: { id: string; label: string; detail: string; href: string }[];
  primaryHref: string;
  primaryLabel: string;
  secondaryHref: string;
  secondaryLabel: string;
}

export function LabSwitcher({ domains }: { domains: LabDomain[] }) {
  const [activeId, setActiveId] = useState<LabDomain['id']>(domains[0]?.id ?? 'bass2');
  const current = domains.find((d) => d.id === activeId) ?? domains[0];
  if (!current) return null;

  return (
    <section className="home-band" aria-labelledby="lab-deck-title">
      <div className="wrap">
        <header style={{ marginBottom: 18 }}>
          <p className="eyebrow">AstraFlame Interactive Command Deck</p>
          <h2 id="lab-deck-title">Switch Flight Regimes &amp; Analytical Labs</h2>
          <p className="lede">
            Inspect real NASA combustion datasets across orbital, spacecraft-scale, lunar-g, and future exploration atmospheres.
          </p>
        </header>

        <div
          role="tablist"
          aria-label="NASA combustion domains"
          style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}
        >
          {domains.map((d) => {
            const selected = d.id === current.id;
            return (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={`btn btn-sm ${selected ? 'btn-primary' : 'btn-quiet'}`}
                onClick={() => setActiveId(d.id)}
              >
                {d.tab}
              </button>
            );
          })}
        </div>

        <article
          role="tabpanel"
          className="panel"
          style={{
            background:
              'radial-gradient(circle at 88% 12%, rgba(56, 189, 248, 0.14), transparent 55%), radial-gradient(circle at 12% 90%, rgba(255, 176, 32, 0.1), transparent 50%), rgba(13, 20, 38, 0.82)',
            borderColor: 'rgba(125, 211, 252, 0.28)',
            display: 'grid',
            gap: 18,
          }}
        >
          <div style={{ display: 'grid', gap: 8 }}>
            <p className="eyebrow" style={{ margin: 0 }}>{current.eyebrow}</p>
            <h3 style={{ margin: 0, fontSize: 'var(--step-1)' }}>{current.title}</h3>
            <p style={{ margin: 0, color: 'var(--muted)' }}>{current.summary}</p>
          </div>

          <dl
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: 12,
              margin: 0,
              padding: '12px 14px',
              borderRadius: 12,
              background: 'rgba(6, 10, 23, 0.72)',
              border: '1px solid rgba(148, 163, 184, 0.2)',
            }}
          >
            {current.metrics.map((m) => (
              <div key={m.label} style={{ display: 'grid', gap: 2 }}>
                <dt style={{ fontSize: 12, color: 'var(--muted)' }}>{m.label}</dt>
                <dd style={{ margin: 0, fontWeight: 700, color: '#38bdf8', fontVariantNumeric: 'tabular-nums' }}>
                  {m.value}
                </dd>
              </div>
            ))}
          </dl>

          <div style={{ display: 'grid', gap: 8 }}>
            <p className="meta" style={{ margin: 0 }}>Representative records in this regime:</p>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6 }}>
              {current.records.map((r) => (
                <li key={r.id}>
                  <Link href={r.href}><strong>{r.label}</strong></Link>{' '}
                  <span className="meta">— {r.detail}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="actions">
            <Link className="btn btn-primary" href={current.primaryHref}>{current.primaryLabel}</Link>
            <Link className="btn btn-quiet" href={current.secondaryHref}>{current.secondaryLabel}</Link>
          </div>
        </article>
      </div>
    </section>
  );
}
