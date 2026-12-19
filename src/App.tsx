import React, { useEffect, useState } from 'react';
import { HeroJourneySection } from './components/HeroJourneySection';
import { ProductShowcaseSection } from './components/ProductShowcaseSection';
import { ProductAnatomySection } from './components/ProductAnatomySection';
import { ApplicationsSection } from './components/ApplicationsSection';
import { ManufacturingSection } from './components/ManufacturingSection';
import { WhyAndStorySection } from './components/WhyAndStorySection';
import { ContactSection } from './components/ContactSection';

export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleQuoteProduct = (productName: string) => {
    setSelectedProduct(productName);
    scrollToSection('contact');
  };

  const handleExploreIndustry = (industryTitle: string) => {
    setSelectedIndustry(industryTitle);
    scrollToSection('contact');
  };

  return (
    <div className="min-h-screen bg-[#101513] text-[#F5F3EA]">
      {/* Strict 3-zone Top Bar Contract: [Brand] — [5 single-line nav links] — [1 primary action] */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
          scrolled
            ? 'bg-[#101513]/96 border-b border-white/10'
            : 'bg-[#101513]/55 border-b border-white/5'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6 md:px-10">
          <a
            href="#journey"
            className="font-display text-lg font-semibold tracking-tight text-[#F5F3EA] whitespace-nowrap shrink-0"
          >
            Plastora Industries
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#C6CFCB]"
          >
            <a
              href="#journey"
              className="hover:text-[#F5F3EA] transition-colors whitespace-nowrap shrink-0"
            >
              Journey
            </a>
            <a
              href="#products"
              className="hover:text-[#F5F3EA] transition-colors whitespace-nowrap shrink-0"
            >
              Products
            </a>
            <a
              href="#anatomy"
              className="hover:text-[#F5F3EA] transition-colors whitespace-nowrap shrink-0"
            >
              Anatomy
            </a>
            <a
              href="#industries"
              className="hover:text-[#F5F3EA] transition-colors whitespace-nowrap shrink-0"
            >
              Industries
            </a>
            <a
              href="#process"
              className="hover:text-[#F5F3EA] transition-colors whitespace-nowrap shrink-0"
            >
              Process
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="px-4 py-2 text-xs font-semibold bg-[#7CB342] text-[#101513] hover:bg-[#8ec553] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Request Quote
            </button>
          </div>
        </div>
      </header>

      <main>
        <HeroJourneySection
          onSkipToProducts={() => scrollToSection('products')}
          onRequestQuote={() => scrollToSection('contact')}
        />
        <ProductShowcaseSection onSelectForQuote={handleQuoteProduct} />
        <ProductAnatomySection />
        <ApplicationsSection onExploreIndustry={handleExploreIndustry} />
        <ManufacturingSection />
        <WhyAndStorySection />
        <ContactSection
          preselectedProduct={selectedProduct}
          preselectedIndustry={selectedIndustry}
        />
      </main>
    </div>
  );
}
