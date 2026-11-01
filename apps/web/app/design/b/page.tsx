import { requireReviewRoute } from '../../../lib/review-routes';
import { catalog, coverage } from '@astraflame/science';
import { BHome } from '../../../components/proto/b/home';
import { protoStations } from '../../../components/proto/data';

export const metadata = { title: 'B · Living science adventure' };
export default async function Page() {
  await requireReviewRoute('ASTRAFLAME_DESIGN_REVIEW'); // pages check too: a client-router request can render a page without its layout
  const cov = coverage();
  return <BHome stations={protoStations()} testId={catalog.experiments[0]!.testId} admitted={cov.validatedExperiments} quarantined={cov.quarantinedCandidates} />;
}
