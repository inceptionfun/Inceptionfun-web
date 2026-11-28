import React, { useMemo } from 'react';
import { SCENES_DATA } from '../data/scenes';
import {
  getHeroParcelParticles,
  getPixelMatrixWordmarkCells,
  type HeroMorphState,
} from '../utils/scrollEffects';

const WORDMARK_LETTERS = ['I', 'И', 'C', 'Ǝ', 'P', 'T', 'I', 'O', 'N'] as const;

interface HeroParcelOverlayProps {
  morph: HeroMorphState;
}

/**
 * Renders 54 deterministic Decentraland pixel-parcel squares emerging from
 * the INCEPTION hero logo as the user scrolls down.
 */
export const HeroParcelOverlay: React.FC<HeroParcelOverlayProps> = ({ morph }) => {
  const particles = useMemo(() => getHeroParcelParticles(), []);

  if (morph.parcelOpacity <= 0.01) return null;

  return (
    <svg
      viewBox="0 0 640 144"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
    >
      {particles.map((p) => {
        const cx = (p.xPct / 100) * 640;
        const cy = (p.yPct / 100) * 144;
        const tx = p.dx * morph.progress;
        const ty = p.dy * morph.progress;
        const rot = p.rotateDeg * morph.progress;
        return (
          <rect
            key={p.id}
            x={cx - p.sizePx / 2}
            y={cy - p.sizePx / 2}
            width={p.sizePx}
            height={p.sizePx}
            rx={1.5}
            fill={p.color}
            opacity={morph.parcelOpacity}
            transform={`translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${rot.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})`}
          />
        );
      })}
    </svg>
  );
};

interface ParcelTickerBarProps {
  morph: HeroMorphState;
  onSelectScene: (sceneId: string) => void;
  onScrollTop: () => void;
}

/**
 * Sticky scroll-activated ticker bar:
 * Left side assembles INCEPTION letter-by-letter with scroll progress;
 * Right side streams clickable Decentraland pixel-parcel coordinates as a marquee.
 */
export const ParcelTickerBar: React.FC<ParcelTickerBarProps> = ({
  morph,
  onSelectScene,
  onScrollTop,
}) => {
  const tickerItems = useMemo(() => [...SCENES_DATA, ...SCENES_DATA], []);

  return (
    <div
      data-testid="parcel-ticker-bar"
      aria-hidden={!morph.showTicker}
      className={`fixed inset-x-0 top-0 z-30 border-b border-cyan-400/35 bg-[#060a1d]/98 shadow-[0_8px_28px_rgba(4,7,20,0.9)] transition-all duration-300 ${
        morph.showTicker
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none -translate-y-full opacity-0'
      }`}
    >
      <div className="mx-auto flex max-w-[960px] items-center gap-3 px-4 py-1.5 sm:px-6">
        {/* Left: Letter-by-letter assembly of INCEPTION */}
        <button
          type="button"
          onClick={onScrollTop}
          tabIndex={morph.showTicker ? 0 : -1}
          aria-label="Scroll to top INCEPTION logo"
          className="flex shrink-0 items-center gap-0.5 rounded border border-cyan-400/35 bg-[#0c1433] px-2.5 py-1 font-display text-xs font-extrabold tracking-widest transition-colors hover:border-pink-400/60"
        >
          {WORDMARK_LETTERS.map((ch, idx) => {
            const active = idx < morph.assembledLettersCount;
            return (
              <span
                key={`${ch}-${idx}`}
                className={`inline-block transition-all duration-200 ${
                  active
                    ? 'translate-y-0 text-cyan-200 opacity-100 drop-shadow-[0_0_6px_rgba(56,189,248,0.8)]'
                    : 'translate-y-1.5 text-slate-600 opacity-25'
                }`}
              >
                {ch}
              </span>
            );
          })}
        </button>

        {/* Right: Scrolling Marquee ("бегущая строка") of clickable pixel parcels */}
        <div className="relative min-w-0 flex-1 overflow-hidden">
          <div className="animate-parcel-marquee items-center gap-4">
            {tickerItems.map((scene, idx) => (
              <button
                key={`${scene.id}-${idx}`}
                type="button"
                tabIndex={morph.showTicker ? 0 : -1}
                onClick={() => onSelectScene(scene.id)}
                className="inline-flex shrink-0 items-center gap-2 rounded border border-pink-400/25 bg-[#0b112b] px-2.5 py-0.5 text-[11px] font-medium text-slate-200 transition-colors hover:border-cyan-400/60 hover:text-cyan-200"
              >
                <span className="grid grid-cols-2 gap-[1px]" aria-hidden="true">
                  <span className="h-1.5 w-1.5 bg-cyan-400" />
                  <span className="h-1.5 w-1.5 bg-pink-400" />
                  <span className="h-1.5 w-1.5 bg-purple-400" />
                  <span className="h-1.5 w-1.5 bg-cyan-300" />
                </span>
                <span className="font-mono-tabular text-cyan-300">
                  ({scene.coords.x}, {scene.coords.y})
                </span>
                <span className="font-display uppercase tracking-wider">{scene.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

interface PixelParcelMatrixSectionProps {
  assembleProgress: number;
  isManualScattered: boolean;
  onToggleAssemble: () => void;
}

/**
 * Scroll-assembled Pixel-Parcel Wordmark & Marquee showcase below the main cards.
 * Scattered Decentraland 16x16 parcel tiles snap into I И C Ǝ P T I O N as you scroll down.
 */
export const PixelParcelMatrixSection: React.FC<PixelParcelMatrixSectionProps> = ({
  assembleProgress,
  isManualScattered,
  onToggleAssemble,
}) => {
  const cells = useMemo(() => getPixelMatrixWordmarkCells(), []);
  const effectiveProgress = isManualScattered ? 0.12 : assembleProgress;
  const scatterFactor = Math.max(0, 1 - effectiveProgress);

  return (
    <section
      data-testid="pixel-parcel-matrix"
      data-assemble={effectiveProgress.toFixed(2)}
      className="cyber-panel mt-5 overflow-hidden rounded-xl pb-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-block rounded-br-xl border-r border-b border-cyan-300/55 bg-gradient-to-r from-[#243462]/90 to-[#152044]/90 px-4 py-1 font-display text-xs font-bold tracking-wider text-slate-100 uppercase sm:text-sm">
          Parcel Matrix
        </span>
        <div className="flex items-center gap-2 pr-4">
          <span className="font-mono-tabular text-[11px] text-cyan-300">
            {Math.round(effectiveProgress * 100)}% Assembled
          </span>
          <button
            type="button"
            onClick={onToggleAssemble}
            className="rounded-md border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-1 font-display text-[11px] font-semibold tracking-wider text-cyan-200 uppercase transition-colors hover:border-pink-400/60 hover:text-white"
          >
            {isManualScattered ? 'Assemble Parcels' : 'Scatter Parcels'}
          </button>
        </div>
      </div>

      {/* 5x7 Pixel-Parcel Wordmark Assembly SVG */}
      <div className="px-4 sm:px-6">
        <div className="rounded-lg border border-cyan-400/20 bg-[#060a1c]/90 px-3 py-4 sm:px-6 sm:py-5">
          <svg
            viewBox="-30 -24 584 128"
            role="img"
            aria-label="INCEPTION assembled from Decentraland pixel parcels"
            className="mx-auto h-auto w-full max-w-[780px] overflow-visible"
          >
            {cells.map((cell) => {
              const targetX = cell.col * 10;
              const targetY = cell.row * 11;
              const x = targetX + cell.scatterX * scatterFactor;
              const y = targetY + cell.scatterY * scatterFactor;

              return (
                <rect
                  key={cell.id}
                  x={x.toFixed(1)}
                  y={y.toFixed(1)}
                  width={8.2}
                  height={8.8}
                  rx={1.4}
                  fill={cell.color}
                  opacity={0.45 + effectiveProgress * 0.55}
                  className="transition-all duration-300"
                />
              );
            })}
          </svg>
        </div>
      </div>
    </section>
  );
};
