import { describe, it, expect } from "vitest";
import { gate, predict, deployedSnapshot } from "../model-lab";
import { experiments } from "../data";

describe("Physics Domain Safety Gate & ML Predictor", () => {
  const snap = deployedSnapshot(experiments);

  it("produces valid snapshot with trained model parameters", () => {
    expect(snap.version).toBeDefined();
    expect(snap.rows.length).toBeGreaterThan(0);
    expect(snap.model).toBeDefined();
    expect(snap.model.w.length).toBeGreaterThan(0);
  });

  it("blocks prediction for unsupported gravity (Earth/Lunar/Martian)", () => {
    const earthGate = gate(snap, {
      material: "PMMA",
      o2: 21,
      flow: 4,
      kpa: 101.3,
      gravity: "earth",
    });
    expect(earthGate.status).toBe("out");

    const prediction = predict(snap, {
      material: "PMMA",
      o2: 21,
      flow: 4,
      kpa: 101.3,
      gravity: "earth",
    });
    expect(prediction).toBeNull();
  });

  it("blocks prediction for unrepresented material", () => {
    const unrepresentedGate = gate(snap, {
      material: "Silicone" as any,
      o2: 21,
      flow: 4,
      kpa: 101.3,
      gravity: "microgravity",
    });
    expect(unrepresentedGate.status).toBe("out");
  });

  it("permits prediction for valid BASS-II domain query and yields probability", () => {
    const validQuery = {
      material: "PMMA" as const,
      o2: 21,
      flow: 4,
      kpa: 101.3,
      gravity: "microgravity" as const,
    };
    const g = gate(snap, validQuery);
    expect(g.status === "in" || g.status === "near").toBe(true);

    const p = predict(snap, validQuery);
    expect(p).not.toBeNull();
    expect(p!.p).toBeGreaterThanOrEqual(0);
    expect(p!.p).toBeLessThanOrEqual(1);
    expect(p!.hi).toBeGreaterThanOrEqual(p!.lo);
  });
});
