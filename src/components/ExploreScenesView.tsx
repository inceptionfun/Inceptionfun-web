import React, { useMemo, useState } from 'react';
import { Heart, Search, Shuffle, SlidersHorizontal } from 'lucide-react';
import {
  COLLECTIVE_META,
  type DioramaThemeId,
  type MetaverseScene,
  type SceneCategory,
  type SceneDistinction,
  type SceneStatus,
} from '../data/scenes';
import {
  filterAndSortScenes,
  formatCoords,
  type SceneFilterState,
  type SceneSortOption,
} from '../utils/sceneLogic';
import { cardGlitchCssVars } from '../utils/glitchStyle';

interface ExploreScenesViewProps {
  scenes: MetaverseScene[];
  thumbnails: Partial<Record<DioramaThemeId, string>>;
  favorites: string[];
  onToggleFavorite: (sceneId: string) => void;
  onSelectScene: (sceneId: string) => void;
  onRandomTeleport: () => void;
  initialCategory?: 'All' | SceneCategory;
}

const IsometricFallbackArt: React.FC<{ accent: string; secondary: string; title: string }> = ({
  accent,
  secondary,
  title,
}) => (
  <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#070b1e]">
    <svg viewBox="0 0 240 150" className="h-full w-full opacity-90" aria-hidden="true">
      <defs>
        <linearGradient id={`iso-${title.replace(/\s+/g, '')}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
          <stop offset="100%" stopColor={secondary} stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <polygon
        points="120,25 205,70 120,115 35,70"
        fill={`url(#iso-${title.replace(/\s+/g, '')})`}
        stroke={accent}
        strokeWidth="1.5"
      />
      <polygon points="35,70 120,115 120,130 35,85" fill="#0f172a" stroke={accent} strokeOpacity="0.5" />
      <polygon points="205,70 120,115 120,130 205,85" fill="#1e293b" stroke={secondary} strokeOpacity="0.5" />
      <circle cx="120" cy="68" r="14" fill="none" stroke={secondary} strokeWidth="2" />
    </svg>
  </div>
);

export const ExploreScenesView: React.FC<ExploreScenesViewProps> = ({
  scenes,
  thumbnails,
  favorites,
  onToggleFavorite,
  onSelectScene,
  onRandomTeleport,
  initialCategory = 'All',
}) => {
  const [filters, setFilters] = useState<SceneFilterState>({
    category: initialCategory,
    status: 'All',
    distinction: 'All',
    sortBy: 'rating-desc',
    search: '',
  });
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [previewSceneId, setPreviewSceneId] = useState<string>(scenes[0]?.id ?? '');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeFilterCount =
    (filters.category !== 'All' ? 1 : 0) +
    (filters.status !== 'All' ? 1 : 0) +
    (filters.distinction !== 'All' ? 1 : 0) +
    (filters.search.trim() ? 1 : 0) +
    (onlyFavorites ? 1 : 0);

  const filteredScenes = useMemo(() => {
    const base = filterAndSortScenes(scenes, filters);
    return onlyFavorites ? base.filter((s) => favorites.includes(s.id)) : base;
  }, [scenes, filters, onlyFavorites, favorites]);

  const previewScene =
    scenes.find((s) => s.id === previewSceneId) ?? filteredScenes[0] ?? scenes[0];

  const categories: Array<'All' | SceneCategory> = ['All', 'Games', 'Events', 'Art', 'Wearables'];
  const statuses: Array<'All' | SceneStatus> = ['All', 'Live', 'Under Dev'];
  const distinctions: Array<'All' | SceneDistinction> = [
    'All',
    'R&D Prototype',
    'Finalized Scene',
  ];

  return (
    <main className="relative z-10 mx-auto max-w-6xl px-4 py-7 sm:px-6">
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-xl font-bold tracking-wide text-white uppercase sm:text-3xl">
            Explore Scenes
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">
            Interactive Decentraland prototypes and live spatial worlds. Click any scene to launch the 3D diorama.
          </p>
        </div>
        <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
          <span className="font-mono-tabular">
            Showing {filteredScenes.length} of {scenes.length} scenes
          </span>
        </div>
      </div>

      {/* Mobile & Tablet Quick Filter + Random Teleport Bar */}
      <div className="mb-4 flex items-center gap-2.5 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((v) => !v)}
          aria-expanded={mobileFiltersOpen}
          className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg border border-cyan-400/35 bg-[#080d22] px-3 py-2 text-xs font-semibold text-cyan-200"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {mobileFiltersOpen ? 'Hide Filters' : 'Filters'}
            {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </span>
        </button>
        <button
          type="button"
          onClick={onRandomTeleport}
          className="cyber-cta inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-white uppercase"
        >
          <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Random Scene</span>
        </button>
      </div>

      {/* Main Grid + Right Filter & Random Teleport Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Scene Cards Grid */}
        <div className="lg:col-span-8">
          {filteredScenes.length === 0 ? (
            <div className="cyber-panel flex flex-col items-center justify-center rounded-xl p-12 text-center">
              <p className="font-display text-base font-semibold text-white">
                No scenes match your current filters
              </p>
              <p className="mt-1.5 text-sm text-slate-400">
                Reset filters or clear your search query to view all Decentraland prototypes.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilters({
                    category: 'All',
                    status: 'All',
                    distinction: 'All',
                    sortBy: 'rating-desc',
                    search: '',
                  });
                  setOnlyFavorites(false);
                }}
                className="mt-4 rounded-md border border-cyan-400/50 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2" data-testid="scenes-grid">
              {filteredScenes.map((scene, index) => {
                const isFav = favorites.includes(scene.id);
                const thumbUrl = thumbnails[scene.dioramaTheme];
                return (
                  <article
                    key={scene.id}
                    data-testid={`explore-card-${scene.id}`}
                    style={cardGlitchCssVars(index, scene.id)}
                    onMouseEnter={() => setPreviewSceneId(scene.id)}
                    className="cyber-panel explore-glitch-card group flex flex-col overflow-hidden rounded-xl"
                  >
                    {/* Retro Window Title Dots Bar matching Screenshot 2 */}
                    <div className="flex items-center justify-between border-b border-cyan-400/20 bg-[#0a0f28] px-3 py-1.5">
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="h-2 w-2 rounded-full bg-cyan-400/70" />
                        <span className="h-2 w-2 rounded-full bg-pink-400/70" />
                        <span className="h-2 w-2 rounded-full bg-slate-500/70" />
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(scene.id)}
                        aria-label={
                          isFav
                            ? `Remove ${scene.title} from favorites`
                            : `Add ${scene.title} to favorites`
                        }
                        className="rounded p-1 text-slate-400 transition-colors hover:text-pink-300"
                      >
                        <Heart
                          className={`h-3.5 w-3.5 ${
                            isFav ? 'fill-pink-400 text-pink-400' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {/* 3D Isometric Preview Image with Chromatic Glitch Slices */}
                    <button
                      type="button"
                      onClick={() => onSelectScene(scene.id)}
                      className="relative aspect-[16/10] w-full overflow-hidden bg-[#070b1e] text-left focus-visible:outline-offset-[-2px]"
                      aria-label={`Open 3D preview for ${scene.title}`}
                    >
                      {thumbUrl ? (
                        <>
                          <img
                            src={thumbUrl}
                            alt={`${scene.title} isometric 3D diorama`}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                          <img
                            src={thumbUrl}
                            alt=""
                            aria-hidden="true"
                            referrerPolicy="no-referrer"
                            className="explore-glitch-slice-cyan absolute inset-0 h-full w-full object-cover mix-blend-screen"
                          />
                          <img
                            src={thumbUrl}
                            alt=""
                            aria-hidden="true"
                            referrerPolicy="no-referrer"
                            className="explore-glitch-slice-magenta absolute inset-0 h-full w-full object-cover mix-blend-screen"
                          />
                        </>
                      ) : (
                        <>
                          <IsometricFallbackArt
                            accent={scene.accentHex}
                            secondary={scene.secondaryHex}
                            title={scene.title}
                          />
                          <div
                            aria-hidden="true"
                            className="explore-glitch-slice-cyan absolute inset-0 mix-blend-screen"
                          >
                            <IsometricFallbackArt
                              accent="#38bdf8"
                              secondary="#818cf8"
                              title={`${scene.title}-cyan`}
                            />
                          </div>
                          <div
                            aria-hidden="true"
                            className="explore-glitch-slice-magenta absolute inset-0 mix-blend-screen"
                          >
                            <IsometricFallbackArt
                              accent="#ec4899"
                              secondary="#a855f7"
                              title={`${scene.title}-magenta`}
                            />
                          </div>
                        </>
                      )}
                      <div
                        aria-hidden="true"
                        className="explore-glitch-scan absolute inset-0"
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#080d22] to-transparent" />
                      <span className="pointer-events-none absolute right-2.5 bottom-2 rounded border border-cyan-400/30 bg-[#070b1e]/90 px-2 py-0.5 text-[11px] font-medium text-cyan-200">
                        Open 3D Scene
                      </span>
                    </button>

                    {/* Card Details */}
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <button
                          type="button"
                          onClick={() => onSelectScene(scene.id)}
                          className="explore-glitch-title text-left font-display text-sm font-bold tracking-wide text-cyan-200 uppercase hover:text-white"
                        >
                          {scene.title}
                        </button>
                        <p className="mt-1 font-mono-tabular text-xs font-medium text-slate-200">
                          VISIT: {formatCoords(scene.coords)}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300">
                          {scene.shortDesc}
                        </p>
                      </div>

                      {/* Zero-pill clean unboxed metadata */}
                      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-2.5 text-[11px] text-slate-400">
                        <span>{scene.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className={scene.status === 'Live' ? 'text-cyan-300' : 'text-amber-300'}>
                          {scene.status}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{scene.distinction}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular text-slate-200">★ {scene.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Sidebar (and collapsible mobile top filter drawer) */}
        <aside
          className={`lg:col-span-4 lg:order-last ${
            mobileFiltersOpen ? 'order-first block' : 'hidden lg:block'
          }`}
        >
          <div className="cyber-panel sticky top-4 flex flex-col gap-5 rounded-xl p-5">
            {/* Live Preview Card for currently hovered scene */}
            {previewScene && (
              <div>
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-display font-semibold text-cyan-300 uppercase">
                    Scene Spotlight
                  </span>
                  <span className="font-mono-tabular text-slate-400">
                    {formatCoords(previewScene.coords)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectScene(previewScene.id)}
                  className="block aspect-[16/10] w-full overflow-hidden rounded-lg border border-cyan-400/30 bg-[#070b1e] text-left"
                >
                  {thumbnails[previewScene.dioramaTheme] ? (
                    <img
                      src={thumbnails[previewScene.dioramaTheme]}
                      alt={`${previewScene.title} spotlight`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <IsometricFallbackArt
                      accent={previewScene.accentHex}
                      secondary={previewScene.secondaryHex}
                      title={previewScene.title}
                    />
                  )}
                </button>
                <p className="mt-2 font-display text-xs font-bold text-white uppercase">
                  {previewScene.title}
                </p>
              </div>
            )}

            {/* Search Input */}
            <div>
              <label htmlFor="scene-search" className="mb-1.5 block text-xs font-semibold text-cyan-200 uppercase">
                Search
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-400" />
                <input
                  id="scene-search"
                  type="search"
                  value={filters.search}
                  onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
                  placeholder="Title, coords, or mechanic..."
                  className="w-full rounded-lg border border-cyan-400/30 bg-[#070b1e] py-2 pr-3 pl-8 text-xs text-white placeholder-slate-500"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-cyan-200 uppercase">
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                Category
              </span>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, category: cat }))}
                    className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      filters.category === cat
                        ? 'bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400/60'
                        : 'bg-[#070b1e] text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Status Filter */}
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-cyan-200 uppercase">
                Status
              </span>
              <div className="flex flex-wrap gap-1.5">
                {statuses.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, status: st }))}
                    className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      filters.status === st
                        ? 'bg-pink-500/25 text-pink-200 ring-1 ring-pink-400/60'
                        : 'bg-[#070b1e] text-slate-400 hover:text-white'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Rating / Sort */}
            <div>
              <label htmlFor="scene-sort" className="mb-1.5 block text-xs font-semibold text-cyan-200 uppercase">
                Rating &amp; Sort
              </label>
              <select
                id="scene-sort"
                value={filters.sortBy}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, sortBy: e.target.value as SceneSortOption }))
                }
                className="w-full rounded-lg border border-cyan-400/30 bg-[#070b1e] px-3 py-2 text-xs text-slate-100"
              >
                <option value="rating-desc">Rating: High to Low</option>
                <option value="footfall-desc">24h Footfall: Highest</option>
                <option value="newest">Created: Chronological</option>
              </select>
            </div>

            {/* Distinction Filter */}
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-cyan-200 uppercase">
                Distinction
              </span>
              <div className="flex flex-wrap gap-1.5">
                {distinctions.map((dist) => (
                  <button
                    key={dist}
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, distinction: dist }))}
                    className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      filters.distinction === dist
                        ? 'bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400/60'
                        : 'bg-[#070b1e] text-slate-400 hover:text-white'
                    }`}
                  >
                    {dist}
                  </button>
                ))}
              </div>
            </div>

            {/* Favorites Only Toggle */}
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-[#070b1e] px-3 py-2 text-xs text-slate-200">
              <span>Favorites Only ({favorites.length})</span>
              <input
                type="checkbox"
                checked={onlyFavorites}
                onChange={(e) => setOnlyFavorites(e.target.checked)}
                className="h-4 w-4 accent-pink-400"
              />
            </label>

            {/* Primary CTA: Teleport to Random Scene */}
            <button
              type="button"
              onClick={onRandomTeleport}
              className="cyber-cta flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 font-display text-xs font-bold tracking-wider text-white uppercase transition-all"
            >
              <Shuffle className="h-4 w-4" />
              <span>Teleport to Random Scene</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Bottom Metrics Strip matching Screenshot 2 */}
      <section
        aria-label="Collective Live Metrics"
        className="mt-8 grid grid-cols-1 gap-3 rounded-xl border border-cyan-400/25 bg-[#080d22]/90 px-5 py-3.5 text-center sm:grid-cols-3"
      >
        <div className="text-xs sm:text-sm">
          <span className="text-slate-400">Active Users: </span>
          <span className="font-mono-tabular font-semibold text-cyan-300">
            {COLLECTIVE_META.stats.activeUsers.toLocaleString()}
          </span>
        </div>
        <div className="text-xs sm:text-sm">
          <span className="text-slate-400">Scenes Live: </span>
          <span className="font-mono-tabular font-semibold text-pink-300">
            {COLLECTIVE_META.stats.scenesLive}
          </span>
        </div>
        <div className="text-xs sm:text-sm">
          <span className="text-slate-400">Next R&amp;D Drop: </span>
          <span className="font-mono-tabular font-semibold text-white">
            {COLLECTIVE_META.stats.nextDrop}
          </span>
        </div>
      </section>
    </main>
  );
};
