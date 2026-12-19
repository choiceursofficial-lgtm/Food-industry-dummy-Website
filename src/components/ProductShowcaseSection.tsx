import React, { useState } from 'react';
import { ArrowRight, Rotate3d } from 'lucide-react';
import { PALLET_FINISHES, PALLET_PRODUCTS, type PalletProduct } from '../data/catalog';
import { PalletViewerCanvas, type CameraPresetKey } from '../three/PalletViewerCanvas';

interface ProductShowcaseSectionProps {
  onSelectForQuote: (productName: string) => void;
}

export const ProductShowcaseSection: React.FC<ProductShowcaseSectionProps> = ({
  onSelectForQuote,
}) => {
  const [selectedId, setSelectedId] = useState(PALLET_PRODUCTS[0].id);
  const [finishHex, setFinishHex] = useState<string>(PALLET_PRODUCTS[0].defaultColor);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetKey>('iso');
  const [presetVersion, setPresetVersion] = useState(0);

  const product: PalletProduct =
    PALLET_PRODUCTS.find((p) => p.id === selectedId) ?? PALLET_PRODUCTS[0];

  const handleSelectProduct = (item: PalletProduct) => {
    setSelectedId(item.id);
    setFinishHex(item.defaultColor);
    setCameraPreset('iso');
    setPresetVersion((v) => v + 1);
  };

  const handlePreset = (preset: CameraPresetKey) => {
    setCameraPreset(preset);
    setPresetVersion((v) => v + 1);
  };

  return (
    <section
      id="products"
      className="bg-[#F5F3EA] text-[#101513] py-20 md:py-28 border-b border-[#101513]/10"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-10 border-b border-[#101513]/12">
          <div className="max-w-2xl">
            <p className="font-mono-tabular text-xs tracking-wider text-[#102820] mb-3">
              01 · Product Range
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.08] text-[#101513]">
              Engineered for every load.
            </h2>
          </div>
          <p className="text-sm text-[#4A534E] max-w-sm leading-relaxed">
            Drag to rotate, scroll to zoom, and switch viewing angles. All numeric dimensions and load ratings shown are placeholder demonstration values.
          </p>
        </div>

        {/* Interactive product selector tabs */}
        <div
          role="tablist"
          aria-label="Plastic pallet product models"
          className="mt-8 flex items-center gap-2 overflow-x-auto pb-2"
        >
          {PALLET_PRODUCTS.map((item) => {
            const active = item.id === product.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => handleSelectProduct(item)}
                className={`px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? 'bg-[#102820] text-[#F5F3EA] border-[#102820]'
                    : 'bg-transparent text-[#2B332F] border-[#101513]/15 hover:border-[#101513]/40'
                }`}
              >
                <span className="font-mono-tabular text-xs mr-2 opacity-70">{item.index}</span>
                {item.shortName}
              </button>
            );
          })}
        </div>

        {/* Main 2-column split: 3D viewer + detail specification table */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive 3D Viewport */}
          <div className="lg:col-span-7 flex flex-col border border-[#101513]/12 bg-[#f0eee5]">
            <div className="relative h-[380px] sm:h-[460px] lg:h-[520px] w-full">
              <PalletViewerCanvas
                variant={product.id}
                colorHex={finishHex}
                cameraPreset={cameraPreset}
                presetVersion={presetVersion}
                theme="light"
              />

              {/* Subtle interaction hint bottom-left */}
              <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 text-xs text-[#2B332F] bg-[#F5F3EA]/90 px-3 py-1.5 border border-[#101513]/10">
                <Rotate3d className="h-3.5 w-3.5 text-[#102820]" />
                <span>Drag to rotate · Scroll to zoom</span>
              </div>
            </div>

            {/* Viewer control strip */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#101513]/12 px-5 py-3.5 bg-[#F5F3EA]">
              <div className="flex items-center gap-1.5">
                {(['iso', 'top', 'entry', 'under'] as CameraPresetKey[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handlePreset(preset)}
                    className={`px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer whitespace-nowrap ${
                      cameraPreset === preset
                        ? 'bg-[#102820] text-[#F5F3EA]'
                        : 'text-[#4A534E] hover:text-[#101513] hover:bg-[#101513]/6'
                    }`}
                  >
                    {preset === 'iso'
                      ? 'Isometric'
                      : preset === 'top'
                        ? 'Top Deck'
                        : preset === 'entry'
                          ? 'Fork Entry'
                          : 'Underside'}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-[#59635E] mr-1">Finish</span>
                {PALLET_FINISHES.map((sw) => {
                  const selected = finishHex.toLowerCase() === sw.hex.toLowerCase();
                  return (
                    <button
                      key={sw.id}
                      type="button"
                      onClick={() => setFinishHex(sw.hex)}
                      title={sw.label}
                      aria-label={`Finish ${sw.label}`}
                      className={`h-6 w-6 cursor-pointer border transition-transform ${
                        selected ? 'border-[#101513] scale-110' : 'border-[#101513]/25 hover:scale-105'
                      }`}
                      style={{ backgroundColor: sw.hex }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Product Specification Panel */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-[#FFFFFF] border border-[#101513]/12 p-7 md:p-8">
            <div>
              <p className="text-xs font-medium text-[#55605A]">
                {product.index} · {product.category}
              </p>
              <h3 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#101513]">
                {product.name}
              </h3>
              <p className="mt-2 text-sm font-medium text-[#102820]">{product.tagline}</p>
              <p className="mt-4 text-sm leading-relaxed text-[#4A534E]">{product.description}</p>

              {/* Spec rows with tabular numerals */}
              <dl className="mt-6 border-t border-[#101513]/12 divide-y divide-[#101513]/10 text-sm">
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-[#59635E]">Dimensions</dt>
                  <dd className="font-mono-tabular font-medium text-[#101513] text-right">
                    {product.dimensionsMm}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-[#59635E]">Static Load</dt>
                  <dd className="font-mono-tabular font-medium text-[#101513] text-right">
                    {product.staticLoadKg}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-[#59635E]">Dynamic Load</dt>
                  <dd className="font-mono-tabular font-medium text-[#101513] text-right">
                    {product.dynamicLoadKg}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-[#59635E]">Racking Load</dt>
                  <dd className="font-mono-tabular font-medium text-[#101513] text-right">
                    {product.rackingLoadKg}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-[#59635E]">Entry / Deck</dt>
                  <dd className="font-medium text-[#101513] text-right">{product.entryType}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-[#59635E]">Material</dt>
                  <dd className="font-medium text-[#101513] text-right">{product.material}</dd>
                </div>
              </dl>

              <p className="mt-4 text-xs text-[#6B7570]">
                Typical applications: {product.keyApplications.join(' · ')}
              </p>
            </div>

            <div className="mt-7 pt-5 border-t border-[#101513]/10 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => onSelectForQuote(product.name)}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#102820] text-[#F5F3EA] hover:bg-[#193d31] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Quote This Pallet</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <span className="font-mono-tabular text-xs text-[#6B7570]">
                Demo specs
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
