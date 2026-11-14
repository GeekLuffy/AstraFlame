'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AuraAvatar, type AuraState } from './aura-avatar';

type TourStop = {
  step: number;
  title: string;
  badge: string;
  citationRef: string;
  auraState: AuraState;
  auraLine: string;
  detail: string;
  href: string;
  cta: string;
};

const TOUR_STOPS: TourStop[] = [
  {
    step: 1,
    title: 'Explore 78 NASA Flight Tests',
    badge: 'BASS-II · Saffire · LUCI',
    citationRef: 'NTRS 20210011385 · Table A.1',
    auraState: 'cited',
    auraLine: 'Every claim is anchored to 78 NASA combustion tests and 19 NTRS reports—never ungrounded text.',
    detail: 'Filter orbital glovebox runs, Cygnus spacecraft burns, and 0.17 g suborbital tests by O₂, pressure, and airflow.',
    href: '/atlas',
    cta: 'Open Flight Atlas'
  },
  {
    step: 2,
    title: 'Physics Domain Safety Gate',
    badge: 'Honest Abstention',
    citationRef: 'N=1,000 Bootstrap Gate',
    auraState: 'abstained',
    auraLine: 'When a query leaves our BASS-II microgravity envelope—like 34% O₂ EA-A or Lunar 0.17 g—I abstain honestly.',
    detail: 'Inspect 90% confidence intervals and live XAI log-odds waterfalls inside calibrated orbital limits.',
    href: '/model-lab',
    cta: 'Test Safety Gate'
  },
  {
    step: 3,
    title: 'Flame Vision Optical Telemetry',
    badge: 'flame-vision-1.0',
    citationRef: '4 NASA Media Datasets',
    auraState: 'searching',
    auraLine: 'Inspect real NASA OpenCV contours, centroids, and luminous soot vs. blue-flame pixel splits.',
    detail: 'Scrub 5 fps Saffire-V and Saffire-VI video timelines with bounding-box overlays and exposure boundary flags.',
    href: '/vision',
    cta: 'Launch Flame Vision'
  },
  {
    step: 4,
    title: '3D Cutaway Glovebox & Flame Lab',
    badge: '0 g vs 0.17 g vs 1 g',
    citationRef: 'Buoyancy Scaling Model',
    auraState: 'idle',
    auraLine: 'Switch gravity from ISS microgravity to Lunar 0.17 g and watch soot shell morphology transform in 3D.',
    detail: 'Compare spherical diffusion flames against buoyant plumes and export live telemetry snapshots as CSV.',
    href: '/lab',
    cta: 'Open 3D Flame Lab'
  },
  {
    step: 5,
    title: 'Ask AURA & 9-Stage SI Engine',
    badge: 'Citation-Verified AI',
    citationRef: 'Ask 30/30 · Forbidden 0',
    auraState: 'cited',
    auraLine: 'Ask me any microgravity combustion question and I will rank NASA records, expose gaps, and cite exact pages.',
    detail: 'Run live EA-A vs. EA-Alt probes and download structured Evidence Brief JSONs for mission review.',
    href: '/ask',
    cta: 'Ask AURA Live'
  }
];

const ZIGZAG_COORDS: ReadonlyArray<[number, number]> = [
  [30, 34],
  [95, 16],
  [160, 34],
  [225, 16],
  [290, 34],
];

export function AuraMissionDeck() {
  const [index, setIndex] = useState(0);
  const stop = TOUR_STOPS[index] ?? TOUR_STOPS[0]!;

  return (
    <section className="aura-deck" aria-label="AURA Guided Citation Tour">
      <div className="aura-deck-head">
        <div className="aura-deck-avatar-wrap">
          <AuraAvatar state={stop.auraState} className="aura-deck-avatar" />
          <span className="aura-cite-pill">{stop.citationRef}</span>
        </div>

        <div className="aura-speech-balloon">
          <div className="aura-deck-top">
            <span className="eyebrow">AURA CITATION TOUR · STEP {stop.step}/{TOUR_STOPS.length}</span>
            <span className="badge badge-accent">{stop.badge}</span>
          </div>
          <h3 className="aura-deck-title">{stop.title}</h3>
          <p className="aura-deck-quote">“{stop.auraLine}”</p>
          <p className="aura-deck-detail">{stop.detail}</p>
        </div>
      </div>

      {/* Concept C 5-Node Orbital Zigzag Tour Track */}
      <div className="aura-zigzag-wrap">
        <svg viewBox="0 0 320 50" className="aura-zigzag-svg" role="tablist" aria-label="Guided tour waypoints">
          <polyline
            points={ZIGZAG_COORDS.map(([x, y]) => `${x},${y}`).join(' ')}
            fill="none"
            stroke="rgba(125, 211, 252, 0.35)"
            strokeWidth="2.5"
            strokeDasharray="5 4"
          />
          {TOUR_STOPS.map((item, i) => {
            const [cx, cy] = ZIGZAG_COORDS[i]!;
            const active = i === index;
            return (
              <g
                key={item.step}
                onClick={() => setIndex(i)}
                style={{ cursor: 'pointer' }}
                role="tab"
                aria-selected={active}
                aria-label={`Step ${item.step}: ${item.title}`}
              >
                {active && (
                  <circle cx={cx} cy={cy} r="15" fill="rgba(56, 189, 248, 0.24)" />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r="11"
                  fill={active ? '#ffb020' : '#0f172a'}
                  stroke={active ? '#fffbeb' : '#38bdf8'}
                  strokeWidth="2"
                />
                <text
                  x={cx}
                  y={cy + 3.5}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="800"
                  fontFamily="monospace"
                  fill={active ? '#060a17' : '#e2e8f0'}
                >
                  {item.step}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="aura-deck-actions">
          <button
            type="button"
            className="btn btn-sm btn-quiet"
            onClick={() => setIndex((prev) => (prev - 1 + TOUR_STOPS.length) % TOUR_STOPS.length)}
          >
            ← Prev
          </button>
          <button
            type="button"
            className="btn btn-sm btn-quiet"
            onClick={() => setIndex((prev) => (prev + 1) % TOUR_STOPS.length)}
          >
            Next →
          </button>
          <Link href={stop.href} className="btn btn-sm btn-primary">
            {stop.cta}
          </Link>
        </div>
      </div>
    </section>
  );
}
