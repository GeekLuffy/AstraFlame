'use client';

import { useState } from 'react';
import Link from 'next/link';

type Milestone = {
  id: string;
  label: string;
  href: string;
  evidenceScope: string;
};

const MILESTONES: Milestone[] = [
  {
    id: 'corpus-atlas',
    label: 'Inspect 78-test NASA Corpus & O₂/Airflow Envelope',
    href: '/atlas',
    evidenceScope: '56 BASS-II + 20 Saffire + 2 LUCI'
  },
  {
    id: 'flame-vision',
    label: 'Verify Optical Flame Contours & Soot/Blue Split',
    href: '/vision',
    evidenceScope: '4 flame-vision-1.0 JSON datasets'
  },
  {
    id: 'physics-gate',
    label: 'Test Honest Abstention & XAI Log-Odds Waterfall',
    href: '/model-lab',
    evidenceScope: 'L2 Bootstrap + Domain Safety Gate'
  },
  {
    id: 'si-challenge',
    label: 'Run 9-Stage EA-A vs EA-Alt Exploration Probe',
    href: '/challenge',
    evidenceScope: 'Euclidean-Gaussian Ranker + Evidence Ladder'
  },
  {
    id: 'fair-compare',
    label: 'Audit Fair-Test Pairwise Experiment Differentials',
    href: '/compare',
    evidenceScope: 'Controlled O₂, Flow & Material Deltas'
  },
  {
    id: 'flame-lab-3d',
    label: 'Simulate 3D Microgravity Flame Morphology & Export CSV',
    href: '/lab',
    evidenceScope: 'Orbital vs Lunar vs Earth Buoyancy'
  }
];

export function PassportReadiness({
  datasetVersion,
  corpusCounts
}: {
  datasetVersion: string;
  corpusCounts: {
    totalFlightTests: number;
    bassTests: number;
    saffireRuns: number;
    luciRuns: number;
    sources: number;
    findings: number;
  };
}) {
  const [checked, setChecked] = useState<Record<string, boolean>>({
    'corpus-atlas': true,
    'flame-vision': true
  });

  const completed = MILESTONES.filter((m) => checked[m.id]).length;
  const pct = Math.round((completed / MILESTONES.length) * 100);

  return (
    <section className="panel" style={{ marginTop: 24 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div>
          <p className="eyebrow">Mission Verification Readiness &amp; Corpus Lineage</p>
          <h3>
            {completed} / {MILESTONES.length} Workbenches Verified ({pct}%)
          </h3>
        </div>
        <span className="badge badge-accent">Dataset {datasetVersion}</span>
      </div>

      <div
        style={{
          marginTop: 10,
          height: 8,
          borderRadius: 999,
          background: 'rgba(148, 163, 184, 0.2)',
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: '100%',
            background: 'linear-gradient(90deg, #38bdf8, #34d399)',
            transition: 'width 180ms ease'
          }}
        />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: 10,
          marginTop: 14
        }}
      >
        <div className="surface-card" style={{ padding: 12 }}>
          <div className="meta">Flight Corpus</div>
          <strong>{corpusCounts.totalFlightTests} NASA Tests</strong>
        </div>
        <div className="surface-card" style={{ padding: 12 }}>
          <div className="meta">Program Split</div>
          <strong>
            {corpusCounts.bassTests} BASS-II · {corpusCounts.saffireRuns} Saffire · {corpusCounts.luciRuns} LUCI
          </strong>
        </div>
        <div className="surface-card" style={{ padding: 12 }}>
          <div className="meta">Cited Lineage</div>
          <strong>
            {corpusCounts.sources} NTRS · {corpusCounts.findings} Findings
          </strong>
        </div>
      </div>

      <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0 0', display: 'grid', gap: 10 }}>
        {MILESTONES.map((item) => {
          const isDone = Boolean(checked[item.id]);
          return (
            <li
              key={item.id}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 12,
                background: 'rgba(15, 24, 50, 0.68)',
                border: `1px solid ${isDone ? 'rgba(52, 211, 153, 0.45)' : 'rgba(125, 211, 252, 0.16)'}`
              }}
            >
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={isDone}
                  onChange={() => setChecked((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                />
                <span>
                  <strong>{item.label}</strong>
                  <span className="meta" style={{ display: 'block' }}>
                    {item.evidenceScope}
                  </span>
                </span>
              </label>
              <Link href={item.href} className="btn btn-sm btn-quiet">
                Open →
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
