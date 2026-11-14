'use client';
import { classifyQualitativeRegime, computeFlameEnvelope } from './flame-physics';

type Props = {
  g: number;
  o2: number;
  flow: number;
  pressureKpa: number | null;
  label?: string;
  compact?: boolean;
  active?: boolean;
};

/**
 * Aerospace cutaway SVG showing qualitative flame morphology, convective streamlines,
 * radial diffusion halo, and opposed-flow shear. Explicitly labelled as qualitative physics.
 */
export function FlameMorphologySvg({ g, o2, flow, pressureKpa, label, compact = false, active = false }: Props) {
  const env = computeFlameEnvelope({ g, o2, flow, pressureKpa });
  const regime = classifyQualitativeRegime({ g, o2, flow, pressureKpa });

  const rx = 20 * env.width;
  const ry = 22 * env.height * 0.62;
  const rOuter = Math.round(255 - env.blue * 185);
  const gOuter = Math.round(135 + env.blue * 60);
  const bOuter = Math.round(35 + env.blue * 220);
  const outerColor = `rgb(${rOuter}, ${gOuter}, ${bOuter})`;
  const coreColor = env.blue > 0.55 ? '#e0f2fe' : '#fef3c7';
  const leanDeg = env.lean * 34;

  if (compact) {
    return (
      <figure className={`af-mini-flame ${active ? 'is-active' : ''}`}>
        <svg viewBox="0 0 96 96" role="img" aria-label={label ?? regime.label}>
          <defs>
            <radialGradient id={`fg-${Math.round(g * 100)}-${Math.round(o2 * 10)}`} cx="50%" cy="62%" r="55%">
              <stop offset="0%" stopColor={coreColor} stopOpacity={env.brightness} />
              <stop offset="55%" stopColor={outerColor} stopOpacity={env.brightness * 0.78} />
              <stop offset="100%" stopColor={outerColor} stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="2" y="2" width="92" height="92" rx="14" fill="rgba(6,10,23,0.92)" stroke={active ? '#38bdf8' : 'rgba(125,211,252,0.22)'} strokeWidth="1.5" />
          <rect x="18" y="72" width="60" height="5" rx="2.5" fill="#475569" />
          <g transform={`translate(48 73) skewX(${leanDeg.toFixed(1)})`}>
            <ellipse cx="0" cy={-ry * 0.62} rx={rx * 1.15} ry={ry * 1.1} fill={outerColor} opacity={env.brightness * 0.28} />
            <ellipse cx="0" cy={-ry * 0.58} rx={rx * 0.85} ry={ry * 0.9} fill={outerColor} opacity={env.brightness * 0.85} />
            <ellipse cx="0" cy={-ry * 0.36} rx={rx * 0.4} ry={ry * 0.45} fill={coreColor} opacity={env.brightness} />
          </g>
        </svg>
        {label && <figcaption>{label}</figcaption>}
      </figure>
    );
  }

  return (
    <figure className="af-viz-cutaway">
      <svg
        viewBox="0 0 320 220"
        role="img"
        aria-label={`${regime.label}: ${g} g, ${o2}% O2, ${flow} cm/s airflow (qualitative envelope)`}
      >
        <defs>
          <radialGradient id="af-chamber-glow" cx="50%" cy="64%" r="52%">
            <stop offset="0%" stopColor={outerColor} stopOpacity={env.brightness * 0.32} />
            <stop offset="100%" stopColor="#060a17" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Chamber frame & subtle engineering grid */}
        <rect x="4" y="4" width="312" height="212" rx="16" fill="#060a17" stroke="rgba(125,211,252,0.28)" strokeWidth="1.5" />
        <rect x="14" y="14" width="292" height="192" rx="11" fill="url(#af-chamber-glow)" stroke="rgba(148,163,184,0.12)" strokeDasharray="4 4" />

        {/* Airflow streamlines when opposed ventilation > 0 */}
        {flow > 0 && (
          <g stroke="#38bdf8" strokeWidth="1.5" strokeOpacity={Math.min(0.85, 0.25 + flow / 26)} fill="none">
            <path d="M 32 86 Q 90 84 134 98" strokeDasharray="6 5" />
            <path d="M 26 118 Q 86 116 130 124" strokeDasharray="6 5" />
            <path d="M 32 148 Q 92 146 136 144" strokeDasharray="6 5" />
            <polygon points="134,98 126,94 128,101" fill="#38bdf8" />
            <polygon points="130,124 122,120 124,127" fill="#38bdf8" />
          </g>
        )}

        {/* Buoyancy convection arrows when g > 0 */}
        {g > 0 && (
          <g stroke="#fbbf24" strokeWidth="1.4" strokeOpacity={Math.min(0.9, 0.25 + g * 0.65)} fill="none">
            <path d="M 160 66 L 160 28" />
            <polygon points="160,24 156,32 164,32" fill="#fbbf24" />
            <path d="M 122 146 Q 134 114 144 74" strokeDasharray="3 4" />
            <path d="M 198 146 Q 186 114 176 74" strokeDasharray="3 4" />
          </g>
        )}

        {/* Sample mounting rail */}
        <rect x="92" y="164" width="136" height="8" rx="4" fill="#334155" stroke="#64748b" strokeWidth="1" />
        <rect x="136" y="159" width="48" height="6" rx="2" fill="#94a3b8" />

        {/* Dynamic flame envelope */}
        <g transform={`translate(160 160) skewX(${leanDeg.toFixed(1)})`}>
          <ellipse cx="0" cy={-ry * 1.15} rx={rx * 1.45} ry={ry * 1.38} fill={outerColor} opacity={env.brightness * 0.22} />
          <ellipse cx="0" cy={-ry * 1.05} rx={rx * 1.08} ry={ry * 1.16} fill={outerColor} opacity={env.brightness * 0.82} />
          <ellipse cx="0" cy={-ry * 0.66} rx={rx * 0.52} ry={ry * 0.62} fill={coreColor} opacity={env.brightness} />
        </g>

        {/* Telemetry HUD labels inside SVG */}
        <text x="24" y="34" fill="#7dd3fc" fontSize="10" fontFamily="monospace" fontWeight="700">
          {g === 0 ? '0.00 g · DIFFUSION' : `${g.toFixed(2)} g · BUOYANCY`}
        </text>
        <text x="296" y="34" textAnchor="end" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="700">
          {o2.toFixed(1)}% O₂ · {flow} cm/s
        </text>
        <text x="160" y="196" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
          pO₂ {env.ppO2Kpa.toFixed(1)} kPa · Blue Index {Math.round(env.blue * 100)}%
        </text>
      </svg>
      <figcaption>
        <span className="af-qual-badge">Qualitative Envelope · Not a Flight Measurement</span>
        <strong>{regime.label}</strong>
        <span>{regime.summary}</span>
      </figcaption>
    </figure>
  );
}
