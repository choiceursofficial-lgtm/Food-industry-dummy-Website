import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ChevronDown, ChevronUp, Volume2, VolumeX } from 'lucide-react';
import { JOURNEY_CHAPTERS } from '../data/catalog';
import { HeroJourneyCanvas } from '../three/HeroJourneyCanvas';
import { IndustrialAudioEngine } from '../three/audio';

gsap.registerPlugin(ScrollTrigger);

interface HeroJourneySectionProps {
  onSkipToProducts: () => void;
  onRequestQuote: () => void;
}

export const HeroJourneySection: React.FC<HeroJourneySectionProps> = ({
  onSkipToProducts,
  onRequestQuote,
}) => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<number>(0);
  const audioRef = useRef<IndustrialAudioEngine | null>(null);

  const [chapterIndex, setChapterIndex] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    audioRef.current = new IndustrialAudioEngine();
    return () => {
      audioRef.current?.stop();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.5,
      onUpdate: (self) => {
        const p = self.progress;
        progressRef.current = p;
        setScrollPct(Math.round(p * 100));
        let nextIdx = 0;
        for (let i = 0; i < JOURNEY_CHAPTERS.length; i++) {
          if (p >= JOURNEY_CHAPTERS[i].range[0]) {
            nextIdx = i;
          }
        }
        setChapterIndex(nextIdx);
      },
    });

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H') {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        setDockOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      trigger.kill();
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  const jumpToChapter = (idx: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const targetProgress = Math.min(0.98, JOURNEY_CHAPTERS[idx].range[0] + 0.04);
    const rect = el.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: docTop + targetProgress * totalScrollable,
      behavior: 'smooth',
    });
  };

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (audioEnabled) {
      audioRef.current.stop();
      setAudioEnabled(false);
    } else {
      const ok = audioRef.current.start();
      setAudioEnabled(ok);
    }
  };

  const activeChapter = JOURNEY_CHAPTERS[chapterIndex];
  const isFinal = chapterIndex === JOURNEY_CHAPTERS.length - 1;
  const isIntro = chapterIndex === 0;

  return (
    <section
      id="journey"
      ref={sectionRef}
      aria-label="Interactive 3D supply chain journey"
      className="relative h-[520vh] bg-[#101513]"
    >
      {/* Sticky full-screen 3D viewport */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <HeroJourneyCanvas
          progressRef={progressRef}
          audioRef={audioRef}
          reducedMotion={reducedMotion}
        />

        {/* Subtle directional contrast scrims for crisp WCAG text legibility (no backdrop-blur!) */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              activeChapter.align === 'left'
                ? 'linear-gradient(90deg, rgba(16,21,19,0.78) 0%, rgba(16,21,19,0.28) 46%, rgba(16,21,19,0.08) 100%)'
                : activeChapter.align === 'right'
                  ? 'linear-gradient(270deg, rgba(16,21,19,0.8) 0%, rgba(16,21,19,0.28) 48%, rgba(16,21,19,0.08) 100%)'
                  : 'linear-gradient(180deg, rgba(16,21,19,0.68) 0%, rgba(16,21,19,0.16) 45%, rgba(16,21,19,0.78) 100%)',
          }}
        />

        {/* Narrative typography overlay */}
        <div
          className={`pointer-events-none absolute inset-0 flex px-6 pt-24 pb-28 md:px-14 lg:px-20 ${
            activeChapter.align === 'center'
              ? isIntro
                ? 'items-start justify-center text-center pt-28 md:pt-32'
                : 'items-center justify-center text-center'
              : activeChapter.align === 'left'
                ? 'items-center justify-start text-left'
                : 'items-center justify-end text-left'
          }`}
        >
          <div className={`max-w-xl transition-opacity duration-300 ${activeChapter.align === 'center' ? 'max-w-3xl' : ''}`}>
            <p className="font-mono-tabular text-xs tracking-wider text-[#7CB342] mb-3">
              {activeChapter.number} · {activeChapter.label}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-tight leading-[1.08] text-[#F5F3EA]">
              {activeChapter.headline}
            </h1>
            <p
              className={`mt-4 text-base sm:text-lg leading-relaxed text-[#D8DDD8] ${
                activeChapter.align === 'center' ? 'mx-auto max-w-xl' : 'max-w-md'
              }`}
            >
              {activeChapter.subtext}
            </p>

            {isIntro && (
              <div className="pointer-events-auto mt-7 inline-flex flex-wrap items-center justify-center gap-6 text-xs text-[#A7ADA8]">
                <span className="inline-flex items-center gap-2 text-[#F5F3EA]">
                  <ArrowDown className="h-3.5 w-3.5 text-[#7CB342]" />
                  {activeChapter.instruction}
                </span>
                <button
                  type="button"
                  onClick={onSkipToProducts}
                  className="underline underline-offset-4 hover:text-[#F5F3EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Skip to products
                </button>
              </div>
            )}

            {isFinal && (
              <div className="pointer-events-auto mt-8 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={onSkipToProducts}
                  className="px-6 py-3 text-sm font-semibold bg-[#7CB342] text-[#101513] hover:bg-[#8ec553] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore Our Products
                </button>
                <button
                  type="button"
                  onClick={onRequestQuote}
                  className="px-6 py-3 text-sm font-semibold border border-[#F5F3EA]/40 text-[#F5F3EA] hover:border-[#F5F3EA] hover:bg-[#F5F3EA]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Request a Quote
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Collapsible unified bottom chapter dock (zero viewport side occlusion, no backdrop-filter) */}
        <div
          className={`absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center transition-transform duration-300 ${
            dockOpen ? 'translate-y-0' : 'translate-y-[calc(100%-34px)]'
          }`}
          style={{ maxWidth: 'min(960px, 94vw)' }}
        >
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            aria-expanded={dockOpen}
            className="flex items-center gap-2 px-3.5 py-1.5 text-[11px] font-medium text-[#D8DDD8] bg-[#101513]/92 border border-b-0 border-white/15 hover:text-[#F5F3EA] transition-colors cursor-pointer whitespace-nowrap"
          >
            {dockOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
            <span>{dockOpen ? 'Hide journey bar' : 'Show journey bar'}</span>
          </button>

          <div className="w-full bg-[#101513]/94 border border-white/15 px-3 py-2.5 sm:px-4">
            <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto">
              <div className="flex items-center gap-1 shrink-0">
                {JOURNEY_CHAPTERS.map((ch, idx) => {
                  const active = idx === chapterIndex;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => jumpToChapter(idx)}
                      className={`px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#7CB342] text-[#101513]'
                          : 'text-[#A7ADA8] hover:text-[#F5F3EA] hover:bg-white/5'
                      }`}
                    >
                      <span className="font-mono-tabular mr-1.5 opacity-80">{ch.number}</span>
                      <span className="hidden sm:inline">{ch.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="hidden md:block h-4 w-px bg-white/15 shrink-0" />

              <span className="hidden md:inline-block font-mono-tabular text-xs text-[#A7ADA8] w-10 text-right shrink-0">
                {scrollPct}%
              </span>

              <button
                type="button"
                onClick={toggleAudio}
                title={audioEnabled ? 'Mute ambient audio' : 'Play subtle industrial audio'}
                aria-label={audioEnabled ? 'Mute ambient audio' : 'Play subtle industrial audio'}
                className="p-1.5 text-[#A7ADA8] hover:text-[#F5F3EA] transition-colors shrink-0 cursor-pointer"
              >
                {audioEnabled ? <Volume2 className="h-4 w-4 text-[#7CB342]" /> : <VolumeX className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={onSkipToProducts}
                className="hidden lg:inline-block text-xs text-[#A7ADA8] hover:text-[#F5F3EA] pl-2 border-l border-white/15 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Skip Intro
              </button>
            </div>
            {/* Progress hairline */}
            <div className="mt-2 h-[2px] w-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#7CB342] transition-all duration-100"
                style={{ width: `${scrollPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
