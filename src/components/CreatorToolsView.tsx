import React, { useState } from 'react';
import { Check, Copy, Compass, Layers } from 'lucide-react';
import { SCENES_DATA } from '../data/scenes';
import { parcelDistanceFromPlaza } from '../utils/sceneLogic';
import { ThreeDioramaViewport } from './ThreeDioramaViewport';

interface CreatorToolsViewProps {
  onOpenSceneDetail: (sceneId: string) => void;
}

export const CreatorToolsView: React.FC<CreatorToolsViewProps> = ({ onOpenSceneDetail }) => {
  const [selectedId, setSelectedId] = useState(SCENES_DATA[0].id);
  const [parcelX, setParcelX] = useState(SCENES_DATA[0].coords.x);
  const [parcelY, setParcelY] = useState(SCENES_DATA[0].coords.y);
  const [presetId, setPresetId] = useState(SCENES_DATA[0].cameraPresets[0].id);
  const [selectedPropId, setSelectedPropId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const activeScene = SCENES_DATA.find((s) => s.id === selectedId) ?? SCENES_DATA[0];

  const handleTemplateChange = (id: string) => {
    const found = SCENES_DATA.find((s) => s.id === id);
    if (!found) return;
    setSelectedId(found.id);
    setParcelX(found.coords.x);
    setParcelY(found.coords.y);
    setPresetId(found.cameraPresets[0]?.id ?? 'iso');
    setSelectedPropId(null);
  };

  const manifestJson = JSON.stringify(
    {
      ecs7: true,
      runtimeVersion: '7',
      display: {
        title: activeScene.title,
        description: activeScene.shortDesc,
      },
      owner: activeScene.owner,
      scene: {
        parcels: [`${parcelX},${parcelY}`],
        base: `${parcelX},${parcelY}`,
      },
      tags: [activeScene.category.toLowerCase(), activeScene.distinction.toLowerCase()],
    },
    null,
    2,
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(manifestJson);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="relative z-10 mx-auto max-w-6xl px-4 py-7 sm:px-6">
      <div className="mb-5 flex flex-col justify-between gap-3 sm:mb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-xl font-bold tracking-wide text-white uppercase sm:text-3xl">
            Creator Tools — Spatial Parcel Sandbox
          </h1>
          <p className="mt-1 text-xs text-slate-300 sm:text-sm">
            Inspect InceptionFun 3D diorama templates, test exploded geometry layers, and export Decentraland SDK7 parcel manifests.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenSceneDetail(activeScene.id)}
          className="cyber-cta min-h-[40px] w-full whitespace-nowrap shrink-0 rounded-md px-4 py-2 text-xs font-semibold tracking-wider text-white uppercase sm:w-auto"
        >
          Open Full Scene Page
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Live 3D Sandbox Viewport */}
        <div className="lg:col-span-7">
          <ThreeDioramaViewport
            theme={activeScene.dioramaTheme}
            sceneTitle={activeScene.title}
            cameraPresets={activeScene.cameraPresets}
            activePresetId={presetId}
            onSelectPreset={setPresetId}
            interactiveProps={activeScene.interactiveProps}
            selectedPropId={selectedPropId}
            onSelectProp={setSelectedPropId}
            initialExplode={0.25}
          />
        </div>

        {/* Right: Parcel Configurator & Manifest Export */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          <section className="cyber-panel rounded-xl p-5">
            <h2 className="mb-3 flex items-center gap-2 font-display text-xs font-bold tracking-widest text-cyan-300 uppercase">
              <Layers className="h-4 w-4" aria-hidden="true" />
              Template &amp; Parcel Coordinates
            </h2>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="creator-template"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  3D Diorama Archetype
                </label>
                <select
                  id="creator-template"
                  value={selectedId}
                  onChange={(e) => handleTemplateChange(e.target.value)}
                  className="w-full rounded-lg border border-cyan-400/35 bg-[#070b1e] px-3 py-2 text-sm text-white"
                >
                  {SCENES_DATA.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title} ({s.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="parcel-x" className="mb-1 block text-xs font-medium text-slate-300">
                    Parcel X (-150 to 150)
                  </label>
                  <input
                    id="parcel-x"
                    type="number"
                    min={-150}
                    max={150}
                    value={parcelX}
                    onChange={(e) => setParcelX(Number(e.target.value) || 0)}
                    className="font-mono-tabular w-full rounded-lg border border-cyan-400/30 bg-[#070b1e] px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label htmlFor="parcel-y" className="mb-1 block text-xs font-medium text-slate-300">
                    Parcel Y (-150 to 150)
                  </label>
                  <input
                    id="parcel-y"
                    type="number"
                    min={-150}
                    max={150}
                    value={parcelY}
                    onChange={(e) => setParcelY(Number(e.target.value) || 0)}
                    className="font-mono-tabular w-full rounded-lg border border-cyan-400/30 bg-[#070b1e] px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#070b1e] px-3.5 py-2.5 text-xs">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <Compass className="h-3.5 w-3.5 text-pink-300" aria-hidden="true" />
                  Distance from Genesis Plaza (0, 0)
                </span>
                <span className="font-mono-tabular font-semibold text-cyan-300">
                  {parcelDistanceFromPlaza({ x: parcelX, y: parcelY })} parcels
                </span>
              </div>
            </div>
          </section>

          <section className="cyber-panel flex flex-1 flex-col justify-between rounded-xl p-5">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-display text-xs font-bold tracking-widest text-cyan-300 uppercase">
                  SDK7 scene.json Preview
                </h2>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded border border-cyan-400/35 bg-[#070b1e] px-2.5 py-1 text-xs font-medium text-cyan-200 hover:border-pink-400/50"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy JSON'}</span>
                </button>
              </div>
              <pre className="font-mono-tabular max-h-56 overflow-auto rounded-lg border border-white/10 bg-[#050814] p-3 text-xs leading-relaxed text-cyan-100">
                {manifestJson}
              </pre>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};
