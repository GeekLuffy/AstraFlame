'use client';
import { useMemo, useState } from 'react';
import { assessCorpusEvidence } from '@astraflame/science';
import {
  GRAVITY_REGIMES,
  classifyQualitativeRegime,
  computeFlameEnvelope,
  type GravityRegimeId,
} from './viz/flame-physics';
import { CanvasErrorBoundary } from './viz/canvas-error-boundary';
import { CompareDualThree } from './viz/compare-dual-three';
import { GravityLadderThree } from './viz/gravity-ladder-three';
import { OxygenLadderThree } from './viz/oxygen-ladder-three';
import { GravitySweepChart } from './viz/gravity-sweep-chart';

type ScenarioSettings = {
  gravity: GravityRegimeId;
  material: 'SIBAL fabric' | 'PMMA';
  o2: number;
  flow: number;
  pressureKpa: number | null;
};

type DiffKey = keyof ScenarioSettings;
const DIFF_LABEL: Record<DiffKey, string> = {
  gravity: 'Gravity',
  material: 'Fuel',
  o2: 'Oxygen',
  flow: 'Airflow',
  pressureKpa: 'Pressure',
};

const PRESSURES: (number | null)[] = [null, 56.5, 66.2, 99.3, 101.3];

const PRESETS: ReadonlyArray<{
  id: string;
  label: string;
  why: string;
  a: ScenarioSettings;
  b: ScenarioSettings;
}> = [
  {
    id: 'gravity',
    label: 'Only gravity changes',
    why: 'Same fuel, same 21% O₂, same still air: buoyancy alone stretches the 1 g teardrop vs 0 g sphere.',
    a: { gravity: 'earth', material: 'PMMA', o2: 21, flow: 0, pressureKpa: 101.3 },
    b: { gravity: 'microgravity', material: 'PMMA', o2: 21, flow: 0, pressureKpa: 101.3 },
  },
  {
    id: 'oxygen',
    label: 'Only oxygen (17.4% → 34%)',
    why: 'Calibrated BASS-II B20 orbital O₂ vs EA-A enriched oxygen at fixed microgravity & flow.',
    a: { gravity: 'microgravity', material: 'SIBAL fabric', o2: 17.4, flow: 5, pressureKpa: 99.3 },
    b: { gravity: 'microgravity', material: 'SIBAL fabric', o2: 34.0, flow: 5, pressureKpa: 99.3 },
  },
  {
    id: 'airflow',
    label: 'Only airflow changes',
    why: 'In microgravity, opposed ventilation supplies O₂ in place of buoyancy.',
    a: { gravity: 'microgravity', material: 'PMMA', o2: 21, flow: 0, pressureKpa: 101.3 },
    b: { gravity: 'microgravity', material: 'PMMA', o2: 21, flow: 12, pressureKpa: 101.3 },
  },
  {
    id: 'b20-lunar',
    label: 'B20 vs Lunar EA-A',
    why: 'Can orbital BASS-II B20 certify a 0.17 g, 34% O₂, 56.5 kPa lunar cabin? Inspect the 4-Rung Ladder verdict.',
    a: { gravity: 'microgravity', material: 'SIBAL fabric', o2: 17.4, flow: 5, pressureKpa: 99.3 },
    b: { gravity: 'lunar', material: 'SIBAL fabric', o2: 34.0, flow: 5, pressureKpa: 56.5 },
  },
  {
    id: 'confounded',
    label: '4 variables change (unfair)',
    why: 'Gravity, oxygen, airflow, and pressure all differ simultaneously — no single cause can be isolated.',
    a: { gravity: 'earth', material: 'PMMA', o2: 21, flow: 0, pressureKpa: 101.3 },
    b: { gravity: 'martian', material: 'SIBAL fabric', o2: 34, flow: 14, pressureKpa: 56.5 },
  },
];

const fmtSetting = (s: ScenarioSettings, k: DiffKey): string => {
  if (k === 'gravity') return GRAVITY_REGIMES[s.gravity].short;
  if (k === 'material') return s.material;
  if (k === 'o2') return `${s.o2.toFixed(1)} vol%`;
  if (k === 'flow') return `${s.flow} cm/s`;
  return s.pressureKpa === null ? 'not set' : `${s.pressureKpa} kPa`;
};

function ScenarioColumn({
  name,
  s,
  onChange,
}: {
  name: 'A' | 'B';
  s: ScenarioSettings;
  onChange: (next: ScenarioSettings) => void;
}) {
  const g = GRAVITY_REGIMES[s.gravity].g;
  const reg = classifyQualitativeRegime({ g, o2: s.o2, flow: s.flow, pressureKpa: s.pressureKpa });
  const env = computeFlameEnvelope({ g, o2: s.o2, flow: s.flow, pressureKpa: s.pressureKpa });

  return (
    <section
      className={`cs-col ${name === 'A' ? 'is-a' : 'is-b'}`}
      aria-label={`Scenario ${name}`}
    >
      <div className="cs-col-head">
        <div className="cs-col-title-row">
          <span className={`cs-bay-dot ${name === 'A' ? 'is-a' : 'is-b'}`} aria-hidden="true" />
          <h3>Scenario {name}</h3>
        </div>
        <span className="mc-pill is-active">{reg.label}</span>
      </div>

      <div className="cs-inputs">
        <label>
          <span>Gravity</span>
          <select value={s.gravity} onChange={(e) => onChange({ ...s, gravity: e.target.value as GravityRegimeId })}>
            {(Object.keys(GRAVITY_REGIMES) as GravityRegimeId[]).map((id) => (
              <option key={id} value={id}>
                {GRAVITY_REGIMES[id].label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Fuel Material</span>
          <select
            value={s.material}
            onChange={(e) => onChange({ ...s, material: e.target.value as ScenarioSettings['material'] })}
          >
            <option value="SIBAL fabric">SIBAL fabric</option>
            <option value="PMMA">PMMA</option>
          </select>
        </label>
        <label>
          <span>Oxygen: <b>{s.o2.toFixed(1)} vol%</b></span>
          <input
            type="range"
            min={15}
            max={34}
            step={0.2}
            value={s.o2}
            onChange={(e) => onChange({ ...s, o2: Number(e.target.value) })}
          />
        </label>
        <label>
          <span>Airflow: <b>{s.flow} cm/s</b></span>
          <input
            type="range"
            min={0}
            max={22}
            step={1}
            value={s.flow}
            onChange={(e) => onChange({ ...s, flow: Number(e.target.value) })}
          />
        </label>
        <label>
          <span>Pressure</span>
          <select
            value={String(s.pressureKpa)}
            onChange={(e) =>
              onChange({ ...s, pressureKpa: e.target.value === 'null' ? null : Number(e.target.value) })
            }
          >
            {PRESSURES.map((p) => (
              <option key={String(p)} value={String(p)}>
                {p === null ? 'Not set (default 101.3)' : `${p} kPa`}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="cs-metrics-line">
        Qualitative envelope: height {env.height.toFixed(2)} · width {env.width.toFixed(2)} · blue{' '}
        {Math.round(env.blue * 100)}% · pO₂ {env.ppO2Kpa.toFixed(1)} kPa
      </p>
    </section>
  );
}

export function CompareStudio() {
  const [a, setA] = useState<ScenarioSettings>(PRESETS[0]!.a);
  const [b, setB] = useState<ScenarioSettings>(PRESETS[0]!.b);
  const [preset, setPreset] = useState<string>(PRESETS[0]!.id);

  const diffs = (Object.keys(DIFF_LABEL) as DiffKey[]).filter((k) => a[k] !== b[k]);

  const evalA = useMemo(
    () =>
      assessCorpusEvidence(
        {
          oxygenPct: a.o2,
          flowCmS: a.flow,
          pressureKpa: a.pressureKpa ?? 101.3,
          material: a.material,
          ...(a.gravity !== 'earth' ? { gravity: a.gravity } : {}),
        },
        2
      ),
    [a]
  );

  const evalB = useMemo(
    () =>
      assessCorpusEvidence(
        {
          oxygenPct: b.o2,
          flowCmS: b.flow,
          pressureKpa: b.pressureKpa ?? 101.3,
          material: b.material,
          ...(b.gravity !== 'earth' ? { gravity: b.gravity } : {}),
        },
        2
      ),
    [b]
  );

  const applyPreset = (id: string) => {
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return;
    setA(p.a);
    setB(p.b);
    setPreset(id);
  };

  const updateSide = (side: 'A' | 'B') => (next: ScenarioSettings) => {
    (side === 'A' ? setA : setB)(next);
    setPreset('');
  };

  const activePreset = PRESETS.find((x) => x.id === preset);

  return (
    <div className="cs-studio">
      <div className="cs-head">
        <span className="mc-eyebrow">Fair-Test Comparator Studio · 78-Record NASA Corpus</span>
        <h2>1 · Controlled vs. Confounded Variable Comparator</h2>
        <p>
          Change one variable at a time to isolate physical causation, or inspect how the 4-Rung Evidence
          Ladder scores Scenario A vs Scenario B against 78 NASA flight records.
        </p>
      </div>

      <div className="hw-presets" role="group" aria-label="Comparison presets">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`mc-pill ${preset === p.id ? 'is-active' : ''}`}
            onClick={() => applyPreset(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>
      {activePreset && <p className="cs-why">{activePreset.why}</p>}

      <div
        className="cs-fair-banner"
        data-fair={diffs.length === 1 ? 'controlled' : diffs.length === 0 ? 'identical' : 'confounded'}
        role="status"
      >
        {diffs.length === 0 && (
          <>
            <b>Identical Conditions:</b> Adjust a parameter in Scenario B to run a comparison.
          </>
        )}
        {diffs.length === 1 && (
          <>
            <b>Controlled Fair Test:</b> Only <strong>{DIFF_LABEL[diffs[0]!]}</strong> differs between A and B.
          </>
        )}
        {diffs.length > 1 && (
          <>
            <b>Confounded Comparison ({diffs.length} variables differ):</b>{' '}
            {diffs.map((d) => DIFF_LABEL[d]).join(', ')} all change simultaneously—no single variable can be isolated.
          </>
        )}
      </div>

      <CanvasErrorBoundary fallbackTitle="3D Dual-Flame Chamber Suspended">
        <CompareDualThree
          a={a}
          b={b}
          diffCount={diffs.length}
          diffSummary={
            diffs.length === 0
              ? 'Identical Conditions'
              : diffs.length === 1
                ? `Fair Test · Only ${DIFF_LABEL[diffs[0]!]} Differs`
                : `Confounded · ${diffs.length} Variables Differ`
          }
        />
      </CanvasErrorBoundary>

      <div className="cs-pair">
        <ScenarioColumn name="A" s={a} onChange={updateSide('A')} />
        <ScenarioColumn name="B" s={b} onChange={updateSide('B')} />
      </div>

      <div className="lab-scroll" role="region" aria-label="Condition and Evidence Matrix" tabIndex={0}>
        <table className="cs-matrix-table">
          <thead>
            <tr>
              <th>Condition / Metric</th>
              <th>Scenario A</th>
              <th>Scenario B</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {(Object.keys(DIFF_LABEL) as DiffKey[]).map((k) => {
              const changed = diffs.includes(k);
              return (
                <tr key={k} className={changed ? 'is-changed' : ''}>
                  <th>{DIFF_LABEL[k]}</th>
                  <td>{fmtSetting(a, k)}</td>
                  <td>{fmtSetting(b, k)}</td>
                  <td>
                    <span className={`mc-gate-pill ${changed ? 'mc-gate-near' : 'mc-gate-in'}`}>
                      {changed ? 'Changed' : 'Held constant'}
                    </span>
                  </td>
                </tr>
              );
            })}
            <tr>
              <th>4-Rung Ladder Verdict (78-Test Corpus)</th>
              <td>
                <b>{evalA.ladderRung.label}</b> · Top match {evalA.ranked[0]?.testId ?? 'n/a'} (
                {Math.round(evalA.topSimilarity * 100)}%)
              </td>
              <td>
                <b>{evalB.ladderRung.label}</b> · Top match {evalB.ranked[0]?.testId ?? 'n/a'} (
                {Math.round(evalB.topSimilarity * 100)}%)
              </td>
              <td>
                <span
                  className={`mc-gate-pill ${
                    evalA.abstainRecommended || evalB.abstainRecommended ? 'mc-gate-out' : 'mc-gate-in'
                  }`}
                >
                  {evalA.abstainRecommended || evalB.abstainRecommended ? 'Evidence Gap Flagged' : 'Within Corpus Span'}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="cs-ladders">
        <div className="hw-card">
          <h3>2 · 3D Gravity Ladder &amp; Sweep (Scenario A: {a.o2.toFixed(1)}% O₂)</h3>
          <CanvasErrorBoundary fallbackTitle="3D Gravity Ladder Suspended">
            <GravityLadderThree
              activeGravity={a.gravity}
              o2={a.o2}
              flow={a.flow}
              pressureKpa={a.pressureKpa}
              onSelect={(g) => updateSide('A')({ ...a, gravity: g })}
            />
          </CanvasErrorBoundary>
          <GravitySweepChart
            g={GRAVITY_REGIMES[a.gravity].g}
            o2={a.o2}
            flow={a.flow}
            pressureKpa={a.pressureKpa}
          />
        </div>

        <div className="hw-card">
          <h3>3 · 3D Oxygen Ladder ({GRAVITY_REGIMES[a.gravity].short} · 15% to 34% EA-A)</h3>
          <CanvasErrorBoundary fallbackTitle="3D Oxygen Ladder Suspended">
            <OxygenLadderThree
              gravity={a.gravity}
              activeO2={a.o2}
              flow={a.flow}
              pressureKpa={a.pressureKpa}
              onSelect={(oVal) => updateSide('A')({ ...a, o2: oVal })}
            />
          </CanvasErrorBoundary>
          <p className="cs-why" style={{ marginTop: 10 }}>
            Click any rung to step Scenario A from hypoxic 15% O₂ through B20 (17.4%), ISS (21%), EA-Alt
            (28.5%), and Artemis EA-A (34% O₂).
          </p>
        </div>
      </div>
    </div>
  );
}
