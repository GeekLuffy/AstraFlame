import type { Metadata } from 'next';
import Link from 'next/link';
import { answerQuestion } from '@astraflame/science';
import { AdventureGame, type AdventureFacts } from '../../game/adventure/adventure-game';
import { PageHero, Sheet } from '../../components/page-kit';
import { b20Facts } from '../../lib/lab-nasa';

export const metadata: Metadata = {
  title: 'ISS Adventure · AstraFlame',
  description:
    'A first-person microgravity adventure: float through a space-station lab, rebuild BASS-II, run test B20 and answer Mission Control with the evidence.',
};

export default function Page() {
  const b = b20Facts();
  const refusal = answerQuestion({ question: 'Is a lunar habitat fire-safe?', targetConditions: {} });
  const facts: AdventureFacts = {
    observation: b.observation,
    citation: b.citation,
    href: b.href,
    conditions: b.conditions,
    oxygen: b.conditions.find((c) => c.label === 'Calibrated oxygen')?.value ?? 'unknown',
    flow: b.conditions.find((c) => c.label === 'Initial airflow')?.value ?? 'unknown',
    refusal: refusal.abstained ? refusal.reason : 'The validated catalog cannot assess or certify fire safety.',
  };
  return (
    <>
      <PageHero
        compact
        eyebrow="ISS Adventure · 3D Game · ~5 min"
        title="Float in. Rebuild the experiment. Answer honestly."
        lede="A first-person microgravity adventure built on NASA BASS-II test B20. The station and flame are illustrations; the record, calibrated oxygen and airflow, and Mission Control’s answer come straight from the cited NASA source."
      />
      <Sheet>
        <div style={{ marginBottom: 16 }}>
          <Link className="btn btn-sm btn-quiet" href="/missions">
            ← Back to Mission Map
          </Link>
        </div>
        <AdventureGame facts={facts} />
      </Sheet>
    </>
  );
}
