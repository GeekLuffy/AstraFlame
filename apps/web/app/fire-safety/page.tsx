import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero, Sheet } from '../../components/page-kit';
import { FireAtlas } from '../../components/fire-atlas';

export const metadata: Metadata = {
  title: 'Fire-Safety Atlas · AstraFlame',
  description:
    'NASA microgravity combustion investigations summarised, ranked for spacecraft, stations, Moon and Mars bases and rovers, compared, and linked to fire safety on Earth.',
};

export default function Page() {
  return (
    <>
      <PageHero
        compact
        eyebrow="Fire Atlas · Crew Protection Matrix"
        title="Which NASA fire research protects which crew?"
        crumbs={
          <>
            <Link href="/">Home</Link> / <Link href="/dashboard">Evidence</Link> / Fire Atlas
          </>
        }
        lede="NASA microgravity combustion investigations organized by prevention, detection, and suppression — ranked for your chosen crew habitat and linked to fire safety on Earth."
      />
      <Sheet>
        <FireAtlas />
      </Sheet>
    </>
  );
}
