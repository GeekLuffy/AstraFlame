'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  GRAVITY_REGIMES,
  computeFlameEnvelope,
  type GravityRegimeId,
} from './flame-physics';
import {
  createFlameShaderMaterial,
  createSoftGlowTexture,
} from './flame-shader';
import { loadModel } from '../model-loader';

export type CompareScenarioViz = {
  gravity: GravityRegimeId;
  material: 'SIBAL fabric' | 'PMMA';
  o2: number;
  flow: number;
  pressureKpa: number | null;
};

type Props = {
  a: CompareScenarioViz;
  b: CompareScenarioViz;
  diffCount: number;
  diffSummary: string;
};

export function CompareDualThree({ a, b, diffCount, diffSummary }: Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState(true);

  const stateRef = useRef({ a, b });
  useEffect(() => {
    stateRef.current = { a, b };
  }, [a, b]);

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

    const width = Math.max(container.clientWidth, 420);
    const height = Math.max(container.clientHeight, 290);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 1.35, 6.2);
    camera.lookAt(0, 0.28, 0);

    scene.add(new THREE.AmbientLight(0xd9f7f4, 0.72));
    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.15);
    keyLight.position.set(3.0, 4.5, 3.5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x2dd4bf, 0.7);
    rimLight.position.set(-3.5, 2.5, -2.5);
    scene.add(rimLight);

    const rig = new THREE.Group();
    scene.add(rig);

    const glowTex = createSoftGlowTexture();

    // Shared test-deck grid & chamber frame
    const chamberGeo = new THREE.BoxGeometry(5.6, 2.35, 2.2);
    const chamberEdges = new THREE.EdgesGeometry(chamberGeo);
    const chamberWireMat = new THREE.LineBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.38,
    });
    const chamberWire = new THREE.LineSegments(chamberEdges, chamberWireMat);
    chamberWire.position.y = 0.35;
    rig.add(chamberWire);

    // Center fair-test divider plane
    const divGeo = new THREE.PlaneGeometry(0.02, 2.2);
    const divMat = new THREE.MeshBasicMaterial({
      color: 0x5eead4,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    const divider = new THREE.Mesh(divGeo, divMat);
    divider.position.set(0, 0.35, 0);
    rig.add(divider);

    const grid = new THREE.GridHelper(5.4, 18, 0x14b8a6, 0x0f525e);
    grid.position.y = -0.82;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.28;
    rig.add(grid);

    const pedGeo = new THREE.CylinderGeometry(0.32, 0.42, 0.32, 32);
    const nozzleGeo = new THREE.CylinderGeometry(0.18, 0.26, 0.12, 32);
    const ringGeo = new THREE.TorusGeometry(0.35, 0.026, 12, 36);
    const discGeo = new THREE.PlaneGeometry(1.9, 1.9);
    const flameGeo = new THREE.SphereGeometry(0.42, 52, 38);

    const cBlueGlow = new THREE.Color(0x38bdf8);
    const cWarmGlow = new THREE.Color(0xf97316);

    const buildBay = (xPos: number, accentHex: number, seed: number) => {
      const group = new THREE.Group();
      group.position.set(xPos, -0.66, 0);
      rig.add(group);

      const pedMat = new THREE.MeshStandardMaterial({
        color: 0x1a3642,
        metalness: 0.78,
        roughness: 0.24,
      });
      const ped = new THREE.Mesh(pedGeo, pedMat);
      group.add(ped);

      const nozzleMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        metalness: 0.86,
        roughness: 0.2,
      });
      const nozzle = new THREE.Mesh(nozzleGeo, nozzleMat);
      nozzle.position.y = 0.21;
      group.add(nozzle);

      const ringMat = new THREE.MeshBasicMaterial({
        color: accentHex,
        transparent: true,
        opacity: 0.85,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.16;
      group.add(ring);

      const discMat = new THREE.MeshBasicMaterial({
        map: glowTex ?? undefined,
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const disc = new THREE.Mesh(discGeo, discMat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = -0.15;
      group.add(disc);

      const flameAnchor = new THREE.Group();
      flameAnchor.position.y = 0.26;
      group.add(flameAnchor);

      const outerMat = createFlameShaderMaterial(seed);
      const outerFlame = new THREE.Mesh(flameGeo, outerMat);
      outerFlame.position.y = 0.4;
      flameAnchor.add(outerFlame);

      const innerMat = createFlameShaderMaterial(seed + 2.3);
      const innerFlame = new THREE.Mesh(flameGeo, innerMat);
      innerFlame.scale.set(0.62, 0.72, 0.62);
      innerFlame.position.y = 0.3;
      flameAnchor.add(innerFlame);

      return { pedMat, nozzleMat, ringMat, discMat, flameAnchor, outerMat, innerMat };
    };

    const bayA = buildBay(-1.45, 0x14b8a6, 0.5);
    const bayB = buildBay(1.45, 0xf97316, 4.1);

    let alive = true;
    const attachCadBay = (url: string, xPos: number, targetWidth: number) => {
      void loadModel(url).then((model) => {
        if (!alive || !model) return;
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const s = targetWidth / Math.max(size.x, 0.001);
        model.scale.setScalar(s);
        model.position.set(xPos - center.x * s, -0.58 - box.min.y * s, -center.z * s);
        rig.add(model);
      });
    };
    attachCadBay('/cad/bass2-duct.glb', -1.45, 2.15);
    attachCadBay('/cad/saffire-duct.glb', 1.45, 2.25);

    // Airflow streamlines for left (A) and right (B) bays
    const flowCount = 44;
    const flowGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.24, 6);
    flowGeo.rotateZ(Math.PI / 2);
    const flowMat = new THREE.MeshBasicMaterial({
      color: 0x5eead4,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const flowMesh = new THREE.InstancedMesh(flowGeo, flowMat, flowCount);
    flowMesh.frustumCulled = false;
    flowMesh.renderOrder = 2;
    rig.add(flowMesh);

    const dummy = new THREE.Object3D();

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetRotY = 0;
    let targetRotX = 0.1;
    let rotY = 0;
    let rotX = 0.1;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      targetRotY += (e.clientX - lastX) * 0.008;
      targetRotX = Math.max(-0.4, Math.min(0.45, targetRotX + (e.clientY - lastY) * 0.006));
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
      const w = Math.max(container.clientWidth, 420);
      const h = Math.max(container.clientHeight, 290);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const updateBay = (
      bay: ReturnType<typeof buildBay>,
      s: CompareScenarioViz,
      t: number,
    ) => {
      const g = GRAVITY_REGIMES[s.gravity].g;
      const env = computeFlameEnvelope({
        g,
        o2: s.o2,
        flow: s.flow,
        pressureKpa: s.pressureKpa,
      });

      bay.flameAnchor.scale.set(
        env.width * 0.94,
        env.width * (0.88 + g * 1.18),
        env.width * 0.94,
      );
      bay.flameAnchor.rotation.z = -env.lean * 0.34;
      bay.flameAnchor.position.x = env.lean * 0.14;

      bay.outerMat.uniforms.uTime.value = t;
      bay.outerMat.uniforms.uGravity.value = g;
      bay.outerMat.uniforms.uBlue.value = env.blue;
      bay.outerMat.uniforms.uBrightness.value = env.brightness;
      bay.outerMat.uniforms.uLean.value = env.lean;

      bay.innerMat.uniforms.uTime.value = t;
      bay.innerMat.uniforms.uGravity.value = g;
      bay.innerMat.uniforms.uBlue.value = Math.min(1, env.blue + 0.18);
      bay.innerMat.uniforms.uBrightness.value = env.brightness;
      bay.innerMat.uniforms.uLean.value = env.lean;

      const warmMix = 1 - env.blue;
      bay.discMat.color.copy(cBlueGlow).lerp(cWarmGlow, warmMix);
      bay.discMat.opacity = 0.24 + env.brightness * 0.34;
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const { a: sa, b: sb } = stateRef.current;

      if (!dragging) {
        targetRotY = Math.sin(t * 0.32) * 0.14;
      }
      rotY = THREE.MathUtils.lerp(rotY, targetRotY, 0.1);
      rotX = THREE.MathUtils.lerp(rotX, targetRotX, 0.1);
      rig.rotation.y = rotY;
      rig.rotation.x = rotX;

      updateBay(bayA, sa, t);
      updateBay(bayB, sb, t);

      for (let i = 0; i < flowCount; i += 1) {
        const isA = i < flowCount / 2;
        const s = isA ? sa : sb;
        const speed = 0.15 + (s.flow / 22) * 2.2;
        const localIdx = isA ? i : i - flowCount / 2;
        const xOffset = ((localIdx * 0.23 + t * speed) % 2.3) - 1.15;
        const baseCenter = isA ? -1.45 : 1.45;
        dummy.position.set(
          baseCenter + xOffset,
          -0.45 + ((localIdx * 7) % 8) * 0.19,
          -0.65 + ((localIdx * 5) % 7) * 0.22,
        );
        const streak = s.flow < 0.5 ? 0.25 : 0.65 + (s.flow / 22) * 1.0;
        dummy.scale.set(streak, 1, 1);
        dummy.updateMatrix();
        flowMesh.setMatrixAt(i, dummy.matrix);
      }
      flowMesh.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      chamberGeo.dispose();
      chamberEdges.dispose();
      chamberWireMat.dispose();
      divGeo.dispose();
      divMat.dispose();
      pedGeo.dispose();
      nozzleGeo.dispose();
      ringGeo.dispose();
      discGeo.dispose();
      flameGeo.dispose();
      flowGeo.dispose();
      flowMat.dispose();
      glowTex?.dispose();
      [bayA, bayB].forEach((bay) => {
        bay.pedMat.dispose();
        bay.nozzleMat.dispose();
        bay.ringMat.dispose();
        bay.discMat.dispose();
        bay.outerMat.dispose();
        bay.innerMat.dispose();
      });
      renderer.dispose();
    };
  }, []);

  const badgeTone =
    diffCount === 1 ? 'controlled' : diffCount === 0 ? 'identical' : 'confounded';

  return (
    <div className="compare3d-wrap">
      <div className="compare3d-hud">
        <div className="compare3d-bay-tag is-a">
          <span>SCENARIO A</span>
          <b>
            {GRAVITY_REGIMES[a.gravity].short} · {a.o2.toFixed(1)}% O₂ · {a.flow} cm/s
          </b>
        </div>

        <div className={`compare3d-verdict is-${badgeTone}`}>
          {diffSummary}
        </div>

        <div className="compare3d-bay-tag is-b">
          <span>SCENARIO B</span>
          <b>
            {GRAVITY_REGIMES[b.gravity].short} · {b.o2.toFixed(1)}% O₂ · {b.flow} cm/s
          </b>
        </div>
      </div>

      {webglReady ? (
        <div ref={mountRef} className="compare3d-canvas" />
      ) : (
        <div className="flame3d-fallback">
          <b>3D Dual-Flame Fair-Test Chamber</b>
          <span>{diffSummary}</span>
        </div>
      )}
    </div>
  );
}
