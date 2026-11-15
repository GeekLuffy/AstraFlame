'use client';

/**
 * Concept C Editorial Orbital Sky & Earth Horizon:
 * Deep midnight-indigo space, geometric 4-point stars, dashed ISS Orbit arc,
 * and vibrant emerald-cyan rimmed Earth with rich continents & swirling clouds.
 */
export function OrbitalSkyBackdrop() {
  return (
    <div className="orbital-sky" aria-hidden="true">
      <svg
        viewBox="0 0 1440 700"
        preserveAspectRatio="xMidYMax slice"
        className="orbital-sky-svg"
      >
        <defs>
          <linearGradient id="osky-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#092e38" />
            <stop offset="62%" stopColor="#0f4c5c" />
            <stop offset="100%" stopColor="#115e59" />
          </linearGradient>
          <radialGradient id="osky-atmo" cx="50%" cy="100%" r="62%">
            <stop offset="62%" stopColor="#2dd4bf" stopOpacity="0" />
            <stop offset="86%" stopColor="#2dd4bf" stopOpacity="0.34" />
            <stop offset="96%" stopColor="#f97316" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#0f766e" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="osky-earth" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stopColor="#0e7490" />
            <stop offset="50%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#0f766e" />
          </linearGradient>
        </defs>

        <rect width="1440" height="700" fill="url(#osky-bg)" />

        {/* Geometric 4-point editorial stars */}
        <g className="osky-stars" fill="#e0f2fe">
          <path d="M44 132 l4 11 l11 4 l-11 4 l-4 11 l-4 -11 l-11 -4 l11 -4z" opacity="0.88" />
          <path d="M360 40 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3z" opacity="0.65" />
          <path d="M720 46 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z" opacity="0.82" fill="#fde68a" />
          <path d="M1110 38 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z" opacity="0.88" />
          <path d="M1345 108 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 l9 -3z" opacity="0.85" fill="#bae6fd" />
          <path d="M560 435 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z" opacity="0.8" />
          <path d="M1260 460 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z" opacity="0.82" />
          <circle cx="195" cy="140" r="2.4" opacity="0.6" />
          <circle cx="525" cy="95" r="2.5" opacity="0.6" />
          <circle cx="885" cy="112" r="2" opacity="0.5" />
          <circle cx="1210" cy="164" r="2.5" opacity="0.65" />
          <circle cx="240" cy="485" r="2.4" opacity="0.6" />
        </g>

        {/* Dashed ISS orbit arc + centered label clearly above Earth */}
        <path
          d="M 160 690 Q 720 420 1280 690"
          fill="none"
          stroke="rgba(186, 230, 253, 0.45)"
          strokeWidth="2.5"
          strokeDasharray="10 10"
        />
        <rect x="674" y="526" width="92" height="24" rx="12" fill="#092e38" stroke="#5eead4" strokeWidth="1.5" />
        <text
          x="720"
          y="542"
          textAnchor="middle"
          fill="#e0f2fe"
          fontSize="12.5"
          fontWeight="700"
          fontFamily="sans-serif"
          letterSpacing="0.03em"
        >
          ISS Orbit
        </text>

        {/* Stylized ISS Satellite gliding along the dashed orbit arc */}
        <g className="osky-iss" transform="translate(955, 566) rotate(12)">
          <rect x="-30" y="-3" width="60" height="6" rx="3" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1" />
          <rect x="-25" y="-16" width="7" height="32" rx="1.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.2" />
          <rect x="-13" y="-16" width="7" height="32" rx="1.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.2" />
          <rect x="6" y="-16" width="7" height="32" rx="1.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.2" />
          <rect x="18" y="-16" width="7" height="32" rx="1.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.2" />
          <circle cx="0" cy="0" r="5.5" fill="#ffb020" stroke="#0f172a" strokeWidth="1.4" />
        </g>

        {/* Atmospheric glow halo */}
        <ellipse cx="720" cy="835" rx="680" ry="300" fill="url(#osky-atmo)" />

        {/* Stylized curved Earth horizon */}
        <ellipse
          cx="720"
          cy="855"
          rx="650"
          ry="275"
          fill="url(#osky-earth)"
          stroke="#34d399"
          strokeWidth="4"
        />

        {/* Emerald continents & stylized layered clouds */}
        <g>
          <path
            d="M 380 638 Q 475 592 590 618 Q 670 598 730 632 Q 640 676 450 674 Z"
            fill="#10b981"
            opacity="0.88"
          />
          <path
            d="M 830 624 Q 930 584 1040 618 Q 1105 636 1135 674 Q 980 692 860 668 Z"
            fill="#10b981"
            opacity="0.82"
          />
          <path
            d="M 415 636 Q 485 602 555 624 Q 600 606 645 638 Q 570 662 455 656 Z"
            fill="#f0f9ff"
          />
          <path
            d="M 520 658 Q 565 642 615 656 Q 630 670 590 676 Q 535 674 520 658 Z"
            fill="#bae6fd"
            opacity="0.85"
          />
          <path
            d="M 815 648 Q 880 616 955 636 Q 1005 622 1045 656 Q 960 676 840 668 Z"
            fill="#f0f9ff"
          />
          <path
            d="M 655 668 Q 688 644 725 660 Q 742 678 710 684 Q 680 680 694 664"
            fill="none"
            stroke="#f0f9ff"
            strokeWidth="8"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}
