'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

type Props = {
  envName: string;
  o2Pct: number;
  kpa: number;
  flowCmS: number;
  gravity: 'microgravity' | 'lunar';
  gateStatus: 'in' | 'near' | 'out' | 'insufficient';
  material: string;
};

/**
 * Interactive Three.js WebGL 3D Combustion Glovebox (using /threejs-geometry primitives):
 * - Wireframe + glass MSG flow chamber, burner pedestal, fuel rod
 * - Dynamic 3D flame core + blue chemiluminescent outer shell (0g sphere vs 0.17g dome)
 * - Optional Objective 1 CV Bounding Box (EdgesGeometry) & drag-to-orbit camera
 */
export function GloveboxThreeCanvas({
  envName,
  o2Pct,
  kpa,
  flowCmS,
  gravity,
  gateStatus,
  material,
}: Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [cvOverlay, setCvOverlay] = useState(true);
  const [webglOk, setWebglOk] = useState(true);

  const stateRef = useRef({ o2Pct, gravity, gateStatus, cvOverlay, flowCmS });
  stateRef.current = { o2Pct, gravity, gateStatus, cvOverlay, flowCmS };

  const ppO2 = ((o2Pct / 100) * kpa).toFixed(1);
  const isMicro = gravity === 'microgravity';
  const accentHex =
    gateStatus === 'in'
      ? '#14b8a6'
      : gateStatus === 'near'
        ? '#f97316'
        : gateStatus === 'insufficient'
          ? '#94a3b8'
          : '#e11d48';

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setWebglOk(false);
      return;
    }

    const width = container.clientWidth || 440;
    const height = 250;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.7, 5.2);

    // Lighting
    scene.add(new THREE.AmbientLight(0xd9f3f0, 0.85));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.1);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);
    const flameLight = new THREE.PointLight(0xf97316, 2.2, 8);
    flameLight.position.set(0, 0.25, 0);
    scene.add(flameLight);

    // Rig group for drag-to-orbit
    const rig = new THREE.Group();
    scene.add(rig);

    // 1. MSG Glovebox Duct (BoxGeometry + EdgesGeometry)
    const boxGeo = new THREE.BoxGeometry(3.4, 2.0, 2.0);
    const boxEdges = new THREE.EdgesGeometry(boxGeo);
    const ductWire = new THREE.LineSegments(
      boxEdges,
      new THREE.LineBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.75 })
    );
    rig.add(ductWire);

    const ductGlass = new THREE.Mesh(
      boxGeo,
      new THREE.MeshPhysicalMaterial({
        color: 0x0f4c5c,
        transparent: true,
        opacity: 0.14,
        roughness: 0.2,
      })
    );
    rig.add(ductGlass);

    // 2. Sample Pedestal & Fuel Holder (CylinderGeometry)
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.52, 0.28, 24),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.4 })
    );
    pedestal.position.y = -0.82;
    rig.add(pedestal);

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.55, 16),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7, roughness: 0.25 })
    );
    stem.position.y = -0.45;
    rig.add(stem);

    // 3. 3D Flame Core + Chemiluminescent Outer Shell (SphereGeometry)
    const coreGeo = new THREE.SphereGeometry(0.28, 32, 24);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const flameCore = new THREE.Mesh(coreGeo, coreMat);
    flameCore.position.y = 0.08;
    rig.add(flameCore);

    const outerGeo = new THREE.SphereGeometry(0.52, 32, 24);
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.48,
      wireframe: false,
    });
    const flameOuter = new THREE.Mesh(outerGeo, outerMat);
    flameOuter.position.y = 0.08;
    rig.add(flameOuter);

    // 4. Objective 1 CV Bounding Box (EdgesGeometry)
    const cvBoxGeo = new THREE.BoxGeometry(1.22, 1.22, 1.22);
    const cvWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(cvBoxGeo),
      new THREE.LineBasicMaterial({ color: 0x10b981 })
    );
    cvWire.position.y = 0.08;
    rig.add(cvWire);

    // 5. Airflow Particle Streamers (InstancedMesh spheres)
    const particleCount = 18;
    const pGeo = new THREE.SphereGeometry(0.038, 10, 10);
    const pMat = new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.85 });
    const particles = new THREE.InstancedMesh(pGeo, pMat, particleCount);
    const dummy = new THREE.Object3D();
    const offsets = Array.from({ length: particleCount }, (_, i) => ({
      phase: (i / particleCount) * Math.PI * 2,
      y: ((i % 5) - 2) * 0.28,
      z: ((i % 3) - 1) * 0.35,
    }));
    rig.add(particles);

    // Drag-to-orbit pointer state
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let rotY = -0.38;
    let rotX = 0.24;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      rotY += (e.clientX - lastX) * 0.01;
      rotX = Math.max(-0.7, Math.min(0.7, rotX + (e.clientY - lastY) * 0.01));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
    };

    const dom = renderer.domElement;
    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 440;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const s = stateRef.current;

      if (!dragging) {
        rotY += 0.004;
      }
      rig.rotation.y = rotY;
      rig.rotation.x = rotX;

      const scaleBase = Math.min(1.3, Math.max(0.78, s.o2Pct / 22));
      const pulse = 1 + Math.sin(t * 3.2) * 0.05;
      if (s.gravity === 'microgravity') {
        flameOuter.scale.set(scaleBase * pulse, scaleBase * pulse, scaleBase * pulse);
        flameCore.scale.set(scaleBase * pulse, scaleBase * pulse, scaleBase * pulse);
        outerMat.color.setHex(0x38bdf8);
        flameLight.color.setHex(0x38bdf8);
      } else {
        flameOuter.scale.set(scaleBase * 1.15, scaleBase * 0.72 * pulse, scaleBase * 1.15);
        flameCore.scale.set(scaleBase * 1.05, scaleBase * 0.78 * pulse, scaleBase * 1.05);
        outerMat.color.setHex(0xf97316);
        flameLight.color.setHex(0xf97316);
      }

      cvWire.visible = s.cvOverlay;
      cvWire.scale.setScalar(scaleBase);

      const speed = 0.5 + s.flowCmS * 0.06;
      for (let i = 0; i < particleCount; i++) {
        const o = offsets[i]!;
        const x = (((t * speed + o.phase) % 3.2) - 1.6);
        dummy.position.set(x, o.y + Math.sin(t * 2 + o.phase) * 0.04, o.z);
        dummy.updateMatrix();
        particles.setMatrixAt(i, dummy.matrix);
      }
      particles.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      boxGeo.dispose();
      boxEdges.dispose();
      coreGeo.dispose();
      outerGeo.dispose();
      cvBoxGeo.dispose();
      pGeo.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="chamber3d-card">
      <div className="chamber3d-head">
        <span className="eyebrow" style={{ margin: 0 }}>
          3D WEBGL GLOVEBOX · {material.toUpperCase()}
        </span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className={`mc-toggle ${cvOverlay ? 'is-active' : ''}`}
            aria-pressed={cvOverlay}
            onClick={() => setCvOverlay((v) => !v)}
            style={{ padding: '4px 10px', fontSize: '0.72rem' }}
          >
            {cvOverlay ? 'CV Box: ON' : 'CV Box: OFF'}
          </button>
          <span
            className="chamber3d-pill"
            style={{ borderColor: accentHex, color: '#0f172a', background: '#fffaf3' }}
          >
            {envName} · {isMicro ? '0 g Sphere' : '0.17 g Dome'}
          </span>
        </div>
      </div>

      <div className="chamber3d-webgl-wrap">
        {webglOk ? (
          <div ref={mountRef} className="chamber3d-webgl-canvas" aria-label="Interactive Three.js 3D Combustion Glovebox" />
        ) : (
          <div className="chamber3d-fallback">
            3D WebGL Glovebox ({envName} · {o2Pct}% O₂ · {ppO2} kPa ppO₂)
          </div>
        )}
        <div className="chamber3d-hud">
          <span>Drag to rotate 3D chamber</span>
          <span>
            {o2Pct}% O₂ · {kpa} kPa · ppO₂ {ppO2} kPa · {flowCmS} cm/s
          </span>
        </div>
      </div>
    </div>
  );
}
