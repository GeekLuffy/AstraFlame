'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  classifyQualitativeRegime,
  computeFlameEnvelope,
} from './flame-physics';

type Props = {
  g: number;
  o2: number;
  flow: number;
  pressureKpa: number | null;
};

type LiveParams = {
  g: number;
  o2: number;
  flow: number;
  pressureKpa: number;
  width: number;
  stretch: number;
  lean: number;
  blue: number;
  brightness: number;
};

export function FlameMorphologyThree({ g, o2, flow, pressureKpa }: Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState(true);

  const env = useMemo(
    () => computeFlameEnvelope({ g, o2, flow, pressureKpa }),
    [g, o2, flow, pressureKpa],
  );
  const regime = useMemo(
    () => classifyQualitativeRegime({ g, o2, flow, pressureKpa }),
    [g, o2, flow, pressureKpa],
  );

  const paramsRef = useRef<LiveParams>({
    g,
    o2,
    flow,
    pressureKpa: pressureKpa ?? 101.3,
    width: env.width,
    stretch: env.stretch,
    lean: env.lean,
    blue: env.blue,
    brightness: env.brightness,
  });

  useEffect(() => {
    paramsRef.current = {
      g,
      o2,
      flow,
      pressureKpa: pressureKpa ?? 101.3,
      width: env.width,
      stretch: env.stretch,
      lean: env.lean,
      blue: env.blue,
      brightness: env.brightness,
    };
  }, [g, o2, flow, pressureKpa, env]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglReady(false);
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 250);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0.35, 1.35, 4.9);
    camera.lookAt(0, 0.25, 0);

    // Lighting
    const ambient = new THREE.AmbientLight(0xd9f7f4, 0.72);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.05);
    keyLight.position.set(3.2, 4.5, 3.6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x2dd4bf, 0.7);
    rimLight.position.set(-3.5, 2.0, -2.5);
    scene.add(rimLight);

    const flameLight = new THREE.PointLight(0x38bdf8, 1.9, 6.5);
    flameLight.position.set(0, 0.35, 0);
    scene.add(flameLight);

    const rig = new THREE.Group();
    scene.add(rig);

    // 1. Flow-duct cutaway frame
    const ductGeo = new THREE.BoxGeometry(3.8, 2.15, 2.15);
    const ductEdges = new THREE.EdgesGeometry(ductGeo);
    const ductMat = new THREE.LineBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.48,
    });
    const ductWire = new THREE.LineSegments(ductEdges, ductMat);
    ductWire.position.y = 0.25;
    rig.add(ductWire);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b3640,
      transparent: true,
      opacity: 0.14,
      roughness: 0.15,
      metalness: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ductGlass = new THREE.Mesh(ductGeo, glassMat);
    ductGlass.position.y = 0.25;
    rig.add(ductGlass);

    // Subtle floor telemetry grid
    const grid = new THREE.GridHelper(3.6, 12, 0x14b8a6, 0x0f525e);
    grid.position.y = -0.82;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.36;
    rig.add(grid);

    // 2. Burner pedestal & solid fuel sample coupon
    const pedGeo = new THREE.CylinderGeometry(0.32, 0.44, 0.46, 28);
    const pedMat = new THREE.MeshStandardMaterial({
      color: 0x1e3a46,
      metalness: 0.58,
      roughness: 0.32,
    });
    const pedestal = new THREE.Mesh(pedGeo, pedMat);
    pedestal.position.y = -0.59;
    rig.add(pedestal);

    const collarGeo = new THREE.TorusGeometry(0.34, 0.032, 12, 32);
    const collarMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0x7c2d12,
      emissiveIntensity: 0.45,
      metalness: 0.35,
      roughness: 0.35,
    });
    const collar = new THREE.Mesh(collarGeo, collarMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = -0.35;
    rig.add(collar);

    const sampleGeo = new THREE.BoxGeometry(0.34, 0.12, 0.34);
    const sampleMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      roughness: 0.6,
      metalness: 0.1,
    });
    const sample = new THREE.Mesh(sampleGeo, sampleMat);
    sample.position.y = -0.3;
    rig.add(sample);

    // 3. Multi-layered 3D Flame Assembly
    const flameAnchor = new THREE.Group();
    flameAnchor.position.set(0, -0.22, 0);
    rig.add(flameAnchor);

    const coreGeo = new THREE.SphereGeometry(0.26, 32, 24);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.92,
    });
    const flameCore = new THREE.Mesh(coreGeo, coreMat);
    flameCore.position.y = 0.28;
    flameAnchor.add(flameCore);

    const mantleGeo = new THREE.SphereGeometry(0.42, 32, 24);
    const mantleMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const flameMantle = new THREE.Mesh(mantleGeo, mantleMat);
    flameMantle.position.y = 0.36;
    flameAnchor.add(flameMantle);

    const haloGeo = new THREE.SphereGeometry(0.64, 28, 20);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x14b8a6,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const flameHalo = new THREE.Mesh(haloGeo, haloMat);
    flameHalo.position.y = 0.42;
    flameAnchor.add(flameHalo);

    // 4. Opposed Airflow Streamlines (InstancedMesh)
    const flowCount = 48;
    const flowGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.24, 6);
    flowGeo.rotateZ(Math.PI / 2);
    const flowMat = new THREE.MeshBasicMaterial({
      color: 0x5eead4,
      transparent: true,
      opacity: 0.72,
    });
    const flowMesh = new THREE.InstancedMesh(flowGeo, flowMat, flowCount);
    rig.add(flowMesh);

    const flowSeeds = Array.from({ length: flowCount }, (_, idx) => ({
      x: -1.7 + (idx / flowCount) * 3.4,
      y: -0.58 + ((idx * 17) % 10) * 0.16,
      z: -0.72 + ((idx * 13) % 9) * 0.18,
      speed: 0.7 + (idx % 5) * 0.18,
    }));

    // 5. Buoyancy Embers / Convection Plume Particles (InstancedMesh)
    const emberCount = 32;
    const emberGeo = new THREE.SphereGeometry(0.028, 8, 8);
    const emberMat = new THREE.MeshBasicMaterial({
      color: 0xfb923c,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const emberMesh = new THREE.InstancedMesh(emberGeo, emberMat, emberCount);
    rig.add(emberMesh);

    const emberSeeds = Array.from({ length: emberCount }, (_, idx) => ({
      angle: (idx / emberCount) * Math.PI * 2,
      radius: 0.12 + (idx % 6) * 0.055,
      phase: (idx / emberCount) * 1.4,
      drift: 0.65 + (idx % 4) * 0.22,
    }));

    const dummy = new THREE.Object3D();
    const cBlueCore = new THREE.Color(0xbae6fd);
    const cWarmCore = new THREE.Color(0xfef08a);
    const cBlueMantle = new THREE.Color(0x38bdf8);
    const cOrangeMantle = new THREE.Color(0xf97316);
    const cTealHalo = new THREE.Color(0x14b8a6);
    const cAmberHalo = new THREE.Color(0xfb923c);

    // Pointer drag-to-orbit
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let rotY = -0.28;
    let rotX = 0.14;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      rotY += (e.clientX - lastX) * 0.008;
      rotX = Math.max(-0.45, Math.min(0.55, rotX + (e.clientY - lastY) * 0.006));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerUp = () => {
      dragging = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 250);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const p = paramsRef.current;

      if (!dragging) {
        rotY += 0.0028;
      }
      rig.rotation.y = rotY;
      rig.rotation.x = rotX;

      // Flame geometry & color interpolation
      const pulse = 1 + Math.sin(t * 5.2) * (0.03 + p.g * 0.04 + (p.flow / 22) * 0.03);
      const sx = p.width * pulse;
      const sy = p.width * p.stretch * (1 + Math.cos(t * 4.1) * 0.035);
      const sz = p.width * pulse;

      flameAnchor.scale.set(sx, sy, sz);
      flameAnchor.rotation.z = -p.lean * 0.55;
      flameAnchor.position.x = p.lean * 0.22;

      const warmMix = 1 - p.blue;
      coreMat.color.copy(cBlueCore).lerp(cWarmCore, warmMix);
      coreMat.opacity = 0.68 + p.brightness * 0.28;

      mantleMat.color.copy(cBlueMantle).lerp(cOrangeMantle, warmMix);
      mantleMat.opacity = 0.35 + p.brightness * 0.45;

      haloMat.color.copy(cTealHalo).lerp(cAmberHalo, warmMix * 0.85);
      haloMat.opacity = 0.14 + p.brightness * 0.2;

      flameLight.color.copy(mantleMat.color);
      flameLight.intensity = 1.2 + p.brightness * 1.6;

      // Update opposed airflow streamlines
      const flowSpeed = 0.18 + (p.flow / 22) * 2.4;
      flowMat.opacity = p.flow < 0.5 ? 0.12 : Math.min(0.85, 0.25 + (p.flow / 22) * 0.6);
      for (let i = 0; i < flowCount; i += 1) {
        const s = flowSeeds[i];
        const xPos = ((s.x + t * flowSpeed * s.speed + 1.8) % 3.6) - 1.8;
        dummy.position.set(xPos, s.y + Math.sin(t * 2 + i) * 0.025, s.z);
        const streakScale = p.flow < 0.5 ? 0.35 : 0.7 + (p.flow / 22) * 1.1;
        dummy.scale.set(streakScale, 1, 1);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        flowMesh.setMatrixAt(i, dummy.matrix);
      }
      flowMesh.instanceMatrix.needsUpdate = true;

      // Update buoyancy / diffusion embers
      const riseSpeed = 0.15 + p.g * 1.1;
      emberMat.color.copy(cBlueMantle).lerp(cOrangeMantle, warmMix);
      emberMat.opacity = 0.35 + p.brightness * 0.45;
      for (let i = 0; i < emberCount; i += 1) {
        const e = emberSeeds[i];
        const cycle = (t * riseSpeed * e.drift + e.phase) % 1.4;
        const spread = p.g < 0.1 ? 0.35 + cycle * 0.45 : 0.22 + (1 - cycle / 1.4) * 0.18;
        const x =
          Math.cos(e.angle + t * 0.7) * e.radius * spread * p.width +
          p.lean * cycle * 0.55;
        const y = -0.15 + cycle * (0.45 + p.g * 0.95) * p.stretch;
        const z = Math.sin(e.angle + t * 0.7) * e.radius * spread * p.width;
        const sc = Math.max(0.1, (1 - cycle / 1.4) * (0.65 + p.brightness * 0.55));
        dummy.position.set(x, y, z);
        dummy.scale.set(sc, sc, sc);
        dummy.updateMatrix();
        emberMesh.setMatrixAt(i, dummy.matrix);
      }
      emberMesh.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      ductGeo.dispose();
      ductEdges.dispose();
      ductMat.dispose();
      glassMat.dispose();
      pedGeo.dispose();
      pedMat.dispose();
      collarGeo.dispose();
      collarMat.dispose();
      sampleGeo.dispose();
      sampleMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      mantleGeo.dispose();
      mantleMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      flowGeo.dispose();
      flowMat.dispose();
      emberGeo.dispose();
      emberMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="flame3d-wrap" aria-label={`3D flame morphology: ${regime.label}`}>
      <div className="flame3d-hud">
        <div className="flame3d-hud-left">
          <span className="flame3d-title">3D WEBGL FLAME &amp; AIRFLOW TUNNEL</span>
          <span className="flame3d-regime">{regime.label}</span>
        </div>
        <div className="flame3d-hud-right">
          <span className="flame3d-chip">
            {g.toFixed(2)} g · {o2.toFixed(1)}% O₂ · {flow} cm/s
          </span>
          <span className="flame3d-hint">Drag to orbit</span>
        </div>
      </div>

      {webglReady ? (
        <div ref={mountRef} className="flame3d-canvas" />
      ) : (
        <div className="flame3d-fallback">
          <b>{regime.label}</b>
          <span>
            {g.toFixed(2)} g · {o2.toFixed(1)}% O₂ · {flow} cm/s ·{' '}
            {env.ppO2Kpa.toFixed(1)} kPa ppO₂
          </span>
        </div>
      )}

      <p className="flame3d-summary">{regime.summary}</p>
    </div>
  );
}
