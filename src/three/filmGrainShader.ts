export type FilmGrainMood = 'synthwave' | 'studio' | 'cyberpunk';

export interface FilmGrainUniformConfig {
  enabled: boolean;
  mood: FilmGrainMood;
  subtleScale?: number;
}

export interface FilmGrainUniformValues {
  intensity: number;
  scanlineIntensity: number;
}

/**
 * Computes balanced perceptual (sRGB-space) film grain & subtle CRT scanline levels
 * per viewport lighting mood while keeping deep shadows clean and highlights vivid.
 */
export function computeFilmGrainUniforms({
  enabled,
  mood,
  subtleScale = 1,
}: FilmGrainUniformConfig): FilmGrainUniformValues {
  if (!enabled) {
    return { intensity: 0, scanlineIntensity: 0 };
  }

  const clampedScale = Math.max(0, Math.min(2, Number.isFinite(subtleScale) ? subtleScale : 1));

  if (mood === 'cyberpunk') {
    return {
      intensity: Number((0.038 * clampedScale).toFixed(4)),
      scanlineIntensity: Number((0.024 * clampedScale).toFixed(4)),
    };
  }

  if (mood === 'studio') {
    return {
      intensity: Number((0.018 * clampedScale).toFixed(4)),
      scanlineIntensity: Number((0.008 * clampedScale).toFixed(4)),
    };
  }

  // Default synthwave aesthetic: subtle analog 35mm grain + gentle CRT micro-scanlines
  return {
    intensity: Number((0.03 * clampedScale).toFixed(4)),
    scanlineIntensity: Number((0.018 * clampedScale).toFixed(4)),
  };
}

/**
 * Custom Three.js ShaderPass definition placed AFTER OutputPass in EffectComposer
 * so triangular zero-mean film grain operates in perceptual sRGB space without
 * linear-to-gamma noise amplification in dark indigo shadows.
 */
export const FilmGrainShader = {
  name: 'FilmGrainShader',
  uniforms: {
    tDiffuse: { value: null as unknown },
    uTime: { value: 0 },
    uIntensity: { value: 0.03 },
    uScanlineIntensity: { value: 0.018 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;

    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;

    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uIntensity;
    uniform float uScanlineIntensity;

    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec3 col = texel.rgb;

      if (uIntensity > 0.0001 || uScanlineIntensity > 0.0001) {
        // Quantized 24fps-feel temporal grain seed avoids flickering shimmer
        float frameTick = floor(uTime * 24.0);
        vec2 grainCoord = floor(gl_FragCoord.xy) + vec2(frameTick * 17.3, frameTick * 31.7);

        // Triangular-PDF zero-mean film grain (-1..1, centered cleanly at 0)
        float n1 = hash12(grainCoord);
        float n2 = hash12(grainCoord + vec2(43.1, 19.7));
        float grain = (n1 + n2 - 1.0);

        // Gentle midtone weighting: avoids snowy static in deep indigo voids and preserves bright highlights
        float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
        float midtoneBias = 0.55 + 0.45 * sin(clamp(luma, 0.0, 1.0) * 3.14159265);

        // Faint retro-futuristic horizontal scanline cadence
        float scan = sin(gl_FragCoord.y * 1.45) * 0.5 + 0.5;
        col *= 1.0 - uScanlineIntensity * (1.0 - scan);

        // Delicate synthwave magenta/cyan chroma micro-dither in film grain
        vec3 chromaGrain = vec3(
          grain * 1.03,
          grain * 0.96,
          grain * 1.04
        );
        col = clamp(col + chromaGrain * uIntensity * midtoneBias, vec3(0.0), vec3(1.0));
      }

      gl_FragColor = vec4(col, texel.a);
    }
  `,
};
