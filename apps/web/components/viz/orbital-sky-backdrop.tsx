'use client';

/**
 * Stylized Kurzgesagt-inspired orbital sky & curved Earth horizon backdrop
 * with twinkling geometric stars, dashed ISS orbit arc, and drifting spacecraft.
 */
export function OrbitalSkyBackdrop() {
  return (
    <div className="orbital-sky" aria-hidden="true">
      <svg
        viewBox="0 0 1440 600"
        preserveAspectRatio="xMidYMax slice"
        className="orbital-sky-svg"
      >
        <defs>
          <linearGradient id="osky-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#060a17" />
            <stop offset="60%" stopColor="#0b1530" />
            <stop offset="100%" stopColor="#0f2347" />
          </linearGradient>
          <radialGradient id="osky-atmo" cx="50%" cy="100%" r="70%">
            <stop offset="66%" stopColor="#38bdf8" stopOpacity="0" />
            <stop offset="86%" stopColor="#38bdf8" stopOpacity="0.24" />
            <stop offset="96%" stopColor="#34d399" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="osky-earth" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0c4a6e" />
            <stop offset="50%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#0f766e" />
          </linearGradient>
        </defs>

        <rect width="1440" height="600" fill="url(#osky-bg)" />

        {/* Geometric 4-point editorial stars */}
        <g className="osky-stars" fill="#e0f2fe">
          <path d="M120 74 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z" opacity="0.85" />
          <path d="M360 44 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" opacity="0.6" />
          <path d="M720 56 l4 9 l9 4 l-9 4 l-4 9 l-4 -9 l-9 -4 l9 -4z" opacity="0.75" fill="#fde68a" />
          <path d="M1080 40 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3z" opacity="0.7" />
          <path d="M1310 92 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z" opacity="0.85" fill="#bae6fd" />
          <circle cx="210" cy="128" r="2" opacity="0.5" />
          <circle cx="510" cy="98" r="2.5" opacity="0.65" />
          <circle cx="890" cy="114" r="2" opacity="0.45" />
          <circle cx="1190" cy="156" r="2.5" opacity="0.6" />
          <circle cx="640" cy="180" r="1.8" opacity="0.4" />
        </g>

        {/* Dashed ISS orbit arc */}
        <path
          d="M -60 520 Q 720 330 1500 520"
          fill="none"
          stroke="rgba(186, 230, 253, 0.36)"
          strokeWidth="2.2"
          strokeDasharray="10 10"
        />

        {/* Stylized ISS silhouette gliding along the upper arc */}
        <g className="osky-iss" transform="translate(720, 412)">
          <rect x="-26" y="-2.5" width="52" height="5" rx="2.5" fill="#e2e8f0" />
          <rect x="-22" y="-14" width="6" height="28" rx="1.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1" />
          <rect x="-12" y="-14" width="6" height="28" rx="1.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1" />
          <rect x="6" y="-14" width="6" height="28" rx="1.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1" />
          <rect x="16" y="-14" width="6" height="28" rx="1.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1" />
          <circle cx="0" cy="0" r="4.5" fill="#ffb020" stroke="#0f172a" strokeWidth="1.2" />
        </g>

        {/* Atmospheric glow halo */}
        <ellipse cx="720" cy="705" rx="1080" ry="300" fill="url(#osky-atmo)" />

        {/* Stylized curved Earth horizon */}
        <ellipse
          cx="720"
          cy="725"
          rx="1040"
          ry="275"
          fill="url(#osky-earth)"
          stroke="#7dd3fc"
          strokeWidth="3"
        />

        {/* Stylized vector clouds & landmass accents */}
        <g opacity="0.88">
          <path
            d="M 280 510 Q 340 486 420 498 Q 480 480 550 504 Q 490 524 390 522 Z"
            fill="#34d399"
            opacity="0.5"
          />
          <path
            d="M 880 504 Q 960 482 1040 500 Q 1110 490 1170 514 Q 1080 528 960 524 Z"
            fill="#34d399"
            opacity="0.45"
          />
          <rect x="210" y="520" width="130" height="16" rx="8" fill="#e0f2fe" opacity="0.72" />
          <rect x="610" y="484" width="170" height="18" rx="9" fill="#f0f9ff" opacity="0.78" />
          <rect x="980" y="510" width="140" height="15" rx="7.5" fill="#e0f2fe" opacity="0.68" />
        </g>
      </svg>
    </div>
  );
}
