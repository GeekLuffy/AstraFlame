import Link from 'next/link';
import { catalog, coverage } from '@astraflame/science';
import { CompareProbe } from '../../components/compare-probe';
import { CompareStudio } from '../../components/compare-studio';
import { ControlledCompare } from '../../components/controlled-compare';
import { feature, PageHero, Sheet, value } from '../../components/page-kit';
import { compareFromBass, compareFromSaffire } from '../../lib/compare';
import { experiments, saffireRuns } from '../../lib/data';

export const metadata = { title: 'Controlled Comparison · AstraFlame' };

export default function Page() {
  const e = catalog.experiments[0]!;
  const cov = coverage();

  return (
    <>
      <PageHero
        eyebrow="Fair-Test Physics & Evidence Comparator"
        title="Isolate One Variable. Never Confound the Flame."
        status={{ feature: feature('/compare')! }}
        lede="Compare orbital, lunar, Martian, and Earth combustion side-by-side in 3D, audit whether a test is physically controlled, and verify each condition against 78 calibrated NASA flight records."
      />
      <Sheet>
        <CompareStudio />

        <section className="cs-audit-section" aria-labelledby="cs-audit-title">
          <div className="cs-audit-head">
            <span className="mc-eyebrow">Flight Corpus &amp; Provenance Gate</span>
            <h2 id="cs-audit-title">4 · Calibrated Flight Records &amp; Honest Abstention</h2>
            <p>
              Compare real BASS-II (56) and Saffire (20) telemetry directly, or probe how the evidence
              service refuses uncalibrated legacy pairs instead of fabricating a comparison table.
            </p>
          </div>

          <div className="cs-audit-grid">
            <div className="hw-card">
              <ControlledCompare
                records={[
                  ...experiments.map(compareFromBass),
                  ...saffireRuns.map(compareFromSaffire),
                ]}
              />
            </div>

            <aside className="hw-card cs-abstention-card">
              <span className="mc-eyebrow">Quarantine &amp; Refusal Probe</span>
              <h3>Why Uncalibrated Pairs Abstain</h3>
              <p>
                Admitted anchor record{' '}
                <Link href={`/experiments/${e.id}`}>
                  <b>{e.title}</b>
                </Link>{' '}
                ({value(e, 'material')} · {value(e, 'oxygenPct')} calibrated O₂ ·{' '}
                {value(e, 'flowCmS')} airflow) can be compared against calibrated corpus runs, while{' '}
                <b>{cov.quarantinedCandidates}</b> uncalibrated legacy candidates remain quarantined
                pending source-line verification.
              </p>
              <CompareProbe admittedId={e.id} />
            </aside>
          </div>
        </section>
      </Sheet>
    </>
  );
}
