// AURA Mk-II, AstraFlame's orbital flame-probe guide (server-safe 3D-shaded SVG).
// `state` reflects interface state (Ask AURA, tour stops); `mood` maps to gesture cues.
export type AuraState = 'idle' | 'searching' | 'cited' | 'abstained' | 'error';
export type AuraMood = 'greet' | 'look' | 'cite' | 'gap' | 'bay';

const moodFor: Record<AuraState, AuraMood> = {
  idle: 'greet',
  searching: 'look',
  cited: 'cite',
  abstained: 'gap',
  error: 'gap',
};

export function AuraAvatar({
  state = 'idle',
  mood,
  className = '',
}: {
  state?: AuraState;
  mood?: AuraMood;
  className?: string;
}) {
  const activeMood = mood ?? moodFor[state];

  return (
    <svg
      className={`pix-avatar aura-mk2 ${className}`}
      data-state={state}
      data-mood={activeMood}
      viewBox="0 0 240 280"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="aura-hull" cx="38%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#94a3b8" />
        </radialGradient>
        <linearGradient id="aura-visor" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#042f2e" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <radialGradient id="aura-plasma" cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.2" />
        </radialGradient>
        <linearGradient id="aura-fin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2dd4bf" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
      </defs>

      {/* Orbital ground shadow */}
      <ellipse className="shadow" cx="120" cy="264" rx="50" ry="8" fill="#042f2e" opacity="0.35" />

      <g className="pix-float">
        {/* Magnetic containment halo + microgravity plasma flame */}
        <ellipse
          cx="120"
          cy="40"
          rx="26"
          ry="7"
          fill="none"
          stroke="#5eead4"
          strokeWidth="2.5"
          strokeDasharray="6 4"
        />
        <g className="ant">
          <circle cx="120" cy="26" r="15" fill="url(#aura-plasma)" />
          <path
            d="M120 12 c7 9 10 14 10 19 a10 10 0 0 1-20 0 c0-5 3-10 10-19z"
            fill="#f97316"
            stroke="#0f172a"
            strokeWidth="2"
          />
          <circle cx="120" cy="30" r="4.5" fill="#fef9c3" />
        </g>

        {/* Dual solar-wing telemetry fins */}
        <path
          d="M44 102 L14 88 L14 134 L44 126 Z"
          fill="url(#aura-fin)"
          stroke="#0f172a"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M196 102 L226 88 L226 134 L196 126 Z"
          fill="url(#aura-fin)"
          stroke="#0f172a"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Lower gyroscopic thruster pod */}
        <path
          d="M78 164 C78 214 96 238 120 238 C144 238 162 214 162 164 Z"
          fill="url(#aura-hull)"
          stroke="#0f172a"
          strokeWidth="3.5"
        />
        {/* Thruster nozzle glow */}
        <ellipse cx="120" cy="240" rx="18" ry="6" fill="#14b8a6" stroke="#0f172a" strokeWidth="2.5" />

        {/* Articulated telemetry arms */}
        <g className="pix-arm pix-arm-l">
          <path
            d="M58 168 Q34 182 44 206"
            fill="none"
            stroke="#0f172a"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M58 168 Q34 182 44 206"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx="44" cy="208" r="9" fill="#f97316" stroke="#0f172a" strokeWidth="3" />
        </g>

        <g className="pix-arm pix-arm-r">
          <path
            d="M182 168 Q206 182 196 206"
            fill="none"
            stroke="#0f172a"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M182 168 Q206 182 196 206"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx="196" cy="208" r="9" fill="#f97316" stroke="#0f172a" strokeWidth="3" />
          <g className="pix-card">
            <rect
              x="176"
              y="168"
              width="48"
              height="32"
              rx="6"
              fill="#fffaf3"
              stroke="#0f172a"
              strokeWidth="2.5"
            />
            <path d="M184 179 h32 M184 187 h20" stroke="#0f766e" strokeWidth="2.5" strokeLinecap="round" />
            <text x="200" y="196" textAnchor="middle" fill="#e11d48" fontSize="8.5" fontWeight="800" fontFamily="monospace">
              NTRS
            </text>
          </g>
        </g>

        {/* Orbital gimbal belt */}
        <ellipse
          cx="120"
          cy="184"
          rx="54"
          ry="13"
          transform="rotate(-8 120 184)"
          fill="none"
          stroke="#f97316"
          strokeWidth="4"
        />
        <circle cx="120" cy="186" r="10" fill="#14b8a6" stroke="#0f172a" strokeWidth="3" />

        {/* Spherical 3D aerospace dome head */}
        <g className="pix-head">
          <circle cx="120" cy="112" r="64" fill="url(#aura-hull)" stroke="#0f172a" strokeWidth="3.5" />
          {/* Panoramic curved glass visor */}
          <rect
            x="66"
            y="82"
            width="108"
            height="58"
            rx="29"
            fill="url(#aura-visor)"
            stroke="#0f172a"
            strokeWidth="3"
          />
          {/* Specular glass reflection */}
          <path
            d="M80 94 Q120 84 158 94"
            fill="none"
            stroke="#5eead4"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.55"
          />

          {/* Expressive LED telemetry eyes */}
          <g className="pix-eyes">
            <g className="eye">
              <circle cx="98" cy="111" r="10" fill="#2dd4bf" />
              <circle cx="101" cy="107" r="3.5" fill="#ffffff" />
            </g>
            <g className="eye">
              <circle cx="142" cy="111" r="10" fill="#2dd4bf" />
              <circle cx="145" cy="107" r="3.5" fill="#ffffff" />
            </g>
            <path d="M86 113 q12 -11 24 0 M130 113 q12 -11 24 0" className="happy" />
            <path d="M88 111 h20 M132 111 h20" className="flat" />
            <path d="M86 106 q12 11 24 0 M130 106 q12 11 24 0" className="worry" />
          </g>
        </g>

        {/* Inspection lens & query bubble cues */}
        <g className="pix-lens">
          <circle cx="210" cy="64" r="14" fill="#fffaf3" stroke="#0f172a" strokeWidth="3" />
          <path d="M220 74 l12 12" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
        </g>
        <g className="pix-q">
          <circle cx="210" cy="56" r="17" fill="#f97316" stroke="#0f172a" strokeWidth="3" />
          <text x="210" y="63" textAnchor="middle" fill="#0f172a" fontSize="18" fontWeight="900">
            ?
          </text>
        </g>
      </g>
    </svg>
  );
}
