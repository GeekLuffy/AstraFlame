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

  // Lightweight 3D hash noise for organic flame flicker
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

  void main() {
    // Base sphere is centered at 0 with radius 1; remap y from [-1, 1] -> [0, 1]
    float h = clamp(position.y * 0.5 + 0.5, 0.0, 1.0);
    vHeightNorm = h;

    vec3 pos = position;

    // Smooth teardrop pinch as gravity increases (0g = sphere, 1g = tapered plume)
    float buoyancy = clamp(uGravity, 0.0, 1.0);
    float taper = mix(1.0, mix(1.18, 0.22, pow(h, 1.15)), buoyancy);
    pos.xz *= taper;

    // Organic upward-traveling turbulence (stronger near tip and with gravity)
    float turbAmp = mix(0.035, 0.14, buoyancy) * smoothstep(0.08, 0.9, h);
    float n1 = noise(vec3(pos.x * 2.4, pos.y * 2.2 - uTime * 3.4 + uSeed, pos.z * 2.4));
    float n2 = noise(vec3(pos.x * 4.5 + 3.1, pos.y * 3.8 - uTime * 5.2 + uSeed, pos.z * 4.5));
    float disp = (n1 * 0.65 + n2 * 0.35 - 0.5) * 2.0;

    pos.x += disp * turbAmp + uLean * pow(h, 1.35) * 0.65;
    pos.z += (n2 - 0.5) * turbAmp * 0.85;
    pos.y += (n1 - 0.5) * turbAmp * 0.55;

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

    // Soft feathered silhouette: bright core, zero hard outer edge
    float softEdge = pow(ndotv, 1.55);
    float verticalFade = smoothstep(0.0, 0.14, vHeightNorm) * (1.0 - smoothstep(0.62, 1.0, vHeightNorm));

    // Animated internal plasma wisps
    float wisp = noise2(vec2(vLocalPos.x * 3.8 + uSeed, vHeightNorm * 4.5 - uTime * 2.8));
    float wisp2 = noise2(vec2(vLocalPos.z * 5.2 - uSeed, vHeightNorm * 7.0 - uTime * 4.1));
    float plasma = 0.72 + 0.36 * (wisp * 0.65 + wisp2 * 0.35);

    // Temperature palette: Blue diffusion (0g) <-> Sooty golden-orange (1g)
    vec3 blueInner = vec3(0.76, 0.96, 1.0);
    vec3 blueMid   = vec3(0.16, 0.76, 0.98);
    vec3 blueOuter = vec3(0.06, 0.56, 0.62);

    vec3 warmInner = vec3(1.0, 0.97, 0.82);
    vec3 warmMid   = vec3(1.0, 0.58, 0.14);
    vec3 warmOuter = vec3(0.88, 0.24, 0.06);

    float warmMix = clamp(1.0 - uBlue, 0.0, 1.0);
    vec3 cInner = mix(blueInner, warmInner, warmMix);
    vec3 cMid   = mix(blueMid, warmMid, warmMix);
    vec3 cOuter = mix(blueOuter, warmOuter, warmMix);

    // Core-to-sheath gradient
    float coreFactor = pow(ndotv, 2.8) * (1.0 - smoothstep(0.2, 0.78, vHeightNorm));
    vec3 color = mix(cOuter, cMid, smoothstep(0.08, 0.58, ndotv));
    color = mix(color, cInner, clamp(coreFactor * 1.25, 0.0, 1.0));

    float alpha = softEdge * verticalFade * plasma * (0.55 + uBrightness * 0.55) * mix(0.82, 1.08, uActive);
    alpha = clamp(alpha, 0.0, 0.95);

    gl_FragColor = vec4(color * (1.05 + coreFactor * 0.45), alpha);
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
  grad.addColorStop(0.25, 'rgba(255, 255, 255, 0.65)');
  grad.addColorStop(0.6, 'rgba(255, 255, 255, 0.16)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
