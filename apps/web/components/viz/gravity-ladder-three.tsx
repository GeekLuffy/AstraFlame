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
    const height = Math.max(container.clientHeight, 195);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 1.08, 5.35);
    camera.lookAt(0, 0.24, 0);

    scene.add(new THREE.AmbientLight(0xd9f7f4, 0.72));
    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.15);
    keyLight.position.set(2.5, 4.2, 3.2);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x2dd4bf, 0.65);
    rimLight.position.set(-3.0, 2.0, -2.5);
    scene.add(rimLight);

    const rig = new THREE.Group();
    scene.add(rig);

    const grid = new THREE.GridHelper(5.6, 16, 0x14b8a6, 0x0f525e);
    grid.position.y = -0.58;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.28;
    rig.add(grid);

    const glowTex = createSoftGlowTexture();
    const pedBaseGeo = new THREE.CylinderGeometry(0.26, 0.34, 0.18, 32);
    const pedNozzleGeo = new THREE.CylinderGeometry(0.14, 0.22, 0.08, 32);
    const ringGeo = new THREE.TorusGeometry(0.32, 0.022, 12, 36);
    const flameGeo = new THREE.SphereGeometry(0.38, 48, 36);
    const haloDiscGeo = new THREE.PlaneGeometry(1.3, 1.3);

    const cBlueGlow = new THREE.Color(0x38bdf8);
    const cWarmGlow = new THREE.Color(0xf97316);

    const slots = REGIME_KEYS.map((id, idx) => {
      const x = -1.65 + idx * 1.1;
      const group = new THREE.Group();
      group.position.set(x, -0.49, 0);
      rig.add(group);

      const pedMat = new THREE.MeshStandardMaterial({
        color: 0x1a3642,
        metalness: 0.76,
        roughness: 0.26,
      });
      const pedBase = new THREE.Mesh(pedBaseGeo, pedMat);
      group.add(pedBase);

      const nozzleMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        metalness: 0.85,
        roughness: 0.22,
      });
      const nozzle = new THREE.Mesh(pedNozzleGeo, nozzleMat);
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

      // Soft ground light reflection disc
      const discMat = new THREE.MeshBasicMaterial({
        map: glowTex ?? undefined,
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const disc = new THREE.Mesh(haloDiscGeo, discMat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = -0.08;
      group.add(disc);

      const flameAnchor = new THREE.Group();
      flameAnchor.position.y = 0.15;
      group.add(flameAnchor);

      const outerMat = createFlameShaderMaterial(idx * 3.7);
      const outerFlame = new THREE.Mesh(flameGeo, outerMat);
      outerFlame.position.y = 0.36;
      flameAnchor.add(outerFlame);

      const innerMat = createFlameShaderMaterial(idx * 3.7 + 1.9);
      const innerFlame = new THREE.Mesh(flameGeo, innerMat);
      innerFlame.scale.set(0.62, 0.72, 0.62);
      innerFlame.position.y = 0.27;
      flameAnchor.add(innerFlame);

      return {
        id,
        pedMat,
        nozzleMat,
        ring,
        ringMat,
        discMat,
        flameAnchor,
        outerMat,
        innerMat,
      };
    });

    // Soft rising thermal embers across the 4 stages
    const emberCount = 48;
    const emberPos = new Float32Array(emberCount * 3);
    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
    const emberMat = new THREE.PointsMaterial({
      size: 0.075,
      map: glowTex ?? undefined,
      color: 0xfdba74,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const embers = new THREE.Points(emberGeo, emberMat);
    rig.add(embers);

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

      rig.rotation.y = Math.sin(t * 0.38) * 0.1;

      slots.forEach((slot, idx) => {
        const reg = GRAVITY_REGIMES[slot.id];
        const env = computeFlameEnvelope({
          g: reg.g,
          o2: s.o2,
          flow: s.flow,
          pressureKpa: s.pressureKpa,
        });
        const isCurrent = slot.id === s.activeGravity;

        slot.flameAnchor.scale.set(
          env.width * 0.92,
          env.width * (0.85 + reg.g * 1.15),
          env.width * 0.92,
        );
        slot.flameAnchor.rotation.z = -env.lean * 0.35;

        [slot.outerMat, slot.innerMat].forEach((mat, layerIdx) => {
          mat.uniforms.uTime.value = t;
          mat.uniforms.uGravity.value = reg.g;
          mat.uniforms.uBlue.value = layerIdx === 1 ? Math.min(1, env.blue + 0.18) : env.blue;
          mat.uniforms.uBrightness.value = env.brightness;
          mat.uniforms.uLean.value = env.lean;
          mat.uniforms.uActive.value = isCurrent ? 1 : 0.25;
        });

        const warmMix = 1 - env.blue;
        slot.discMat.color.copy(cBlueGlow).lerp(cWarmGlow, warmMix);
        slot.discMat.opacity = (isCurrent ? 0.52 : 0.26) * env.brightness;

        slot.ringMat.opacity = isCurrent ? 0.95 : 0.16;
        slot.ring.scale.setScalar(isCurrent ? 1.06 + Math.sin(t * 3.5) * 0.03 : 0.94);
        slot.pedMat.emissive.setHex(isCurrent ? 0x0f525e : 0x000000);
      });

      // Animate soft glowing embers above each pedestal
      const posAttr = emberGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < emberCount; i += 1) {
        const slotIdx = i % 4;
        const reg = GRAVITY_REGIMES[REGIME_KEYS[slotIdx]];
        const baseX = -1.65 + slotIdx * 1.1;
        const phase = ((t * (0.35 + reg.g * 0.65) + i * 0.19) % 1.2);
        const angle = i * 2.1 + t * 0.8;
        const rad = 0.08 + (i % 5) * 0.035;
        posAttr.setXYZ(
          i,
          baseX + Math.cos(angle) * rad * (1 - phase * 0.4),
          -0.25 + phase * (0.55 + reg.g * 0.85),
          Math.sin(angle) * rad * (1 - phase * 0.4),
        );
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      pedBaseGeo.dispose();
      pedNozzleGeo.dispose();
      ringGeo.dispose();
      flameGeo.dispose();
      haloDiscGeo.dispose();
      emberGeo.dispose();
      emberMat.dispose();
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
