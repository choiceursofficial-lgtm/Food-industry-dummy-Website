import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { INDUSTRY_APPLICATIONS } from '../data/catalog';

interface ApplicationsSectionProps {
  onExploreIndustry: (industryTitle: string) => void;
}

export const ApplicationsSection: React.FC<ApplicationsSectionProps> = ({
  onExploreIndustry,
}) => {
  const [selectedId, setSelectedId] = useState(INDUSTRY_APPLICATIONS[0].id);
  const selected =
    INDUSTRY_APPLICATIONS.find((i) => i.id === selectedId) ?? INDUSTRY_APPLICATIONS[0];

  return (
    <section
      id="industries"
      className="bg-[#F5F3EA] text-[#101513] py-20 md:py-28 border-b border-[#101513]/10"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-10 border-b border-[#101513]/12">
          <div className="max-w-2xl">
            <p className="font-mono-tabular text-xs tracking-wider text-[#102820] mb-3">
              04 · Food Industry Applications
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.08] text-[#101513]">
              Built around real food logistics.
            </h2>
          </div>
          <p className="text-sm text-[#4A534E] max-w-sm leading-relaxed">
            Explore eight food-handling sectors to inspect recommended pallet families and operational considerations.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Industry Directory (8 sectors) */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 divide-y divide-[#101513]/10 border-t border-b border-[#101513]/10">
            {INDUSTRY_APPLICATIONS.map((ind, idx) => {
              const active = ind.id === selectedId;
              return (
                <button
                  key={ind.id}
                  type="button"
                  onMouseEnter={() => setSelectedId(ind.id)}
                  onClick={() => setSelectedId(ind.id)}
                  className={`flex items-center justify-between gap-4 py-3.5 px-3 text-left transition-colors cursor-pointer ${
                    active ? 'bg-[#102820] text-[#F5F3EA]' : 'hover:bg-[#101513]/[0.04]'
                  }`}
                >
                  <div>
                    <span
                      className={`font-mono-tabular text-[11px] mr-2.5 ${
                        active ? 'text-[#7CB342]' : 'text-[#6B7570]'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="font-display text-sm sm:text-base font-medium">
                      {ind.title}
                    </span>
                  </div>
                  <ArrowRight
                    className={`h-4 w-4 shrink-0 transition-transform ${
                      active ? 'text-[#7CB342] translate-x-0.5' : 'text-[#9BA39F]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Spotlight Visual Card */}
          <div className="lg:col-span-7 flex flex-col border border-[#101513]/12 bg-[#FFFFFF] overflow-hidden">
            <div className="relative h-[280px] sm:h-[360px] w-full bg-[#102820] overflow-hidden">
              {selected.imageUrl && (
                <img
                  src={selected.imageUrl}
                  alt={selected.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-opacity duration-300"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#101513]/85 via-[#101513]/25 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-[#F5F3EA]">
                <p className="text-xs text-[#C6CFCB]">{selected.subtitle}</p>
                <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold">
                  {selected.title}
                </h3>
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-between p-6 md:p-8">
              <div>
                <p className="text-sm sm:text-base leading-relaxed text-[#3A433E]">
                  {selected.description}
                </p>
                <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-[#101513]/10 text-sm">
                  <div>
                    <dt className="text-xs text-[#6B7570] mb-1">Recommended Pallets</dt>
                    <dd className="font-medium text-[#101513]">
                      {selected.recommendedPallets.join(' · ')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6B7570] mb-1">Primary Handling Focus</dt>
                    <dd className="text-[#2B332F] leading-snug">{selected.handlingFocus}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-7 pt-5 border-t border-[#101513]/10">
                <button
                  type="button"
                  onClick={() => onExploreIndustry(selected.title)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#102820] text-[#F5F3EA] hover:bg-[#193d31] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Explore Solutions</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
