'use client';
import { useState } from 'react';
import Link from 'next/link';
import type { EvidenceRecord } from '../../lib/ontology';

const FAM_COLOR: Partial<Record<EvidenceRecord['family'], string>> = {
  bass2: '#38bdf8',
  saffire: '#fbbf24',
  luci: '#34d399',
};

export function CorpusScatterSvg({ records }: { records: EvidenceRecord[] }) {
  const plotted = records.filter((r) => r.oxygen != null);
  const [selectedId, setSelectedId] = useState<string | null>(plotted[0]?.id ?? null);

  const W = 680;
  const H = 250;
  const P_L = 48;
  const P_R = 24;
  const P_T = 24;
  const P_B = 38;
  const minO2 = 14;
  const maxO2 = 36;
  const maxFlow = 35;

  const sx = (o2: number) => P_L + ((Math.min(maxO2, Math.max(minO2, o2)) - minO2) / (maxO2 - minO2)) * (W - P_L - P_R);
  const sy = (flow: number) => H - P_B - (Math.min(maxFlow, Math.max(0, flow)) / maxFlow) * (H - P_T - P_B);

  const active = plotted.find((r) => r.id === selectedId) ?? plotted[0] ?? null;

  return (
    <section className="scatter-card" aria-labelledby="scatter-title">
      <div className="scatter-head">
        <div>
          <span className="mc-eyebrow">NASA Corpus Coverage &amp; Safety Gate Boundary</span>
          <h2 id="scatter-title">O₂ Concentration vs. Duct Airflow Across {plotted.length} Flight Records</h2>
        </div>
        <div className="scatter-legend">
          <span><i style={{ background: '#38bdf8' }} /> BASS-II</span>
          <span><i style={{ background: '#fbbf24' }} /> Saffire</span>
          <span><i style={{ background: '#34d399' }} /> LUCI (0.17 g)</span>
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
          fill="rgba(244, 63, 94, 0.07)"
        />
        <line x1={sx(28.5)} y1={P_T} x2={sx(28.5)} y2={H - P_B} stroke="#fbbf24" strokeDasharray="4 4" strokeOpacity="0.65" />
        <text x={sx(28.5) + 4} y={P_T + 12} fill="#fcd34d" fontSize="9.5" fontFamily="monospace">
          EA-Alt 28.5%
        </text>
        <line x1={sx(34)} y1={P_T} x2={sx(34)} y2={H - P_B} stroke="#fb7185" strokeDasharray="4 4" strokeOpacity="0.75" />
        <text x={sx(34) - 4} y={P_T + 24} textAnchor="end" fill="#fda4af" fontSize="9.5" fontFamily="monospace">
          EA-A 34%
        </text>

        {/* Axes */}
        <line x1={P_L} y1={H - P_B} x2={W - P_R} y2={H - P_B} stroke="rgba(148,163,184,0.4)" />
        <line x1={P_L} y1={P_T} x2={P_L} y2={H - P_B} stroke="rgba(148,163,184,0.4)" />

        {[15, 17.4, 21, 25, 30, 35].map((o) => (
          <g key={o}>
            <line x1={sx(o)} y1={H - P_B} x2={sx(o)} y2={H - P_B + 4} stroke="rgba(148,163,184,0.4)" />
            <text x={sx(o)} y={H - P_B + 16} textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
              {o}%
            </text>
          </g>
        ))}

        {[0, 10, 20, 30].map((f) => (
          <g key={f}>
            <line x1={P_L - 4} y1={sy(f)} x2={W - P_R} y2={sy(f)} stroke="rgba(148,163,184,0.12)" />
            <text x={P_L - 8} y={sy(f) + 3} textAnchor="end" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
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
              r={isSel ? 6.5 : 4.2}
              fill={FAM_COLOR[r.family] ?? '#94a3b8'}
              fillOpacity={isSel ? 1 : 0.78}
              stroke={isSel ? '#ffffff' : '#060a17'}
              strokeWidth={isSel ? 2 : 1}
              style={{ cursor: 'pointer' }}
              onClick={() => setSelectedId(r.id)}
              onMouseEnter={() => setSelectedId(r.id)}
            />
          );
        })}

        <text x={(P_L + W - P_R) / 2} y={H - 6} textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
          Oxygen Concentration (vol%)
        </text>
        <text
          x={14}
          y={(P_T + H - P_B) / 2}
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="10"
          fontFamily="monospace"
          transform={`rotate(-90 14 ${(P_T + H - P_B) / 2})`}
        >
          Airflow (cm/s)
        </text>
      </svg>

      {active && (
        <div className="scatter-detail">
          <div>
            <span className={`mc-fam mc-fam-${active.family}`}>{active.family}</span>{' '}
            <strong>{active.label}</strong> · {active.material} · {active.oxygen ?? 'n/s'}% O₂ ·{' '}
            {active.flowCmS ?? 'n/s'} cm/s
          </div>
          <Link href={`/experiments/${active.id === 'bass2-B20' ? 'bass2-b20' : active.id}`}>
            Open Dossier →
          </Link>
        </div>
      )}
    </section>
  );
}
