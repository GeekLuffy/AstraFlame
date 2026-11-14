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
 * Tactile 3D Cutaway Orbital Glovebox Illustration (Concept D) paired with
 * Concept C's 3-Gravity Flame Physics Comparison pills.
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
  const flameScale = Math.min(1.24, Math.max(0.82, o2Pct / 24));

  return (
    <div className="chamber3d-card">
      <div className="chamber3d-head">
        <span className="eyebrow">3D CUTAWAY GLOVEBOX · {material.toUpperCase()}</span>
        <span className="chamber3d-pill" style={{ borderColor: accent, color: accent }}>
          {envName} · {isMicro ? '0 g Spherical' : '0.17 g Lunar Dome'}
        </span>
      </div>

      <svg
        viewBox="0 0 440 245"
        className="chamber3d-svg"
        role="img"
        aria-label={`3D cutaway microgravity glovebox for ${envName} at ${o2Pct}% oxygen and ${gravity} gravity`}
      >
        <defs>
          <radialGradient id="cut-flame" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fffbeb" stopOpacity="1" />
            <stop offset="42%" stopColor="#ffb020" stopOpacity="0.92" />
            <stop offset="78%" stopColor="#38bdf8" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="cut-shell" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
        </defs>

        {/* Outer tactile 3D cutaway housing with bold vector-ink outline */}
        <path
          d="M 52 54 L 182 22 L 368 48 L 368 194 L 240 228 L 52 198 Z"
          fill="url(#cut-shell)"
          stroke="#94a3b8"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Side shadow face */}
        <path
          d="M 240 82 L 368 48 L 368 194 L 240 228 Z"
          fill="#091024"
          stroke="#64748b"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Cutaway inner combustion bay */}
        <path
          d="M 68 68 L 226 88 L 226 206 L 68 184 Z"
          fill="#060a17"
          stroke="#38bdf8"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Intake port + animated forced airflow arrows */}
        <ellipse cx="82" cy="128" rx="12" ry="24" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
        <g className="cut-airflow" stroke="#7dd3fc" strokeWidth="2.4" fill="none" strokeLinecap="round">
          <path d="M 86 116 Q 112 104 128 118" />
          <path d="M 86 134 Q 112 146 128 134" />
          <polygon points="131,119 123,114 125,122" fill="#7dd3fc" stroke="none" />
          <polygon points="131,133 123,129 125,137" fill="#7dd3fc" stroke="none" />
        </g>

        {/* Sample burner pedestal */}
        <rect x="138" y="164" width="38" height="16" rx="4" fill="#334155" stroke="#cbd5e1" strokeWidth="1.6" />
        <line x1="157" y1="150" x2="157" y2="164" stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round" />

        {/* Flame morphology: 0g sphere vs 0.17g lunar dome */}
        {isMicro ? (
          <g className="cut-flame-pulse" transform={`translate(157, 126) scale(${flameScale})`}>
            <circle cx="0" cy="0" r="32" fill="url(#cut-flame)" />
            <circle cx="0" cy="0" r="22" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 3" />
            <circle cx="0" cy="0" r="10" fill="#fffbeb" />
          </g>
        ) : (
          <g className="cut-flame-pulse" transform={`translate(157, 138) scale(${flameScale})`}>
            <path
              d="M0,-44 C14,-24 19,-8 14,6 C10,15 -10,15 -14,6 C-19,-8 -14,-24 0,-44 Z"
              fill="url(#cut-flame)"
            />
            <path d="M0,-26 C7,-14 9,-4 6,4 C3,9 -3,9 -6,4 C-9,-4 -7,-14 0,-26 Z" fill="#fffbeb" />
          </g>
        )}

        {/* Front glove-port rings */}
        <circle cx="96" cy="202" r="10" fill="#0f172a" stroke="#94a3b8" strokeWidth="2" />
        <circle cx="194" cy="215" r="10" fill="#0f172a" stroke="#94a3b8" strokeWidth="2" />

        {/* Right-side 3-Gravity Comparison Mini-Cards (Concept C) */}
        <g fontFamily="monospace" fontSize="9.5">
          <rect x="252" y="64" width="104" height="38" rx="8" fill="rgba(15, 23, 42, 0.9)" stroke={isMicro ? '#38bdf8' : 'rgba(148,163,184,0.35)'} strokeWidth={isMicro ? 2 : 1} />
          <circle cx="272" cy="83" r="9" fill="#38bdf8" opacity="0.85" />
          <text x="288" y="80" fill="#f8fafc" fontWeight="700">0 g Orbit</text>
          <text x="288" y="93" fill="#94a3b8">Spherical</text>

          <rect x="252" y="109" width="104" height="38" rx="8" fill="rgba(15, 23, 42, 0.9)" stroke={!isMicro ? '#ffb020' : 'rgba(148,163,184,0.35)'} strokeWidth={!isMicro ? 2 : 1} />
          <path d="M 272 135 A 10 10 0 0 1 262 125 L 282 125 Z" fill="#ffb020" transform="rotate(180 272 130)" />
          <text x="288" y="125" fill="#f8fafc" fontWeight="700">0.17 g Moon</text>
          <text x="288" y="138" fill="#94a3b8">Low Dome</text>

          <rect x="252" y="154" width="104" height="38" rx="8" fill="rgba(15, 23, 42, 0.9)" stroke="rgba(148,163,184,0.35)" strokeWidth="1" />
          <path d="M 272 162 C 278 171 278 179 272 183 C 266 179 266 171 272 162 Z" fill="#fb923c" />
          <text x="288" y="170" fill="#f8fafc" fontWeight="700">1.0 g Earth</text>
          <text x="288" y="183" fill="#94a3b8">Buoyant Plume</text>
        </g>

        {/* Top-left telemetry pill */}
        <g fontFamily="monospace" fontSize="10" fill="#e2e8f0">
          <rect x="64" y="12" width="176" height="26" rx="13" fill="#0f172a" stroke={accent} strokeWidth="1.6" />
          <text x="76" y="29" fontWeight="700">
            {o2Pct}% O₂ · {kpa} kPa · {flowCmS} cm/s
          </text>
        </g>
      </svg>
    </div>
  );
}
