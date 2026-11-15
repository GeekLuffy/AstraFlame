'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  GRAVITY_REGIMES,
  computeFlameEnvelope,
  type GravityRegimeId,
} from './flame-physics';

type Props = {
  activeGravity: GravityRegimeId;
  o2: number;
  flow: number;
  pressureKpa: number | null;
  onSelect?: (id: GravityRegimeId) => void;
};

const REGIME_KEYS: GravityRegimeId[] = ['microgravity', 'lunar', 'martian', 'earth'];

export function GravityLadderThree({
  activeGravity,
  o2,
  flow,
  pressureKpa,
  onSelect,
}: Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState(true);

  const stateRef = useRef({
    activeGravity,
    o2,
    flow,
    pressureKpa: pressureKpa ?? 101.3,
  });

  useEffect(() => {
    stateRef.current = {
      activeGravity,
      o2,
      flow,
      pressureKpa: pressureKpa ?? 101.3,
    };
  }, [activeGravity, o2, flow, pressureKpa]);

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
    const height = Math.max(container.clientHeight, 185);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 1.05, 5.4);
    camera.lookAt(0, 0.25, 0);

    scene.add(new THREE.AmbientLight(0xd9f7f4, 0.78));
    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.0);
    keyLight.position.set(2.5, 4.0, 3.0);
    scene.add(keyLight);

    const rig = new THREE.Group();
    scene.add(rig);

    const grid = new THREE.GridHelper(5.4, 14, 0x14b8a6, 0x0f525e);
    grid.position.y = -0.58;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.35;
    rig.add(grid);

    const pedGeo = new THREE.CylinderGeometry(0.28, 0.36, 0.24, 24);
    const ringGeo = new THREE.TorusGeometry(0.36, 0.028, 10, 32);
    const coreGeo = new THREE.SphereGeometry(0.18, 24, 18);
    const mantleGeo = new THREE.SphereGeometry(0.3, 24, 18);

    const cBlueCore = new THREE.Color(0xbae6fd);
    const cWarmCore = new THREE.Color(0xfef08a);
    const cBlueMantle = new THREE.Color(0x38bdf8);
    const cOrangeMantle = new THREE.Color(0xf97316);

    const slots = REGIME_KEYS.map((id, idx) => {
      const x = -1.65 + idx * 1.1;
      const group = new THREE.Group();
      group.position.set(x, -0.45, 0);
      rig.add(group);

      const pedMat = new THREE.MeshStandardMaterial({
        color: 0x1a3a47,
        metalness: 0.52,
        roughness: 0.35,
      });
      const ped = new THREE.Mesh(pedGeo, pedMat);
      group.add(ped);

      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.2,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.12;
      group.add(ring);

      const flameAnchor = new THREE.Group();
      flameAnchor.position.y = 0.14;
      group.add(flameAnchor);

      const coreMat = new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.9,
      });
      const core = new THREE.Mesh(coreGeo, coreMat);
      core.position.y = 0.2;
      flameAnchor.add(core);

      const mantleMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.56,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mantle = new THREE.Mesh(mantleGeo, mantleMat);
      mantle.position.y = 0.26;
      flameAnchor.add(mantle);

      return { id, group, pedMat, ring, ringMat, flameAnchor, coreMat, mantleMat };
    });

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 185);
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

      rig.rotation.y = Math.sin(t * 0.45) * 0.12;

      slots.forEach((slot, idx) => {
        const reg = GRAVITY_REGIMES[slot.id];
        const env = computeFlameEnvelope({
          g: reg.g,
          o2: s.o2,
          flow: s.flow,
          pressureKpa: s.pressureKpa,
        });
        const isCurrent = slot.id === s.activeGravity;
        const pulse = 1 + Math.sin(t * 4.8 + idx * 1.1) * (0.03 + reg.g * 0.04);

        slot.flameAnchor.scale.set(
          env.width * pulse,
          env.width * env.stretch * (1 + Math.cos(t * 3.9 + idx) * 0.03),
          env.width * pulse,
        );
        slot.flameAnchor.rotation.z = -env.lean * 0.48;

        const warmMix = 1 - env.blue;
        slot.coreMat.color.copy(cBlueCore).lerp(cWarmCore, warmMix);
        slot.mantleMat.color.copy(cBlueMantle).lerp(cOrangeMantle, warmMix);
        slot.mantleMat.opacity = (isCurrent ? 0.55 : 0.36) + env.brightness * 0.28;

        slot.ringMat.opacity = isCurrent ? 0.92 : 0.18;
        slot.ring.scale.setScalar(isCurrent ? 1.08 + Math.sin(t * 4) * 0.04 : 0.94);
        slot.pedMat.emissive.setHex(isCurrent ? 0x0f525e : 0x000000);
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      pedGeo.dispose();
      ringGeo.dispose();
      coreGeo.dispose();
      mantleGeo.dispose();
      slots.forEach((s) => {
        s.pedMat.dispose();
        s.ringMat.dispose();
        s.coreMat.dispose();
        s.mantleMat.dispose();
      });
      renderer.dispose();
    };
  }, []);

  return (
    <div className="ladder3d-wrap">
      {webglReady ? (
        <div ref={mountRef} className="ladder3d-canvas" aria-hidden="true" />
      ) : null}

      <div className="af-gravity-strip" role="group" aria-label="Gravity morphology ladder">
        {REGIME_KEYS.map((id) => {
          const reg = GRAVITY_REGIMES[id];
          const isCurrent = id === activeGravity;
          return (
            <button
              key={id}
              type="button"
              className={`af-gravity-cell ${isCurrent ? 'is-active' : ''}`}
              aria-pressed={isCurrent}
              onClick={() => onSelect?.(id)}
            >
              <strong className="af-gravity-short">{reg.short}</strong>
              <span className="af-gravity-env">{reg.environment}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
