import { AuraConsole } from '../../components/aura-console';
import { feature, PageHero, Sheet, sources } from '../../components/page-kit';

export const metadata = { title: 'Ask AURA' };
export default function Page() {
  return <>
    <PageHero compact eyebrow="Ask AURA" title="Ask, and see where the answer comes from." status={{ feature: feature('/ask')!, built: true }}
      lede="AURA answers only from cited statements in the admitted catalog, and says so when the evidence cannot support an answer." />
    <Sheet><AuraConsole sources={sources} /></Sheet>
  </>;
}
