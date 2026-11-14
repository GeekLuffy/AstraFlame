/**
 * Pure qualitative combustion direction-of-effect envelope helpers.
 * Shows physical direction (buoyancy stretch, O2 scale/brightness, opposed-flow lean, radiative blue shift)
 * for SVG visualizers and charts. Never a flight measurement or safety prediction.
 */

export type GravityRegimeId = 'microgravity' | 'lunar' | 'martian' | 'earth';

export const GRAVITY_REGIMES: Record<
  GravityRegimeId,
  { id: GravityRegimeId; g: number; label: string; short: string; environment: string }
> = {
  microgravity: { id: 'microgravity', g: 0, label: 'Orbital Microgravity (~0 g)', short: '0 g', environment: 'ISS / Cygnus' },
  lunar: { id: 'lunar', g: 0.17, label: 'Lunar Partial-g (0.17 g)', short: '0.17 g', environment: 'Artemis Surface' },
  martian: { id: 'martian', g: 0.38, label: 'Martian Partial-g (0.38 g)', short: '0.38 g', environment: 'Mars Transit/Surface' },
  earth: { id: 'earth', g: 1, label: 'Earth Normal-g (1.0 g)', short: '1.0 g', environment: 'Terrestrial Lab' },
};

export type FlameVizInput = {
  g: number;
  o2: number;
  flow: number;
  pressureKpa: number | null;
};

export type FlameEnvelope = {
  /** Relative horizontal width factor (0.55..1.45). */
  width: number;
  /** Relative vertical stretch factor (1.0..2.7). */
  stretch: number;
  /** Effective height = width * stretch. */
  height: number;
  /** Downstream lean factor in opposed flow (0..0.65). */
  lean: number;
  /** Blue/soot-free fraction (0 = sooty yellow-orange, 1 = dim blue diffusion). */
  blue: number;
  /** Normalized luminosity (0.38..1.0). */
  brightness: number;
  /** Oxygen partial pressure in kPa. */
  ppO2Kpa: number;
};

export type QualitativeRegime = {
  id: 'buoyant' | 'partial' | 'flow-fed' | 'diffusion' | 'quench-risk' | 'blowoff-risk';
  label: string;
  summary: string;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function computeFlameEnvelope({ g, o2, flow, pressureKpa }: FlameVizInput): FlameEnvelope {
  const pKpa = pressureKpa ?? 101.3;
  const pNorm = clamp(pKpa / 101.3, 0.35, 1.2);
  const width = clamp(0.72 + (o2 - 15) * 0.038, 0.55, 1.45) * (0.86 + 0.14 * pNorm);
  const stretch = 1 + clamp(g, 0, 1.2) * 1.55;
  const height = width * stretch;
  const lean = clamp(flow / 22, 0, 1) * 0.62;
  const blue = clamp(1 - g * 1.25 + (flow > 0 && flow < 12 ? 0.06 : 0) - Math.max(0, o2 - 24) * 0.025, 0, 1);
  const brightness = clamp((0.5 + (o2 - 14) * 0.036) * (0.82 + 0.18 * pNorm), 0.38, 1);
  const ppO2Kpa = (o2 / 100) * pKpa;

  return { width, stretch, height, lean, blue, brightness, ppO2Kpa };
}

export function classifyQualitativeRegime(input: FlameVizInput): QualitativeRegime {
  if (input.g === 0 && input.flow < 1 && input.o2 < 18) {
    return {
      id: 'quench-risk',
      label: 'Oxygen-starved diffusion',
      summary: 'Without buoyancy or forced airflow, fresh O₂ arrives only by slow radial diffusion and the flame dims toward extinction.',
    };
  }
  if (input.flow >= 16 && input.o2 < 19) {
    return {
      id: 'blowoff-risk',
      label: 'High-flow blowoff boundary',
      summary: 'Strong opposed ventilation at low O₂ cools and shears the reaction zone downstream toward blowoff.',
    };
  }
  if (input.g === 0 && input.flow < 1) {
    return {
      id: 'diffusion',
      label: 'Spherical dim-blue diffusion',
      summary: 'In still microgravity air, hot gas does not rise; combustion products linger and the flame stays round, compact, and blue.',
    };
  }
  if (input.g === 0) {
    return {
      id: 'flow-fed',
      label: 'Ventilation-fed orbital plume',
      summary: 'Opposed spacecraft airflow supplies oxidizer in place of buoyancy, leaning and intensifying the leading flame edge.',
    };
  }
  if (input.g < 0.5) {
    return {
      id: 'partial',
      label: 'Weak partial-gravity buoyancy',
      summary: 'Lunar or Martian gravity produces mild upward convection—more elongated than 0 g, yet cooler and broader than Earth 1 g.',
    };
  }
  return {
    id: 'buoyant',
    label: 'Buoyancy-driven teardrop',
    summary: 'At 1 g, hot combustion gas rises rapidly, drawing cool O₂ into the base and stretching a bright, sooty yellow-orange plume.',
  };
}

export function sweepGravityEnvelope(o2: number, flow: number, pressureKpa: number | null) {
  return Array.from({ length: 11 }, (_, i) => {
    const g = i / 10;
    const env = computeFlameEnvelope({ g, o2, flow, pressureKpa });
    return { g, height: env.height, width: env.width, blue: env.blue };
  });
}
