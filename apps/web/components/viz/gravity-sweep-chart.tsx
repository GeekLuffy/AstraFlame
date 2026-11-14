'use client';
import { sweepGravityEnvelope } from './flame-physics';

/**
 * Qualitative direction-of-effect SVG chart plotting flame height vs width
 * across 0 g → 1.0 g at the current oxygen, airflow, and pressure.
 */
export function GravitySweepChart({
  g,
  o2,
  flow,
  pressureKpa,
}: {
  g: number;
  o2: number;
  flow: number;
  pressureKpa: number | null;
}) {
  const pts = sweepGravityEnvelope(o2, flow, pressureKpa);
  const W = 340;
  const H = 165;
  const P = 34;
  const maxVal = 3.8;
  const sx = (gv: number) => P + gv * (W - P - 14);
  const sy = (val: number) => H - P - (Math.min(maxVal, val) / maxVal) * (H - P - 14);
  const line = (key: 'height' | 'width') =>
    pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${sx(p.g).toFixed(1)} ${sy(p[key]).toFixed(1)}`).join(' ');
  const activePt = pts.reduce((a, b) => (Math.abs(b.g - g) < Math.abs(a.g - g) ? b : a));

  return (
    <figure className="af-sweep-chart">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Qualitative gravity sweep at ${o2}% O2 and ${flow} cm/s airflow: relative flame height increases from ${pts[0]!.height.toFixed(2)} at 0 g to ${pts[pts.length - 1]!.height.toFixed(2)} at 1 g.`}
      >
        <line x1={P} y1={H - P} x2={W - 10} y2={H - P} stroke="rgba(148,163,184,0.35)" strokeWidth="1" />
        <line x1={P} y1={12} x2={P} y2={H - P} stroke="rgba(148,163,184,0.35)" strokeWidth="1" />

        {[0, 0.17, 0.38, 1].map((mark) => (
          <g key={mark}>
            <line x1={sx(mark)} y1={14} x2={sx(mark)} y2={H - P + 4} stroke="rgba(148,163,184,0.16)" strokeDasharray="3 3" />
            <text x={sx(mark)} y={H - P + 16} textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
              {mark === 0 ? '0 g' : mark === 1 ? '1 g' : `${mark} g`}
            </text>
          </g>
        ))}

        <path d={line('height')} fill="none" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" />
        <path d={line('width')} fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="5 4" strokeLinecap="round" />

        <circle cx={sx(activePt.g)} cy={sy(activePt.height)} r="5" fill="#38bdf8" stroke="#060a17" strokeWidth="2" />
        <circle cx={sx(activePt.g)} cy={sy(activePt.width)} r="4" fill="#fbbf24" stroke="#060a17" strokeWidth="1.5" />

        <text x={W - 14} y={sy(pts[pts.length - 1]!.height) - 6} textAnchor="end" fill="#7dd3fc" fontSize="10" fontFamily="monospace" fontWeight="700">
          Plume Height
        </text>
        <text x={W - 14} y={sy(pts[pts.length - 1]!.width) + 14} textAnchor="end" fill="#fcd34d" fontSize="10" fontFamily="monospace" fontWeight="700">
          Diffusion Width
        </text>
        <text x={P + 6} y={22} fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
          Relative scale (qualitative)
        </text>
      </svg>
      <figcaption>
        <span className="af-qual-badge">Direction-of-Effect Curve</span>{' '}
        Buoyancy stretches plume height above 0 g while diffusion width remains near-flat.
      </figcaption>
    </figure>
  );
}
