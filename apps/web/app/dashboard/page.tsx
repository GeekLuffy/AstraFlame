import Link from 'next/link';
import { catalog, coverage } from '@astraflame/science';
import { feature, PageHero, Sheet, sources } from '../../components/page-kit';
import { Workstation } from '../../components/workstation';
import { ResearchIntelligence } from '../../components/research-intelligence';

export const metadata = { title: 'Evidence Workstation' };
const claims = Object.fromEntries(catalog.experiments.flatMap((e) => e.claims.map((c) => [c.id, c.text])));

export default function Page() {
  return (
    <>
      <PageHero
        compact
        eyebrow="Evidence Workstation · Citation-First Engine"
        title="Verify any fire-safety claim against NASA records."
        status={{ feature: feature('/dashboard')!, built: true }}
        lede="Trace any microgravity combustion question to a cited NASA observation, its exact test conditions, and where the evidence stops — zero invented certainty."
      />
      <Sheet>
        {/* Keep the question field in the first viewport (tests/e2e/m15-corrections.spec.ts). */}
        <div id="workstation">
          <h2 className="ri-ws-h">Ask a fire-safety question</h2>
          <Workstation sources={sources} claims={claims} coverage={coverage()} />
        </div>

        <nav className="ev-hub-bar" aria-label="Related evidence tools">
          <Link href="/ask" className="ev-hub-card">
            <span className="ev-hub-tag">Deterministic Q&amp;A</span>
            <b>Ask AURA →</b>
            <span>Query cited NASA statements with automatic abstention</span>
          </Link>
          <Link href="/vision" className="ev-hub-card">
            <span className="ev-hub-tag">Optical Telemetry</span>
            <b>Flame Vision →</b>
            <span>Inspect pixel-level flame contours &amp; soot ratios</span>
          </Link>
          <Link href="/model-lab" className="ev-hub-card">
            <span className="ev-hub-tag">Bounded ML</span>
            <b>Model Lab →</b>
            <span>Test N=1,000 bootstrap logistic regression &amp; safety gate</span>
          </Link>
          <Link href="/proof" className="ev-hub-card">
            <span className="ev-hub-tag">Judge Walkthrough</span>
            <b>60s Proof →</b>
            <span>Step through one NASA record to an honest refusal</span>
          </Link>
        </nav>

        <ResearchIntelligence />
      </Sheet>
    </>
  );
}
