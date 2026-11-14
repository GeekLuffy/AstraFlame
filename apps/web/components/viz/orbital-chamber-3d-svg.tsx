'use client';

type Props = {
  envName: string;
  o2Pct: number;
  kpa: number;
  flowCmS: number;
  gravity: 'microgravity' | 'lunar';
  gateStatus: 'in' | 'near' | 'out' | 'insufficient';
  material: string;
};

/**
 * Original 3D isometric SVG illustration of a NASA Microgravity / Partial-Gravity
 * Combustion Test Chamber, rendered in AstraFlame's Deep-Space Obsidian palette.
 */
export function OrbitalChamber3DSvg({
  envName,
  o2Pct,
  kpa,
  flowCmS,
  gravity,
  gateStatus,
  material,
}: Props) {
  const accent =
    gateStatus === 'in'
      ? '#34d399'
      : gateStatus === 'near'
        ? '#ffb020'
        : gateStatus === 'insufficient'
          ? '#94a3b8'
          : '#fb7185';
  const isMicro = gravity === 'microgravity';
  const flameScale = Math.min(1.32, Math.max(0.75, o2Pct / 24));

  return (
    <div className="chamber3d-card">
      <div className="chamber3d-head">
        <span className="eyebrow">3D ISOMETRIC CHAMBER TELEMETRY</span>
        <span className="chamber3d-pill" style={{ borderColor: accent, color: accent }}>
          {envName} · {isMicro ? '0 g Spherical' : '0.17 g Buoyant'}
        </span>
      </div>

      <svg
        viewBox="0 0 420 250"
        className="chamber3d-svg"
        role="img"
        aria-label={`3D isometric combustion chamber diagram for ${envName} at ${o2Pct}% oxygen and ${gravity} gravity`}
      >
        <defs>
          <radialGradient id="c3d-glow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.28" />
            <stop offset="65%" stopColor="#38bdf8" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#060a17" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="c3d-flame-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff7ed" stopOpacity="0.98" />
            <stop offset="45%" stopColor="#ffb020" stopOpacity="0.88" />
            <stop offset="85%" stopColor="#38bdf8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="c3d-glass-top" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id="c3d-glass-side" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e293b" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#060a17" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* Ambient radial field */}
        <circle cx="210" cy="126" r="115" fill="url(#c3d-glow)" />

        {/* Orbital telemetry rings */}
        <ellipse
          cx="210"
          cy="196"
          rx="156"
          ry="34"
          fill="none"
          stroke="rgba(56, 189, 248, 0.22)"
          strokeDasharray="5 5"
        />
        <ellipse
          cx="210"
          cy="196"
          rx="118"
          ry="24"
          fill="none"
          stroke="rgba(125, 211, 252, 0.16)"
        />

        {/* Isometric base deck */}
        <polygon
          points="210,152 332,194 210,236 88,194"
          fill="url(#c3d-glass-side)"
          stroke="rgba(56, 189, 248, 0.4)"
          strokeWidth="1.4"
        />

        {/* Isometric chamber back walls */}
        <polygon
          points="106,92 210,56 210,148 106,184"
          fill="rgba(15, 23, 42, 0.58)"
          stroke="rgba(125, 211, 252, 0.24)"
          strokeWidth="1"
        />
        <polygon
          points="210,56 314,92 314,184 210,148"
          fill="rgba(10, 17, 36, 0.68)"
          stroke="rgba(125, 211, 252, 0.24)"
          strokeWidth="1"
        />

        {/* Isometric chamber top roof */}
        <polygon
          points="210,56 314,92 210,128 106,92"
          fill="url(#c3d-glass-top)"
          stroke="rgba(56, 189, 248, 0.45)"
          strokeWidth="1.2"
        />

        {/* Forced-flow vector arrows (left -> right across sample) */}
        <g stroke="#38bdf8" strokeWidth="1.8" opacity="0.82">
          <line x1="126" y1="124" x2="164" y2="136" />
          <polygon points="164,136 157,131 159,138" fill="#38bdf8" stroke="none" />
          <line x1="126" y1="142" x2="164" y2="154" />
          <polygon points="164,154 157,149 159,156" fill="#38bdf8" stroke="none" />
        </g>

        {/* Sample holder rod & fuel coupon */}
        <line x1="176" y1="168" x2="210" y2="156" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
        <polygon
          points="198,148 222,140 228,150 204,158"
          fill="#475569"
          stroke="#cbd5e1"
          strokeWidth="1"
        />

        {/* Flame morphology: spherical in 0g, upward teardrop plume in 0.17g */}
        {isMicro ? (
          <g transform={`translate(210, 134) scale(${flameScale})`}>
            <circle cx="0" cy="0" r="28" fill="url(#c3d-flame-core)" />
            <circle
              cx="0"
              cy="0"
              r="21"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              opacity="0.85"
            />
            <circle cx="0" cy="0" r="10" fill="#fff7ed" opacity="0.9" />
          </g>
        ) : (
          <g transform={`translate(210, 144) scale(${flameScale})`}>
            <path
              d="M0,-44 C14,-24 19,-8 14,6 C10,15 -10,15 -14,6 C-19,-8 -14,-24 0,-44 Z"
              fill="url(#c3d-flame-core)"
            />
            <path
              d="M0,-28 C7,-15 9,-4 6,4 C3,9 -3,9 -6,4 C-9,-4 -7,-15 0,-28 Z"
              fill="#fff7ed"
              opacity="0.92"
            />
          </g>
        )}

        {/* Isometric front glass struts */}
        <polygon
          points="106,92 210,128 210,220 106,184"
          fill="rgba(56, 189, 248, 0.04)"
          stroke="rgba(56, 189, 248, 0.34)"
          strokeWidth="1.1"
        />
        <polygon
          points="210,128 314,92 314,184 210,220"
          fill="rgba(56, 189, 248, 0.03)"
          stroke="rgba(56, 189, 248, 0.34)"
          strokeWidth="1.1"
        />

        {/* Telemetry callout badges */}
        <g fontFamily="monospace" fontSize="10" fill="#e2e8f0">
          <rect x="14" y="20" width="114" height="38" rx="8" fill="rgba(10, 17, 36, 0.88)" stroke="rgba(56, 189, 248, 0.3)" />
          <text x="24" y="36" fill="#38bdf8" fontWeight="700">O₂ / PRESSURE</text>
          <text x="24" y="50">{o2Pct}% · {kpa} kPa</text>

          <rect x="292" y="20" width="114" height="38" rx="8" fill="rgba(10, 17, 36, 0.88)" stroke="rgba(56, 189, 248, 0.3)" />
          <text x="302" y="36" fill="#ffb020" fontWeight="700">FLOW &amp; FUEL</text>
          <text x="302" y="50">{flowCmS} cm/s · {material.split(' ')[0]}</text>
        </g>
      </svg>
    </div>
  );
}
