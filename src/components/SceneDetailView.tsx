import React, { useState } from 'react';
import { ArrowLeft, Flag, Heart, Sparkles } from 'lucide-react';
import type { DioramaThemeId, MetaverseScene } from '../data/scenes';
import { formatCoords } from '../utils/sceneLogic';
import { ThreeDioramaViewport } from './ThreeDioramaViewport';

interface SceneDetailViewProps {
  scene: MetaverseScene;
  allScenes: MetaverseScene[];
  thumbnails: Partial<Record<DioramaThemeId, string>>;
  isFavorite: boolean;
  onToggleFavorite: (sceneId: string) => void;
  onBackToExplore: () => void;
  onSelectScene: (sceneId: string) => void;
  onOpenReportModal: () => void;
  onOpenTeleportModal: () => void;
}

export const SceneDetailView: React.FC<SceneDetailViewProps> = ({
  scene,
  allScenes,
  thumbnails,
  isFavorite,
  onToggleFavorite,
  onBackToExplore,
  onSelectScene,
  onOpenReportModal,
  onOpenTeleportModal,
}) => {
  const [activePresetId, setActivePresetId] = useState<string>(
    scene.cameraPresets[0]?.id ?? 'iso',
  );
  const [selectedPropId, setSelectedPropId] = useState<string | null>(null);

  // Sync preset when switching scenes
  React.useEffect(() => {
    setActivePresetId(scene.cameraPresets[0]?.id ?? 'iso');
    setSelectedPropId(null);
  }, [scene.id, scene.cameraPresets]);

  const activePresetIndex = Math.max(
    0,
    scene.cameraPresets.findIndex((p) => p.id === activePresetId),
  );

  // Also offer sibling scenes in the gallery switcher if desired
  const relatedScenes = allScenes.filter((s) => s.id !== scene.id).slice(0, 3);

  return (
    <main className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToExplore}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Explore Scenes</span>
        </button>

        <span className="font-mono-tabular text-xs text-slate-400">
          Parcel {formatCoords(scene.coords)} · ★ {scene.rating.toFixed(1)}
        </span>
      </div>

      {/* Main Frame matching Screenshot 1 */}
      <section className="cyber-panel rounded-2xl p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT COLUMN: Large Interactive 3D Viewport + Scene Gallery */}
          <div className="flex flex-col gap-4 lg:col-span-7">
            <ThreeDioramaViewport
              theme={scene.dioramaTheme}
              sceneTitle={scene.title}
              cameraPresets={scene.cameraPresets}
              activePresetId={activePresetId}
              onSelectPreset={setActivePresetId}
              interactiveProps={scene.interactiveProps}
              selectedPropId={selectedPropId}
              onSelectProp={setSelectedPropId}
              onToggleFullscreen={onOpenTeleportModal}
            />

            {/* Scene Gallery: Camera Views + Quick Scene Switcher */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                  Scene Gallery — Camera Views
                </h2>
                <span className="text-[11px] text-slate-400">
                  {scene.cameraPresets[activePresetIndex]?.caption}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {scene.cameraPresets.slice(0, 3).map((preset, idx) => {
                  const isActive = preset.id === activePresetId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setActivePresetId(preset.id)}
                      className={`group relative overflow-hidden rounded-lg border text-left transition-all ${
                        isActive
                          ? 'border-cyan-400 ring-1 ring-cyan-400/60'
                          : 'border-white/15 hover:border-pink-400/50'
                      }`}
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#070b1e]">
                        {thumbnails[scene.dioramaTheme] ? (
                          <img
                            src={thumbnails[scene.dioramaTheme]}
                            alt={`${scene.title} ${preset.label}`}
                            referrerPolicy="no-referrer"
                            className={`h-full w-full object-cover transition-transform duration-300 ${
                              idx === 1
                                ? 'scale-125 object-center'
                                : idx === 2
                                  ? 'scale-125 object-right-top'
                                  : ''
                            }`}
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[11px] text-slate-400">
                            {preset.label}
                          </div>
                        )}
                      </div>
                      <div className="relative z-10 border-t border-white/10 bg-[#080d22] px-2.5 py-1.5">
                        <p className="truncate text-[11px] font-medium text-slate-100">
                          {preset.label}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Pagination Dots matching Screenshot 1 */}
              <div className="mt-3 flex items-center justify-center gap-2" aria-label="Camera views">
                {scene.cameraPresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setActivePresetId(preset.id)}
                    aria-label={`Switch camera to ${preset.label}`}
                    className={`h-2 rounded-full transition-all ${
                      preset.id === activePresetId
                        ? 'w-5 bg-cyan-400'
                        : 'w-2 bg-slate-600 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Scene Metadata & Actions matching Screenshot 1 */}
          <div className="flex flex-col justify-between gap-5 lg:col-span-5">
            <div>
              <h1
                className="font-display text-2xl font-bold tracking-wide text-cyan-200 uppercase sm:text-3xl"
                style={{ textWrap: 'balance' }}
              >
                {scene.title}
              </h1>

              {/* Clean unboxed distinction & status line */}
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-medium text-pink-300">
                <span>{scene.distinction}</span>
                <span aria-hidden="true">·</span>
                <span className={scene.status === 'Live' ? 'text-cyan-300' : 'text-amber-300'}>
                  {scene.status}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-slate-300">{scene.category}</span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-200">{scene.fullDesc}</p>

              {/* Key Mechanics (clickable to inspect corresponding 3D prop!) */}
              <div className="mt-5">
                <h2 className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                  Key Mechanics
                </h2>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-200">
                  {scene.keyMechanics.map((mech) => {
                    const matchedProp = scene.interactiveProps.find(
                      (p) => p.mechanic.toLowerCase() === mech.toLowerCase(),
                    );
                    if (matchedProp) {
                      const isSel = selectedPropId === matchedProp.id;
                      return (
                        <li key={mech}>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedPropId(isSel ? null : matchedProp.id)
                            }
                            className={`inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 text-left transition-colors ${
                              isSel
                                ? 'bg-pink-500/20 text-pink-200'
                                : 'hover:bg-cyan-500/15 hover:text-cyan-200'
                            }`}
                          >
                            <Sparkles className="h-3 w-3 text-cyan-300" aria-hidden="true" />
                            <span>{mech}</span>
                            <span className="text-[11px] text-slate-400">(inspect 3D)</span>
                          </button>
                        </li>
                      );
                    }
                    return (
                      <li key={mech} className="px-1.5 py-0.5 text-slate-300">
                        {mech}
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Location, Owner, Created, Status */}
              <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-white/10 pt-4 text-xs">
                <div>
                  <dt className="font-semibold text-cyan-300">Location</dt>
                  <dd className="mt-0.5 font-mono-tabular text-slate-200">{scene.locationLabel}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-cyan-300">Owner</dt>
                  <dd className="mt-0.5 text-slate-200">{scene.owner}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-cyan-300">Created</dt>
                  <dd className="mt-0.5 text-slate-200">{scene.created}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-cyan-300">Status</dt>
                  <dd className="mt-0.5 text-slate-200">{scene.statusDetail}</dd>
                </div>
              </dl>
            </div>

            {/* Action Buttons matching Screenshot 1 */}
            <div className="flex flex-col gap-3 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={onOpenTeleportModal}
                className="cyber-cta min-h-[44px] w-full rounded-xl px-5 py-3.5 text-center font-display text-xs font-bold tracking-wider text-white uppercase transition-all sm:text-sm"
              >
                Teleport to Scene ({formatCoords(scene.coords)})
              </button>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(scene.id)}
                  aria-pressed={isFavorite}
                  className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold tracking-wide uppercase transition-colors ${
                    isFavorite
                      ? 'border-pink-400/70 bg-pink-500/20 text-pink-200'
                      : 'border-cyan-400/35 bg-[#080d22] text-cyan-200 hover:border-pink-400/50 hover:text-white'
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-pink-400 text-pink-400' : ''}`} />
                  <span>{isFavorite ? 'Favorited' : 'Favorite'}</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenReportModal}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-cyan-400/35 bg-[#080d22] px-3 py-2.5 text-xs font-semibold tracking-wide text-slate-200 uppercase transition-colors hover:border-amber-400/50 hover:text-white"
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span>Report Issue</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Info Ticker Bar matching Screenshot 1 */}
        <div className="mt-6 flex flex-col items-start justify-between gap-2 rounded-xl border border-cyan-400/20 bg-[#060918] px-4 py-3 text-xs text-slate-300 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
          <span>
            <strong className="text-cyan-300">Upcoming Drop:</strong> {scene.upcomingDrop}
          </span>
          <span className="hidden text-slate-600 sm:inline">/</span>
          <span>
            <strong className="text-pink-300">Highlight:</strong> {scene.highlightNote}
          </span>
          <span className="hidden text-slate-600 sm:inline">/</span>
          <span className="font-mono-tabular">
            <strong className="text-cyan-300">Scene Footfall:</strong>{' '}
            {scene.footfall24h.toLocaleString()} Users (Last 24h)
          </span>
        </div>
      </section>

      {/* Related Worlds Strip */}
      <section className="mt-8">
        <h2 className="mb-3 font-display text-sm font-bold tracking-wider text-slate-200 uppercase">
          Jump to Another Collective World
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {relatedScenes.map((rel) => (
            <button
              key={rel.id}
              type="button"
              onClick={() => onSelectScene(rel.id)}
              className="cyber-panel flex items-center gap-3 rounded-xl p-3 text-left transition-colors hover:border-cyan-400/60"
            >
              <div className="h-14 w-20 shrink-0 overflow-hidden rounded-md bg-[#070b1e]">
                {thumbnails[rel.dioramaTheme] ? (
                  <img
                    src={thumbnails[rel.dioramaTheme]}
                    alt={rel.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-xs font-bold text-cyan-200 uppercase">
                  {rel.title}
                </p>
                <p className="mt-0.5 font-mono-tabular text-[11px] text-slate-400">
                  {formatCoords(rel.coords)} · {rel.category}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
};
