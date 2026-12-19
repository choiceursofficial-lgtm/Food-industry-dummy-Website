import React from 'react';
import { GENERATED_IMAGES, WHY_PLASTIC_BENEFITS } from '../data/catalog';

export const WhyAndStorySection: React.FC = () => {
  return (
    <>
      {/* SECTION 8 — WHY PLASTIC PALLETS */}
      <section className="bg-[#FFFFFF] text-[#101513] py-20 md:py-28 border-b border-[#101513]/10">
        <div className="mx-auto max-w-[1280px] px-6 md:px-10">
          <div className="max-w-2xl pb-10 border-b border-[#101513]/12">
            <p className="font-mono-tabular text-xs tracking-wider text-[#102820] mb-3">
              05 · Why Plastic Pallets
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.08] text-[#101513]">
              Practical advantages across every shift.
            </h2>
            <p className="mt-4 text-sm text-[#55605A] leading-relaxed">
              Designed specifically for repeatable food-industry handling. Regulatory documentation, material compliance, and testing declarations are supplied only against verified project requirements.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12">
            {WHY_PLASTIC_BENEFITS.map((b) => (
              <div key={b.index} className="border-t border-[#101513]/15 pt-5">
                <p className="font-mono-tabular text-xs text-[#102820] font-medium">{b.index}</p>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#101513]">
                  {b.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4A534E]">{b.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 9 — COMPANY STORY */}
      <section
        id="company"
        className="bg-[#F5F3EA] text-[#101513] py-20 md:py-28 border-b border-[#101513]/10"
      >
        <div className="mx-auto max-w-[1280px] px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <p className="font-mono-tabular text-xs tracking-wider text-[#102820] mb-3">
                  06 · About Plastora Industries
                </p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.08] text-[#101513]">
                  Smarter handling. Better movement.
                </h2>
                <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#3A433E]">
                  Plastora Industries is a fictional demonstration brand concept showcasing industrial plastic pallet engineering for agriculture, food processing, FMCG, and cold-chain warehousing. All company details on this page are editable placeholders intended for replacement with verified client credentials.
                </p>
              </div>

              <dl className="mt-8 pt-6 border-t border-[#101513]/12 space-y-4 text-sm">
                <div>
                  <dt className="text-xs text-[#6B7570]">Manufacturing Capabilities</dt>
                  <dd className="mt-0.5 text-[#101513]">
                    High-tonnage injection moulding, structural rib design, and optional steel reinforcement integration (placeholder).
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6B7570]">Product Development & Customization</dt>
                  <dd className="mt-0.5 text-[#101513]">
                    Tailored footprints, crate locator lips, color-coded plant zones, and logo/RFID pocket configurations.
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6B7570]">Quality & Documentation</dt>
                  <dd className="mt-0.5 text-[#101513]">
                    Project-specific flatness inspection, sample load testing, and material traceability reports upon request.
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7 relative min-h-[340px] lg:min-h-full overflow-hidden border border-[#101513]/12 bg-[#102820]">
              <img
                src={GENERATED_IMAGES.companyFacility}
                alt="Modern plastic pallet injection moulding facility hall"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101513]/70 via-transparent to-transparent" />
              <p className="absolute bottom-4 left-5 right-5 text-xs text-[#E4E8E5]">
                Illustrative industrial facility visual — replace with verified Plastora Industries photography before launch.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
