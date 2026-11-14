import { describe, expect, it } from 'vitest';
import { loadFlameVisionDatasets } from '../../apps/web/lib/vision';

describe('loadFlameVisionDatasets', () => {
  it('loads all 4 NASA flame-vision-1.0 optical telemetry datasets', () => {
    const datasets = loadFlameVisionDatasets();
    expect(datasets).toHaveLength(4);

    const slugs = datasets.map((d) => d.slug);
    expect(slugs).toEqual([
      'bass2-reduced-o2-gmt213',
      'bass-cassidy-2013',
      'saffire-v-ribs',
      'saffire-vi-pmma'
    ]);

    for (const ds of datasets) {
      expect(ds.version).toBe('flame-vision-1.0');
      expect(ds.frame_size).toHaveLength(2);
      expect(ds.frames.length).toBeGreaterThanOrEqual(1);
      expect(ds.units).toContain('no spatial calibration');
      const first = ds.frames[0]!;
      expect(first.area_px).toBeGreaterThanOrEqual(0);
      expect(first.bbox).toHaveLength(4);
      expect(first.centroid).toHaveLength(2);
      expect(Array.isArray(first.outlines)).toBe(true);
    }

    const saffireV = datasets.find((d) => d.slug === 'saffire-v-ribs');
    expect(saffireV?.kind).toBe('video');
    expect(saffireV?.frames.length).toBeGreaterThan(10);
  });
});
