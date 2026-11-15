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

const O2_RUNGS = [
  { o2: 15, tag: 'Low' },
  { o2: 17.4, tag: 'B20' },
  { o2: 21, tag: 'ISS' },
  { o2: 28.5, tag: 'EA-Alt' },
  { o2: 34, tag: 'EA-A' },
] as const;

type Props = {
  gravity: GravityRegimeId;
  activeO2: number;
  flow: number;
  pressureKpa: number | null;
  onSelect: (o2: number) => void;
};

export function OxygenLadderThree({
  gravity,
  activeO2,
  flow,
  pressureKpa,
  onSelect,
}: Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState(true);

  const stateRef = useRef({
    gravity,
    activeO2,
    flow,
    pressureKpa: pressureKpa ?? 101.3,
  });

  useEffect(() => {
    stateRef.current = {
      gravity,
      activeO2,
      flow,
      pressureKpa: pressureKpa ?? 101.3,
    };
  }, [gravity, activeO2, flow, pressureKpa]);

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
    const height = Math.max(container.clientHeight, 195);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 1.05, 5.8);
    camera.lookAt(0, 0.2, 0);

    scene.add(new THREE.AmbientLight(0xd9f7f4, 0.72));
    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.1);
    keyLight.position.set(2.5, 4.0, 3.0);
    scene.add(keyLight);

    const rig = new THREE.Group();
    scene.add(rig);

    const grid = new THREE.GridHelper(6.2, 18, 0x14b8a6, 0x0f525e);
    grid.position.y = -0.58;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.28;
    rig.add(grid);

    const glowTex = createSoftGlowTexture();
    const pedGeo = new THREE.CylinderGeometry(0.24, 0.3, 0.18, 28);
    const nozzleGeo = new THREE.CylinderGeometry(0.13, 0.2, 0.08, 28);
    const ringGeo = new THREE.TorusGeometry(0.28, 0.02, 10, 32);
    const discGeo = new THREE.PlaneGeometry(1.15, 1.15);
    const flameGeo = new THREE.SphereGeometry(0.34, 44, 32);

    const cBlueGlow = new THREE.Color(0x38bdf8);
    const cWarmGlow = new THREE.Color(0xf97316);

    const slots = O2_RUNGS.map((rung, idx) => {
      const x = -2.0 + idx * 1.0;
      const group = new THREE.Group();
      group.position.set(x, -0.49, 0);
      rig.add(group);

      const pedMat = new THREE.MeshStandardMaterial({
        color: 0x1a3642,
        metalness: 0.76,
        roughness: 0.26,
      });
      const ped = new THREE.Mesh(pedGeo, pedMat);
      group.add(ped);

      const nozzleMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        metalness: 0.85,
        roughness: 0.22,
      });
      const nozzle = new THREE.Mesh(nozzleGeo, nozzleMat);
      nozzle.position.y = 0.12;
      group.add(nozzle);

      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.2,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.09;
      group.add(ring);

      const discMat = new THREE.MeshBasicMaterial({
        map: glowTex ?? undefined,
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.3,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const disc = new THREE.Mesh(discGeo, discMat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = -0.08;
      group.add(disc);

      const flameAnchor = new THREE.Group();
      flameAnchor.position.y = 0.15;
      group.add(flameAnchor);

      const outerMat = createFlameShaderMaterial(idx * 2.9 + 1.1);
      const outerFlame = new THREE.Mesh(flameGeo, outerMat);
      outerFlame.position.y = 0.34;
      flameAnchor.add(outerFlame);

      const innerMat = createFlameShaderMaterial(idx * 2.9 + 4.2);
      const innerFlame = new THREE.Mesh(flameGeo, innerMat);
      innerFlame.scale.set(0.62, 0.72, 0.62);
      innerFlame.position.y = 0.26;
      flameAnchor.add(innerFlame);

      return { rung, pedMat, nozzleMat, ring, ringMat, discMat, flameAnchor, outerMat, innerMat };
    });

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 195);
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
      const s = stateRef.current;
      const gVal = GRAVITY_REGIMES[s.gravity].g;

      rig.rotation.y = Math.sin(t * 0.34) * 0.09;

      slots.forEach((slot) => {
        const env = computeFlameEnvelope({
          g: gVal,
          o2: slot.rung.o2,
          flow: s.flow,
          pressureKpa: s.pressureKpa,
        });
        const isCurrent = Math.abs(s.activeO2 - slot.rung.o2) < 1;

        slot.flameAnchor.scale.set(
          env.width * 0.88,
          env.width * (0.85 + gVal * 1.15),
          env.width * 0.88,
        );
        slot.flameAnchor.rotation.z = -env.lean * 0.35;

        [slot.outerMat, slot.innerMat].forEach((mat, layerIdx) => {
          mat.uniforms.uTime.value = t;
          mat.uniforms.uGravity.value = gVal;
          mat.uniforms.uBlue.value = layerIdx === 1 ? Math.min(1, env.blue + 0.18) : env.blue;
          mat.uniforms.uBrightness.value = env.brightness;
          mat.uniforms.uLean.value = env.lean;
          mat.uniforms.uActive.value = isCurrent ? 1 : 0.3;
        });

        const warmMix = 1 - env.blue;
        slot.discMat.color.copy(cBlueGlow).lerp(cWarmGlow, warmMix);
        slot.discMat.opacity = (isCurrent ? 0.5 : 0.25) * env.brightness;

        slot.ringMat.opacity = isCurrent ? 0.95 : 0.16;
        slot.ring.scale.setScalar(isCurrent ? 1.06 + Math.sin(t * 3.5) * 0.03 : 0.94);
        slot.pedMat.emissive.setHex(isCurrent ? 0x0f525e : 0x000000);
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      pedGeo.dispose();
      nozzleGeo.dispose();
      ringGeo.dispose();
      discGeo.dispose();
      flameGeo.dispose();
      glowTex?.dispose();
      slots.forEach((s) => {
        s.pedMat.dispose();
        s.nozzleMat.dispose();
        s.ringMat.dispose();
        s.discMat.dispose();
        s.outerMat.dispose();
        s.innerMat.dispose();
      });
      renderer.dispose();
    };
  }, []);

  return (
    <div className="ladder3d-wrap">
      {webglReady ? (
        <div ref={mountRef} className="ladder3d-canvas" aria-hidden="true" />
      ) : null}

      <div className="af-o2-strip" role="group" aria-label="Oxygen enrichment ladder">
        {O2_RUNGS.map((rung) => {
          const isCurrent = Math.abs(activeO2 - rung.o2) < 1;
          return (
            <button
              key={rung.o2}
              type="button"
              className={`af-gravity-cell ${isCurrent ? 'is-active' : ''}`}
              aria-pressed={isCurrent}
              onClick={() => onSelect(rung.o2)}
            >
              <strong className="af-gravity-short">{rung.o2}%</strong>
              <span className="af-gravity-env">{rung.tag}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
