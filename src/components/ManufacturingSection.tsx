import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MANUFACTURING_STAGES } from '../data/catalog';
import { ManufacturingCanvas } from '../three/ManufacturingCanvas';

export const ManufacturingSection: React.FC = () => {
  const [activeStage, setActiveStage] = useState(1);
  const stage =
    MANUFACTURING_STAGES.find((s) => s.id === activeStage) ?? MANUFACTURING_STAGES[0];

  return (
    <section
      id="process"
      className="bg-[#102820] text-[#F5F3EA] py-20 md:py-28 border-b border-white/10"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-10 border-b border-white/12">
          <div className="max-w-2xl">
            <p className="font-mono-tabular text-xs tracking-wider text-[#7CB342] mb-3">
              03 · Manufacturing & Quality
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.08] text-[#F5F3EA]">
              Built for the demands of modern industry.
            </h2>
          </div>
          <p className="text-xs text-[#C6CFCB] max-w-sm leading-relaxed">
            The 3D visualization below is an illustrative conceptual animation of injection moulding steps, not actual plant footage.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive 3D Stage Viewport */}
          <div className="lg:col-span-7 flex flex-col border border-white/15 bg-[#10201a]">
            <div className="relative h-[340px] sm:h-[420px] lg:h-[450px] w-full">
              <ManufacturingCanvas activeStage={activeStage} />
              <div className="pointer-events-none absolute top-4 left-4 bg-[#101513]/88 border border-white/15 px-3 py-1.5 font-mono-tabular text-xs text-[#F5F3EA]">
                {stage.stepLabel} · {stage.title}
              </div>
              <div className="pointer-events-none absolute bottom-4 right-4 bg-[#101513]/85 px-2.5 py-1 text-[11px] text-[#A7ADA8]">
                Illustrative 3D visualization
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-white/12 px-5 py-3.5 bg-[#0e1c17]">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {MANUFACTURING_STAGES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setActiveStage(st.id)}
                    className={`px-3 py-1.5 font-mono-tabular text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      st.id === activeStage
                        ? 'bg-[#7CB342] text-[#101513] font-semibold'
                        : 'text-[#A7ADA8] hover:text-[#F5F3EA] hover:bg-white/5'
                    }`}
                  >
                    0{st.id}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label="Previous manufacturing stage"
                  onClick={() => setActiveStage((s) => (s > 1 ? s - 1 : 6))}
                  className="p-2 border border-white/15 text-[#D8DDD8] hover:text-[#F5F3EA] hover:border-white/40 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next manufacturing stage"
                  onClick={() => setActiveStage((s) => (s < 6 ? s + 1 : 1))}
                  className="p-2 border border-white/15 text-[#D8DDD8] hover:text-[#F5F3EA] hover:border-white/40 transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 6-Stage Index */}
          <div className="lg:col-span-5 flex flex-col divide-y divide-white/12 border-t border-b border-white/12">
            {MANUFACTURING_STAGES.map((st) => {
              const active = st.id === activeStage;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setActiveStage(st.id)}
                  className={`w-full text-left py-4 px-4 transition-colors cursor-pointer ${
                    active ? 'bg-[#F5F3EA]/[0.08]' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-display text-base font-medium text-[#F5F3EA]">
                      <span className="font-mono-tabular text-xs text-[#7CB342] mr-2.5">
                        0{st.id}.
                      </span>
                      {st.title}
                    </span>
                    <span className="text-[11px] text-[#A7ADA8] whitespace-nowrap shrink-0">
                      {st.durationNote}
                    </span>
                  </div>
                  {active && (
                    <div className="mt-2">
                      <p className="text-sm leading-relaxed text-[#D0D7D3]">{st.description}</p>
                      <p className="mt-2 font-mono-tabular text-xs text-[#F29A38]">
                        Focus: {st.controlNote}
                      </p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
