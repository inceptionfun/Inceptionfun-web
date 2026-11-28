export interface HeroMorphState {
  progress: number;
  logoOpacity: number;
  logoScale: number;
  parcelOpacity: number;
  assembledLettersCount: number;
  showTicker: boolean;
}

export interface HeroParcelParticle {
  id: string;
  xPct: number;
  yPct: number;
  sizePx: number;
  dx: number;
  dy: number;
  rotateDeg: number;
  color: string;
  letterIndex: number;
}

export interface MatrixParcelCell {
  id: string;
  col: number;
  row: number;
  letterIndex: number;
  scatterX: number;
  scatterY: number;
  color: string;
}

const NEON_PALETTE = ['#7dd3fc', '#38bdf8', '#c084fc', '#f472b6', '#f8fafc'] as const;

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/**
 * Computes pure deterministic scroll-driven transformation state for the hero
 * logo -> pixel parcel transition and sticky letter-assembly ticker.
 */
export function computeHeroMorphState(scrollY: number, rangePx = 300): HeroMorphState {
  const safeScroll = Math.max(0, Number.isFinite(scrollY) ? scrollY : 0);
  const progress = clamp01((safeScroll - 24) / Math.max(1, rangePx));
  const logoOpacity = Math.max(0, 1 - progress * 1.15);
  const logoScale = 1 - progress * 0.08;
  // Parcel swarm peaks mid-scroll as the logo dissolves, then softens gently
  const parcelOpacity =
    progress <= 0.02
      ? 0
      : progress < 0.35
        ? clamp01(progress / 0.35)
        : Math.max(0.25, 1 - (progress - 0.35) * 0.85);
  const assembledLettersCount = Math.min(9, Math.round(progress * 9));
  const showTicker = safeScroll >= 96;

  return {
    progress,
    logoOpacity,
    logoScale,
    parcelOpacity,
    assembledLettersCount,
    showTicker,
  };
}

/**
 * Deterministic 2D scatter particles positioned along the INCEPTION hero silhouette.
 */
export function getHeroParcelParticles(): HeroParcelParticle[] {
  const particles: HeroParcelParticle[] = [];
  const letterCenters = [10, 19.5, 29, 39, 49, 58.5, 67, 77.5, 89];

  for (let li = 0; li < letterCenters.length; li++) {
    const cx = letterCenters[li];
    for (let k = 0; k < 6; k++) {
      const seed = li * 13 + k * 7 + 3;
      const offsetX = ((seed % 7) - 3) * 1.3;
      const yPct = 24 + ((k * 17 + li * 5) % 58);
      const dx = (((seed * 11) % 19) - 9) * 10;
      const dy = -18 - ((seed * 5) % 48);
      const rotateDeg = (((seed * 23) % 90) - 45);
      const sizePx = 7 + (seed % 5) * 2;
      const color = NEON_PALETTE[(li + k) % NEON_PALETTE.length];

      particles.push({
        id: `hp-${li}-${k}`,
        xPct: Math.max(4, Math.min(96, cx + offsetX)),
        yPct,
        sizePx,
        dx,
        dy,
        rotateDeg,
        color,
        letterIndex: li,
      });
    }
  }
  return particles;
}

/**
 * 5x7 pixel-art bitmaps for stylized INCEPTION (mirrored И, backwards Ǝ).
 */
const PIXEL_GLYPHS: string[][] = [
  // I
  ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  // Mirrored N (И)
  ['10001', '10011', '10101', '10101', '11001', '10001', '10001'],
  // C
  ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  // Backwards E (Ǝ)
  ['11111', '00001', '00001', '01111', '00001', '00001', '11111'],
  // P
  ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  // T
  ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  // I
  ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  // O
  ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  // N
  ['10001', '11001', '10101', '10101', '10011', '10001', '10001'],
];

/**
 * Generates pixel-parcel grid cells for the scroll-assembled INCEPTION matrix.
 * Total width: 9 glyphs * 5 cols + 8 gaps * 1 col = 53 cols; height = 7 rows.
 */
export function getPixelMatrixWordmarkCells(): MatrixParcelCell[] {
  const cells: MatrixParcelCell[] = [];
  const rowColors = ['#e0f2fe', '#7dd3fc', '#38bdf8', '#a855f7', '#ec4899', '#f472b6', '#fdf2f8'];

  PIXEL_GLYPHS.forEach((glyph, letterIndex) => {
    const baseCol = letterIndex * 6;
    glyph.forEach((rowStr, row) => {
      for (let c = 0; c < rowStr.length; c++) {
        if (rowStr[c] !== '1') continue;
        const hash = (letterIndex * 31 + row * 17 + c * 13) % 97;
        const scatterX = ((hash % 29) - 14) * 9;
        const scatterY = (((hash * 7) % 25) - 12) * 7;
        cells.push({
          id: `mc-${letterIndex}-${row}-${c}`,
          col: baseCol + c,
          row,
          letterIndex,
          scatterX,
          scatterY,
          color: rowColors[row % rowColors.length],
        });
      }
    });
  });

  return cells;
}
