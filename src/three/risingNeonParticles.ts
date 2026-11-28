import * as THREE from 'three';

export interface RisingParticleSeed {
  x: number;
  z: number;
  initialY: number;
  speed: number;
  size: number;
  phase: number;
  driftRadius: number;
  colorHex: number;
}

const SYNTHWAVE_SPECK_PALETTE = [
  0x38bdf8, // electric cyan
  0xec4899, // hot synth magenta
  0xa855f7, // neon violet
  0x2dd4bf, // cyber teal
];

function deterministicRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Generates deterministic ground-spawn particle seeds distributed around the
 * diorama parcel perimeter and lower ground plane.
 */
export function generateRisingParticleSeeds(
  count = 160,
  minRadius = 1.6,
  maxRadius = 6.4,
  maxHeight = 5.4,
): RisingParticleSeed[] {
  const safeCount = Math.max(8, Math.min(600, Math.floor(count)));
  const seeds: RisingParticleSeed[] = [];

  for (let i = 0; i < safeCount; i++) {
    const rA = deterministicRand(i * 5 + 1);
    const rB = deterministicRand(i * 5 + 2);
    const rC = deterministicRand(i * 5 + 3);
    const rD = deterministicRand(i * 5 + 4);
    const rE = deterministicRand(i * 5 + 5);

    const angle = rA * Math.PI * 2;
    // Slight inward bias around parcel floor rim + wider ambient horizon aura
    const radius = minRadius + Math.pow(rB, 0.78) * Math.max(0.5, maxRadius - minRadius);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;

    seeds.push({
      x,
      z,
      initialY: rC * maxHeight,
      speed: 0.24 + rD * 0.34, // slow upward synthwave drift
      size: 52 + rE * 64,
      phase: rA * Math.PI * 2 + rC * 3.14,
      driftRadius: 0.08 + rD * 0.2,
      colorHex: SYNTHWAVE_SPECK_PALETTE[i % SYNTHWAVE_SPECK_PALETTE.length],
    });
  }

  return seeds;
}

/**
 * Computes normalized lifecycle [0..1), Y position, and fade-in/out alpha envelope
 * matching the GPU vertex/fragment particle shader math.
 */
export function evaluateRisingParticleState(
  seed: Pick<RisingParticleSeed, 'initialY' | 'speed'>,
  elapsedSeconds: number,
  groundY = -0.35,
  maxHeight = 5.4,
): { y: number; life: number; alpha: number } {
  const safeTime = Math.max(0, Number.isFinite(elapsedSeconds) ? elapsedSeconds : 0);
  const rawY = seed.initialY + safeTime * seed.speed;
  const wrappedOffset = ((rawY % maxHeight) + maxHeight) % maxHeight;
  const life = wrappedOffset / maxHeight;
  const y = groundY + wrappedOffset;

  const smoothstep = (edge0: number, edge1: number, val: number) => {
    const t = Math.max(0, Math.min(1, (val - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  };

  const fadeIn = smoothstep(0.0, 0.14, life);
  const fadeOut = 1.0 - smoothstep(0.65, 1.0, life);
  return {
    y,
    life,
    alpha: fadeIn * fadeOut,
  };
}

export interface RisingNeonParticlesSystem {
  points: THREE.Points;
  update: (elapsedSeconds: number, opacityScale?: number) => void;
  setPixelRatio: (pixelRatio: number) => void;
  dispose: () => void;
}

export function createRisingNeonParticles(
  count = 160,
  pixelRatio = 1,
): RisingNeonParticlesSystem {
  const groundY = -0.35;
  const maxHeight = 5.4;
  const seeds = generateRisingParticleSeeds(count, 1.6, 6.4, maxHeight);

  const positions = new Float32Array(seeds.length * 3);
  const colors = new Float32Array(seeds.length * 3);
  const speeds = new Float32Array(seeds.length);
  const sizes = new Float32Array(seeds.length);
  const phases = new Float32Array(seeds.length);
  const drifts = new Float32Array(seeds.length);

  const tmpColor = new THREE.Color();

  for (let i = 0; i < seeds.length; i++) {
    const s = seeds[i];
    positions[i * 3] = s.x;
    positions[i * 3 + 1] = s.initialY;
    positions[i * 3 + 2] = s.z;

    tmpColor.setHex(s.colorHex);
    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;

    speeds[i] = s.speed;
    sizes[i] = s.size;
    phases[i] = s.phase;
    drifts[i] = s.driftRadius;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute('aDrift', new THREE.BufferAttribute(drifts, 1));

  const uniforms = {
    uTime: { value: 0 },
    uGroundY: { value: groundY },
    uMaxHeight: { value: maxHeight },
    uPixelRatio: { value: Math.max(1, pixelRatio) },
    uOpacityScale: { value: 1.0 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSpeed;
      attribute float aSize;
      attribute float aPhase;
      attribute float aDrift;

      uniform float uTime;
      uniform float uGroundY;
      uniform float uMaxHeight;
      uniform float uPixelRatio;

      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float offset = mod(position.y + uTime * aSpeed, uMaxHeight);
        float life = offset / uMaxHeight;

        vec3 displaced = vec3(
          position.x + sin(uTime * 0.75 + aPhase) * aDrift,
          uGroundY + offset,
          position.z + cos(uTime * 0.65 + aPhase * 1.3) * aDrift
        );

        vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float fadeIn = smoothstep(0.0, 0.14, life);
        float fadeOut = 1.0 - smoothstep(0.65, 1.0, life);
        float shimmer = 0.78 + 0.22 * sin(uTime * 2.2 + aPhase * 2.0);

        vColor = aColor;
        vAlpha = fadeIn * fadeOut * shimmer;

        gl_PointSize = clamp((aSize * uPixelRatio) / max(1.0, -mvPosition.z), 4.0, 28.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;

      uniform float uOpacityScale;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec2 cxy = 2.0 * gl_PointCoord - 1.0;
        float distSq = dot(cxy, cxy);
        if (distSq > 1.0) discard;

        // Bright pinpoint neon core + soft atmospheric halo
        float core = exp(-distSq * 4.2);
        float halo = pow(1.0 - distSq, 1.8) * 0.85;
        float glow = core + halo;
        vec3 col = mix(vColor, vec3(1.0), core * 0.55);

        gl_FragColor = vec4(col, glow * vAlpha * uOpacityScale);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  return {
    points,
    update: (elapsedSeconds: number, opacityScale = 1.0) => {
      uniforms.uTime.value = elapsedSeconds;
      uniforms.uOpacityScale.value = opacityScale;
    },
    setPixelRatio: (ratio: number) => {
      uniforms.uPixelRatio.value = Math.max(1, ratio);
    },
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}
