import * as THREE from 'three';

const FLAME_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uGravity;
  uniform float uLean;
  uniform float uSeed;

  varying vec3 vNormalDir;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  varying float vHeightNorm;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0, 0, 0)), hash(i + vec3(1, 0, 0)), f.x),
          mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
          mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.55;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec3(1.7, 9.2, 4.3);
      a *= 0.48;
    }
    return v;
  }

  void main() {
    float h = clamp(position.y * 0.5 + 0.5, 0.0, 1.0);
    vHeightNorm = h;

    vec3 pos = position;

    // Smooth teardrop pinch as gravity increases (0g = sphere, 1g = tapered plume)
    float buoyancy = clamp(uGravity, 0.0, 1.0);
    float taper = mix(1.0, mix(1.16, 0.18, pow(h, 1.12)), buoyancy);
    pos.xz *= taper;

    // 3-octave FBM upward-traveling flame turbulence
    float turbAmp = mix(0.032, 0.14, buoyancy) * smoothstep(0.06, 0.92, h);
    vec3 samplePos = vec3(pos.x * 2.2, pos.y * 2.0 - uTime * 3.1 + uSeed, pos.z * 2.2);
    float n1 = fbm(samplePos) - 0.5;
    float n2 = fbm(samplePos + vec3(4.1, -uTime * 1.4, 2.7)) - 0.5;

    pos.x += n1 * 2.0 * turbAmp + uLean * pow(h, 1.35) * 0.65;
    pos.z += n2 * 1.8 * turbAmp;
    pos.y += n1 * 0.9 * turbAmp;

    vLocalPos = pos;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vNormalDir = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FLAME_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uGravity;
  uniform float uBlue;
  uniform float uBrightness;
  uniform float uActive;
  uniform float uSeed;

  varying vec3 vNormalDir;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  varying float vHeightNorm;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    float ndotv = clamp(abs(dot(normalize(vNormalDir), normalize(vViewDir))), 0.0, 1.0);

    // Ultra-soft volumetric silhouette with zero hard outer rim; keep top cap visible from top-down orbit
    float softEdge = pow(ndotv, 1.75);
    float topFadeStart = mix(0.82, 0.62, clamp(uGravity, 0.0, 1.0));
    float topFloor = mix(0.32, 0.04, clamp(uGravity, 0.0, 1.0));
    float topFade = max(topFloor, 1.0 - smoothstep(topFadeStart, 1.0, vHeightNorm));
    float verticalFade = smoothstep(0.0, 0.14, vHeightNorm) * topFade;

    // Smooth dual-layer plasma wisps
    float wisp1 = noise2(vec2(vLocalPos.x * 3.6 + uSeed, vHeightNorm * 4.4 - uTime * 2.6));
    float wisp2 = noise2(vec2(vLocalPos.z * 5.4 - uSeed, vHeightNorm * 6.8 - uTime * 3.9));
    float plasma = 0.7 + 0.38 * (wisp1 * 0.62 + wisp2 * 0.38);

    // Temperature palette: Blue diffusion (0g) <-> Sooty golden-orange (1g)
    vec3 blueInner = vec3(0.82, 0.97, 1.0);
    vec3 blueMid   = vec3(0.18, 0.78, 0.99);
    vec3 blueOuter = vec3(0.06, 0.58, 0.64);

    vec3 warmInner = vec3(1.0, 0.98, 0.85);
    vec3 warmMid   = vec3(1.0, 0.56, 0.12);
    vec3 warmOuter = vec3(0.86, 0.22, 0.05);

    float warmMix = clamp(1.0 - uBlue, 0.0, 1.0);
    vec3 cInner = mix(blueInner, warmInner, warmMix);
    vec3 cMid   = mix(blueMid, warmMid, warmMix);
    vec3 cOuter = mix(blueOuter, warmOuter, warmMix);

    float coreFactor = pow(ndotv, 3.0) * (1.0 - smoothstep(0.18, 0.76, vHeightNorm));
    vec3 color = mix(cOuter, cMid, smoothstep(0.08, 0.62, ndotv));
    color = mix(color, cInner, clamp(coreFactor * 1.3, 0.0, 1.0));

    float alpha = softEdge * verticalFade * plasma * (0.54 + uBrightness * 0.52) * mix(0.82, 1.08, uActive);
    alpha = clamp(alpha, 0.0, 0.94);

    gl_FragColor = vec4(color * (1.08 + coreFactor * 0.48), alpha);
  }
`;

export function createFlameShaderMaterial(seed = 0) {
  return new THREE.ShaderMaterial({
    vertexShader: FLAME_VERTEX_SHADER,
    fragmentShader: FLAME_FRAGMENT_SHADER,
    uniforms: {
      uTime: { value: 0 },
      uGravity: { value: 0 },
      uBlue: { value: 1 },
      uBrightness: { value: 0.8 },
      uLean: { value: 0 },
      uActive: { value: 1 },
      uSeed: { value: seed },
    },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

export function createSoftGlowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.22, 'rgba(255, 255, 255, 0.68)');
  grad.addColorStop(0.58, 'rgba(255, 255, 255, 0.14)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
