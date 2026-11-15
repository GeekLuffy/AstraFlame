import Link from 'next/link';
import { ExperimentQuerySchema, type Experiment } from '@astraflame/shared';
import { catalog, coverage, quarantineLedger, searchExperiments } from '@astraflame/science';
import { Atlas, type AtlasQuery } from '../../components/atlas';
import { CorpusStrip } from '../../components/exhibits';
import { FullCorpusExplorer } from '../../components/full-corpus-explorer';
import { CorpusScatterSvg } from '../../components/viz/corpus-scatter-svg';
import { feature, PageHero, Sheet, sources, value } from '../../components/page-kit';
import { evidenceRecords } from '../../lib/data';

export const metadata = { title: 'Experiment Atlas' };
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Page({ searchParams }: Props) {
  const sp = await searchParams;
  const pick = (k: string) => (typeof sp[k] === 'string' && sp[k] ? sp[k] : undefined);
  const keys = ['q', 'program', 'material', 'flowDirection', 'gravity', 'sourceId', 'observation', 'oxygenPct', 'pressureKpa', 'flowCmS'] as const;
  const parsed = ExperimentQuerySchema.safeParse(Object.fromEntries(keys.flatMap((k) => (pick(k) ? [[k, pick(k)]] : []))));
  const query: AtlasQuery = parsed.success ? (Object.fromEntries(Object.entries(parsed.data).filter(([, v]) => v !== undefined)) as AtlasQuery) : {};
  const items = searchExperiments(query);
  const facet = (fn: (e: Experiment) => string | null) => [...new Set(catalog.experiments.map(fn).filter((v): v is string => !!v))];
  const cov = coverage();
  const pending = quarantineLedger.records.filter((r) => r.status === 'source-cells-checked-pending-review').map((r) => r.testId);

  return (
    <>
      <PageHero
        compact
        eyebrow="Experiment Atlas"
        title="NASA Microgravity Combustion Atlas"
        status={{ feature: feature('/atlas')!, built: true }}
        lede={`Inspect ${cov.validatedExperiments} primary-source-verified dossier alongside ${evidenceRecords.length} mapped NASA flight & suborbital records. ${cov.quarantinedCandidates} legacy rows remain quarantined from automated claims until independently verified.`}
      />

      <Sheet>
        <div className="atlas-summary-strip" aria-label="Atlas corpus overview">
          <div className="atlas-stat">
            <span className="atlas-stat-kicker">Admitted Dossier</span>
            <strong className="atlas-stat-val">{cov.validatedExperiments}</strong>
            <span className="atlas-stat-sub">BASS-II Test B20 · page-level NASA NTRS citations</span>
          </div>
          <div className="atlas-stat">
            <span className="atlas-stat-kicker">Flight Corpus</span>
            <strong className="atlas-stat-val">{evidenceRecords.length}</strong>
            <span className="atlas-stat-sub">BASS-II, Saffire &amp; LUCI test conditions mapped</span>
          </div>
          <div className="atlas-stat">
            <span className="atlas-stat-kicker">Quarantined Rows</span>
            <strong className="atlas-stat-val">{cov.quarantinedCandidates}</strong>
            <span className="atlas-stat-sub">Held back from claim ranking pending cell audit</span>
          </div>
          <div className="atlas-stat">
            <span className="atlas-stat-kicker">Primary Sources</span>
            <strong className="atlas-stat-val">{cov.sources}</strong>
            <span className="atlas-stat-sub">
              <Link href="/sources">View NASA NTRS ledger →</Link>
            </span>
          </div>
        </div>

        <section className="atlas-section" aria-label="Admitted primary-source search">
          <div className="atlas-layout">
            <Atlas
              initial={{ items, total: items.length, coverage: cov }}
              query={query}
              sources={sources}
              facets={{
                program: facet((e) => e.program),
                material: facet((e) => value(e, 'material')),
                flowDirection: facet((e) => value(e, 'flowDirection')),
              }}
            />
            <aside className="atlas-rail" aria-label="Catalog governance and quarantine ledger">
              <CorpusStrip coverage={cov} />
              <details className="excluded panel">
                <summary>Quarantine policy: {cov.quarantinedCandidates} legacy rows</summary>
                <p>
                  Legacy rows from earlier datasets are held back from automated claim scoring until every table cell is verified against original NASA NTRS pages.
                </p>
                <p className="meta">
                  {pending.length > 0 && <>Cells checked, awaiting independent review: {pending.join(', ')}. </>}
                  Remaining {cov.quarantinedCandidates - pending.length} rows are quarantined. See <Link href="/sources">Sources &amp; provenance</Link>.
                </p>
              </details>
            </aside>
          </div>
        </section>

        <section className="atlas-section" aria-label="Operating envelope scatter map">
          <CorpusScatterSvg records={evidenceRecords} />
        </section>

        <section className="atlas-section" aria-label="Complete flight corpus table">
          <FullCorpusExplorer records={evidenceRecords} />
        </section>
      </Sheet>
    </>
  );
}
