import Link from 'next/link';
import { VisionStudio } from '@/components/vision-studio';
import { loadFlameVisionDatasets } from '@/lib/vision';
import { PageHero, Sheet } from '@/components/page-kit';

export const metadata = {
  title: 'Flame Vision · Optical Telemetry Inspector | AstraFlame',
  description:
    'Inspect NASA BASS, BASS-II, Saffire-V, and Saffire-VI optical flame contours, luminous vs. blue-flame pixel telemetry, and multi-frame burn timelines.',
};

export default function VisionPage() {
  const datasets = loadFlameVisionDatasets();

  return (
    <>
      <PageHero
        compact
        eyebrow="Flame Vision · Optical Telemetry Workbench"
        title="Inspect real NASA flame contours & soot telemetry."
        lede="Analyze pixel-level flame contours, bounding boxes, centroids, and luminous soot vs. blue-emission ratios directly over NASA BASS, BASS-II, Saffire-V, and Saffire-VI flight imagery."
      />
      <Sheet>
        <div className="ev-inline-links" style={{ marginBottom: 18 }}>
          <Link href="/compare" className="btn btn-primary btn-sm">
            Fair-Test Comparator →
          </Link>
          <Link href="/model-lab" className="btn btn-quiet btn-sm">
            Model Lab Safety Gate →
          </Link>
          <Link href="/atlas" className="btn btn-quiet btn-sm">
            78-Test Flight Atlas →
          </Link>
        </div>
        <VisionStudio datasets={datasets} />
      </Sheet>
    </>
  );
}
