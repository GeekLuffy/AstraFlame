import type { Metadata } from 'next';
import { PageHero, Sheet } from '../../components/page-kit';
import { ModelLabClient } from '../../components/model-lab-client';
import { experiments } from '../../lib/data';
import { deployedSnapshot, labReport } from '../../lib/model-lab';

export const metadata: Metadata = {
  title: 'AI Model Lab',
  description: 'Bounded L2 logistic regression flammability predictor with N=1000 bootstrap intervals and Physics Domain Safety Gate.',
};

export default function Page() {
  const snap = deployedSnapshot(experiments);
  const report = labReport(experiments);

  return (
    <>
      <PageHero
        compact
        eyebrow="AI Model Lab · Bounded ML"
        title="Flammability prediction with an honest safety gate."
        lede="L2-regularized logistic regression trained on BASS-II microgravity tests with N=1000 bootstrap confidence intervals. Queries outside the verified physics envelope are blocked rather than extrapolated."
      />
      <Sheet>
        <ModelLabClient
          snapshot={snap}
          evals={report.evals}
          pickedModelId={report.pick}
          excludedCount={report.excluded.length}
        />
      </Sheet>
    </>
  );
}
