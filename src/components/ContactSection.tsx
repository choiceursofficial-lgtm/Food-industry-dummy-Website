import React, { useEffect, useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageSquare, Phone } from 'lucide-react';
import { INDUSTRY_APPLICATIONS, PALLET_PRODUCTS } from '../data/catalog';

interface ContactSectionProps {
  preselectedProduct: string;
  preselectedIndustry: string;
}

interface FormState {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  industry: string;
  productInterest: string;
  quantity: string;
  requirements: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  preselectedProduct,
  preselectedIndustry,
}) => {
  const [form, setForm] = useState<FormState>({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    industry: preselectedIndustry || INDUSTRY_APPLICATIONS[0].title,
    productInterest: preselectedProduct || PALLET_PRODUCTS[0].name,
    quantity: '',
    requirements: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (preselectedProduct) {
      setForm((prev) => ({ ...prev, productInterest: preselectedProduct }));
    }
  }, [preselectedProduct]);

  useEffect(() => {
    if (preselectedIndustry) {
      setForm((prev) => ({ ...prev, industry: preselectedIndustry }));
    }
  }, [preselectedIndustry]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.fullName.trim() || !form.companyName.trim()) {
      setError('Please enter both your full name and company name.');
      return;
    }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
    if (!emailOk) {
      setError('Please enter a valid business email address.');
      return;
    }
    if (form.phone.trim().length < 7) {
      setError('Please enter a valid contact phone number.');
      return;
    }

    setSubmitted(true);
  };

  return (
    <>
      <section id="contact" className="bg-[#101513] text-[#F5F3EA] py-20 md:py-28">
        <div className="mx-auto max-w-[1280px] px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left column: Headline & direct placeholder contact info */}
            <div className="lg:col-span-5">
              <p className="font-mono-tabular text-xs tracking-wider text-[#7CB342] mb-3">
                07 · B2B Quotation Enquiry
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.08] text-[#F5F3EA]">
                Let&apos;s move your business forward.
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#A7ADA8]">
                Share your pallet footprint, expected load profile, and estimated order volume. Our team can advise on standard or custom food-supply configurations.
              </p>

              <div className="mt-10 space-y-5 pt-8 border-t border-white/12 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-[#7CB342] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-[#8A948F]">Business Email (placeholder)</p>
                    <p className="text-[#F5F3EA]">sales@plastora-example.com</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-[#7CB342] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-[#8A948F]">Phone (placeholder)</p>
                    <p className="font-mono-tabular text-[#F5F3EA]">+1 (555) 014-8820</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MessageSquare className="h-4 w-4 text-[#F29A38] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-[#8A948F]">WhatsApp Desk (placeholder)</p>
                    <p className="font-mono-tabular text-[#F5F3EA]">+1 (555) 014-8821</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[#7CB342] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-[#8A948F]">Facility Address (placeholder)</p>
                    <p className="text-[#F5F3EA]">
                      Plot 14, Industrial Handling Park, Sample City 00000
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right column: Enquiry form */}
            <div className="lg:col-span-7 border border-white/15 bg-[#141c19] p-6 sm:p-8 md:p-10">
              {submitted ? (
                <div className="py-12 text-center">
                  <CheckCircle2 className="h-10 w-10 text-[#7CB342] mx-auto" />
                  <h3 className="mt-4 font-display text-2xl font-semibold text-[#F5F3EA]">
                    Demo Enquiry Captured
                  </h3>
                  <p className="mt-3 max-w-md mx-auto text-sm leading-relaxed text-[#C6CFCB]">
                    No backend server is connected in this preview, so your enquiry for{' '}
                    <span className="text-[#F5F3EA] font-medium">{form.productInterest}</span> has
                    not been transmitted externally. Connect a quotation API endpoint to enable live B2B delivery.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-7 px-5 py-2.5 text-sm font-medium border border-white/25 text-[#F5F3EA] hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    Submit Another Demo Enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="fullName" className="block text-xs text-[#C6CFCB] mb-1.5">
                        Full Name *
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        placeholder="Alex Morgan"
                        className="w-full bg-[#101513] border border-white/20 px-3.5 py-2.5 text-sm text-[#F5F3EA] placeholder:text-[#66706B] focus:border-[#7CB342] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="companyName" className="block text-xs text-[#C6CFCB] mb-1.5">
                        Company Name *
                      </label>
                      <input
                        id="companyName"
                        type="text"
                        value={form.companyName}
                        onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                        placeholder="FreshField Foods Ltd."
                        className="w-full bg-[#101513] border border-white/20 px-3.5 py-2.5 text-sm text-[#F5F3EA] placeholder:text-[#66706B] focus:border-[#7CB342] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="email" className="block text-xs text-[#C6CFCB] mb-1.5">
                        Business Email *
                      </label>
                      <input
                        id="email"
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="procurement@company.com"
                        className="w-full bg-[#101513] border border-white/20 px-3.5 py-2.5 text-sm text-[#F5F3EA] placeholder:text-[#66706B] focus:border-[#7CB342] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="phone" className="block text-xs text-[#C6CFCB] mb-1.5">
                        Phone Number *
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+1 555 019 4200"
                        className="w-full bg-[#101513] border border-white/20 px-3.5 py-2.5 text-sm text-[#F5F3EA] placeholder:text-[#66706B] focus:border-[#7CB342] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="industry" className="block text-xs text-[#C6CFCB] mb-1.5">
                        Industry
                      </label>
                      <select
                        id="industry"
                        value={form.industry}
                        onChange={(e) => setForm({ ...form, industry: e.target.value })}
                        className="w-full bg-[#101513] border border-white/20 px-3.5 py-2.5 text-sm text-[#F5F3EA] focus:border-[#7CB342] focus:outline-none"
                      >
                        {INDUSTRY_APPLICATIONS.map((ind) => (
                          <option key={ind.id} value={ind.title}>
                            {ind.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="productInterest" className="block text-xs text-[#C6CFCB] mb-1.5">
                        Product Interest
                      </label>
                      <select
                        id="productInterest"
                        value={form.productInterest}
                        onChange={(e) => setForm({ ...form, productInterest: e.target.value })}
                        className="w-full bg-[#101513] border border-white/20 px-3.5 py-2.5 text-sm text-[#F5F3EA] focus:border-[#7CB342] focus:outline-none"
                      >
                        {PALLET_PRODUCTS.map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="quantity" className="block text-xs text-[#C6CFCB] mb-1.5">
                      Estimated Quantity
                    </label>
                    <input
                      id="quantity"
                      type="text"
                      value={form.quantity}
                      onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                      placeholder="e.g. 500 – 2,000 units"
                      className="w-full bg-[#101513] border border-white/20 px-3.5 py-2.5 text-sm text-[#F5F3EA] placeholder:text-[#66706B] focus:border-[#7CB342] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="requirements" className="block text-xs text-[#C6CFCB] mb-1.5">
                      Requirements & Notes
                    </label>
                    <textarea
                      id="requirements"
                      rows={3}
                      value={form.requirements}
                      onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                      placeholder="Dimensions, cold-room racking load, custom color coding, or crate compatibility..."
                      className="w-full bg-[#101513] border border-white/20 px-3.5 py-2.5 text-sm text-[#F5F3EA] placeholder:text-[#66706B] focus:border-[#7CB342] focus:outline-none resize-y"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-[#F29A38]">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                    <button
                      type="submit"
                      className="px-6 py-3 text-sm font-semibold bg-[#7CB342] text-[#101513] hover:bg-[#8ec553] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Request a Quote
                    </button>
                    <span className="text-[11px] text-[#8A948F]">
                      Frontend preview form — displays demo confirmation only.
                    </span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#0c100e] text-[#A7ADA8] border-t border-white/10 py-10">
        <div className="mx-auto max-w-[1280px] px-6 md:px-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs">
          <div>
            <p className="font-display text-sm font-semibold text-[#F5F3EA]">Plastora Industries</p>
            <p className="mt-1 text-[#7D8782]">
              From fresh produce to global delivery · Placeholder brand demonstration.
            </p>
          </div>
          <nav className="flex flex-wrap items-center gap-6">
            <a href="#journey" className="hover:text-[#F5F3EA] transition-colors whitespace-nowrap">Journey</a>
            <a href="#products" className="hover:text-[#F5F3EA] transition-colors whitespace-nowrap">Products</a>
            <a href="#anatomy" className="hover:text-[#F5F3EA] transition-colors whitespace-nowrap">Anatomy</a>
            <a href="#industries" className="hover:text-[#F5F3EA] transition-colors whitespace-nowrap">Industries</a>
            <a href="#process" className="hover:text-[#F5F3EA] transition-colors whitespace-nowrap">Process</a>
            <a href="#contact" className="hover:text-[#F5F3EA] transition-colors whitespace-nowrap">Contact</a>
          </nav>
        </div>
      </footer>
    </>
  );
};
