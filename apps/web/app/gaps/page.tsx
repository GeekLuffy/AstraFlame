import { catalog, coverage } from '@astraflame/science';
import { FrontierKey } from '../../components/exhibits';
import { Frontier } from '../../components/frontier';
import { TransferabilityAnalyzer } from '../../components/transferability';
import { feature, PageHero, Sheet, value } from '../../components/page-kit';
import { ATMOSPHERES } from '../../lib/atmospheres';
import { experiments } from '../../lib/data';
import { gapGrid } from '../../lib/gaps';

export const metadata = { title: 'Research Frontier' };
// Display values of each admitted record, so a row can show what the catalog documents next to what was asked.
const records = Object.fromEntries(catalog.experiments.map((e) => [e.id, Object.fromEntries(
  (Object.keys(e.conditions) as (keyof typeof e.conditions)[]).map((k) => [k, value(e, k) ?? 'Not recorded']))]));
export default function Page() {
  const cov = coverage();
  const grid = gapGrid(experiments);
  const observedCells = grid.flat().filter((c) => c.zone === 'observed').length;
  const sparseCells = grid.flat().filter((c) => c.zone === 'sparse').length;
  return <>
    <PageHero
      compact
      eyebrow="Research Frontier · Flight Coverage & Gaps"
      title="Where NASA flight data exists — and where it stops."
      status={{ feature: feature('/gaps')!, built: true }}
      lede={`Map your target conditions against ${experiments.length} flight tests and ${cov.validatedExperiments} primary-cited catalog record${cov.validatedExperiments === 1 ? '' : 's'}. Blank cells are unmeasured gaps — never proof of safety.`}
    />
    <Sheet>
      <TransferabilityAnalyzer sourceTitles={Object.fromEntries(catalog.sources.map((s) => [s.id, s.title]))} />
      <h2 className="frontier-sub">Exploration Atmospheres Matrix (EA-A &amp; EA-Alt vs. Flight Data)</h2>
      <p className="meta" style={{ marginBottom: 12 }}>
        Across the {experiments.length}-test BASS-II O₂ × airflow grid: {observedCells} observed bins (≥3 tests) and {sparseCells} sparse bins.
      </p>
      <div className="table-scroll" style={{ marginBottom: 24 }}>
        <table className="conditions">
          <thead><tr><th>Profile</th><th>O₂ (vol%)</th><th>Pressure (kPa)</th><th>Flight Coverage</th></tr></thead>
          <tbody>
            {ATMOSPHERES.filter((a) => a.o2 != null && a.kpa != null).map((a) => (
              <tr key={a.id}>
                <th scope="row">{a.name}</th>
                <td>{a.o2}%</td>
                <td>{a.kpa} kPa</td>
                <td>{a.o2! > 22 ? 'Research Gap (0 orbital tests in corpus)' : 'Within ISS orbital envelope'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 className="frontier-sub">Condition-by-condition coverage</h2>
      <Frontier coverage={cov} records={records} />
      <details className="disclose frontier-key"><summary>How each status is classified</summary><FrontierKey /></details>
    </Sheet>
  </>;
}
