import { requireReviewRoute } from '../../../lib/review-routes';
import { catalog } from '@astraflame/science';
import { AHome } from '../../../components/proto/a/home';
import { protoStations } from '../../../components/proto/data';

export const metadata = { title: 'A · Orbital observatory' };
export default async function Page() {
  await requireReviewRoute('ASTRAFLAME_DESIGN_REVIEW'); // pages check too: a client-router request can render a page without its layout
  return <AHome stations={protoStations()} testId={catalog.experiments[0]!.testId} />;
}
