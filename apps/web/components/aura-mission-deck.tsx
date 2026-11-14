'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AuraAvatar, type AuraState } from './aura-avatar';

type TourStop = {
  step: number;
  title: string;
  badge: string;
  auraState: AuraState;
  auraLine: string;
  detail: string;
  href: string;
  cta: string;
};

const TOUR_STOPS: TourStop[] = [
  {
    step: 1,
    title: '78-Test NASA Corpus & Flight Atlas',
    badge: 'BASS-II · Saffire · LUCI',
    auraState: 'cited',
    auraLine: 'Every claim is anchored to 78 NASA combustion tests and 19 NTRS reports—never ungrounded text.',
    detail: 'Filter orbital glovebox runs, Cygnus spacecraft burns, and 0.17 g suborbital tests by O₂, pressure, and airflow.',
    href: '/atlas',
    cta: 'Explore Flight Atlas'
  },
  {
    step: 2,
    title: 'Physics Domain Safety Gate',
    badge: 'Honest Abstention',
    auraState: 'abstained',
    auraLine: 'When a query leaves our BASS-II microgravity envelope—like 34% O₂ EA-A or Lunar 0.17 g—I abstain honestly.',
    detail: 'Inspect 1,000-bootstrap confidence intervals and live XAI log-odds waterfalls when inside calibrated limits.',
    href: '/model-lab',
    cta: 'Open Model Lab'
  },
  {
    step: 3,
    title: 'Flame Vision Optical Telemetry',
    badge: 'flame-vision-1.0',
    auraState: 'searching',
    auraLine: 'Inspect real NASA OpenCV contours, centroids, and luminous soot vs. blue-flame pixel splits.',
    detail: 'Scrub 5 fps Saffire-V and Saffire-VI video timelines with bounding-box overlays and exposure boundary flags.',
    href: '/vision',
    cta: 'Launch Flame Vision'
  },
  {
    step: 4,
    title: 'Interactive 3D Flame Lab',
    badge: '0 g vs 0.17 g vs 1 g',
    auraState: 'idle',
    auraLine: 'Switch gravity from ISS microgravity to Lunar 0.17 g and watch soot shell morphology transform in 3D.',
    detail: 'Compare spherical diffusion flames against buoyant plumes and export live telemetry snapshots as CSV.',
    href: '/lab',
    cta: 'Open 3D Flame Lab'
  },
  {
    step: 5,
    title: '9-Stage Scientific Intelligence & AURA',
    badge: 'Citation-Verified AI',
    auraState: 'cited',
    auraLine: 'Ask me any microgravity combustion question and I will rank NASA records, expose gaps, and cite exact pages.',
    detail: 'Run live EA-A vs. EA-Alt probes and download structured Evidence Brief JSONs for mission review.',
    href: '/ask',
    cta: 'Ask AURA Live'
  }
];

export function AuraMissionDeck() {
  const [index, setIndex] = useState(0);
  const stop = TOUR_STOPS[index] ?? TOUR_STOPS[0]!;

  return (
    <section className="aura-deck" aria-label="AURA Guided Mission Tour">
      <div className="aura-deck-head">
        <div className="aura-deck-avatar-wrap">
          <AuraAvatar state={stop.auraState} className="aura-deck-avatar" />
        </div>

        <div className="aura-deck-copy">
          <div className="aura-deck-top">
            <span className="eyebrow">AURA · MISSION GUIDE TOUR ({stop.step}/{TOUR_STOPS.length})</span>
            <span className="badge badge-accent">{stop.badge}</span>
          </div>
          <h3 className="aura-deck-title">{stop.title}</h3>
          <p className="aura-deck-quote">“{stop.auraLine}”</p>
          <p className="aura-deck-detail">{stop.detail}</p>
        </div>
      </div>

      <div className="aura-deck-controls">
        <div className="aura-deck-steps" role="tablist" aria-label="Tour steps">
          {TOUR_STOPS.map((item, i) => (
            <button
              key={item.step}
              type="button"
              role="tab"
              aria-selected={i === index}
              className={`aura-step-dot ${i === index ? 'is-active' : ''}`}
              onClick={() => setIndex(i)}
            >
              {item.step}
            </button>
          ))}
        </div>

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
