import React, { useState } from "react";
import * as Lucide from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Website, Page, Section } from "../types";

// Dynamic Icon renderer to avoid missing/broken imports
export function SafeIcon({ name, className = "w-5 h-5" }: { name: string; className?: string }) {
  // Map icons to valid Lucide icons or fallback
  const normalizedName = name.charAt(0).toUpperCase() + name.slice(1);
  const IconComponent = (Lucide as any)[normalizedName] || Lucide.Layout;
  return <IconComponent className={className} />;
}

interface InteractivePreviewProps {
  website: Website;
}

export default function InteractivePreview({ website }: InteractivePreviewProps) {
  const [currentPageId, setCurrentPageId] = useState<string>(website.pages[0]?.id || "home");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [pricingCycle, setPricingCycle] = useState<"monthly" | "yearly">("monthly");
  const [expandedFaqIndex, setExpandedFaqIndex] = useState<number | null>(null);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  const [newsletterEmail, setNewsletterEmail] = useState("");

  const activePage = website.pages.find((p) => p.id === currentPageId) || website.pages[0];

  // Helper to resolve inline theme color properties as styles
  const theme = website.theme;
  const styleVariables = {
    "--primary-color": theme.primary,
    "--secondary-color": theme.secondary,
    "--accent-color": theme.accent,
    "--bg-color": theme.bg,
    "--text-color": theme.text,
  } as React.CSSProperties;

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (contactForm.name && contactForm.email) {
      setContactSubmitted(true);
      setTimeout(() => setContactSubmitted(false), 5000);
      setContactForm({ name: "", email: "", message: "" });
    }
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail) {
      setNewsletterSubmitted(true);
      setTimeout(() => setNewsletterSubmitted(false), 5000);
      setNewsletterEmail("");
    }
  };

  return (
    <div
      style={styleVariables}
      className="w-full h-full min-h-[500px] bg-black/40 text-slate-100 rounded-3xl overflow-hidden flex flex-col shadow-2xl border border-white/10 backdrop-blur-xl"
    >
      {/* Dynamic Theme Color Injection Tag */}
      <style>{`
        .theme-primary-btn {
          background-color: ${theme.primary};
          color: #ffffff;
        }
        .theme-primary-btn:hover {
          filter: brightness(0.9);
        }
        .theme-secondary-btn {
          background-color: ${theme.secondary};
          color: #ffffff;
        }
        .theme-primary-text {
          color: ${theme.primary};
        }
        .theme-border-primary {
          border-color: ${theme.primary};
        }
        .theme-bg-accent {
          background-color: ${theme.accent};
        }
      `}</style>

      {/* Embedded Iframe Style Simulated Header Bar */}
      <div className="bg-[#050505]/80 px-5 py-3 flex items-center justify-between border-b border-white/5 select-none text-xs text-slate-400 font-mono backdrop-blur-md">
        <div className="flex items-center space-x-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80 shadow-[0_0_8px_rgba(239,68,68,0.4)]"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80 shadow-[0_0_8px_rgba(245,158,11,0.4)]"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 shadow-[0_0_8px_rgba(16,185,129,0.4)]"></div>
        </div>
        <div className="bg-white/5 px-4 py-1.5 rounded-xl text-slate-300 w-1/2 max-w-md text-center truncate border border-white/5 text-[11px] font-sans">
          https://{website.siteName.toLowerCase().replace(/\s+/g, "-")}.lovable.app{activePage?.path}
        </div>
        <div className="flex items-center space-x-2">
          <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-lg text-[10px] font-bold border border-emerald-500/20 uppercase tracking-wider animate-pulse font-mono">
            LIVE PREVIEW
          </span>
        </div>
      </div>

      {/* Generated Site Container */}
      <div className="flex-1 overflow-y-auto flex flex-col" style={{ backgroundColor: theme.bg, color: theme.text }}>
        {/* Navigation Header */}
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2.5 cursor-pointer" onClick={() => setCurrentPageId("home")}>
            <div className="p-2 rounded-xl theme-primary-btn flex items-center justify-center">
              <SafeIcon name={website.pages[0]?.icon || "Layout"} className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900 font-sans">
              {website.siteName}
            </span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-1.5">
            {website.pages.map((page) => (
              <button
                key={page.id}
                onClick={() => setCurrentPageId(page.id)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  currentPageId === page.id
                    ? "theme-primary-btn shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                {page.name}
              </button>
            ))}
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
          >
            {isMobileMenuOpen ? <Lucide.X className="w-6 h-6" /> : <Lucide.Menu className="w-6 h-6" />}
          </button>
        </header>

        {/* Mobile Navigation Dropdown */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="md:hidden bg-white border-b border-slate-100 px-6 py-4 flex flex-col space-y-2.5 shadow-lg absolute top-[110px] left-0 w-full z-30"
            >
              {website.pages.map((page) => (
                <button
                  key={page.id}
                  onClick={() => {
                    setCurrentPageId(page.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    currentPageId === page.id
                      ? "theme-primary-btn text-white"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <SafeIcon name={page.icon} className="w-4 h-4" />
                    <span>{page.name}</span>
                  </div>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Render Generated Sections */}
        <main className="flex-1">
          {activePage.sections && activePage.sections.length > 0 ? (
            activePage.sections.map((section, idx) => {
              switch (section.type) {
                case "hero":
                  return (
                    <section key={idx} className="relative py-20 lg:py-28 overflow-hidden px-6">
                      <div className="max-w-6xl mx-auto grid md:grid-cols-12 gap-12 items-center">
                        <div className="md:col-span-7 space-y-6 text-left">
                          {section.badge && (
                            <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 theme-primary-text border border-blue-100/50">
                              {section.badge}
                            </span>
                          )}
                          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
                            {section.title}
                          </h1>
                          <p className="text-lg sm:text-xl text-slate-600 max-w-xl font-normal leading-relaxed">
                            {section.subtitle}
                          </p>
                          <div className="flex flex-wrap gap-4 pt-2">
                            {section.primaryCta && (
                              <button
                                onClick={() => {
                                  // Find page ID matching link or fallback to next page
                                  const matchingPage = website.pages.find(p => p.path === section.primaryCta?.link || p.id === section.primaryCta?.link.replace('/', ''));
                                  if (matchingPage) setCurrentPageId(matchingPage.id);
                                }}
                                className="px-6 py-3 rounded-xl font-semibold shadow-md transition-all hover:scale-102 flex items-center space-x-2 text-sm theme-primary-btn"
                              >
                                <span>{section.primaryCta.text}</span>
                                <Lucide.ArrowRight className="w-4 h-4" />
                              </button>
                            )}
                            {section.secondaryCta && (
                              <button
                                onClick={() => {
                                  const matchingPage = website.pages.find(p => p.path === section.secondaryCta?.link || p.id === section.secondaryCta?.link.replace('/', ''));
                                  if (matchingPage) setCurrentPageId(matchingPage.id);
                                }}
                                className="px-6 py-3 rounded-xl font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 shadow-sm border border-slate-200/80 transition-all text-sm"
                              >
                                {section.secondaryCta.text}
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="md:col-span-5 relative flex justify-center">
                          <div className="w-full max-w-md aspect-square rounded-3xl overflow-hidden shadow-2xl relative border-4 border-white">
                            <img
                              src={section.image || "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&auto=format&fit=crop"}
                              alt="Hero section artwork"
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-gradient-to-tr from-slate-900/10 via-transparent to-transparent"></div>
                          </div>
                        </div>
                      </div>
                    </section>
                  );

                case "features":
                  return (
                    <section key={idx} className="py-20 px-6 bg-slate-50/50">
                      <div className="max-w-6xl mx-auto space-y-12">
                        <div className="text-center max-w-3xl mx-auto space-y-4">
                          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                            {section.title}
                          </h2>
                          <p className="text-slate-600 text-lg">
                            {section.subtitle}
                          </p>
                        </div>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                          {section.items?.map((item: any, i: number) => (
                            <div
                              key={i}
                              className="bg-white p-8 rounded-2xl border border-slate-100 hover:border-slate-200 shadow-sm transition-all hover:shadow-md flex flex-col items-start text-left space-y-4"
                            >
                              <div className="p-3 rounded-xl bg-blue-50 theme-primary-text">
                                <SafeIcon name={item.icon || "Zap"} className="w-6 h-6" />
                              </div>
                              <h3 className="text-xl font-bold text-slate-900">{item.title}</h3>
                              <p className="text-slate-600 text-sm leading-relaxed">{item.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </section>
                  );

                case "stats":
                  return (
                    <section key={idx} className="py-16 px-6 theme-primary-btn text-white">
                      <div className="max-w-6xl mx-auto">
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
                          {section.items?.map((item: any, i: number) => (
                            <div key={i} className="space-y-2">
                              <div className="text-4xl sm:text-5xl font-black">{item.value}</div>
                              <div className="text-sm text-blue-100/90 font-medium tracking-wide uppercase">
                                {item.label}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </section>
                  );

                case "grid":
                  return (
                    <section key={idx} className="py-20 px-6">
                      <div className="max-w-6xl mx-auto space-y-12">
                        <div className="text-center max-w-3xl mx-auto space-y-4">
                          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                            {section.title}
                          </h2>
                          <p className="text-slate-600 text-lg">
                            {section.subtitle}
                          </p>
                        </div>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                          {section.items?.map((item: any, i: number) => (
                            <div
                              key={i}
                              className="bg-white rounded-2xl overflow-hidden border border-slate-100 hover:border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col h-full text-left"
                            >
                              {item.image && (
                                <div className="aspect-[4/3] w-full relative bg-slate-100 overflow-hidden">
                                  <img
                                    src={item.image}
                                    alt={item.title}
                                    className="w-full h-full object-cover transition-transform hover:scale-105"
                                    referrerPolicy="no-referrer"
                                  />
                                  {item.badge && (
                                    <span className="absolute top-4 right-4 bg-slate-900/80 text-white px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-md">
                                      {item.badge}
                                    </span>
                                  )}
                                </div>
                              )}
                              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                                    {item.price && (
                                      <span className="font-bold theme-primary-text">{item.price}</span>
                                    )}
                                  </div>
                                  {item.subtitle && (
                                    <p className="text-xs text-slate-400 font-medium tracking-wide uppercase">
                                      {item.subtitle}
                                    </p>
                                  )}
                                  {item.description && (
                                    <p className="text-sm text-slate-600 leading-relaxed">
                                      {item.description}
                                    </p>
                                  )}
                                </div>
                                <button className="w-full py-2 px-4 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors text-sm font-medium">
                                  Explore Detail
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </section>
                  );

                case "pricing":
                  return (
                    <section key={idx} className="py-20 px-6 bg-slate-50/50">
                      <div className="max-w-5xl mx-auto space-y-12">
                        <div className="text-center space-y-4">
                          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                            {section.title}
                          </h2>
                          <p className="text-slate-600 text-lg max-w-xl mx-auto">
                            {section.subtitle}
                          </p>

                          {/* Billing cycle Switcher */}
                          <div className="flex items-center justify-center space-x-3 pt-4">
                            <span className={`text-sm ${pricingCycle === "monthly" ? "font-bold text-slate-900" : "text-slate-500"}`}>
                              Monthly
                            </span>
                            <button
                              onClick={() => setPricingCycle(pricingCycle === "monthly" ? "yearly" : "monthly")}
                              className="w-12 h-6.5 rounded-full bg-slate-200 relative p-1 flex items-center transition-colors"
                            >
                              <div
                                className={`w-4.5 h-4.5 rounded-full bg-white shadow-sm transition-all ${
                                  pricingCycle === "yearly" ? "translate-x-5.5" : "translate-x-0"
                                }`}
                              ></div>
                            </button>
                            <span className={`text-sm flex items-center space-x-1.5 ${pricingCycle === "yearly" ? "font-bold text-slate-900" : "text-slate-500"}`}>
                              <span>Yearly</span>
                              <span className="bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                                Save 20%
                              </span>
                            </span>
                          </div>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8 items-stretch max-w-4xl mx-auto">
                          {section.items?.map((tier: any, i: number) => {
                            // Extract numeric pricing safely or adjust
                            let displayPrice = tier.price;
                            if (pricingCycle === "yearly" && tier.price.includes("$")) {
                              const numeric = parseFloat(tier.price.replace(/[^0-9.]/g, ""));
                              if (!isNaN(numeric)) {
                                displayPrice = `$${Math.round(numeric * 0.8 * 12)}`;
                              }
                            }
                            const displayPeriod = pricingCycle === "yearly" ? "/ yr" : "/ mo";

                            return (
                              <div
                                key={i}
                                className={`bg-white rounded-3xl p-8 border ${
                                  tier.popular
                                    ? "theme-border-primary ring-2 ring-blue-500/20 shadow-lg relative transform lg:scale-105 z-10"
                                    : "border-slate-100 shadow-sm"
                                } flex flex-col justify-between text-left space-y-6`}
                              >
                                {tier.popular && (
                                  <span className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1/2 theme-primary-btn text-white px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-md">
                                    Most Popular
                                  </span>
                                )}
                                <div className="space-y-4">
                                  <div>
                                    <h3 className="text-xl font-bold text-slate-900">{tier.name}</h3>
                                    <p className="text-slate-400 text-xs">Best for starter teams</p>
                                  </div>
                                  <div className="flex items-baseline space-x-1">
                                    <span className="text-4xl font-extrabold text-slate-900">{displayPrice}</span>
                                    <span className="text-slate-500 text-sm">{displayPeriod}</span>
                                  </div>
                                  <div className="border-t border-slate-100 pt-4 space-y-3.5">
                                    {tier.features.map((feat: string, j: number) => (
                                      <div key={j} className="flex items-start space-x-2.5 text-sm">
                                        <Lucide.Check className="w-4 h-4 theme-primary-text flex-shrink-0 mt-0.5" />
                                        <span className="text-slate-600">{feat}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                <button
                                  className={`w-full py-3 rounded-xl font-semibold text-sm transition-all ${
                                    tier.popular
                                      ? "theme-primary-btn text-white shadow-md hover:shadow-lg"
                                      : "bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100"
                                  }`}
                                >
                                  {tier.ctaText || "Get Started"}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </section>
                  );

                case "testimonials":
                  return (
                    <section key={idx} className="py-20 px-6">
                      <div className="max-w-6xl mx-auto space-y-12">
                        <div className="text-center max-w-3xl mx-auto space-y-4">
                          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                            {section.title}
                          </h2>
                          <p className="text-slate-600 text-lg">
                            {section.subtitle}
                          </p>
                        </div>
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                          {section.items?.map((item: any, i: number) => (
                            <div
                              key={i}
                              className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between text-left space-y-6"
                            >
                              <div className="flex space-x-1 text-amber-400">
                                <Lucide.Star className="w-4 h-4 fill-current" />
                                <Lucide.Star className="w-4 h-4 fill-current" />
                                <Lucide.Star className="w-4 h-4 fill-current" />
                                <Lucide.Star className="w-4 h-4 fill-current" />
                                <Lucide.Star className="w-4 h-4 fill-current" />
                              </div>
                              <p className="text-slate-600 italic leading-relaxed text-sm">
                                "{item.quote}"
                              </p>
                              <div className="flex items-center space-x-3">
                                <img
                                  src={item.avatar || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop`}
                                  alt={item.author}
                                  className="w-10 h-10 rounded-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                                <div>
                                  <h4 className="font-bold text-slate-900 text-sm">{item.author}</h4>
                                  <p className="text-xs text-slate-400 font-medium">{item.role}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </section>
                  );

                case "faq":
                  return (
                    <section key={idx} className="py-20 px-6 bg-slate-50/50">
                      <div className="max-w-3xl mx-auto space-y-12">
                        <div className="text-center space-y-4">
                          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                            {section.title}
                          </h2>
                          <p className="text-slate-600 text-lg">
                            {section.subtitle}
                          </p>
                        </div>
                        <div className="space-y-4 text-left">
                          {section.items?.map((item: any, i: number) => (
                            <div
                              key={i}
                              className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
                            >
                              <button
                                onClick={() => setExpandedFaqIndex(expandedFaqIndex === i ? null : i)}
                                className="w-full px-6 py-5 flex items-center justify-between text-left font-bold text-slate-900"
                              >
                                <span>{item.question}</span>
                                <Lucide.ChevronDown
                                  className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${
                                    expandedFaqIndex === i ? "rotate-180" : "rotate-0"
                                  }`}
                                />
                              </button>
                              <AnimatePresence>
                                {expandedFaqIndex === i && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.25 }}
                                    className="border-t border-slate-50"
                                  >
                                    <p className="px-6 py-5 text-slate-600 text-sm leading-relaxed">
                                      {item.answer}
                                    </p>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          ))}
                        </div>
                      </div>
                    </section>
                  );

                case "team":
                  return (
                    <section key={idx} className="py-20 px-6">
                      <div className="max-w-6xl mx-auto space-y-12">
                        <div className="text-center max-w-3xl mx-auto space-y-4">
                          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                            {section.title}
                          </h2>
                          <p className="text-slate-600 text-lg">
                            {section.subtitle}
                          </p>
                        </div>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
                          {section.items?.map((member: any, i: number) => (
                            <div
                              key={i}
                              className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm text-left flex flex-col"
                            >
                              <div className="aspect-[4/5] bg-slate-100 overflow-hidden relative">
                                <img
                                  src={member.image || `https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&auto=format&fit=crop`}
                                  alt={member.name}
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                              <div className="p-5 space-y-2">
                                <h4 className="font-extrabold text-slate-900 text-base">{member.name}</h4>
                                <p className="text-xs font-bold theme-primary-text uppercase tracking-wider">{member.role}</p>
                                {member.bio && (
                                  <p className="text-slate-500 text-xs leading-relaxed line-clamp-2 pt-1">{member.bio}</p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </section>
                  );

                case "contact":
                  return (
                    <section key={idx} className="py-20 px-6 bg-slate-50/50">
                      <div className="max-w-6xl mx-auto grid md:grid-cols-12 gap-12 text-left">
                        <div className="md:col-span-5 space-y-8">
                          <div className="space-y-4">
                            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                              {section.title || "Get In Touch"}
                            </h2>
                            <p className="text-slate-600 text-base leading-relaxed">
                              {section.subtitle || "Have any questions? We would love to hear from you."}
                            </p>
                          </div>
                          <div className="space-y-6">
                            <div className="flex items-start space-x-4">
                              <div className="p-3 rounded-xl bg-blue-50 theme-primary-text flex-shrink-0">
                                <Lucide.MapPin className="w-5 h-5" />
                              </div>
                              <div>
                                <h4 className="font-bold text-slate-900 text-sm">Office Location</h4>
                                <p className="text-slate-500 text-sm mt-0.5">123 Creative Studio, Tokyo, Japan</p>
                              </div>
                            </div>
                            <div className="flex items-start space-x-4">
                              <div className="p-3 rounded-xl bg-blue-50 theme-primary-text flex-shrink-0">
                                <Lucide.Phone className="w-5 h-5" />
                              </div>
                              <div>
                                <h4 className="font-bold text-slate-900 text-sm">Phone Number</h4>
                                <p className="text-slate-500 text-sm mt-0.5">+81 (3) 1234-5678</p>
                              </div>
                            </div>
                            <div className="flex items-start space-x-4">
                              <div className="p-3 rounded-xl bg-blue-50 theme-primary-text flex-shrink-0">
                                <Lucide.Mail className="w-5 h-5" />
                              </div>
                              <div>
                                <h4 className="font-bold text-slate-900 text-sm">Email Address</h4>
                                <p className="text-slate-500 text-sm mt-0.5">hello@{website.siteName.toLowerCase().replace(/\s+/g, "")}.com</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="md:col-span-7 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm relative">
                          <AnimatePresence>
                            {contactSubmitted ? (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="absolute inset-0 flex flex-col items-center justify-center p-8 bg-white rounded-3xl text-center space-y-4"
                              >
                                <div className="p-4 rounded-full bg-emerald-50 text-emerald-500">
                                  <Lucide.Check className="w-10 h-10" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900">Message Sent Successfully!</h3>
                                <p className="text-slate-500 text-sm max-w-xs leading-relaxed">
                                  Thank you for reaching out. A representative from the {website.siteName} team will get back to you shortly.
                                </p>
                              </motion.div>
                            ) : null}
                          </AnimatePresence>

                          <form onSubmit={handleContactSubmit} className="space-y-5">
                            <div className="grid sm:grid-cols-2 gap-5">
                              <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-700 tracking-wide uppercase">Your Name</label>
                                <input
                                  type="text"
                                  required
                                  placeholder="John Doe"
                                  value={contactForm.name}
                                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm bg-slate-50/50"
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-700 tracking-wide uppercase">Email Address</label>
                                <input
                                  type="email"
                                  required
                                  placeholder="john@example.com"
                                  value={contactForm.email}
                                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm bg-slate-50/50"
                                />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-700 tracking-wide uppercase">Your Message</label>
                              <textarea
                                rows={4}
                                required
                                placeholder="How can we help you?"
                                value={contactForm.message}
                                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm bg-slate-50/50"
                              />
                            </div>
                            <button
                              type="submit"
                              className="w-full py-3 rounded-xl font-semibold text-sm transition-all shadow-md hover:shadow-lg theme-primary-btn"
                            >
                              Send Message
                            </button>
                          </form>
                        </div>
                      </div>
                    </section>
                  );

                case "newsletter":
                  return (
                    <section key={idx} className="py-20 px-6">
                      <div className="max-w-4xl mx-auto bg-slate-900 rounded-3xl p-8 sm:p-12 text-center text-white relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-emerald-500/10"></div>
                        <div className="relative z-10 max-w-2xl mx-auto space-y-6">
                          <h2 className="text-3xl font-extrabold tracking-tight">
                            {section.title || "Subscribe to Our Newsletter"}
                          </h2>
                          <p className="text-slate-400 text-base leading-relaxed">
                            {section.subtitle || "Get the latest product updates, announcements, and exclusive offers delivered straight to your inbox."}
                          </p>

                          <AnimatePresence>
                            {newsletterSubmitted ? (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 inline-flex items-center space-x-2 text-sm font-semibold"
                              >
                                <Lucide.Check className="w-4 h-4" />
                                <span>Successfully subscribed! Check your inbox soon.</span>
                              </motion.div>
                            ) : (
                              <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 pt-2">
                                <input
                                  type="email"
                                  required
                                  placeholder="Enter your email address"
                                  value={newsletterEmail}
                                  onChange={(e) => setNewsletterEmail(e.target.value)}
                                  className="flex-1 px-5 py-3.5 rounded-xl border-none focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white/10 text-white placeholder-slate-400 backdrop-blur-sm"
                                />
                                <button
                                  type="submit"
                                  className="px-6 py-3.5 rounded-xl font-bold text-slate-900 bg-white hover:bg-slate-50 shadow-md hover:shadow-lg transition-all text-sm whitespace-nowrap flex items-center justify-center space-x-2"
                                >
                                  <span>Subscribe</span>
                                  <Lucide.Send className="w-4 h-4 text-slate-800" />
                                </button>
                              </form>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    </section>
                  );

                default:
                  return null;
              }
            })
          ) : (
            <div className="py-24 text-center text-slate-400">
              <Lucide.Layout className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No content sections found. Try generating a website first.</p>
            </div>
          )}
        </main>

        {/* Unified Site Footer */}
        <footer className="bg-slate-900 text-slate-400 px-6 py-12 text-left border-t border-slate-800 font-sans mt-auto">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2.5">
                <div className="p-1.5 rounded-lg theme-primary-btn flex items-center justify-center">
                  <SafeIcon name={website.pages[0]?.icon || "Layout"} className="w-4 h-4 text-white" />
                </div>
                <span className="text-white font-bold text-base tracking-tight">{website.siteName}</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed max-w-xs">
                {website.description || "Designed and hand-crafted using advanced artificial intelligence and professional modern component design conventions."}
              </p>
            </div>
            <div>
              <h4 className="text-white font-bold text-sm tracking-wider uppercase mb-4">Navigation</h4>
              <div className="flex flex-col space-y-2 text-xs">
                {website.pages.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setCurrentPageId(p.id);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="text-left hover:text-white transition-colors cursor-pointer"
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-white font-bold text-sm tracking-wider uppercase mb-4">Legal</h4>
              <div className="flex flex-col space-y-2 text-xs">
                <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
                <a href="#" className="hover:text-white transition-colors">Cookie Policy</a>
                <a href="#" className="hover:text-white transition-colors">Licensing Information</a>
              </div>
            </div>
            <div>
              <h4 className="text-white font-bold text-sm tracking-wider uppercase mb-4">Connect</h4>
              <div className="flex space-x-3">
                <button className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors">
                  <Lucide.Twitter className="w-4 h-4" />
                </button>
                <button className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors">
                  <Lucide.Github className="w-4 h-4" />
                </button>
                <button className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors">
                  <Lucide.Instagram className="w-4 h-4" />
                </button>
                <button className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors">
                  <Lucide.Linkedin className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[10px] text-slate-600 mt-4 leading-relaxed">
                Made with Lovable AI Builder. Code is exportable and production-ready.
              </p>
            </div>
          </div>
          <div className="max-w-6xl mx-auto border-t border-slate-800/80 mt-10 pt-6 text-center text-[10px] text-slate-600">
            &copy; {new Date().getFullYear()} {website.siteName}. All rights reserved. Created in real-time.
          </div>
        </footer>
      </div>
    </div>
  );
}
