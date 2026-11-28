import type { CSSProperties } from 'react';

export interface CardGlitchVars {
  offsetA: number;
  offsetB: number;
  skewDeg: number;
  sliceTopStart: number;
  sliceTopEnd: number;
  sliceMidStart: number;
  sliceMidEnd: number;
  delayMs: number;
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Generates deterministic, subtle synthwave glitch displacement parameters
 * for Explore scene cards so each card has distinct scanline slice bands
 * without random layout flicker across re-renders.
 */
export function computeCardGlitchVars(index: number, sceneId: string): CardGlitchVars {
  const safeIndex = Math.max(0, Math.floor(Number.isFinite(index) ? index : 0));
  const seed = hashString(`${sceneId}:${safeIndex}`);

  const dir = seed % 2 === 0 ? 1 : -1;
  const offsetA = dir * (2.5 + ((seed >>> 2) % 3)); // ±2.5px .. ±4.5px
  const offsetB = -dir * (2 + ((seed >>> 5) % 3)); // ∓2px .. ∓4px
  const skewDeg = dir * (0.45 + ((seed >>> 8) % 4) * 0.15); // ±0.45deg .. ±0.9deg

  const sliceTopStart = 12 + ((seed >>> 11) % 18); // 12% .. 29%
  const sliceTopEnd = Math.min(48, sliceTopStart + 10 + ((seed >>> 15) % 8)); // height 10..17%

  const sliceMidStart = 54 + ((seed >>> 18) % 16); // 54% .. 69%
  const sliceMidEnd = Math.min(88, sliceMidStart + 11 + ((seed >>> 22) % 8)); // height 11..18%

  const delayMs = ((seed >>> 26) % 4) * 18; // 0ms .. 54ms subtle stagger

  return {
    offsetA,
    offsetB,
    skewDeg,
    sliceTopStart,
    sliceTopEnd,
    sliceMidStart,
    sliceMidEnd,
    delayMs,
  };
}

export function cardGlitchCssVars(index: number, sceneId: string): CSSProperties {
  const vars = computeCardGlitchVars(index, sceneId);
  return {
    '--glitch-offset-a': `${vars.offsetA}px`,
    '--glitch-offset-b': `${vars.offsetB}px`,
    '--glitch-skew': `${vars.skewDeg}deg`,
    '--glitch-slice-top-start': `${vars.sliceTopStart}%`,
    '--glitch-slice-top-end': `${vars.sliceTopEnd}%`,
    '--glitch-slice-mid-start': `${vars.sliceMidStart}%`,
    '--glitch-slice-mid-end': `${vars.sliceMidEnd}%`,
    '--glitch-delay': `${vars.delayMs}ms`,
  } as CSSProperties;
}
