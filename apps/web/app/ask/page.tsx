import Link from 'next/link';
import { AuraConsole } from '../../components/aura-console';
import { feature, PageHero, Sheet, sources } from '../../components/page-kit';

export const metadata = { title: 'Ask AURA' };

export default function Page() {
  return (
    <>
      <PageHero
        compact
        eyebrow="Ask AURA · Deterministic Citation Guide"
        title="Ask a question. See the exact NASA page it came from."
        status={{ feature: feature('/ask')!, built: true }}
        lede="AURA is not a generative chatbot — it answers strictly from cited NASA statements in our verified catalog and abstains whenever evidence is missing."
      />
      <Sheet>
        <AuraConsole sources={sources} />
        <div className="ev-inline-links">
          <Link className="btn btn-quiet btn-sm" href="/dashboard">
            Open Full Workstation →
          </Link>
          <Link className="btn btn-quiet btn-sm" href="/proof">
            Watch 60s Proof →
          </Link>
          <Link className="btn btn-quiet btn-sm" href="/sources">
            Inspect Primary Sources →
          </Link>
        </div>
      </Sheet>
    </>
  );
}
