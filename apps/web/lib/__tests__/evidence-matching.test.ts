import { describe, it, expect } from "vitest";
import { dimRows, assess, type LabConfig } from "../flame-lab";
import { evidenceRecords, findings } from "../data";
import type { EvidenceRecord } from "../ontology";

describe("evidence matching and assessment", () => {
  it("accurately evaluates dimension status for exact match", () => {
    const mockRec: EvidenceRecord = {
      id: "test-rec-1",
      family: "bass2",
      label: "BASS-II Sample Test",
      href: "/experiments/bass2-test",
      material: "PMMA",
      gravity: "microgravity",
      oxygen: 21,
      pressureKpa: [101.3, 101.3],
      flowCmS: 4,
      outcome: "sustained",
      outcomeLabel: "Flame established",
    };

    const cfg: LabConfig = {
      gravity: "orbit",
      material: "PMMA",
      o2: 21,
      kpa: 101.3,
      flow: 4,
    };

    const rows = dimRows(mockRec, cfg);
    expect(rows.find((r) => r.dim === "Material")?.status).toBe("match");
    expect(rows.find((r) => r.dim === "Gravity")?.status).toBe("match");
    expect(rows.find((r) => r.dim === "Oxygen")?.status).toBe("match");
    expect(rows.find((r) => r.dim === "Pressure")?.status).toBe("match");
    expect(rows.find((r) => r.dim === "Airflow")?.status).toBe("match");
  });

  it("identifies mismatch outside experimental tolerance", () => {
    const mockRec: EvidenceRecord = {
      id: "test-rec-2",
      family: "bass2",
      label: "BASS-II Low Flow",
      href: "/experiments/bass2-test",
      material: "Nomex",
      gravity: "microgravity",
      oxygen: 18,
      pressureKpa: [101.3, 101.3],
      flowCmS: 2,
      outcome: "extinguished",
      outcomeLabel: "Quenched",
    };

    const cfg: LabConfig = {
      gravity: "orbit",
      material: "PMMA",
      o2: 34,
      kpa: 56.5,
      flow: 10,
    };

    const rows = dimRows(mockRec, cfg);
    expect(rows.find((r) => r.dim === "Material")?.status).toBe("outside");
    expect(rows.find((r) => r.dim === "Oxygen")?.status).toBe("outside");
    expect(rows.find((r) => r.dim === "Pressure")?.status).toBe("outside");
  });

  it("assesses direct evidence when known NASA conditions are supplied", () => {
    // Earth baseline: 1g is outside orbital corpus so should assess to mechanistic or none
    const cfgEarth: LabConfig = {
      gravity: "earth",
      material: "PMMA",
      o2: 21,
      kpa: 101.3,
      flow: 0,
    };
    const assessment = assess(cfgEarth, evidenceRecords, findings);
    expect(assessment.cls).not.toBe("direct");
    expect(assessment.rows.find((r) => r.dim === "Gravity")?.status).toBe("outside");
  });
});
