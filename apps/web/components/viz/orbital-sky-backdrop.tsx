'use client';

/**
 * Concept C Editorial Orbital Sky & Earth Horizon:
 * Deep midnight-indigo space, geometric 4-point stars, dashed ISS Orbit arc,
 * and vibrant emerald-cyan rimmed Earth with swirling clouds.
 */
export function OrbitalSkyBackdrop() {
  return (
    <div className="orbital-sky" aria-hidden="true">
      <svg
        viewBox="0 0 1440 620"
        preserveAspectRatio="xMidYMax slice"
        className="orbital-sky-svg"
      >
        <defs>
          <linearGradient id="osky-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#070d1f" />
            <stop offset="65%" stopColor="#0b1530" />
            <stop offset="100%" stopColor="#0e1e42" />
          </linearGradient>
          <radialGradient id="osky-atmo" cx="50%" cy="100%" r="65%">
            <stop offset="68%" stopColor="#34d399" stopOpacity="0" />
            <stop offset="88%" stopColor="#34d399" stopOpacity="0.28" />
            <stop offset="96%" stopColor="#38bdf8" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="osky-earth" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#065f46" />
            <stop offset="35%" stopColor="#0284c7" />
            <stop offset="70%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#0d9488" />
          </linearGradient>
        </defs>

        <rect width="1440" height="620" fill="url(#osky-bg)" />

        {/* Geometric 4-point editorial stars */}
        <g className="osky-stars" fill="#e0f2fe">
          <path d="M96 64 l4 11 l11 4 l-11 4 l-4 11 l-4 -11 l-11 -4 l11 -4z" opacity="0.9" />
          <path d="M380 42 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3z" opacity="0.65" />
          <path d="M720 48 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z" opacity="0.8" fill="#fde68a" />
          <path d="M1110 38 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z" opacity="0.85" />
          <path d="M1345 108 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 l9 -3z" opacity="0.85" fill="#bae6fd" />
          <path d="M560 365 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z" opacity="0.75" />
          <path d="M1260 390 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z" opacity="0.8" />
          <circle cx="195" cy="140" r="2.2" opacity="0.55" />
          <circle cx="525" cy="95" r="2.5" opacity="0.6" />
          <circle cx="885" cy="112" r="2" opacity="0.5" />
          <circle cx="1210" cy="164" r="2.5" opacity="0.65" />
          <circle cx="290" cy="405" r="2.2" opacity="0.55" />
        </g>

        {/* Dashed ISS orbit arc + centered label */}
        <path
          d="M 110 610 Q 720 355 1330 610"
          fill="none"
          stroke="rgba(186, 230, 253, 0.36)"
          strokeWidth="2.5"
          strokeDasharray="10 10"
        />
        <rect x="676" y="458" width="88" height="22" rx="11" fill="#0b1530" />
        <text
          x="720"
          y="473"
          textAnchor="middle"
          fill="#bae6fd"
          fontSize="12"
          fontWeight="700"
          fontFamily="sans-serif"
          letterSpacing="0.04em"
        >
          ISS Orbit
        </text>

        {/* Atmospheric glow halo */}
        <ellipse cx="720" cy="765" rx="760" ry="300" fill="url(#osky-atmo)" />

        {/* Stylized curved Earth horizon */}
        <ellipse
          cx="720"
          cy="785"
          rx="730"
          ry="275"
          fill="url(#osky-earth)"
          stroke="#34d399"
          strokeWidth="3.5"
        />

        {/* Landmass & stylized swirling clouds */}
        <g>
          <path
            d="M 380 568 Q 470 532 580 554 Q 650 536 720 562 Q 630 598 460 596 Z"
            fill="#34d399"
            opacity="0.58"
          />
          <path
            d="M 830 558 Q 920 526 1020 554 Q 1085 568 1120 598 Q 970 612 860 592 Z"
            fill="#34d399"
            opacity="0.52"
          />
          <path
            d="M 430 572 Q 490 544 550 562 Q 590 548 625 574 Q 560 594 460 590 Z"
            fill="#e0f2fe"
            opacity="0.88"
          />
          <path
            d="M 810 582 Q 870 552 935 570 Q 985 558 1025 588 Q 945 604 835 598 Z"
            fill="#f0f9ff"
            opacity="0.85"
          />
          <path
            d="M 650 604 Q 682 582 715 596 Q 730 612 702 618 Q 674 614 686 600"
            fill="none"
            stroke="#e0f2fe"
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.85"
          />
        </g>
      </svg>
    </div>
  );
}
