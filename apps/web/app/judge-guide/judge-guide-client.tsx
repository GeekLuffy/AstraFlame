'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './page.module.css';

export type JudgeStep = {
  number: string;
  track: 'quick' | 'science' | 'campaign';
  duration: string;
  title: string;
  purpose: string;
  href: string;
  action: string;
  lookFor: string;
};

type TrackFilter = 'all' | 'quick' | 'science' | 'campaign';

const TRACK_LABELS: { id: TrackFilter; label: string; hint: string }[] = [
  { id: 'all', label: 'Full Judge Tour (6 Stops)', hint: 'Complete end-to-end evaluation across 3D labs, ML safety gate, and 5 missions' },
  { id: 'quick', label: '3-Minute Quick Demo', hint: 'Fastest path: 3D Flame Lab, Comparator, and Mission Control' },
  { id: 'science', label: 'Science & ML Audit', hint: 'Verify 78 NASA test records, bootstrap XAI, and domain abstention' },
  { id: 'campaign', label: '5-Mission Campaign', hint: 'Play all five missions and export a source-linked Evidence Passport' },
];

const HONESTY_SCENARIOS = [
  {
    id: 'b20',
    label: 'BASS-II B20 (ISS)',
    status: 'Admitted · Direct Evidence',
    kind: 'admitted',
    conditions: '0 g · 17.4% O₂ · Opposed flow · PMMA',
    citation: 'NASA/TM-20210011385 (Table A.1)',
    verdict: 'Documented complete sample burnout at calibrated 17.4% O₂ in orbital microgravity.',
  },
  {
    id: 'saffire',
    label: 'Saffire-V / VI (Cygnus)',
    status: 'Admitted · Ducted Scale',
    kind: 'admitted',
    conditions: '0 g · 21% / 26.8% O₂ · Ribbed duct · SIBAL',
    citation: 'NASA Saffire Flight Series (20 Tests)',
    verdict: 'Large-scale spacecraft fire propagation in forced ventilation — directly comparable in /compare.',
  },
  {
    id: 'lunar',
    label: 'Lunar Habitat (0.17 g)',
    status: 'Abstention · Safety Gate Active',
    kind: 'abstain',
    conditions: '0.17 g · Unmeasured pressure & geometry',
    citation: 'Physics Domain Safety Gate (/model-lab)',
    verdict: 'AstraFlame refuses to certify safety or extrapolate numerical burn rates outside verified ISS bounds.',
  },
] as const;

const STORAGE_KEY = 'astraflame.judgeChecklist.v1';

export function JudgeGuideClient({ steps }: { steps: readonly JudgeStep[] }) {
  const [track, setTrack] = useState<TrackFilter>('all');
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [scenarioId, setScenarioId] = useState<(typeof HONESTY_SCENARIOS)[number]['id']>('b20');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setChecked(JSON.parse(saved) as Record<string, boolean>);
    } catch {
      // Ignore storage read errors.
    }
  }, []);

  const toggleChecked = (num: string) => {
    setChecked((prev) => {
      const next = { ...prev, [num]: !prev[num] };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write errors.
      }
      return next;
    });
  };

  const visibleSteps = track === 'all' ? steps : steps.filter((s) => s.track === track);
  const doneCount = steps.filter((s) => checked[s.number]).length;
  const pct = Math.round((doneCount / steps.length) * 100);
  const activeTrack = TRACK_LABELS.find((t) => t.id === track)!;
  const scenario = HONESTY_SCENARIOS.find((s) => s.id === scenarioId)!;

  return (
    <>
      <section className={styles.route} aria-labelledby="judge-path">
        <div className={styles.routeTop}>
          <div className={styles.sectionHead}>
            <span className={styles.kicker}>Interactive Evaluation Route</span>
            <h2 id="judge-path">Inspect AstraFlame in 6 Clear Stops</h2>
            <p>{activeTrack.hint}</p>
          </div>
          <div className={styles.progressBox} aria-label="Judge inspection progress">
            <div className={styles.progressRow}>
              <span>Tour Checklist</span>
              <strong>
                {doneCount} / {steps.length} checked
              </strong>
            </div>
            <div className={styles.progressBar} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <span style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>

        <div className={styles.trackBar} role="tablist" aria-label="Evaluation track filter">
          {TRACK_LABELS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={track === t.id}
              className={styles.trackBtn}
              data-active={track === t.id}
              onClick={() => setTrack(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <ol className={styles.steps}>
          {visibleSteps.map((step) => {
            const isDone = Boolean(checked[step.number]);
            return (
              <li key={step.number} className={styles.step} data-done={isDone}>
                <div className={styles.stepTop}>
                  <span className={styles.number} aria-hidden="true">
                    {step.number}
                  </span>
                  <span className={styles.duration}>{step.duration}</span>
                  <button
                    type="button"
                    className={styles.checkBtn}
                    aria-pressed={isDone}
                    onClick={() => toggleChecked(step.number)}
                  >
                    {isDone ? '✓ Inspected' : 'Mark done'}
                  </button>
                </div>
                <h3>{step.title}</h3>
                <p className={styles.purpose}>{step.purpose}</p>
                <p className={styles.note}>
                  <b>What to verify:</b> {step.lookFor}
                </p>
                <div className={styles.stepFoot}>
                  <Link href={step.href} className={styles.stepLink}>
                    {step.action} →
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className={styles.honestyCard} aria-labelledby="judge-science">
        <div className={styles.honestyHead}>
          <div>
            <span className={styles.kicker}>Core Differentiator · Scientific Integrity</span>
            <h2 id="judge-science">How AstraFlame Separates Fact from Extrapolation</h2>
            <p>
              Unlike black-box AI demos that hallucinate safety verdicts, AstraFlame enforces strict citation
              grounding and refuses predictions outside verified ISS bounds. Click a scenario to test the rule:
            </p>
          </div>
          <div className={styles.scenarioTabs} role="tablist" aria-label="Scientific honesty scenarios">
            {HONESTY_SCENARIOS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={scenarioId === item.id}
                className={styles.scenarioBtn}
                data-active={scenarioId === item.id}
                onClick={() => setScenarioId(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.scenarioResult} data-kind={scenario.kind}>
          <div className={styles.scenarioMeta}>
            <span className={styles.statusBadge} data-kind={scenario.kind}>
              {scenario.status}
            </span>
            <span className={styles.citeTag}>{scenario.citation}</span>
          </div>
          <p className={styles.scenarioConds}>
            <strong>Conditions:</strong> {scenario.conditions}
          </p>
          <p className={styles.scenarioVerdict}>{scenario.verdict}</p>
        </div>

        <div className={styles.actions}>
          <Link className="btn btn-quiet btn-sm" href="/atlas">
            Inspect 78-Test Corpus →
          </Link>
          <Link className="btn btn-quiet btn-sm" href="/model-lab">
            Test ML Safety Gate →
          </Link>
          <Link className="btn btn-quiet btn-sm" href="/ask">
            Query AURA Guide →
          </Link>
        </div>
      </section>
    </>
  );
}
