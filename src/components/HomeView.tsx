import React, { useEffect, useMemo, useState } from 'react';
import {
  COLLECTIVE_META,
  COLLECTIVE_ROLES,
  SCENES_DATA,
  type CollectiveRole,
} from '../data/scenes';
import { clamp01, computeHeroMorphState } from '../utils/scrollEffects';
import { ThreeDioramaViewport } from './ThreeDioramaViewport';
import {
  HeroParcelOverlay,
  ParcelTickerBar,
  PixelParcelMatrixSection,
} from './ParcelScrollFX';
import { HeroGlitchShaderCanvas } from './HeroGlitchShaderCanvas';

interface HomeViewProps {
  onExploreScenes: (initialCategory?: string) => void;
  onSelectScene: (sceneId: string) => void;
  onOpenJoinModal: (roleId?: CollectiveRole['id']) => void;
  focusMode?: boolean;
}

const ROLE_ASSET_MAP: Record<CollectiveRole['id'], string> = {
  architect: '/assets/sliced/role-architect.png',
  tester: '/assets/sliced/role-tester.png',
  creator: '/assets/sliced/role-creator.png',
};

/**
 * Chamfered top-left tab header matching the reference panel frames.
 */
const ChamferTab: React.FC<{ label: string; rightNote?: string }> = ({ label, rightNote }) => (
  <div className="mb-3.5 flex items-center justify-between gap-3">
    <span className="inline-block rounded-br-xl border-r border-b border-cyan-300/55 bg-gradient-to-r from-[#243462]/90 to-[#152044]/90 px-4 py-1 font-display text-xs font-bold tracking-wider text-slate-100 uppercase shadow-[0_2px_10px_rgba(56,189,248,0.2)] sm:text-sm">
      {label}
    </span>
    <div className="flex items-center gap-1.5 pr-3" aria-hidden="true">
      {rightNote && <span className="font-mono-tabular text-[11px] text-cyan-300/80">{rightNote}</span>}
      <span className="h-[2px] w-7 bg-cyan-400/40" />
      <span className="h-[2px] w-2.5 bg-cyan-300/50" />
      <span className="h-[2px] w-2 bg-pink-400/55" />
    </div>
  </div>
);

/**
 * Triple-chevron gradient bullet matching FOCUS list in the reference screenshot.
 */
const TripleChevron: React.FC = () => (
  <svg viewBox="0 0 28 18" className="h-4 w-6 shrink-0" aria-hidden="true">
    <path
      d="M2 2 L9 9 L2 16"
      fill="none"
      stroke="#38bdf8"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9 2 L16 9 L9 16"
      fill="none"
      stroke="#a855f7"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16 2 L23 9 L16 16"
      fill="none"
      stroke="#f472b6"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const HomeView: React.FC<HomeViewProps> = ({
  onExploreScenes,
  onSelectScene,
  onOpenJoinModal,
  focusMode = false,
}) => {
  const featuredScene = SCENES_DATA[0];
  const [showLive3D, setShowLive3D] = useState(false);
  const [presetId, setPresetId] = useState(featuredScene.cameraPresets[0].id);
  const [selectedPropId, setSelectedPropId] = useState<string | null>(null);
  const [scrollY, setScrollY] = useState(0);
  const [manualScatter, setManualScatter] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        setScrollY(Math.round(window.scrollY));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const morph = useMemo(() => computeHeroMorphState(scrollY), [scrollY]);
  const matrixAssembleProgress = useMemo(() => clamp01((scrollY - 110) / 260), [scrollY]);

  const heroOpacityClass =
    morph.logoOpacity > 0.78
      ? 'opacity-100 scale-100'
      : morph.logoOpacity > 0.48
        ? 'opacity-75 scale-[0.98]'
        : morph.logoOpacity > 0.2
          ? 'opacity-40 scale-95'
          : 'opacity-10 scale-90';

  return (
    <main
      className="relative z-10 mx-auto max-w-[960px] px-4 pt-5 pb-6 sm:px-6 sm:pt-7"
      data-scroll-progress={morph.progress.toFixed(2)}
    >
      {/* Sticky Scroll-Triggered Letter-Assembly & Pixel-Parcel Marquee */}
      <ParcelTickerBar
        morph={morph}
        onSelectScene={onSelectScene}
        onScrollTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      {/* Sliced Metallic Chrome INCEPTION Hero Logo + Custom GLSL Glitch Backdrop */}
      <div className="relative mb-6 flex flex-col items-center text-center sm:mb-7">
        <HeroGlitchShaderCanvas scrollProgress={morph.progress} />
        <h1 className="sr-only">INCEPTION</h1>
        <div className="relative z-10 w-full max-w-[540px] sm:max-w-[620px]">
          <img
            src="/assets/sliced/hero-inception.png"
            alt="INCEPTION logo with spinning top emblem"
            className={`w-full select-none object-contain transition-all duration-200 ${heroOpacityClass}`}
          />
          <HeroParcelOverlay morph={morph} />
        </div>
        <p className="relative z-10 -mt-1 text-lg font-bold italic tracking-wide text-white drop-shadow-[0_2px_14px_rgba(236,72,153,0.4)] sm:text-[1.85rem] sm:leading-tight">
          {COLLECTIVE_META.tagline}
        </p>
      </div>

      {/* Main 2-Column Layout matching the reference artwork */}
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12 lg:gap-5">
        {/* LEFT COLUMN: Core Statement + Focus + Holographic HUD (with Live 3D toggle) */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          {/* 1. CORE STATEMENT */}
          <section className="cyber-panel overflow-hidden rounded-xl pb-5">
            <ChamferTab label="Core Statement" rightNote={focusMode ? 'R&D Lab' : undefined} />
            <div className="px-5 sm:px-6">
              <h2 className="font-display text-base font-bold tracking-wide text-cyan-300 uppercase sm:text-[1.05rem]">
                {COLLECTIVE_META.missionTitle}
              </h2>
              <p className="mt-2 text-sm leading-snug text-slate-100 sm:text-[15px]">
                {COLLECTIVE_META.missionBody}
              </p>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => onExploreScenes()}
                  className="cyber-cta min-h-[40px] rounded-xl px-5 py-2 font-display text-xs font-bold tracking-wider text-white uppercase transition-all"
                >
                  Explore Scenes
                </button>
              </div>
            </div>
          </section>

          {/* 2. FOCUS */}
          <section className="cyber-panel overflow-hidden rounded-xl pb-5">
            <ChamferTab label="Focus" />
            <div className="px-5 sm:px-6">
              <h2 className="font-display text-sm font-bold tracking-wide text-cyan-300 uppercase sm:text-[15px]">
                {COLLECTIVE_META.focusTitle}
              </h2>
              <ul className="mt-3 space-y-2">
                {COLLECTIVE_META.focusPillars.map((pillar, idx) => (
                  <li key={pillar}>
                    <button
                      type="button"
                      onClick={() =>
                        onExploreScenes(
                          idx === 0 ? 'All' : idx === 1 ? 'Games' : idx === 2 ? 'Art' : 'Events',
                        )
                      }
                      className="group flex w-full items-center gap-3 rounded-md px-1 py-0.5 text-left text-base font-bold italic text-white transition-colors hover:bg-white/[0.04] hover:text-cyan-200 sm:text-[1.18rem]"
                    >
                      <TripleChevron />
                      <span>{pillar}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 3. BOTTOM-LEFT HOLOGRAPHIC HUD / INTERACTIVE 3D PREVIEW */}
          <section className="cyber-panel relative flex flex-1 flex-col justify-between overflow-hidden rounded-xl border-pink-500/30 p-2.5">
            {showLive3D ? (
              <div className="flex flex-1 flex-col justify-between">
                <div className="mb-2 flex items-center justify-between gap-2 px-1">
                  <p className="truncate font-display text-xs font-bold tracking-wider text-cyan-200 uppercase">
                    {featuredScene.title} ({featuredScene.coords.x}, {featuredScene.coords.y})
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowLive3D(false)}
                      className="rounded border border-slate-600 bg-slate-900/90 px-2 py-0.5 text-[11px] font-medium text-slate-300 hover:text-white"
                    >
                      HUD View
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectScene(featuredScene.id)}
                      className="rounded border border-cyan-400/40 bg-cyan-500/15 px-2 py-0.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/30 hover:text-white"
                    >
                      Inspect 3D
                    </button>
                  </div>
                </div>
                <ThreeDioramaViewport
                  theme={featuredScene.dioramaTheme}
                  sceneTitle={featuredScene.title}
                  cameraPresets={featuredScene.cameraPresets}
                  activePresetId={presetId}
                  onSelectPreset={setPresetId}
                  interactiveProps={featuredScene.interactiveProps}
                  selectedPropId={selectedPropId}
                  onSelectProp={setSelectedPropId}
                  compact
                />
              </div>
            ) : (
              <div className="relative flex-1 overflow-hidden rounded-lg">
                <img
                  src="/assets/sliced/hud-wireframe.png"
                  alt="Holographic R&D prototype schematic HUD"
                  className="h-full min-h-[210px] w-full rounded-lg object-cover"
                />
                <div className="absolute right-2.5 bottom-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowLive3D(true)}
                    className="rounded-md border border-cyan-400/45 bg-[#080d24]/90 px-2.5 py-1 font-display text-[11px] font-semibold tracking-wider text-cyan-200 uppercase transition-colors hover:border-pink-400/60 hover:text-white"
                  >
                    Live 3D Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectScene(featuredScene.id)}
                    className="rounded-md border border-pink-400/45 bg-[#120b28]/90 px-2.5 py-1 font-display text-[11px] font-semibold tracking-wider text-pink-200 uppercase transition-colors hover:border-cyan-400/60 hover:text-white"
                  >
                    Inspect Scene
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN: Role Lineup + Approach */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          {/* 1. ROLE LINEUP */}
          <section className="cyber-panel flex flex-1 flex-col overflow-hidden rounded-xl pb-5">
            <ChamferTab label="Role Lineup" />
            <div className="flex flex-1 flex-col justify-evenly gap-3 px-4 sm:px-5">
              {COLLECTIVE_ROLES.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => onOpenJoinModal(role.id)}
                  className="group flex w-full items-center gap-3 rounded-xl p-1.5 text-left transition-colors hover:bg-white/[0.04] sm:gap-4"
                >
                  <span className="sr-only">{role.number}</span>
                  <img
                    src={ROLE_ASSET_MAP[role.id]}
                    alt=""
                    aria-hidden="true"
                    className="h-24 w-[104px] shrink-0 object-contain transition-transform duration-200 group-hover:scale-[1.03] sm:h-[124px] sm:w-[136px]"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-sm font-bold tracking-wide text-cyan-300 uppercase transition-colors group-hover:text-white sm:text-base">
                      {role.title}
                    </h3>
                    <p className="mt-1 text-xs leading-snug text-slate-100 sm:text-sm">
                      {role.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* 2. APPROACH */}
          <section className="cyber-panel shrink-0 overflow-hidden rounded-xl pb-5">
            <ChamferTab label="Approach" />
            <div className="px-5 sm:px-6">
              <h2 className="font-display text-base font-bold tracking-wide text-cyan-300 uppercase sm:text-[1.05rem]">
                {COLLECTIVE_META.approachTitle}
              </h2>
              <p className="mt-2 text-sm leading-snug text-slate-100 sm:text-[15px]">
                {COLLECTIVE_META.approachBody}
              </p>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => onOpenJoinModal()}
                  className="cyber-cta min-h-[40px] rounded-xl px-6 py-2 font-display text-xs font-bold tracking-wider text-white uppercase transition-all"
                >
                  Join R&amp;D
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Dynamic Scroll-Assembled Pixel-Parcel Wordmark Matrix */}
      <PixelParcelMatrixSection
        assembleProgress={matrixAssembleProgress}
        isManualScattered={manualScatter}
        onToggleAssemble={() => setManualScatter((v) => !v)}
      />
    </main>
  );
};
