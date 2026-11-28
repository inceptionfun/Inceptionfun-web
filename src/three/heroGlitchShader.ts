import * as THREE from 'three';

export interface GlitchDecayParams {
  current: number;
  impulse: number;
  dt: number;
  scrollProgress: number;
}

/**
 * Pure frame-rate independent glitch energy step:
 * blends passive ambient shimmer + scroll energy + decaying pointer/click impulse.
 */
export function stepGlitchEnergy({
  current,
  impulse,
  dt,
  scrollProgress,
}: GlitchDecayParams): { energy: number; nextImpulse: number } {
  const safeDt = Math.max(0, Math.min(0.1, Number.isFinite(dt) ? dt : 0));
  const safeImpulse = Math.max(0, Math.min(1.5, Number.isFinite(impulse) ? impulse : 0));
  const safeScroll = Math.max(0, Math.min(1, Number.isFinite(scrollProgress) ? scrollProgress : 0));

  const baseline = 0.08 + safeScroll * 0.36;
  const target = Math.min(1.0, baseline + safeImpulse);
  const lambda = target > current ? 18.0 : 5.5;
  const energy = THREE.MathUtils.damp(current, target, lambda, safeDt);
  const nextImpulse = safeImpulse * Math.exp(-4.2 * safeDt);

  return {
    energy,
    nextImpulse: nextImpulse < 0.002 ? 0 : nextImpulse,
  };
}

export const HERO_GLITCH_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const HERO_GLITCH_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform float uGlitch;
  uniform float uScroll;
  uniform vec2 uMouse;
  uniform vec2 uResolution;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
  }

  float synthGrid(vec2 uv, float warp) {
    vec2 aspect = vec2(max(1.0, uResolution.x / max(1.0, uResolution.y)), 1.0);
    vec2 gUv = uv * aspect * 10.5;
    gUv.x += warp;
    vec2 cell = abs(fract(gUv - 0.5) - 0.5);
    float d = min(cell.x, cell.y);
    return 1.0 - smoothstep(0.015, 0.055, d);
  }

  void main() {
    vec2 uv = vUv;

    // Quantized time ticks for crisp digital glitch snaps
    float tickSlow = floor(uTime * 7.0);
    float tickFast = floor(uTime * 22.0);

    // Distance to user pointer for localized cyber distortion
    float mouseDist = distance(uv, uMouse);
    float mouseAura = smoothstep(0.42, 0.0, mouseDist);

    // Horizontal scanline slice bands
    float bandId = floor(uv.y * 26.0 + sin(tickSlow * 1.7) * 2.0);
    float bandRand = hash12(vec2(bandId, tickSlow));
    float burstGate = step(0.84 - uGlitch * 0.44 - mouseAura * 0.14, bandRand);
    float sliceShift = (hash11(bandId + tickFast * 0.37) - 0.5) * 0.09 * uGlitch * burstGate;

    // Micro jitter on sub-bands
    float fineBand = floor(uv.y * 96.0);
    float fineShift = (hash12(vec2(fineBand, tickFast)) - 0.5) * 0.018 * uGlitch;

    vec2 warpedUv = vec2(uv.x + sliceShift + fineShift, uv.y);

    // Chromatic RGB split offsets (cyan left, magenta right)
    float split = (0.004 + 0.026 * uGlitch + mouseAura * 0.012) * (0.4 + 0.6 * burstGate);
    float gCenter = synthGrid(warpedUv, mouseAura * 0.08 * sin(uTime * 5.0));
    float gLeft   = synthGrid(warpedUv + vec2(split, 0.0), 0.0);
    float gRight  = synthGrid(warpedUv - vec2(split, 0.0), 0.0);

    // Pixel-parcel block sparks along active glitch bands
    vec2 parcelCell = floor(warpedUv * vec2(42.0, 14.0));
    float parcelNoise = hash12(parcelCell + vec2(tickSlow * 0.13, tickFast * 0.07));
    float parcelSpark = step(0.955 - uGlitch * 0.16 - mouseAura * 0.06, parcelNoise) * (0.35 + 0.65 * burstGate);

    // Subtle CRT scanline cadence
    float scanline = 0.88 + 0.12 * sin(uv.y * uResolution.y * 0.65 + uTime * 8.0);

    // Synthwave palette: deep indigo core, cyan #38bdf8, violet #a855f7, pink #ec4899
    vec3 colCyan    = vec3(0.22, 0.74, 0.98);
    vec3 colMagenta = vec3(0.93, 0.28, 0.60);
    vec3 colViolet  = vec3(0.66, 0.33, 0.97);

    // Ambient horizontal glow ribbon behind the INCEPTION hero emblem
    float centerGlow = exp(-pow((uv.y - 0.48) * 3.4, 2.0)) * exp(-pow((uv.x - 0.5) * 2.1, 2.0));

    vec3 color = vec3(0.0);
    color += colCyan    * gLeft   * (0.28 + uGlitch * 0.55);
    color += colMagenta * gRight  * (0.24 + uGlitch * 0.60);
    color += colViolet  * gCenter * 0.16;

    // Chromatic glitch tear ribbon
    float tearGlow = burstGate * (0.25 + 0.75 * uGlitch);
    color += mix(colCyan, colMagenta, hash11(bandId * 3.1)) * tearGlow * 0.42;

    // Interactive pixel parcel sparks
    color += mix(colCyan, colMagenta, step(0.5, hash12(parcelCell))) * parcelSpark * (0.55 + 0.65 * uGlitch);

    // Soft ambient radial nebula + cursor hotspot energy
    color += mix(colCyan, colMagenta, uv.x) * centerGlow * (0.14 + uGlitch * 0.22);
    color += mix(colCyan, colViolet, 0.5) * mouseAura * (0.12 + 0.24 * uGlitch);

    color *= scanline;

    // Subtle retro-futuristic film grain to unify hero backdrop with 3D post-processing
    float frameTick = floor(uTime * 24.0);
    vec2 grainCoord = floor(gl_FragCoord.xy) + vec2(frameTick * 17.3, frameTick * 31.7);
    float grain = hash12(grainCoord) + hash12(grainCoord + vec2(43.1, 19.7)) - 1.0;
    color = max(color + grain * 0.022, vec3(0.0));

    // Smooth elliptical edge vignette so shader blends seamlessly into .synthwave-bg (#060918)
    vec2 edge = abs(uv - 0.5) * 2.0;
    float vignette = smoothstep(1.02, 0.36, length(edge * vec2(0.88, 1.04)));

    float alpha = clamp((length(color) * 1.15 + centerGlow * 0.12) * vignette, 0.0, 0.92);
    // Fade cleanly as the hero scrolls out
    alpha *= (1.0 - uScroll * 0.55);

    gl_FragColor = vec4(color * vignette, alpha);
  }
`;
