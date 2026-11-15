'use client';

import { useState } from 'react';

export function Hero3DPod({
  gravity,
  envName,
  o2Pct,
  ppO2Kpa,
  gateStatus,
}: {
  gravity: 'microgravity' | 'lunar';
  envName: string;
  o2Pct: number;
  ppO2Kpa: number;
  gateStatus: 'in' | 'near' | 'out' | 'insufficient';
}) {
  const [tilt, setTilt] = useState({ x: -10, y: 14 });
  const isMicro = gravity === 'microgravity';
  const ringColor =
    gateStatus === 'in'
      ? '#2dd4bf'
      : gateStatus === 'near'
        ? '#f59e0b'
        : '#fb7185';

  return (
    <div
      className="hero3d-pod"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        setTilt({ x: -ny * 26, y: nx * 28 });
      }}
      onMouseLeave={() => setTilt({ x: -10, y: 14 })}
      aria-label={`Interactive 3D orbital combustion gyroscope for ${envName} at ${o2Pct}% oxygen`}
    >
      <div
        className="hero3d-stage"
        style={{
          transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        <div className="hero3d-ring hero3d-ring-outer" style={{ borderColor: ringColor }} />
        <div className="hero3d-ring hero3d-ring-mid" />
        <div className="hero3d-ring hero3d-ring-inner" />
        <div
          className={`hero3d-core ${isMicro ? 'is-micro' : 'is-lunar'}`}
          style={{
            boxShadow: `0 0 28px ${ringColor}, inset 0 0 14px #fef08a`,
          }}
        />
      </div>

      <div className="hero3d-caption">
        <span className="hero3d-tag" style={{ borderColor: ringColor }}>
          3D CIR CHAMBER · {isMicro ? '0 g SPHERE' : '0.17 g DOME'}
        </span>
        <span className="hero3d-meta">
          {envName} · {o2Pct}% O₂ · {ppO2Kpa.toFixed(1)} kPa ppO₂
        </span>
      </div>
    </div>
  );
}
