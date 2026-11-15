'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  createFlameShaderMaterial,
  createSoftGlowTexture,
} from './flame-shader';
import { loadModel } from '../model-loader';

export type MissionDioramaId =
  | 'station-arrival'
  | 'bass-assembly'
  | 'flame-detective'
  | 'claim-trial'
  | 'lunar-habitat';

type Props = {
  missionId: MissionDioramaId | string;
  compact?: boolean;
  label?: string;
};

export function MissionDioramaThree({ missionId, compact = true, label }: Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState(true);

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

    const width = Math.max(container.clientWidth, 240);
    const height = Math.max(container.clientHeight, compact ? 174 : 240);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 50);
    camera.position.set(0, 1.15, 4.1);
    camera.lookAt(0, 0.15, 0);

    scene.add(new THREE.AmbientLight(0xd9f7f4, 0.78));
    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.2);
    keyLight.position.set(2.8, 4.2, 3.2);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x14b8a6, 0.78);
    rimLight.position.set(-3.0, 2.0, -2.5);
    scene.add(rimLight);

    const rig = new THREE.Group();
    scene.add(rig);

    let alive = true;
    const mountCadModel = (url: string, targetWidth: number, baseY: number, onLoaded?: () => void) => {
      void loadModel(url).then((model) => {
        if (!alive || !model) return;
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const s = targetWidth / Math.max(size.x, 0.001);
        model.scale.setScalar(s);
        model.position.set(-center.x * s, baseY - box.min.y * s, -center.z * s);
        onLoaded?.();
        rig.add(model);
      });
    };

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const glowTex = createSoftGlowTexture();
    if (glowTex) track(glowTex);

    // Base plinth + soft radial floor halo
    const plinthGeo = track(new THREE.CylinderGeometry(1.18, 1.28, 0.14, 42));
    const plinthMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0f3b46,
        metalness: 0.72,
        roughness: 0.28,
      }),
    );
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.62;
    rig.add(plinth);

    const ringGeo = track(new THREE.TorusGeometry(1.18, 0.022, 12, 48));
    const ringMat = track(
      new THREE.MeshBasicMaterial({
        color: missionId === 'bass-assembly' ? 0xf97316 : 0x2dd4bf,
        transparent: true,
        opacity: 0.78,
      }),
    );
    const baseRing = new THREE.Mesh(ringGeo, ringMat);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = -0.54;
    rig.add(baseRing);

    const floorDiscGeo = track(new THREE.PlaneGeometry(2.6, 2.6));
    const floorDiscMat = track(
      new THREE.MeshBasicMaterial({
        map: glowTex ?? undefined,
        color: missionId === 'bass-assembly' ? 0xf97316 : 0x2dd4bf,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const floorGlow = new THREE.Mesh(floorDiscGeo, floorDiscMat);
    floorGlow.rotation.x = -Math.PI / 2;
    floorGlow.position.y = -0.53;
    rig.add(floorGlow);

    const flameMats: THREE.ShaderMaterial[] = [];
    let orbiter: THREE.Object3D | null = null;
    let flowMesh: THREE.InstancedMesh | null = null;
    const dummy = new THREE.Object3D();

    if (missionId === 'station-arrival') {
      const planetGeo = track(new THREE.SphereGeometry(0.68, 40, 28));
      const planetMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x0e7490,
          emissive: 0x064e3b,
          emissiveIntensity: 0.35,
          roughness: 0.4,
          metalness: 0.18,
        }),
      );
      const planet = new THREE.Mesh(planetGeo, planetMat);
      planet.position.y = -0.08;
      rig.add(planet);

      // Soft atmospheric limb shell
      const atmoGeo = track(new THREE.SphereGeometry(0.76, 36, 24));
      const atmoMat = track(
        new THREE.MeshBasicMaterial({
          color: 0x5eead4,
          transparent: true,
          opacity: 0.16,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      const atmo = new THREE.Mesh(atmoGeo, atmoMat);
      atmo.position.y = -0.08;
      rig.add(atmo);

      const orbitGeo = track(new THREE.TorusGeometry(1.04, 0.015, 10, 56));
      const orbitMat = track(
        new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.6 }),
      );
      const orbit = new THREE.Mesh(orbitGeo, orbitMat);
      orbit.rotation.x = Math.PI / 2.4;
      orbit.rotation.y = 0.3;
      rig.add(orbit);

      const satGroup = new THREE.Group();
      const bodyGeo = track(new THREE.BoxGeometry(0.18, 0.1, 0.1));
      const bodyMat = track(new THREE.MeshStandardMaterial({ color: 0xfffaf3, metalness: 0.8, roughness: 0.2 }));
      satGroup.add(new THREE.Mesh(bodyGeo, bodyMat));
      const beaconGeo = track(new THREE.SphereGeometry(0.032, 12, 12));
      const beaconMat = track(new THREE.MeshBasicMaterial({ color: 0xf97316 }));
      const beacon = new THREE.Mesh(beaconGeo, beaconMat);
      beacon.position.y = 0.08;
      satGroup.add(beacon);
      const panelGeo = track(new THREE.BoxGeometry(0.62, 0.018, 0.14));
      const panelMat = track(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0e7490, emissiveIntensity: 0.35, metalness: 0.65, roughness: 0.22 }));
      satGroup.add(new THREE.Mesh(panelGeo, panelMat));
      satGroup.position.set(1.04, 0.22, 0);
      rig.add(satGroup);
      orbiter = satGroup;
    } else if (missionId === 'bass-assembly') {
      const ductGeo = track(new THREE.BoxGeometry(1.62, 0.92, 0.92));
      const ductEdges = track(new THREE.EdgesGeometry(ductGeo));
      const ductMat = track(
        new THREE.LineBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.82 }),
      );
      const duct = new THREE.LineSegments(ductEdges, ductMat);
      duct.position.y = 0.02;
      rig.add(duct);

      const glassMat = track(
        new THREE.MeshPhysicalMaterial({
          color: 0x0b3640,
          transparent: true,
          opacity: 0.12,
          roughness: 0.15,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      const glass = new THREE.Mesh(ductGeo, glassMat);
      glass.position.y = 0.02;
      rig.add(glass);

      // Dual side airlock ports
      const portGeo = track(new THREE.TorusGeometry(0.2, 0.022, 10, 28));
      const portMat = track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.2 }));
      [-0.81, 0.81].forEach((px) => {
        const port = new THREE.Mesh(portGeo, portMat);
        port.rotation.y = Math.PI / 2;
        port.position.set(px, 0.02, 0);
        rig.add(port);
      });

      const nozGeo = track(new THREE.CylinderGeometry(0.18, 0.28, 0.26, 32));
      const nozMat = track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.86, roughness: 0.2 }));
      const noz = new THREE.Mesh(nozGeo, nozMat);
      noz.position.y = -0.34;
      rig.add(noz);

      const couponGeo = track(new THREE.BoxGeometry(0.24, 0.06, 0.24));
      const couponMat = track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 }));
      const coupon = new THREE.Mesh(couponGeo, couponMat);
      coupon.position.y = -0.18;
      rig.add(coupon);

      const alignGeo = track(new THREE.TorusGeometry(0.28, 0.028, 12, 36));
      const alignMat = track(new THREE.MeshBasicMaterial({ color: 0xf97316 }));
      const align = new THREE.Mesh(alignGeo, alignMat);
      align.rotation.x = Math.PI / 2;
      align.position.y = -0.18;
      rig.add(align);
      orbiter = align;

      const fGeo = track(new THREE.CylinderGeometry(0.011, 0.011, 0.22, 6));
      fGeo.rotateZ(Math.PI / 2);
      const fMat = track(new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.72, depthWrite: false }));
      flowMesh = new THREE.InstancedMesh(fGeo, fMat, 22);
      flowMesh.frustumCulled = false;
      flowMesh.renderOrder = 2;
      rig.add(flowMesh);

      mountCadModel('/cad/bass2-duct.glb', 1.68, -0.52, () => {
        duct.visible = false;
        glass.visible = false;
        noz.visible = false;
        coupon.visible = false;
      });
    } else if (missionId === 'flame-detective') {
      const nozGeo = track(new THREE.CylinderGeometry(0.18, 0.28, 0.22, 32));
      const nozMat = track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.86, roughness: 0.2 }));
      const noz = new THREE.Mesh(nozGeo, nozMat);
      noz.position.y = -0.38;
      rig.add(noz);

      const cvGeo = track(new THREE.BoxGeometry(0.95, 0.95, 0.95));
      const cvEdges = track(new THREE.EdgesGeometry(cvGeo));
      const cvMat = track(new THREE.LineBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.55 }));
      const cvFrame = new THREE.LineSegments(cvEdges, cvMat);
      cvFrame.position.y = 0.14;
      rig.add(cvFrame);

      const fGeo = track(new THREE.SphereGeometry(0.46, 52, 38));
      const outerMat = track(createFlameShaderMaterial(1.5));
      const outer = new THREE.Mesh(fGeo, outerMat);
      outer.position.y = 0.16;
      rig.add(outer);

      const innerMat = track(createFlameShaderMaterial(3.8));
      innerMat.uniforms.uBlue.value = 1.0;
      const inner = new THREE.Mesh(fGeo, innerMat);
      inner.scale.set(0.62, 0.7, 0.62);
      inner.position.y = 0.1;
      rig.add(inner);

      flameMats.push(outerMat, innerMat);

      mountCadModel('/cad/lunar-dome.glb', 1.65, -0.55, () => {
        dome.visible = false;
        ribs.visible = false;
        regolith.visible = false;
      });
    } else if (missionId === 'claim-trial') {
      const prismGeo = track(new THREE.OctahedronGeometry(0.42, 0));
      const prismMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x14b8a6,
          emissive: 0x0f525e,
          emissiveIntensity: 0.55,
          metalness: 0.52,
          roughness: 0.18,
        }),
      );
      const prism = new THREE.Mesh(prismGeo, prismMat);
      prism.position.y = 0.12;
      rig.add(prism);
      orbiter = prism;

      const cageGeo = track(new THREE.OctahedronGeometry(0.56, 0));
      const cageEdges = track(new THREE.EdgesGeometry(cageGeo));
      const cageMat = track(new THREE.LineBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.45 }));
      const cage = new THREE.LineSegments(cageEdges, cageMat);
      cage.position.y = 0.12;
      rig.add(cage);

      const rGeo = track(new THREE.TorusGeometry(0.78, 0.018, 12, 48));
      const r1Mat = track(new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 }));
      const r1 = new THREE.Mesh(rGeo, r1Mat);
      r1.position.y = 0.12;
      r1.rotation.x = 0.85;
      rig.add(r1);

      const r2Mat = track(new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.65 }));
      const r2 = new THREE.Mesh(rGeo, r2Mat);
      r2.position.y = 0.12;
      r2.rotation.x = -0.85;
      r2.rotation.y = 0.6;
      rig.add(r2);
    } else {
      const regolithGeo = track(new THREE.TorusGeometry(0.74, 0.055, 10, 36));
      const regolithMat = track(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85, metalness: 0.1 }));
      const regolith = new THREE.Mesh(regolithGeo, regolithMat);
      regolith.rotation.x = Math.PI / 2;
      regolith.position.y = -0.5;
      rig.add(regolith);

      const domeGeo = track(
        new THREE.SphereGeometry(0.68, 36, 22, 0, Math.PI * 2, 0, Math.PI / 2),
      );
      const domeMat = track(
        new THREE.MeshPhysicalMaterial({
          color: 0x2dd4bf,
          transparent: true,
          opacity: 0.28,
          roughness: 0.12,
          metalness: 0.1,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      const dome = new THREE.Mesh(domeGeo, domeMat);
      dome.position.y = -0.52;
      rig.add(dome);

      const ribGeo = track(new THREE.SphereGeometry(0.69, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2));
      const ribMat = track(new THREE.MeshBasicMaterial({ color: 0x5eead4, wireframe: true, transparent: true, opacity: 0.28 }));
      const ribs = new THREE.Mesh(ribGeo, ribMat);
      ribs.position.y = -0.52;
      rig.add(ribs);

      const fGeo = track(new THREE.SphereGeometry(0.28, 40, 30));
      const outerMat = track(createFlameShaderMaterial(4.2));
      outerMat.uniforms.uGravity.value = 0.17;
      outerMat.uniforms.uBlue.value = 0.45;
      const outer = new THREE.Mesh(fGeo, outerMat);
      outer.position.y = -0.22;
      rig.add(outer);

      const innerMat = track(createFlameShaderMaterial(6.1));
      innerMat.uniforms.uGravity.value = 0.17;
      innerMat.uniforms.uBlue.value = 0.65;
      const inner = new THREE.Mesh(fGeo, innerMat);
      inner.scale.set(0.6, 0.68, 0.6);
      inner.position.y = -0.26;
      rig.add(inner);

      flameMats.push(outerMat, innerMat);

      mountCadModel('/cad/lunar-dome.glb', 1.65, -0.55, () => {
        dome.visible = false;
        ribs.visible = false;
        regolith.visible = false;
      });
    }

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 240);
      const h = Math.max(container.clientHeight, compact ? 174 : 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let hoverX = 0;
    let hoverY = 0;
    let smoothHoverX = 0;
    let smoothHoverY = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      hoverX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.65;
      hoverY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.35;
    };
    const onPointerLeave = () => {
      hoverX = 0;
      hoverY = 0;
    };
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      smoothHoverX = THREE.MathUtils.lerp(smoothHoverX, hoverX, 0.08);
      smoothHoverY = THREE.MathUtils.lerp(smoothHoverY, hoverY, 0.08);
      rig.rotation.y = t * 0.36 + smoothHoverX;
      rig.rotation.x = smoothHoverY;

      flameMats.forEach((mat) => {
        mat.uniforms.uTime.value = t;
      });

      if (flowMesh) {
        for (let i = 0; i < 22; i += 1) {
          const x = ((i * 0.16 + t * 0.85) % 1.44) - 0.72;
          dummy.position.set(x, -0.3 + (i % 5) * 0.16, -0.3 + (i % 3) * 0.3);
          dummy.updateMatrix();
          flowMesh.setMatrixAt(i, dummy.matrix);
        }
        flowMesh.instanceMatrix.needsUpdate = true;
      }

      if (orbiter) {
        if (missionId === 'station-arrival') {
          orbiter.position.set(Math.cos(t * 1.1) * 1.0, Math.sin(t * 1.1) * 0.36 + 0.12, Math.sin(t * 1.1) * 0.6);
          orbiter.rotation.y = -t * 1.1;
        } else if (missionId === 'bass-assembly') {
          orbiter.position.y = -0.18 + Math.sin(t * 2.2) * 0.04;
        } else if (missionId === 'claim-trial') {
          orbiter.rotation.y = t * 0.9;
          orbiter.rotation.x = Math.sin(t * 0.7) * 0.25;
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [missionId, compact]);

  return (
    <span className={`mission-3d-stage ${compact ? 'is-compact' : 'is-tall'}`} aria-hidden="true">
      {webglReady ? (
        <span ref={mountRef} className="mission-3d-canvas" />
      ) : (
        <span className="mission-3d-fallback">{missionId}</span>
      )}
      <span className="mission-art-tag">{label ?? '3D Interactive'}</span>
    </span>
  );
}
