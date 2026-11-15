import { describe, it, expect } from "vitest";
import { classifyRegime, type LabConfig } from "../flame-lab";

describe("classifyRegime", () => {
  it("classifies sub-limit oxygen condition as below-limit", () => {
    const cfg: LabConfig = {
      gravity: "orbit",
      o2: 12.0,
      kpa: 101.3,
      flow: 5,
      material: "PMMA",
    };
    const regime = classifyRegime(cfg);
    expect(regime.id).toBe("below-limit");
    expect(regime.label).toBe("Below Flammability Limit");
    expect(regime.peakTempK).toBe(340);
  });

  it("identifies convective blow-off when extinguished with blowoff flag", () => {
    const cfg: LabConfig = {
      gravity: "orbit",
      o2: 21.0,
      kpa: 101.3,
      flow: 15,
      material: "PMMA",
    };
    const regime = classifyRegime(cfg, "extinguished", true);
    expect(regime.id).toBe("convective-blowoff");
    expect(regime.label).toBe("Convective Blow-Off");
  });

  it("identifies radiative extinction in low-oxygen still microgravity", () => {
    const cfg: LabConfig = {
      gravity: "orbit",
      o2: 16.5,
      kpa: 101.3,
      flow: 0.5,
      material: "PMMA",
    };
    const regime = classifyRegime(cfg, "extinguished");
    expect(regime.id).toBe("radiative-extinction");
    expect(regime.label).toBe("Radiative Extinction");
  });

  it("identifies steady diffusion in nominal microgravity ventilation", () => {
    const cfg: LabConfig = {
      gravity: "orbit",
      o2: 21.0,
      kpa: 101.3,
      flow: 4,
      material: "PMMA",
    };
    const regime = classifyRegime(cfg, "sustained");
    expect(regime.id).toBe("steady-diffusion");
    expect(regime.buoyancyRatio).toBe(0);
    expect(regime.peakTempK).toBeGreaterThan(1400);
  });

  it("identifies buoyant soot-forming plume in 1g Earth baseline", () => {
    const cfg: LabConfig = {
      gravity: "earth",
      o2: 21.0,
      kpa: 101.3,
      flow: 0,
      material: "PMMA",
    };
    const regime = classifyRegime(cfg, "sustained");
    expect(regime.id).toBe("soot-forming");
    expect(regime.label).toBe("Buoyant Soot-Forming");
    expect(regime.buoyancyRatio).toBeGreaterThanOrEqual(0.85);
  });
});
