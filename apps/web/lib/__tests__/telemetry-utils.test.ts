import { describe, it, expect } from "vitest";
import {
  kpaToPsi,
  kpaToAtm,
  cmsToMs,
  kelvinToCelsius,
  celsiusToKelvin,
  formatPressure,
  tempToHexColor,
  heatFluxToHexColor,
  oxygenToStatusTone,
} from "../telemetry-utils";

describe("telemetry utilities", () => {
  it("converts units accurately", () => {
    expect(kpaToPsi(101.3)).toBe(14.69);
    expect(kpaToAtm(101.325)).toBe(1);
    expect(cmsToMs(100)).toBe(1);
    expect(kelvinToCelsius(273.15)).toBe(0);
    expect(celsiusToKelvin(100)).toBe(373.15);
  });

  it("formats pressure strings with units", () => {
    expect(formatPressure(101.3, "kPa")).toBe("101.3 kPa");
    expect(formatPressure(101.3, "psi")).toBe("14.69 psi");
  });

  it("maps thermal ranges to correct hex hues", () => {
    expect(tempToHexColor(295)).toBe("#38bdf8"); // Room temperature cold
    expect(tempToHexColor(1400)).toBe("#f97316"); // Vigorous flame
    expect(tempToHexColor(2000)).toBe("#fef08a"); // Incandescent core
  });

  it("classifies oxygen concentrations correctly", () => {
    expect(oxygenToStatusTone(12)).toBe("low");
    expect(oxygenToStatusTone(21)).toBe("nominal");
    expect(oxygenToStatusTone(25)).toBe("elevated");
    expect(oxygenToStatusTone(34)).toBe("hazardous");
  });
});
