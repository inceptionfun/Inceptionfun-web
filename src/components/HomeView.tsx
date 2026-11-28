import React, { useState } from 'react';
import {
  COLLECTIVE_META,
  COLLECTIVE_ROLES,
  SCENES_DATA,
  type CollectiveRole,
} from '../data/scenes';
import { ThreeDioramaViewport } from './ThreeDioramaViewport';

interface HomeViewProps {
  onExploreScenes: (initialCategory?: string) => void;
  onSelectScene: (sceneId: string) => void;
  onOpenJoinModal: (roleId?: CollectiveRole['id']) => void;
  focusMode?: boolean;
}

/**
 * Stylized chrome-synthwave INCEPTION hero logo matching the reference design
 * (mirrored И, backwards Ǝ, and spinning top perched on the O).
 */
const HeroWordmark: React.FC = () => (
  <div className="mb-7 flex flex-col items-center text-center sm:mb-8">
    <div className="relative inline-flex items-center justify-center select-none">
      {/* Spinning top floating over the O */}
      <svg
        viewBox="0 0 64 52"
        className="pointer-events-none absolute -top-6 right-[12.5%] h-10 w-12 sm:-top-8 sm:h-12 sm:w-14"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="spinTopGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="55%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#f472b6" />
          </linearGradient>
        </defs>
        <g transform="rotate(-14 32 26)">
          <path d="M32 6 L32 13" stroke="#7dd3fc" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="32" cy="19" rx="18" ry="6" fill="#1e1b4b" stroke="url(#spinTopGrad)" strokeWidth="2.4" />
          <path d="M16 21 L32 45 L48 21" fill="url(#spinTopGrad)" fillOpacity="0.82" stroke="#bae6fd" strokeWidth="1.6" />
          <ellipse cx="32" cy="30" rx="22" ry="6.5" fill="none" stroke="#38bdf8" strokeOpacity="0.55" strokeWidth="1.4" />
        </g>
      </svg>

      <h1
        aria-label="INCEPTION"
        className="font-display flex items-center justify-center text-[2.35rem] leading-none font-extrabold sm:text-6xl md:text-[4.25rem]"
      >
        <span className="inception-wordmark inline-block px-[0.06em]">I</span>
        <span className="inception-wordmark inline-block scale-x-[-1] px-[0.06em]">N</span>
        <span className="inception-wordmark inline-block px-[0.06em]">C</span>
        <span className="inception-wordmark inline-block scale-x-[-1] px-[0.06em]">E</span>
        <span className="inception-wordmark inline-block tracking-[0.12em] pl-[0.06em]">PTION</span>
      </h1>
    </div>

    <p className="mt-2.5 text-lg font-semibold italic tracking-wide text-slate-100 drop-shadow-[0_2px_12px_rgba(236,72,153,0.35)] sm:text-2xl">
      {COLLECTIVE_META.tagline}
    </p>
  </div>
);

/**
 * Chamfered top-left tab header matching the reference panel frames.
 */
const ChamferTab: React.FC<{ label: string; rightNote?: string }> = ({ label, rightNote }) => (
  <div className="mb-4 flex items-center justify-between gap-3">
    <span className="inline-block rounded-br-lg border-r border-b border-cyan-400/45 bg-[#121a3a] px-3.5 py-1 font-display text-xs font-bold tracking-wider text-cyan-100 uppercase">
      {label}
    </span>
    <div className="flex items-center gap-2 pr-2" aria-hidden="true">
      {rightNote && <span className="font-mono-tabular text-[11px] text-slate-400">{rightNote}</span>}
      <span className="h-[2px] w-8 bg-cyan-400/40" />
      <span className="h-[2px] w-3 bg-pink-400/50" />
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
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9 2 L16 9 L9 16"
      fill="none"
      stroke="#a855f7"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16 2 L23 9 L16 16"
      fill="none"
      stroke="#f472b6"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Rich role avatar illustrations matching the 3 characters in ROLE LINEUP.
 */
const RoleIllustration: React.FC<{ roleId: CollectiveRole['id'] }> = ({ roleId }) => {
  if (roleId === 'architect') {
    return (
      <svg viewBox="0 0 80 80" className="h-16 w-16 shrink-0 sm:h-20 sm:w-20" aria-hidden="true">
        <defs>
          <pattern id="archGrid" width="8" height="8" patternUnits="userSpaceOnUse">
            <path d="M 8 0 L 0 0 0 8" fill="none" stroke="#38bdf8" strokeOpacity="0.22" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect x="6" y="8" width="68" height="64" rx="10" fill="url(#archGrid)" stroke="#38bdf8" strokeOpacity="0.35" />
        {/* Drafting triangle */}
        <path d="M46 18 L66 18 L66 38 Z" fill="none" stroke="#38bdf8" strokeWidth="2" />
        <path d="M52 54 L66 30 L72 58 Z" fill="none" stroke="#60a5fa" strokeWidth="1.8" />
        {/* Character */}
        <path d="M22 68 C22 54 50 54 50 68 Z" fill="#334155" stroke="#7dd3fc" strokeWidth="1.5" />
        <circle cx="36" cy="37" r="11" fill="#f1c7a5" />
        <path d="M25 35 C25 23 47 23 47 35 C44 29 28 29 25 35 Z" fill="#475569" />
        <path d="M26 39 C26 47 46 47 46 39 C44 45 28 45 26 39 Z" fill="#475569" />
        <circle cx="32" cy="36" r="1.4" fill="#0f172a" />
        <circle cx="40" cy="36" r="1.4" fill="#0f172a" />
        {/* Crossed ruler */}
        <path d="M10 48 L26 64 M26 48 L10 64" stroke="#f472b6" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (roleId === 'tester') {
    return (
      <svg viewBox="0 0 80 80" className="h-16 w-16 shrink-0 sm:h-20 sm:w-20" aria-hidden="true">
        <rect x="8" y="14" width="64" height="36" rx="6" fill="#0f172a" stroke="#ec4899" strokeOpacity="0.45" />
        <polyline
          points="14,42 26,32 36,36 48,22 64,28"
          fill="none"
          stroke="#f472b6"
          strokeWidth="2"
        />
        {/* Character */}
        <path d="M24 68 C24 53 56 53 56 68 Z" fill="#1e3a8a" stroke="#38bdf8" strokeWidth="1.5" />
        <circle cx="40" cy="36" r="11" fill="#f1c7a5" />
        <path d="M29 33 C29 21 51 21 51 33 C47 28 33 28 29 33 Z" fill="#334155" />
        <path d="M30 38 C30 46 50 46 50 38 C47 44 33 44 30 38 Z" fill="#334155" />
        <circle cx="36" cy="35" r="1.4" fill="#0f172a" />
        <circle cx="44" cy="35" r="1.4" fill="#0f172a" />
        {/* Dual gamepads */}
        <rect x="10" y="54" width="24" height="14" rx="6" fill="#38bdf8" stroke="#bae6fd" strokeWidth="1.2" />
        <rect x="46" y="54" width="24" height="14" rx="6" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="1.2" />
        <circle cx="28" cy="61" r="2" fill="#0f172a" />
        <circle cx="64" cy="61" r="2" fill="#ec4899" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 80" className="h-16 w-16 shrink-0 sm:h-20 sm:w-20" aria-hidden="true">
      <rect x="10" y="14" width="24" height="22" rx="4" fill="#0f172a" stroke="#38bdf8" strokeOpacity="0.4" />
      {/* VR Headset icon top-right */}
      <rect x="48" y="14" width="24" height="15" rx="4" fill="#e2e8f0" stroke="#38bdf8" strokeWidth="1.5" />
      <rect x="52" y="18" width="16" height="7" rx="2" fill="#0f172a" />
      {/* Character */}
      <path d="M24 68 C24 53 56 53 56 68 Z" fill="#334155" stroke="#a855f7" strokeWidth="1.5" />
      <circle cx="40" cy="36" r="11" fill="#f1c7a5" />
      <path d="M29 33 C29 20 51 20 51 33 C47 28 33 28 29 33 Z" fill="#334155" />
      <path d="M30 38 C30 46 50 46 50 38 C47 44 33 44 30 38 Z" fill="#334155" />
      <circle cx="36" cy="35" r="1.4" fill="#0f172a" />
      <circle cx="44" cy="35" r="1.4" fill="#0f172a" />
      {/* Cameras */}
      <rect x="10" y="52" width="22" height="16" rx="3" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
      <circle cx="21" cy="60" r="4.5" fill="#0f172a" stroke="#7dd3fc" strokeWidth="1.5" />
      <rect x="48" y="54" width="22" height="15" rx="3" fill="#1e293b" stroke="#ec4899" strokeWidth="1.5" />
      <circle cx="59" cy="61.5" r="4.2" fill="#0f172a" stroke="#f472b6" strokeWidth="1.5" />
    </svg>
  );
};

export const HomeView: React.FC<HomeViewProps> = ({
  onExploreScenes,
  onSelectScene,
  onOpenJoinModal,
  focusMode = false,
}) => {
  const featuredScene = SCENES_DATA[0];
  const [presetId, setPresetId] = useState(featuredScene.cameraPresets[0].id);
  const [selectedPropId, setSelectedPropId] = useState<string | null>(null);

  return (
    <main className="relative z-10 mx-auto max-w-5xl px-4 pt-6 pb-8 sm:px-6 sm:pt-8">
      {/* Centered Hero Logo & Tagline matching reference screenshot */}
      <HeroWordmark />

      {/* Main 2-Column Layout matching reference screenshot */}
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-6">
        {/* LEFT COLUMN: Core Statement + Focus + Bottom-Left 3D Prototype HUD */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          {/* 1. CORE STATEMENT */}
          <section className="cyber-panel overflow-hidden rounded-xl pb-6">
            <ChamferTab label="Core Statement" rightNote={focusMode ? 'R&D Lab' : undefined} />
            <div className="px-5 sm:px-6">
              <h2 className="font-display text-base font-bold tracking-wide text-cyan-200 uppercase sm:text-lg">
                {COLLECTIVE_META.missionTitle}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
                {COLLECTIVE_META.missionBody}
              </p>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => onExploreScenes()}
                  className="cyber-cta min-h-[42px] rounded-md px-5 py-2.5 font-display text-xs font-bold tracking-wider text-white uppercase transition-all"
                >
                  Explore Scenes
                </button>
              </div>
            </div>
          </section>

          {/* 2. FOCUS */}
          <section className="cyber-panel overflow-hidden rounded-xl pb-6">
            <ChamferTab label="Focus" />
            <div className="px-5 sm:px-6">
              <h2 className="font-display text-sm font-bold tracking-wide text-cyan-200 uppercase sm:text-base">
                {COLLECTIVE_META.focusTitle}
              </h2>
              <ul className="mt-3.5 space-y-2.5">
                {COLLECTIVE_META.focusPillars.map((pillar, idx) => (
                    <li key={pillar}>
                      <button
                        type="button"
                        onClick={() =>
                          onExploreScenes(
                            idx === 0 ? 'All' : idx === 1 ? 'Games' : idx === 2 ? 'Art' : 'Events',
                          )
                        }
                        className="group flex w-full items-center gap-3 rounded-md px-1 py-1 text-left text-base font-semibold italic text-slate-100 transition-colors hover:bg-white/[0.04] hover:text-cyan-200 sm:text-lg"
                      >
                        <TripleChevron />
                        <span>{pillar}</span>
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          </section>

          {/* 3. BOTTOM-LEFT HOLOGRAPHIC 3D PREVIEW HUD (aligns bottom with Approach card) */}
          <section className="cyber-panel relative flex flex-1 flex-col justify-between overflow-hidden rounded-xl border-pink-500/30 p-3.5">
            <div className="mb-2 flex items-center justify-between gap-2 px-1">
              <div className="min-w-0">
                <p className="truncate font-display text-xs font-bold tracking-wider text-cyan-200 uppercase">
                  {featuredScene.title} ({featuredScene.coords.x}, {featuredScene.coords.y})
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectScene(featuredScene.id)}
                className="shrink-0 rounded border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/30 hover:text-white"
              >
                Inspect 3D Scene
              </button>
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
          </section>
        </div>

        {/* RIGHT COLUMN: Role Lineup + Approach */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          {/* 1. ROLE LINEUP */}
          <section className="cyber-panel flex flex-1 flex-col overflow-hidden rounded-xl pb-6">
            <ChamferTab label="Role Lineup" />
            <div className="flex flex-1 flex-col justify-between gap-4 px-5 sm:px-6">
              {COLLECTIVE_ROLES.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => onOpenJoinModal(role.id)}
                  className="group flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-white/[0.04] sm:gap-4"
                >
                  <span className="self-start pt-1 font-display text-xl font-bold text-cyan-300">
                    {role.number}
                  </span>
                  <RoleIllustration roleId={role.id} />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-sm font-bold tracking-wide text-cyan-200 uppercase transition-colors group-hover:text-white sm:text-base">
                      {role.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-200 sm:text-sm">
                      {role.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* 2. APPROACH */}
          <section className="cyber-panel shrink-0 overflow-hidden rounded-xl pb-6">
            <ChamferTab label="Approach" />
            <div className="px-5 sm:px-6">
              <h2 className="font-display text-base font-bold tracking-wide text-cyan-200 uppercase sm:text-lg">
                {COLLECTIVE_META.approachTitle}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
                {COLLECTIVE_META.approachBody}
              </p>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => onOpenJoinModal()}
                  className="cyber-cta min-h-[42px] rounded-md px-6 py-2.5 font-display text-xs font-bold tracking-wider text-white uppercase transition-all"
                >
                  Join R&amp;D
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};
