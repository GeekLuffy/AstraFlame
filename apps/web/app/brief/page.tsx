import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero, Sheet } from '../../components/page-kit';
import { PrintButton } from '../../components/print-button';
import { experiments, findings, getExperiment, luciRuns, saffireRuns, sources } from '../../lib/data';
import { rank } from '../../lib/relevance';
import { ATMOSPHERES } from '../../lib/atmospheres';

export const metadata: Metadata = {
  title: 'Mission Evidence Brief',
  description: 'Printable NASA Space Apps Challenge 2026 fire safety evidence brief by Team Ocean.',
};

export default function Page() {
  const b20 = getExperiment('bass2-B20');
  const topPm = rank(experiments, { gravity: 'lunar', oxygen: 34.0, flow: 3, pressureKpa: 56.5, material: 'PMMA' }).slice(0, 5);
  const topFindings = findings.slice(0, 6);

  return (
    <>
      <PageHero
        compact
        eyebrow="AstraFlame Observatory · Team Ocean · Mission Evidence Brief"
        title="AstraFlame Observatory · Team Ocean · Mission Evidence Brief"
        lede="Consolidated NASA microgravity combustion evidence summary for NASA Space Apps Challenge 2026 (Flame in Freefall). Prepared for mission planners, safety reviewers, and hackathon judges."
      />
      <Sheet>
        <div className="stack" style={{ gap: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <p className="meta">
              Corpus: {experiments.length} BASS-II + {saffireRuns.length} Saffire + {luciRuns.length} LUCI ({experiments.length + saffireRuns.length + luciRuns.length} flight tests) · {findings.length} verified findings · {sources.length} NTRS reports
            </p>
            <PrintButton />
          </div>

          <section className="panel">
            <p className="eyebrow">1. Ground-Truth Calibration Highlight</p>
            <h3>BASS-II Test B20 · Calibrated Oxygen Verification</h3>
            <p style={{ marginTop: 6 }}>
              Recorded calibrated oxygen: <strong>{b20?.oxygen_vol_pct ?? 17.4} vol% O₂</strong> (corrected from uncalibrated sensor drift of 16.4–16.5%).{' '}
              {b20?.provenance?.notes?.oxygen_vol_pct ?? 'NASA Technical Report NASA/TM-20210011385 Table A.1 (PDF page 112 / print page 104).'}
            </p>
          </section>

          <section className="panel">
            <p className="eyebrow">2. Exploration Atmospheres Matrix</p>
            <h3>Target Habitat Regimes vs. Flight Corpus</h3>
            <div className="table-scroll" style={{ marginTop: 8 }}>
              <table className="conditions">
                <thead>
                  <tr>
                    <th>Atmosphere</th>
                    <th>O₂ (vol%)</th>
                    <th>Pressure (kPa)</th>
                    <th>Corpus Status</th>
                  </tr>
                </thead>
                <tbody>
                  {ATMOSPHERES.filter((a) => a.o2 != null && a.kpa != null).map((a) => (
                    <tr key={a.id}>
                      <th scope="row">{a.name}</th>
                      <td>{a.o2}%</td>
                      <td>{a.kpa} kPa</td>
                      <td>{a.o2! > 22 ? 'Research Gap (above ISS flight O₂ range)' : 'Covered by ISS orbital tests'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel">
            <p className="eyebrow">3. Top-Ranked Analog Records (PMMA · 34% O₂ / 56.5 kPa Query)</p>
            <div className="table-scroll" style={{ marginTop: 8 }}>
              <table className="conditions">
                <thead>
                  <tr>
                    <th>Test</th>
                    <th>Material</th>
                    <th>O₂ (%)</th>
                    <th>Flow</th>
                    <th>Outcome</th>
                    <th>Similarity</th>
                  </tr>
                </thead>
                <tbody>
                  {topPm.map((r) => (
                    <tr key={r.experiment.id}>
                      <td><Link href={`/experiments/${r.experiment.id}`}>{r.experiment.test_id}</Link></td>
                      <td>{r.experiment.material}</td>
                      <td>{r.experiment.oxygen_vol_pct ?? 'n/s'}</td>
                      <td>{r.experiment.flow_verbatim}</td>
                      <td>{r.experiment.outcome_label}</td>
                      <td>{r.score.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel">
            <p className="eyebrow">4. Key Verified NASA Findings</p>
            <ul style={{ marginTop: 8, paddingLeft: 18 }}>
              {topFindings.map((f) => (
                <li key={f.id} style={{ marginBottom: 8 }}>
                  {f.quote} <span className="meta">({f.source_id}{f.pdf_page ? `, PDF p. ${f.pdf_page}` : ''})</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="panel" style={{ borderStyle: 'dashed' }}>
            <p className="eyebrow">5. Safety &amp; Abstention Statement</p>
            <p>
              AstraFlame does not certify spacecraft fire safety or extrapolate ML probabilities beyond the ISS BASS-II microgravity envelope. Untested lunar or Martian habitat combinations trigger an explicit Domain Safety Gate abstention.
            </p>
          </section>
        </div>
      </Sheet>
    </>
  );
}
