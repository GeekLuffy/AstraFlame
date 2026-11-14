import fs from 'node:fs';
import path from 'node:path';

export type FlameVisionFrame = {
  t: number;
  area_px: number;
  luminous_px: number;
  blue_px: number;
  area_frac: number;
  regions: number;
  bbox: [number, number, number, number];
  centroid: [number, number];
  width_px: number;
  height_px: number;
  mean_brightness: number;
  saturated_frac: number;
  flags: string[];
  outlines: [number, number][][];
};

export type FlameVisionDataset = {
  slug: string;
  title: string;
  program: 'BASS' | 'BASS-II' | 'Saffire-V' | 'Saffire-VI';
  kind: 'image' | 'video';
  mediaSrc: string;
  posterSrc?: string;
  experimentId?: string;
  summary: string;
  version: string;
  frame_size: [number, number];
  sample_fps: number | null;
  roi: [number, number, number, number];
  blue_note: string | null;
  units: string;
  frames: FlameVisionFrame[];
};

type RawVisionJson = {
  version?: string;
  frame_size: [number, number];
  sample_fps: number | null;
  roi: [number, number, number, number];
  blue_note: string | null;
  units?: string;
  frames: FlameVisionFrame[];
};

const DATASET_SPECS: Array<{
  slug: string;
  title: string;
  program: FlameVisionDataset['program'];
  kind: FlameVisionDataset['kind'];
  mediaSrc: string;
  posterSrc?: string;
  experimentId?: string;
  summary: string;
}> = [
  {
    slug: 'bass2-reduced-o2-gmt213',
    title: 'BASS-II Reduced-O2 Blue/Yellow Flamelet (GMT 213)',
    program: 'BASS-II',
    kind: 'image',
    mediaSrc: '/media/bass2-reduced-o2-gmt213/image.jpg',
    experimentId: 'bass2-n04',
    summary: 'Microgravity flat-sample flame in reduced oxygen showing faint blue leading edge and yellow soot tail.'
  },
  {
    slug: 'bass-cassidy-2013',
    title: 'BASS Spherical Droplet Flame (2013)',
    program: 'BASS',
    kind: 'image',
    mediaSrc: '/media/bass-cassidy-2013/image.jpg',
    experimentId: 'bass2-n01',
    summary: 'Classic microgravity spherical diffusion flame with zero buoyancy plume and clean soot shell.'
  },
  {
    slug: 'saffire-v-ribs',
    title: 'Saffire-V Reduced-Pressure Cygnus Frame Propagation',
    program: 'Saffire-V',
    kind: 'video',
    mediaSrc: '/media/saffire-v-ribs/video.mp4',
    posterSrc: '/media/saffire-v-ribs/poster.jpg',
    experimentId: 'saf-5-01',
    summary: '5 fps optical telemetry across Saffire-V reduced-pressure test showing rib-frame spread and saturation peaks.'
  },
  {
    slug: 'saffire-vi-pmma',
    title: 'Saffire-VI PMMA Slab Ignition & Burn',
    program: 'Saffire-VI',
    kind: 'video',
    mediaSrc: '/media/saffire-vi-pmma/video.mp4',
    posterSrc: '/media/saffire-vi-pmma/poster.jpg',
    experimentId: 'saf-6-01',
    summary: '5 fps optical telemetry of large-scale PMMA slab combustion in Cygnus exploration-atmosphere flow.'
  }
];

function resolveMediaDir(): string {
  const candidates = [
    path.resolve(process.cwd(), 'apps', 'web', 'public', 'media'),
    path.resolve(process.cwd(), 'public', 'media'),
    path.resolve(process.cwd(), '..', '..', 'apps', 'web', 'public', 'media')
  ];
  for (const dir of candidates) {
    if (fs.existsSync(dir)) return dir;
  }
  return candidates[0] ?? path.resolve(process.cwd(), 'apps', 'web', 'public', 'media');
}

function decimatePolygon(poly: [number, number][], maxPoints = 48): [number, number][] {
  if (poly.length <= maxPoints) return poly;
  const step = Math.ceil(poly.length / maxPoints);
  const out: [number, number][] = [];
  for (let i = 0; i < poly.length; i += step) {
    const pt = poly[i];
    if (pt) out.push(pt);
  }
  return out;
}

function compactOutlines(outlines: [number, number][][]): [number, number][][] {
  if (!Array.isArray(outlines)) return [];
  return outlines
    .slice()
    .sort((a, b) => b.length - a.length)
    .slice(0, 4)
    .map((poly) => decimatePolygon(poly, 48));
}

export function loadFlameVisionDatasets(): FlameVisionDataset[] {
  const mediaDir = resolveMediaDir();
  return DATASET_SPECS.map((spec) => {
    const jsonPath = path.join(mediaDir, spec.slug, 'analysis.json');
    const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf8')) as RawVisionJson;
    return {
      ...spec,
      version: raw.version ?? 'flame-vision-1.0',
      frame_size: raw.frame_size,
      sample_fps: raw.sample_fps,
      roi: raw.roi,
      blue_note: raw.blue_note,
      units: raw.units ?? 'pixels of the analysed rendition; no spatial calibration is available',
      frames: raw.frames.map((frame) => ({
        ...frame,
        outlines: compactOutlines(frame.outlines)
      }))
    };
  });
}
