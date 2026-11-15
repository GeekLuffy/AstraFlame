"use client";

import { useMemo } from "react";
import { classifyRegime, type LabConfig } from "@/lib/flame-lab";
import type { Phase, Shown } from "./Chamber";

function sparklinePoints(values: number[], min: number, max: number, w = 132, h = 30) {
  const span = Math.max(1e-6, max - min);
  return values
    .map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * w;
      const y = h - 3 - ((Math.min(max, Math.max(min, v)) - min) / span) * (h - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

function buildTraces(
  peakTemp: number,
  peakFlux: number,
  baseO2: number,
  dropO2: number,
  phase: Phase,
  quenched: boolean
) {
  const active = phase === "ignition" || phase === "analyzing" || phase === "result";
  const n = 14;
  const temp: number[] = [];
  const flux: number[] = [];
  const o2: number[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    if (!active) {
      temp.push(295);
      flux.push(0.1);
      o2.push(baseO2);
      continue;
    }
    const ramp = Math.min(1, t * 3.2);
    const decay = quenched && t > 0.58 ? Math.max(0.08, 1 - (t - 0.58) * 2.1) : 1;
    const ripple = Math.sin(i * 1.7) * 0.035;
    temp.push(295 + (peakTemp - 295) * ramp * decay * (1 + ripple));
    flux.push(Math.max(0.1, peakFlux * ramp * decay * (1 + ripple * 1.2)));
    o2.push(Math.max(10, baseO2 - dropO2 * ramp * (quenched && t > 0.6 ? 0.35 : 1)));
  }
  return { temp, flux, o2 };
}

export function TelemetryStrip({
  cfg,
  phase,
  shown,
}: {
  cfg: LabConfig;
  phase: Phase;
  shown: Shown;
}) {
  const outcomeGroup = phase === "result" && shown ? shown.group : null;
  const blowoff = !!(phase === "result" && shown?.visual === "nasa" && shown.blowoff);
  const regime = useMemo(
    () => classifyRegime(cfg, outcomeGroup, blowoff),
    [cfg, outcomeGroup, blowoff]
  );
  const quenched = outcomeGroup === "extinguished" || outcomeGroup === "not_ignited";
  const traces = useMemo(
    () => buildTraces(regime.peakTempK, regime.radiativeFluxKwM2, cfg.o2, regime.o2DropPct, phase, quenched),
    [regime, cfg.o2, phase, quenched]
  );

  const curTemp = Math.round(traces.temp[traces.temp.length - 1] ?? 295);
  const curFlux = (traces.flux[traces.flux.length - 1] ?? 0.1).toFixed(1);
  const curO2 = (traces.o2[traces.o2.length - 1] ?? cfg.o2).toFixed(1);
  const diffPct = Math.round((1 - regime.buoyancyRatio) * 100);

  return (
    <section
      aria-label="Qualitative multi-modal sensor telemetry"
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(220px, 1.3fr) repeat(3, minmax(120px, 1fr))",
        gap: 12,
        padding: "12px 16px",
        borderTop: "2px solid rgba(20, 184, 166, 0.3)",
        background:
          "radial-gradient(circle at 12% 0%, rgba(20, 184, 166, 0.16), transparent 55%), radial-gradient(circle at 88% 100%, rgba(249, 115, 22, 0.14), transparent 50%), linear-gradient(180deg, rgba(9, 46, 56, 0.96), rgba(5, 25, 33, 0.99))",
        boxShadow: "inset 0 1px 0 rgba(20, 184, 166, 0.15)",
        alignItems: "center",
      }}
    >
      <div style={{ display: "grid", gap: 4 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "#14b8a6",
              background: "rgba(20, 184, 166, 0.15)",
              border: "1.5px solid rgba(20, 184, 166, 0.5)",
              borderRadius: 999,
              padding: "2px 10px",
            }}
          >
            {regime.label}
          </span>
          <span style={{ fontSize: 11, color: "var(--faint)" }}>
            Qualitative regime · {diffPct}% diffusion / {100 - diffPct}% buoyancy
          </span>
        </div>
        <p style={{ margin: 0, fontSize: 12, color: "var(--muted)", lineHeight: 1.35 }}>
          {regime.mechanism}
        </p>
      </div>

      <div style={{ display: "grid", gap: 2, borderLeft: "1px solid var(--lab-line)", paddingLeft: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--faint)" }}>
          <span>Thermocouple</span>
          <strong style={{ color: "#f97316", fontVariantNumeric: "tabular-nums" }}>{curTemp} K</strong>
        </div>
        <svg viewBox="0 0 132 30" width="100%" height="26" aria-hidden="true">
          <polyline
            fill="none"
            stroke="#f97316"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={sparklinePoints(traces.temp, 280, 2000)}
          />
        </svg>
      </div>

      <div style={{ display: "grid", gap: 2, borderLeft: "1px solid var(--lab-line)", paddingLeft: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--faint)" }}>
          <span>Radiometer</span>
          <strong style={{ color: "#e11d48", fontVariantNumeric: "tabular-nums" }}>{curFlux} kW/m²</strong>
        </div>
        <svg viewBox="0 0 132 30" width="100%" height="26" aria-hidden="true">
          <polyline
            fill="none"
            stroke="#e11d48"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={sparklinePoints(traces.flux, 0, 26)}
          />
        </svg>
      </div>

      <div style={{ display: "grid", gap: 2, borderLeft: "1px solid var(--lab-line)", paddingLeft: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--faint)" }}>
          <span>Local O₂</span>
          <strong style={{ color: "#14b8a6", fontVariantNumeric: "tabular-nums" }}>{curO2}%</strong>
        </div>
        <svg viewBox="0 0 132 30" width="100%" height="26" aria-hidden="true">
          <polyline
            fill="none"
            stroke="#14b8a6"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={sparklinePoints(traces.o2, 10, 36)}
          />
        </svg>
      </div>
    </section>
  );
}
