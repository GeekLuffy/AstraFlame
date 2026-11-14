'use client';
import { GRAVITY_REGIMES, type GravityRegimeId } from './flame-physics';
import { FlameMorphologySvg } from './flame-morphology-svg';

export type GaugeProps = {
  label: string;
  value: number | null;
  unit: string;
  min: number;
  max: number;
  accent?: 'cyan' | 'amber' | 'mint';
  display?: string;
};

const ACCENT_HEX: Record<NonNullable<GaugeProps['accent']>, string> = {
  cyan: '#38bdf8',
  amber: '#fbbf24',
  mint: '#34d399',
};

/** Aerospace SVG radial arc gauge for combustion telemetry values. */
export function TelemetryGauge({ label, value, unit, min, max, accent = 'cyan', display }: GaugeProps) {
  const frac = value === null ? 0 : Math.min(1, Math.max(0, (value - min) / Math.max(1e-6, max - min)));
  const a0 = Math.PI * 0.8;
  const a1 = Math.PI * 2.2;
  const a = a0 + (a1 - a0) * frac;
  const r = 33;
  const cx = 46;
  const cy = 46;
  const pt = (ang: number) => `${(cx + Math.cos(ang) * r).toFixed(2)} ${(cy + Math.sin(ang) * r).toFixed(2)}`;
  const arc = (ang: number) => `M${pt(a0)} A${r} ${r} 0 ${ang - a0 > Math.PI ? 1 : 0} 1 ${pt(ang)}`;
  const stroke = ACCENT_HEX[accent];

  return (
    <figure className="af-gauge">
      <svg viewBox="0 0 92 74" aria-hidden="true">
        <path d={arc(a1)} fill="none" stroke="rgba(148,163,184,0.22)" strokeWidth="6" strokeLinecap="round" />
        {value !== null && frac > 0 && (
          <path d={arc(a)} fill="none" stroke={stroke} strokeWidth="6" strokeLinecap="round" />
        )}
        {value !== null && (
          <line
            x1={cx}
            y1={cy}
            x2={(cx + Math.cos(a) * 24).toFixed(2)}
            y2={(cy + Math.sin(a) * 24).toFixed(2)}
            stroke="#f8fafc"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        )}
        <circle cx={cx} cy={cy} r="3.5" fill={stroke} />
      </svg>
      <figcaption>
        <b>{display ?? (value === null ? 'n/s' : `${value}${unit ? ` ${unit}` : ''}`)}</b>
        <span>{label}</span>
      </figcaption>
    </figure>
  );
}

/** Four-gravity SVG morphological strip (0 g, 0.17 g, 0.38 g, 1.0 g) at fixed O2, flow, pressure. */
export function GravityMorphologyStrip({
  activeGravity,
  o2,
  flow,
  pressureKpa,
  onSelect,
}: {
  activeGravity: GravityRegimeId;
  o2: number;
  flow: number;
  pressureKpa: number | null;
  onSelect?: (id: GravityRegimeId) => void;
}) {
  const keys = Object.keys(GRAVITY_REGIMES) as GravityRegimeId[];
  return (
    <div className="af-gravity-strip" role="group" aria-label="Gravity morphology ladder">
      {keys.map((id) => {
        const reg = GRAVITY_REGIMES[id];
        const isCurrent = id === activeGravity;
        return (
          <button
            key={id}
            type="button"
            className={`af-gravity-cell ${isCurrent ? 'is-active' : ''}`}
            aria-pressed={isCurrent}
            onClick={() => onSelect?.(id)}
          >
            <FlameMorphologySvg
              g={reg.g}
              o2={o2}
              flow={flow}
              pressureKpa={pressureKpa}
              label={reg.short}
              compact
              active={isCurrent}
            />
            <span className="af-gravity-env">{reg.environment}</span>
          </button>
        );
      })}
    </div>
  );
}
