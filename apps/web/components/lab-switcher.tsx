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
            background: '#ffffff',
            border: '3px solid var(--ink)',
            boxShadow: 'var(--pop)',
            color: 'var(--ink)',
            display: 'grid',
            gap: 16,
          }}
        >
          <div style={{ display: 'grid', gap: 6 }}>
            <p className="eyebrow" style={{ margin: 0, color: 'var(--coral)' }}>{current.eyebrow}</p>
            <h3 style={{ margin: 0, fontSize: 'var(--step-1)', color: 'var(--ink)' }}>{current.title}</h3>
            <p style={{ margin: 0, color: 'var(--ink-2)' }}>{current.summary}</p>
          </div>

          <dl
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: 12,
              margin: 0,
              padding: '12px 14px',
              borderRadius: 12,
              background: 'var(--cloud)',
              border: '2px solid var(--ink)',
            }}
          >
            {current.metrics.map((m) => (
              <div key={m.label} style={{ display: 'grid', gap: 2 }}>
                <dt style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 700 }}>{m.label}</dt>
                <dd style={{ margin: 0, fontWeight: 800, color: 'var(--ultra)', fontVariantNumeric: 'tabular-nums' }}>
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
