import type { Metadata } from 'next';
import { FlameLab } from '@/components/lab/FlameLab';
import { experiments } from '@/lib/data';
import { deployedSnapshot } from '@/lib/model-lab';

export const metadata: Metadata = {
  title: '3D Flame Lab & Telemetry Workbench',
  description: 'Interactive 3D BASS-II flow-duct simulator with synchronized sensor telemetry, combustion regime classification, and Physics Domain Safety Gate.',
};

export default function Page() {
  return <FlameLab snap={deployedSnapshot(experiments)} />;
}
