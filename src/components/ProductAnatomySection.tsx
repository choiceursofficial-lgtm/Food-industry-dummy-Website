import React, { useMemo, useState } from 'react';
import { ANATOMY_FEATURES } from '../data/catalog';
import {
  PalletViewerCanvas,
  type CameraPresetKey,
  type ProjectedLabel,
} from '../three/PalletViewerCanvas';

export const ProductAnatomySection: React.FC = () => {
  const [activeId, setActiveId] = useState(ANATOMY_FEATURES[0].id);
  const [explode, setExplode] = useState(0.55);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetKey>('iso');
  const [presetVersion, setPresetVersion] = useState(0);
  const [projected, setProjected] = useState<ProjectedLabel[]>([]);

  const anchors = useMemo(
    () => ANATOMY_FEATURES.map((f) => ({ id: f.id, local: f.anchorLocal })),
    [],
  );

  const activeFeature =
    ANATOMY_FEATURES.find((f) => f.id === activeId) ?? ANATOMY_FEATURES[0];

  const handleSelectFeature = (id: string) => {
    const feat = ANATOMY_FEATURES.find((f) => f.id === id);
    if (!feat) return;
    setActiveId(feat.id);
    setExplode(feat.explodeTarget);
    setCameraPreset(feat.cameraPreset);
    setPresetVersion((v) => v + 1);
  };

  return (
    <section
      id="anatomy"
      className="bg-[#101513] text-[#F5F3EA] py-20 md:py-28 border-b border-white/10"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-10 border-b border-white/10">
          <div className="max-w-2xl">
            <p className="font-mono-tabular text-xs tracking-wider text-[#7CB342] mb-3">
              02 · 3D Product Exploration
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.08] text-[#F5F3EA]">
              Structural anatomy, layer by layer.
            </h2>
          </div>
          <p className="text-sm text-[#A7ADA8] max-w-sm leading-relaxed">
            Select any structural assembly or drag the exploded-view control to inspect decks, internal steel channels, ribs, and forklift guides.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Exploded 3D Viewport */}
          <div className="lg:col-span-8 flex flex-col border border-white/12 bg-[#101513]">
            <div className="relative h-[420px] sm:h-[500px] lg:h-[540px] w-full overflow-hidden">
              <PalletViewerCanvas
                variant="heavy-duty"
                colorHex="#1d4436"
                explodeAmount={explode}
                cameraPreset={cameraPreset}
                presetVersion={presetVersion}
                theme="dark"
                anchors={anchors}
                onProjectedAnchors={setProjected}
              />

              {/* Animated 3D-to-2D technical anchor markers */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {projected.map((pt) => {
                  if (!pt.visible) return null;
                  const feat = ANATOMY_FEATURES.find((f) => f.id === pt.id);
                  if (!feat) return null;
                  const isActive = feat.id === activeId;
                  return (
                    <button
                      key={feat.id}
                      type="button"
                      onClick={() => handleSelectFeature(feat.id)}
                      className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 transition-opacity duration-150 cursor-pointer ${
                        isActive ? 'z-20 opacity-100' : 'z-10 opacity-75 hover:opacity-100'
                      }`}
                      style={{ left: `${pt.x}px`, top: `${pt.y}px` }}
                    >
                      <span
                        className={`flex h-6 w-6 items-center justify-center font-mono-tabular text-[11px] font-medium border ${
                          isActive
                            ? 'bg-[#7CB342] text-[#101513] border-[#7CB342]'
                            : 'bg-[#101513]/90 text-[#F5F3EA] border-white/40'
                        }`}
                      >
                        {feat.index}
                      </span>
                      {isActive && (
                        <span className="hidden sm:inline-block bg-[#101513]/95 border border-[#7CB342]/60 px-2.5 py-1 text-xs font-medium text-[#F5F3EA] whitespace-nowrap">
                          {feat.title}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Exploded view dock bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/12 px-5 py-4 bg-[#141a17]">
              <div className="flex items-center gap-4 flex-1 min-w-[220px]">
                <label
                  htmlFor="anatomy-explode"
                  className="text-xs font-medium text-[#D8DDD8] whitespace-nowrap shrink-0"
                >
                  Exploded view
                </label>
                <input
                  id="anatomy-explode"
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={explode}
                  onChange={(e) => setExplode(parseFloat(e.target.value))}
                  className="plastora-slider flex-1"
                />
                <span className="font-mono-tabular text-xs text-[#7CB342] w-10 text-right shrink-0">
                  {Math.round(explode * 100)}%
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExplode(0)}
                  className="px-3 py-1.5 text-xs text-[#A7ADA8] border border-white/15 hover:text-[#F5F3EA] hover:border-white/35 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Assembled
                </button>
                <button
                  type="button"
                  onClick={() => setExplode(1)}
                  className="px-3 py-1.5 text-xs text-[#101513] bg-[#7CB342] font-medium hover:bg-[#8ec553] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Full Explode
                </button>
              </div>
            </div>
          </div>

          {/* Right rail: 6 clickable engineering features */}
          <div className="lg:col-span-4 flex flex-col divide-y divide-white/10 border-t border-b border-white/10">
            {ANATOMY_FEATURES.map((feat) => {
              const isActive = feat.id === activeId;
              return (
                <button
                  key={feat.id}
                  type="button"
                  onClick={() => handleSelectFeature(feat.id)}
                  className={`w-full text-left py-4 px-3 transition-colors cursor-pointer ${
                    isActive ? 'bg-[#102820]' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span
                      className={`font-display text-base font-medium ${
                        isActive ? 'text-[#F5F3EA]' : 'text-[#CBD2CD]'
                      }`}
                    >
                      <span className="font-mono-tabular text-xs text-[#7CB342] mr-2.5">
                        {feat.index}
                      </span>
                      {feat.title}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A7ADA8]">
                    {isActive ? feat.detail : feat.summary}
                  </p>
                </button>
              );
            })}
            <div className="py-4 px-3 mt-auto text-xs text-[#8A948F]">
              Viewing: <span className="text-[#F5F3EA]">{activeFeature.title}</span> — drag the canvas freely to inspect from any angle.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
