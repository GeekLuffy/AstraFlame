'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  GRAVITY_REGIMES,
  computeFlameEnvelope,
  type GravityRegimeId,
} from './viz/flame-physics';
import { FlameMorphologyThree } from './viz/flame-morphology-three';
import { GravityLadderThree } from './viz/gravity-ladder-three';
import { TelemetryGauge } from './viz/telemetry-gauges';
import { GravitySweepChart } from './viz/gravity-sweep-chart';

const PRESETS: ReadonlyArray<{
  id: string;
  label: string;
  gravity: GravityRegimeId;
  o2: number;
  flow: number;
  pressureKpa: number;
}> = [
  { id: 'b20', label: 'BASS-II B20 (17.4%)', gravity: 'microgravity', o2: 17.4, flow: 5, pressureKpa: 99.3 },
  { id: 'iss', label: 'ISS Cabin (21%)', gravity: 'microgravity', o2: 21.0, flow: 10, pressureKpa: 101.3 },
  { id: 'ea-a', label: 'Lunar EA-A (34%)', gravity: 'lunar', o2: 34.0, flow: 8, pressureKpa: 56.5 },
  { id: 'earth', label: 'Earth 1 g Still Air', gravity: 'earth', o2: 21.0, flow: 0, pressureKpa: 101.3 },
];

export function HomeWorkbench() {
  const [gravity, setGravity] = useState<GravityRegimeId>('microgravity');
  const [o2, setO2] = useState(17.4);
  const [flow, setFlow] = useState(5);
  const [pressureKpa, setPressureKpa] = useState(99.3);
  const [scaleTab, setScaleTab] = useState<'saffire5' | 'saffire6'>('saffire5');
  const [videoPlaying, setVideoPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const toggleVideo = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
      setVideoPlaying(true);
    } else {
      el.pause();
      setVideoPlaying(false);
    }
  };

  const g = GRAVITY_REGIMES[gravity].g;
  const env = computeFlameEnvelope({ g, o2, flow, pressureKpa });

  const applyPreset = (p: (typeof PRESETS)[number]) => {
    setGravity(p.gravity);
    setO2(p.o2);
    setFlow(p.flow);
    setPressureKpa(p.pressureKpa);
  };

  return (
    <section className="hw-section" aria-labelledby="hw-title">
      <div className="wrap">
        <div className="hw-head">
          <div>
            <span className="mc-eyebrow">Interactive Physics &amp; Optical Telemetry</span>
            <h2 id="hw-title">Gravity, Oxygen &amp; Ventilation Flame Morphology Workbench</h2>
          </div>
          <div className="hw-head-actions">
            <Link className="btn mc-btn-secondary" href="/compare">
              Open Fair-Test Comparator →
            </Link>
            <Link className="btn btn-primary" href="/lab">
              Enter 3D Glovebox →
            </Link>
          </div>
        </div>

        <div className="hw-grid">
          {/* Left: Live SVG Cutaway + Controls + 4-Gravity Ladder */}
          <div className="hw-card">
            <div className="hw-presets" role="group" aria-label="Telemetry presets">
              {PRESETS.map((p) => {
                const isActive =
                  gravity === p.gravity &&
                  Math.abs(o2 - p.o2) < 0.05 &&
                  flow === p.flow &&
                  Math.abs(pressureKpa - p.pressureKpa) < 0.2;
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`mc-pill ${isActive ? 'is-active' : ''}`}
                    aria-pressed={isActive}
                    onClick={() => applyPreset(p)}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            <div className="hw-controls">
              <label>
                <span>Oxygen: <b>{o2.toFixed(1)} vol%</b></span>
                <input
                  type="range"
                  min={15}
                  max={34}
                  step={0.2}
                  value={o2}
                  onChange={(e) => setO2(Number(e.target.value))}
                />
              </label>
              <label>
                <span>Opposed Airflow: <b>{flow} cm/s</b></span>
                <input
                  type="range"
                  min={0}
                  max={22}
                  step={1}
                  value={flow}
                  onChange={(e) => setFlow(Number(e.target.value))}
                />
              </label>
              <label>
                <span>Cabin Pressure: <b>{pressureKpa.toFixed(1)} kPa</b></span>
                <input
                  type="range"
                  min={55}
                  max={105}
                  step={0.5}
                  value={pressureKpa}
                  onChange={(e) => setPressureKpa(Number(e.target.value))}
                />
              </label>
            </div>

            <FlameMorphologyThree g={g} o2={o2} flow={flow} pressureKpa={pressureKpa} />

            <div className="hw-gauges">
              <TelemetryGauge label="Gravity" value={g} unit="g" min={0} max={1} accent="amber" />
              <TelemetryGauge label="Oxygen" value={o2} unit="%" min={15} max={34} accent="cyan" />
              <TelemetryGauge label="Airflow" value={flow} unit="cm/s" min={0} max={22} accent="mint" />
              <TelemetryGauge label="O₂ Partial" value={Number(env.ppO2Kpa.toFixed(1))} unit="kPa" min={10} max={30} accent="cyan" />
            </div>
          </div>

          {/* Right: 4-Gravity Ladder + Sweep Chart */}
          <div className="hw-side">
            <div className="hw-card">
              <h3 className="hw-subhead">4-Gravity Morphology Ladder &amp; Sweep</h3>
              <GravityLadderThree
                activeGravity={gravity}
                o2={o2}
                flow={flow}
                pressureKpa={pressureKpa}
                onSelect={setGravity}
              />
              <GravitySweepChart g={g} o2={o2} flow={flow} pressureKpa={pressureKpa} />
            </div>
          </div>
        </div>

        {/* Bottom Row: Full-Width 2-Up NASA Flight Imagery Strip */}
        <div className="hw-card hw-media-band">
          <div className="hw-media-head">
            <div>
              <span className="mc-eyebrow">Real NASA Flight Imagery</span>
              <h3 className="hw-subhead">Orbital Glovebox (BASS-II) vs. Full-Scale Cygnus (Saffire)</h3>
            </div>
            <div className="mc-toggle-group" role="group" aria-label="Select Saffire video">
              <button
                type="button"
                className={scaleTab === 'saffire5' ? 'is-active' : ''}
                onClick={() => setScaleTab('saffire5')}
              >
                Saffire-V
              </button>
              <button
                type="button"
                className={scaleTab === 'saffire6' ? 'is-active' : ''}
                onClick={() => setScaleTab('saffire6')}
              >
                Saffire-VI
              </button>
            </div>
          </div>

          <div className="hw-media-pair">
            <figure className="hw-media-fig">
              <div className="hw-media-viewport">
                <img
                  src="/media/bass2-reduced-o2-gmt213/image.jpg"
                  alt="NASA BASS-II reduced-oxygen flame inside the ISS Microgravity Science Glovebox"
                  loading="lazy"
                />
                <div className="hw-media-overlay">
                  <span className="hw-media-badge is-teal">ISS MSG · 0 g · 17.4% O₂</span>
                  <span className="hw-media-scale">~2 cm Benchtop</span>
                </div>
              </div>
              <figcaption className="hw-media-caption">
                <div>
                  <b>BASS-II (ISS Glovebox)</b>
                  <span>Centimeter-scale solid fuel in reduced O₂ — clean blue diffusion front, zero soot plume.</span>
                </div>
                <Link className="hw-media-link" href="/experiments/bass2-b20">
                  Inspect B20 →
                </Link>
              </figcaption>
            </figure>

            <figure className="hw-media-fig">
              <div className="hw-media-viewport">
                <video
                  ref={videoRef}
                  key={scaleTab}
                  src={scaleTab === 'saffire5' ? '/media/saffire-v-ribs/video.mp4' : '/media/saffire-vi-pmma/video.mp4'}
                  poster={scaleTab === 'saffire5' ? '/media/saffire-v-ribs/poster.jpg' : '/media/saffire-vi-pmma/poster.jpg'}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                />
                <div className="hw-media-overlay">
                  <span className="hw-media-badge is-coral">
                    {scaleTab === 'saffire5' ? 'CYGNUS · RIBBED DUCT · 21% O₂' : 'CYGNUS · PMMA SLAB · 21% O₂'}
                  </span>
                  <button
                    type="button"
                    className="hw-media-play"
                    onClick={toggleVideo}
                    aria-label={videoPlaying ? 'Pause Saffire flight video' : 'Play Saffire flight video'}
                  >
                    {videoPlaying ? '❚❚ Pause' : '▶ Play'}
                  </button>
                </div>
              </div>
              <figcaption className="hw-media-caption">
                <div>
                  <b>{scaleTab === 'saffire5' ? 'Saffire-V (Cygnus)' : 'Saffire-VI (Cygnus)'}</b>
                  <span>Meter-scale spacecraft ducted fire propagation driven by forced ventilation.</span>
                </div>
                <Link className="hw-media-link" href="/atlas">
                  78-Test Atlas →
                </Link>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
