'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createFlameShaderMaterial } from './flame-shader';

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
    const height = Math.max(container.clientHeight, compact ? 168 : 240);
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
    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.15);
    keyLight.position.set(2.8, 4.2, 3.2);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x14b8a6, 0.72);
    rimLight.position.set(-3.0, 2.0, -2.5);
    scene.add(rimLight);

    const rig = new THREE.Group();
    scene.add(rig);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // Base plinth
    const plinthGeo = track(new THREE.CylinderGeometry(1.18, 1.28, 0.16, 36));
    const plinthMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0f3b46,
        metalness: 0.65,
        roughness: 0.32,
      }),
    );
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.62;
    rig.add(plinth);

    const ringGeo = track(new THREE.TorusGeometry(1.18, 0.022, 10, 48));
    const ringMat = track(
      new THREE.MeshBasicMaterial({
        color: missionId === 'bass-assembly' ? 0xf97316 : 0x2dd4bf,
        transparent: true,
        opacity: 0.75,
      }),
    );
    const baseRing = new THREE.Mesh(ringGeo, ringMat);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = -0.53;
    rig.add(baseRing);

    let flameMat: THREE.ShaderMaterial | null = null;
    let orbiter: THREE.Object3D | null = null;

    if (missionId === 'station-arrival') {
      // Orbital cupola + Earth limb arc + orbiting station
      const planetGeo = track(new THREE.SphereGeometry(0.68, 32, 24));
      const planetMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x0e7490,
          emissive: 0x064e3b,
          emissiveIntensity: 0.35,
          roughness: 0.45,
          metalness: 0.15,
        }),
      );
      const planet = new THREE.Mesh(planetGeo, planetMat);
      planet.position.y = -0.1;
      rig.add(planet);

      const orbitGeo = track(new THREE.TorusGeometry(1.02, 0.015, 8, 48));
      const orbitMat = track(
        new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.55 }),
      );
      const orbit = new THREE.Mesh(orbitGeo, orbitMat);
      orbit.rotation.x = Math.PI / 2.4;
      orbit.rotation.y = 0.3;
      rig.add(orbit);

      const satGroup = new THREE.Group();
      const bodyGeo = track(new THREE.BoxGeometry(0.16, 0.1, 0.1));
      const bodyMat = track(new THREE.MeshStandardMaterial({ color: 0xfffaf3, metalness: 0.7, roughness: 0.25 }));
      satGroup.add(new THREE.Mesh(bodyGeo, bodyMat));
      const panelGeo = track(new THREE.BoxGeometry(0.52, 0.02, 0.12));
      const panelMat = track(new THREE.MeshStandardMaterial({ color: 0xf97316, metalness: 0.5, roughness: 0.3 }));
      satGroup.add(new THREE.Mesh(panelGeo, panelMat));
      satGroup.position.set(1.02, 0.22, 0);
      rig.add(satGroup);
      orbiter = satGroup;
    } else if (missionId === 'bass-assembly') {
      // 3D BASS-II Flow-Duct Cutaway + Nozzle + Coral alignment ring
      const ductGeo = track(new THREE.BoxGeometry(1.55, 0.92, 0.92));
      const ductEdges = track(new THREE.EdgesGeometry(ductGeo));
      const ductMat = track(
        new THREE.LineBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.78 }),
      );
      const duct = new THREE.LineSegments(ductEdges, ductMat);
      duct.position.y = 0.02;
      rig.add(duct);

      const nozGeo = track(new THREE.CylinderGeometry(0.18, 0.28, 0.26, 28));
      const nozMat = track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.22 }));
      const noz = new THREE.Mesh(nozGeo, nozMat);
      noz.position.y = -0.34;
      rig.add(noz);

      const alignGeo = track(new THREE.TorusGeometry(0.28, 0.028, 12, 32));
      const alignMat = track(new THREE.MeshBasicMaterial({ color: 0xf97316 }));
      const align = new THREE.Mesh(alignGeo, alignMat);
      align.rotation.x = Math.PI / 2;
      align.position.y = -0.18;
      rig.add(align);
      orbiter = align;
    } else if (missionId === 'flame-detective') {
      // Smooth GLSL 0g Volumetric Flame over calibration burner
      const nozGeo = track(new THREE.CylinderGeometry(0.18, 0.28, 0.22, 28));
      const nozMat = track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.22 }));
      const noz = new THREE.Mesh(nozGeo, nozMat);
      noz.position.y = -0.38;
      rig.add(noz);

      const fGeo = track(new THREE.SphereGeometry(0.46, 48, 36));
      flameMat = track(createFlameShaderMaterial(1.5));
      const flame = new THREE.Mesh(fGeo, flameMat);
      flame.position.y = 0.14;
      rig.add(flame);
    } else if (missionId === 'claim-trial') {
      // Forensic Evidence Prism + 3 Orbital Verification Rings
      const prismGeo = track(new THREE.OctahedronGeometry(0.46, 0));
      const prismMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x14b8a6,
          emissive: 0x0f525e,
          emissiveIntensity: 0.5,
          metalness: 0.45,
          roughness: 0.2,
        }),
      );
      const prism = new THREE.Mesh(prismGeo, prismMat);
      prism.position.y = 0.12;
      rig.add(prism);
      orbiter = prism;

      const rGeo = track(new THREE.TorusGeometry(0.75, 0.018, 10, 40));
      const rMat = track(new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.78 }));
      const r1 = new THREE.Mesh(rGeo, rMat);
      r1.position.y = 0.12;
      r1.rotation.x = 0.85;
      rig.add(r1);
    } else {
      // lunar-habitat: Pressurized Artemis Dome + 0.17g amber-cyan flame
      const domeGeo = track(
        new THREE.SphereGeometry(0.68, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2),
      );
      const domeMat = track(
        new THREE.MeshPhysicalMaterial({
          color: 0x2dd4bf,
          transparent: true,
          opacity: 0.34,
          roughness: 0.15,
          metalness: 0.1,
          side: THREE.DoubleSide,
        }),
      );
      const dome = new THREE.Mesh(domeGeo, domeMat);
      dome.position.y = -0.52;
      rig.add(dome);

      const fGeo = track(new THREE.SphereGeometry(0.28, 36, 28));
      flameMat = track(createFlameShaderMaterial(4.2));
      flameMat.uniforms.uGravity.value = 0.17;
      flameMat.uniforms.uBlue.value = 0.45;
      const flame = new THREE.Mesh(fGeo, flameMat);
      flame.position.y = -0.22;
      rig.add(flame);
    }

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 240);
      const h = Math.max(container.clientHeight, compact ? 168 : 240);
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
      rig.rotation.y = t * 0.42;

      if (flameMat) {
        flameMat.uniforms.uTime.value = t;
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
      cancelAnimationFrame(rafId);
      ro.disconnect();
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
