import Link from 'next/link';
import { Shell } from '@/components/shell';
import { VisionStudio } from '@/components/vision-studio';
import { loadFlameVisionDatasets } from '@/lib/vision';

export const metadata = {
  title: 'Flame Vision · Optical Telemetry Inspector | AstraFlame',
  description:
    'Inspect NASA BASS, BASS-II, Saffire-V, and Saffire-VI optical flame contours, luminous vs. blue-flame pixel telemetry, and multi-frame burn timelines.'
};

export default function VisionPage() {
  const datasets = loadFlameVisionDatasets();

  return (
    <Shell>
      <main className="page-main">
        <section className="page-hero surface-card">
          <div className="eyebrow">OPTICAL TELEMETRY WORKBENCH · FLAME-VISION-1.0</div>
          <h1>NASA Flame Vision Inspector</h1>
          <p className="lead">
            Inspect pixel-level OpenCV flame contours, bounding boxes, centroids, and luminous soot vs. blue-emission
            ratios directly overlaid on NASA BASS, BASS-II, Saffire-V, and Saffire-VI flight imagery and videos.
          </p>
          <div className="hero-actions">
            <Link href="/compare" className="btn btn-primary btn-sm">
              Fair-Test Comparator
            </Link>
            <Link href="/model-lab" className="btn btn-ghost btn-sm">
              Model Lab Safety Gate
            </Link>
            <Link href="/atlas" className="btn btn-ghost btn-sm">
              78-Test Flight Atlas
            </Link>
          </div>
        </section>

        <section className="section-block">
          <VisionStudio datasets={datasets} />
        </section>
      </main>
    </Shell>
  );
}
