'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  classifyQualitativeRegime,
  computeFlameEnvelope,
} from './flame-physics';
import {
  createFlameShaderMaterial,
  createSoftGlowTexture,
} from './flame-shader';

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
    const height = Math.max(container.clientHeight, 256);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    camera.position.set(0.32, 1.3, 4.75);
    camera.lookAt(0, 0.22, 0);

    scene.add(new THREE.AmbientLight(0xd9f7f4, 0.68));
    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.15);
    keyLight.position.set(3.2, 4.5, 3.6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x2dd4bf, 0.72);
    rimLight.position.set(-3.5, 2.0, -2.5);
    scene.add(rimLight);

    const flameLight = new THREE.PointLight(0x38bdf8, 2.2, 6.5);
    flameLight.position.set(0, 0.35, 0);
    scene.add(flameLight);

    const rig = new THREE.Group();
    scene.add(rig);

    const glowTex = createSoftGlowTexture();

    // 1. Flow-duct cutaway frame
    const ductGeo = new THREE.BoxGeometry(3.8, 2.15, 2.15);
    const ductEdges = new THREE.EdgesGeometry(ductGeo);
    const ductMat = new THREE.LineBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.42,
    });
    const ductWire = new THREE.LineSegments(ductEdges, ductMat);
    ductWire.position.y = 0.25;
    rig.add(ductWire);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b3640,
      transparent: true,
      opacity: 0.12,
      roughness: 0.12,
      metalness: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ductGlass = new THREE.Mesh(ductGeo, glassMat);
    ductGlass.position.y = 0.25;
    rig.add(ductGlass);

    const grid = new THREE.GridHelper(3.6, 12, 0x14b8a6, 0x0f525e);
    grid.position.y = -0.82;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.28;
    rig.add(grid);

    // 2. Stepped metallic burner pedestal & ceramic sample holder
    const pedGeo = new THREE.CylinderGeometry(0.3, 0.42, 0.36, 36);
    const pedMat = new THREE.MeshStandardMaterial({
      color: 0x1a3642,
      metalness: 0.78,
      roughness: 0.24,
    });
    const pedestal = new THREE.Mesh(pedGeo, pedMat);
    pedestal.position.y = -0.64;
    rig.add(pedestal);

    const nozzleGeo = new THREE.CylinderGeometry(0.18, 0.28, 0.14, 36);
    const nozzleMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.86,
      roughness: 0.2,
    });
    const nozzle = new THREE.Mesh(nozzleGeo, nozzleMat);
    nozzle.position.y = -0.4;
    rig.add(nozzle);

    const collarGeo = new THREE.TorusGeometry(0.32, 0.025, 14, 36);
    const collarMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0x7c2d12,
      emissiveIntensity: 0.45,
      metalness: 0.4,
      roughness: 0.3,
    });
    const collar = new THREE.Mesh(collarGeo, collarMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = -0.34;
    rig.add(collar);

    const sampleGeo = new THREE.BoxGeometry(0.28, 0.08, 0.28);
    const sampleMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      roughness: 0.55,
      metalness: 0.08,
    });
    const sample = new THREE.Mesh(sampleGeo, sampleMat);
    sample.position.y = -0.3;
    rig.add(sample);

    // Soft ground light reflection disc
    const discGeo = new THREE.PlaneGeometry(2.1, 2.1);
    const discMat = new THREE.MeshBasicMaterial({
      map: glowTex ?? undefined,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const groundGlow = new THREE.Mesh(discGeo, discMat);
    groundGlow.rotation.x = -Math.PI / 2;
    groundGlow.position.y = -0.81;
    rig.add(groundGlow);

    // 3. Smooth Volumetric GLSL Flame Assembly (outer plume + inner reaction core)
    const flameAnchor = new THREE.Group();
    flameAnchor.position.set(0, -0.26, 0);
    rig.add(flameAnchor);

    const flameGeo = new THREE.SphereGeometry(0.46, 56, 42);
    const outerMat = createFlameShaderMaterial(0.4);
    const outerFlame = new THREE.Mesh(flameGeo, outerMat);
    outerFlame.position.y = 0.44;
    flameAnchor.add(outerFlame);

    const innerMat = createFlameShaderMaterial(2.7);
    const innerFlame = new THREE.Mesh(flameGeo, innerMat);
    innerFlame.scale.set(0.62, 0.72, 0.62);
    innerFlame.position.y = 0.33;
    flameAnchor.add(innerFlame);

    // 4. Opposed Airflow Streamlines (InstancedMesh)
    const flowCount = 48;
    const flowGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.28, 8);
    flowGeo.rotateZ(Math.PI / 2);
    const flowMat = new THREE.MeshBasicMaterial({
      color: 0x5eead4,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const flowMesh = new THREE.InstancedMesh(flowGeo, flowMat, flowCount);
    flowMesh.frustumCulled = false;
    flowMesh.renderOrder = 2;
    rig.add(flowMesh);

    const flowSeeds = Array.from({ length: flowCount }, (_, idx) => ({
      x: -1.7 + (idx / flowCount) * 3.4,
      y: -0.58 + ((idx * 17) % 10) * 0.16,
      z: -0.72 + ((idx * 13) % 9) * 0.18,
      speed: 0.7 + (idx % 5) * 0.18,
    }));

    // 5. Soft Glowing Embers (Points + radial gradient texture)
    const emberCount = 40;
    const emberPos = new Float32Array(emberCount * 3);
    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
    const emberMat = new THREE.PointsMaterial({
      size: 0.09,
      map: glowTex ?? undefined,
      color: 0xfdba74,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const embers = new THREE.Points(emberGeo, emberMat);
    rig.add(embers);

    const dummy = new THREE.Object3D();
    const cBlueGlow = new THREE.Color(0x38bdf8);
    const cWarmGlow = new THREE.Color(0xf97316);

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetRotY = -0.26;
    let targetRotX = 0.14;
    let rotY = -0.26;
    let rotX = 0.14;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      targetRotY += (e.clientX - lastX) * 0.008;
      targetRotX = Math.max(-0.45, Math.min(0.55, targetRotX + (e.clientY - lastY) * 0.006));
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
      const h = Math.max(container.clientHeight, 256);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    let sG = paramsRef.current.g;
    let sW = paramsRef.current.width;
    let sL = paramsRef.current.lean;
    let sB = paramsRef.current.blue;
    let sBr = paramsRef.current.brightness;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const p = paramsRef.current;

      if (!dragging) {
        targetRotY += 0.0022;
      }
      rotY = THREE.MathUtils.lerp(rotY, targetRotY, 0.1);
      rotX = THREE.MathUtils.lerp(rotX, targetRotX, 0.1);
      rig.rotation.y = rotY;
      rig.rotation.x = rotX;

      sG = THREE.MathUtils.lerp(sG, p.g, 0.08);
      sW = THREE.MathUtils.lerp(sW, p.width, 0.08);
      sL = THREE.MathUtils.lerp(sL, p.lean, 0.08);
      sB = THREE.MathUtils.lerp(sB, p.blue, 0.08);
      sBr = THREE.MathUtils.lerp(sBr, p.brightness, 0.08);

      flameAnchor.scale.set(
        sW * 0.96,
        sW * (0.9 + sG * 1.15),
        sW * 0.96,
      );
      flameAnchor.rotation.z = -sL * 0.32;
      flameAnchor.position.x = sL * 0.14;

      outerMat.uniforms.uTime.value = t;
      outerMat.uniforms.uGravity.value = sG;
      outerMat.uniforms.uBlue.value = sB;
      outerMat.uniforms.uBrightness.value = sBr;
      outerMat.uniforms.uLean.value = sL;

      innerMat.uniforms.uTime.value = t;
      innerMat.uniforms.uGravity.value = sG;
      innerMat.uniforms.uBlue.value = Math.min(1, sB + 0.18);
      innerMat.uniforms.uBrightness.value = sBr;
      innerMat.uniforms.uLean.value = sL;

      const warmMix = 1 - sB;
      flameLight.color.copy(cBlueGlow).lerp(cWarmGlow, warmMix);
      flameLight.intensity = 1.4 + sBr * 1.6;
      discMat.color.copy(flameLight.color);
      discMat.opacity = 0.25 + sBr * 0.35;
      emberMat.color.copy(cBlueGlow).lerp(cWarmGlow, warmMix);

      const flowSpeed = 0.18 + (p.flow / 22) * 2.4;
      flowMat.opacity = p.flow < 0.5 ? 0.1 : Math.min(0.8, 0.22 + (p.flow / 22) * 0.58);
      for (let i = 0; i < flowCount; i += 1) {
        const s = flowSeeds[i];
        const xPos = ((s.x + t * flowSpeed * s.speed + 1.8) % 3.6) - 1.8;
        dummy.position.set(xPos, s.y + Math.sin(t * 2 + i) * 0.02, s.z);
        const streakScale = p.flow < 0.5 ? 0.35 : 0.7 + (p.flow / 22) * 1.1;
        dummy.scale.set(streakScale, 1, 1);
        dummy.updateMatrix();
        flowMesh.setMatrixAt(i, dummy.matrix);
      }
      flowMesh.instanceMatrix.needsUpdate = true;

      const posAttr = emberGeo.getAttribute('position') as THREE.BufferAttribute;
      const riseSpeed = 0.18 + p.g * 0.95;
      for (let i = 0; i < emberCount; i += 1) {
        const cycle = (t * riseSpeed * (0.6 + (i % 4) * 0.2) + i * 0.17) % 1.4;
        const spread = p.g < 0.1 ? 0.28 + cycle * 0.35 : 0.18 + (1 - cycle / 1.4) * 0.16;
        const angle = i * 1.9 + t * 0.7;
        posAttr.setXYZ(
          i,
          Math.cos(angle) * spread * p.width + p.lean * cycle * 0.55,
          -0.18 + cycle * (0.48 + p.g * 0.9) * p.stretch,
          Math.sin(angle) * spread * p.width,
        );
      }
      posAttr.needsUpdate = true;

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
      nozzleGeo.dispose();
      nozzleMat.dispose();
      collarGeo.dispose();
      collarMat.dispose();
      sampleGeo.dispose();
      sampleMat.dispose();
      discGeo.dispose();
      discMat.dispose();
      flameGeo.dispose();
      outerMat.dispose();
      innerMat.dispose();
      flowGeo.dispose();
      flowMat.dispose();
      emberGeo.dispose();
      emberMat.dispose();
      glowTex?.dispose();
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
