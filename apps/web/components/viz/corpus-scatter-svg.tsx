'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { EvidenceRecord } from '../../lib/ontology';

const FAM_COLOR: Partial<Record<EvidenceRecord['family'], string>> = {
  bass2: '#0f525e',
  saffire: '#ea580c',
  luci: '#0f766e',
};

const FAM_LABEL: Partial<Record<EvidenceRecord['family'], string>> = {
  bass2: 'BASS-II',
  saffire: 'Saffire',
  luci: 'LUCI (0.17 g)',
};

export function CorpusScatterSvg({ records }: { records: EvidenceRecord[] }) {
  const allPlotted = useMemo(() => records.filter((r) => r.oxygen != null), [records]);
  const [familyFilter, setFamilyFilter] = useState<'all' | 'bass2' | 'saffire' | 'luci'>('all');
  const plotted = useMemo(
    () => (familyFilter === 'all' ? allPlotted : allPlotted.filter((r) => r.family === familyFilter)),
    [allPlotted, familyFilter],
  );
  const [selectedId, setSelectedId] = useState<string | null>(allPlotted[0]?.id ?? null);

  const W = 720;
  const H = 264;
  const P_L = 52;
  const P_R = 24;
  const P_T = 26;
  const P_B = 42;
  const minO2 = 14;
  const maxO2 = 36;
  const maxFlow = 35;

  const sx = (o2: number) =>
    P_L + ((Math.min(maxO2, Math.max(minO2, o2)) - minO2) / (maxO2 - minO2)) * (W - P_L - P_R);
  const sy = (flow: number) =>
    H - P_B - (Math.min(maxFlow, Math.max(0, flow)) / maxFlow) * (H - P_T - P_B);

  const active = plotted.find((r) => r.id === selectedId) ?? plotted[0] ?? null;

  return (
    <section className="scatter-card" aria-labelledby="scatter-title">
      <div className="scatter-head">
        <div>
          <span className="mc-eyebrow">NASA Corpus Coverage &amp; Safety Gate Boundary</span>
          <h2 id="scatter-title">O₂ Concentration vs. Duct Airflow ({plotted.length} Flight Records)</h2>
        </div>
        <div className="scatter-controls" role="group" aria-label="Filter scatter plot by program">
          {(['all', 'bass2', 'saffire', 'luci'] as const).map((fam) => (
            <button
              key={fam}
              type="button"
              className={`scatter-pill${familyFilter === fam ? ' is-active' : ''}`}
              onClick={() => setFamilyFilter(fam)}
            >
              {fam !== 'all' && <i style={{ background: FAM_COLOR[fam] }} />}
              {fam === 'all' ? `All (${allPlotted.length})` : FAM_LABEL[fam]}
            </button>
          ))}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="scatter-svg"
        role="img"
        aria-label="Scatter plot of NASA combustion flight tests by oxygen volume percent and airflow speed"
      >
        {/* Uncovered Exploration Atmosphere zone (> 22% O2) */}
        <rect
          x={sx(22)}
          y={P_T}
          width={sx(36) - sx(22)}
          height={H - P_T - P_B}
          fill="rgba(234, 88, 12, 0.08)"
        />
        <text x={sx(22) + 8} y={P_T + 14} fill="#9a3412" fontSize="9.5" fontFamily="monospace" fontWeight="700">
          Exploration O₂ Envelope (&gt;22%)
        </text>

        <line x1={sx(28.5)} y1={P_T} x2={sx(28.5)} y2={H - P_B} stroke="#d97706" strokeDasharray="4 4" strokeWidth="1.25" />
        <text x={sx(28.5) + 4} y={P_T + 28} fill="#92400e" fontSize="9.5" fontFamily="monospace" fontWeight="700">
          EA-Alt 28.5%
        </text>

        <line x1={sx(34)} y1={P_T} x2={sx(34)} y2={H - P_B} stroke="#c2410c" strokeDasharray="4 4" strokeWidth="1.25" />
        <text x={sx(34) - 4} y={P_T + 40} textAnchor="end" fill="#9a3412" fontSize="9.5" fontFamily="monospace" fontWeight="700">
          EA-A 34%
        </text>

        {/* Grid & Axes */}
        <line x1={P_L} y1={H - P_B} x2={W - P_R} y2={H - P_B} stroke="#092e38" strokeWidth="1.2" />
        <line x1={P_L} y1={P_T} x2={P_L} y2={H - P_B} stroke="#092e38" strokeWidth="1.2" />

        {[15, 17.4, 21, 25, 30, 35].map((o) => (
          <g key={o}>
            <line x1={sx(o)} y1={P_T} x2={sx(o)} y2={H - P_B} stroke="rgba(9, 46, 56, 0.08)" />
            <line x1={sx(o)} y1={H - P_B} x2={sx(o)} y2={H - P_B + 4} stroke="#092e38" />
            <text x={sx(o)} y={H - P_B + 16} textAnchor="middle" fill="#3f5860" fontSize="9.5" fontFamily="monospace" fontWeight="600">
              {o}%
            </text>
          </g>
        ))}

        {[0, 10, 20, 30].map((f) => (
          <g key={f}>
            <line x1={P_L - 4} y1={sy(f)} x2={W - P_R} y2={sy(f)} stroke="rgba(9, 46, 56, 0.1)" />
            <text x={P_L - 8} y={sy(f) + 3} textAnchor="end" fill="#3f5860" fontSize="9.5" fontFamily="monospace" fontWeight="600">
              {f}
            </text>
          </g>
        ))}

        {/* Flight test points */}
        {plotted.map((r) => {
          const cx = sx(r.oxygen!);
          const cy = sy(r.flowCmS ?? 0);
          const isSel = active?.id === r.id;
          return (
            <circle
              key={r.id}
              cx={cx}
              cy={cy}
              r={isSel ? 7 : 4.6}
              fill={FAM_COLOR[r.family] ?? '#0f525e'}
              fillOpacity={isSel ? 1 : 0.84}
              stroke={isSel ? '#092e38' : '#fffaf3'}
              strokeWidth={isSel ? 2.2 : 1.2}
              style={{ cursor: 'pointer' }}
              onClick={() => setSelectedId(r.id)}
              onMouseEnter={() => setSelectedId(r.id)}
            />
          );
        })}

        <text x={(P_L + W - P_R) / 2} y={H - 8} textAnchor="middle" fill="#092e38" fontSize="10" fontFamily="monospace" fontWeight="700">
          Oxygen Concentration (vol%)
        </text>
        <text
          x={15}
          y={(P_T + H - P_B) / 2}
          textAnchor="middle"
          fill="#092e38"
          fontSize="10"
          fontFamily="monospace"
          fontWeight="700"
          transform={`rotate(-90 15 ${(P_T + H - P_B) / 2})`}
        >
          Airflow (cm/s)
        </text>
      </svg>

      {active && (
        <div className="scatter-detail">
          <div className="scatter-detail-meta">
            <span className={`mc-fam mc-fam-${active.family}`}>{active.family}</span>
            <strong>{active.label}</strong>
            <span>{active.material}</span>
            <span>{active.oxygen ?? 'n/s'}% O₂</span>
            <span>{active.flowCmS ?? 'n/s'} cm/s</span>
          </div>
          <Link className="btn btn-sm btn-primary" href={`/experiments/${active.id === 'bass2-B20' ? 'bass2-b20' : active.id}`}>
            Open Dossier →
          </Link>
        </div>
      )}
    </section>
  );
}
