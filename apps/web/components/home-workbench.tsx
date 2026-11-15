'use client';
import { useState } from 'react';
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
              <img
                src="/media/bass2-reduced-o2-gmt213/image.jpg"
                alt="NASA BASS-II reduced-oxygen flame inside the ISS Microgravity Science Glovebox"
                loading="lazy"
              />
              <figcaption>
                <b>BASS-II (ISS Glovebox)</b>
                <span>Centimeter-scale solid fuel test in reduced O₂ (~17.4%)</span>
              </figcaption>
            </figure>
            <figure className="hw-media-fig">
              <video
                key={scaleTab}
                src={scaleTab === 'saffire5' ? '/media/saffire-v-ribs/video.mp4' : '/media/saffire-vi-pmma/video.mp4'}
                poster={scaleTab === 'saffire5' ? '/media/saffire-v-ribs/poster.jpg' : '/media/saffire-vi-pmma/poster.jpg'}
                controls
                muted
                playsInline
                preload="metadata"
              />
              <figcaption>
                <b>{scaleTab === 'saffire5' ? 'Saffire-V (Cygnus)' : 'Saffire-VI (Cygnus)'}</b>
                <span>Large-scale uncrewed spacecraft ducted fire propagation</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
