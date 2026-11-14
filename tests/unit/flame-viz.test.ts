import { describe, expect, test } from 'vitest';
import {
  classifyQualitativeRegime,
  computeFlameEnvelope,
  sweepGravityEnvelope,
} from '../../apps/web/components/viz/flame-physics';

describe('flame-physics qualitative envelope', () => {
  test('increasing gravity stretches flame height and lowers blue fraction', () => {
    const orbit = computeFlameEnvelope({ g: 0, o2: 21, flow: 0, pressureKpa: 101.3 });
    const earth = computeFlameEnvelope({ g: 1, o2: 21, flow: 0, pressureKpa: 101.3 });
    expect(earth.height).toBeGreaterThan(orbit.height);
    expect(orbit.blue).toBeGreaterThan(earth.blue);
  });

  test('increasing oxygen enlarges envelope and brightness', () => {
    const low = computeFlameEnvelope({ g: 0, o2: 17.4, flow: 5, pressureKpa: 99.3 });
    const eaA = computeFlameEnvelope({ g: 0, o2: 34, flow: 5, pressureKpa: 56.5 });
    expect(eaA.width).toBeGreaterThan(low.width);
    expect(eaA.brightness).toBeGreaterThan(low.brightness);
  });

  test('increasing opposed flow increases downstream lean', () => {
    const still = computeFlameEnvelope({ g: 0, o2: 21, flow: 0, pressureKpa: 101.3 });
    const windy = computeFlameEnvelope({ g: 0, o2: 21, flow: 15, pressureKpa: 101.3 });
    expect(windy.lean).toBeGreaterThan(still.lean);
  });

  test('classifyQualitativeRegime distinguishes diffusion, quench-risk, blowoff-risk, and buoyant', () => {
    expect(classifyQualitativeRegime({ g: 0, o2: 21, flow: 0, pressureKpa: 101.3 }).id).toBe('diffusion');
    expect(classifyQualitativeRegime({ g: 0, o2: 16, flow: 0, pressureKpa: 101.3 }).id).toBe('quench-risk');
    expect(classifyQualitativeRegime({ g: 0, o2: 17.4, flow: 18, pressureKpa: 101.3 }).id).toBe('blowoff-risk');
    expect(classifyQualitativeRegime({ g: 1, o2: 21, flow: 0, pressureKpa: 101.3 }).id).toBe('buoyant');
  });

  test('sweepGravityEnvelope spans 0 g to 1 g monotonically in height', () => {
    const pts = sweepGravityEnvelope(21, 5, 101.3);
    expect(pts).toHaveLength(11);
    expect(pts[0]!.g).toBe(0);
    expect(pts[10]!.g).toBe(1);
    expect(pts[10]!.height).toBeGreaterThan(pts[0]!.height);
  });
});
