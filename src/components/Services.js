import React, { useState, useEffect } from "react";
import { scroller } from "react-scroll";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowUpRight, CheckCircle2, X } from "lucide-react";
import ServicesData from "../data/services";
import { EDITORIAL_EASE, ScrollReveal } from "./motion/MotionPrimitives";

const Services = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedService, setSelectedService] = useState(null);

  useEffect(() => {
    if (!selectedService) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedService(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedService]);

  const handleSelect = (service, index) => {
    setActiveIndex(index);
    setSelectedService({ ...service, index });
  };

  const jumpToContact = () => {
    setSelectedService(null);
    setTimeout(() => {
      const el = document.getElementById("contact");
      if (window.__lenis && el) {
        window.__lenis.scrollTo(el, { offset: -95, duration: 1.0 });
      } else {
        scroller.scrollTo("contact", { smooth: true, duration: 700, offset: -95 });
      }
    }, 100);
  };

  const activeTrack = ServicesData[activeIndex] || ServicesData[0];
  const ActiveIcon = activeTrack.icon;

  return (
    <section id="services" className="section-pad bg-transparent text-ink">
      <div className="wrap">
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-ink-soft block mb-3">
              Capabilities &amp; Freelance
            </span>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.03em] leading-[1.02] text-ink m-0">
              Freelance &amp; Services
            </h2>
          </div>
          <p className="text-sm sm:text-base text-ink-soft max-w-md leading-relaxed m-0">
            Select any capability track below to inspect full architectural scope and deliverables.
          </p>
        </ScrollReveal>

        <AnimatePresence mode="wait">
          {!selectedService ? (
            <motion.div
              key="services-stage"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center"
            >
              {/* Left: Compact Architectural Track Matrix (Zero Redundant Paragraphs) */}
              <div className="lg:col-span-7 flex flex-col border-t border-line">
                {ServicesData.map((service, idx) => {
                  const Icon = service.icon;
                  const isActive = activeIndex === idx;
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onFocus={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(service, idx)}
                      className={`group relative w-full text-left py-3.5 sm:py-4 px-3 sm:px-4 border-b border-line flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                        isActive ? "bg-surface/90" : "hover:bg-surface/45"
                      }`}
                    >
                      <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                        <span
                          className={`font-mono text-xs tabular-nums transition-colors ${
                            isActive ? "text-ink font-semibold" : "text-ink-soft"
                          }`}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>

                        <span
                          className={`w-8 h-8 rounded-lg border flex items-center justify-center text-sm shrink-0 transition-colors ${
                            isActive
                              ? "bg-accent text-accent-ink border-accent"
                              : "bg-surface border-line text-ink-soft group-hover:text-ink"
                          }`}
                        >
                          <Icon />
                        </span>

                        <div className="min-w-0">
                          <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-ink truncate m-0">
                            {service.title}
                          </h3>
                          <span className="block font-mono text-[11px] text-ink-soft truncate lg:hidden">
                            {service.specialty}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="hidden xl:inline-block font-mono text-[11px] uppercase tracking-wider text-ink-soft max-w-[225px] truncate">
                          {service.specialty}
                        </span>
                        <span
                          className={`w-7 h-7 rounded-full border border-line flex items-center justify-center transition-transform duration-300 ${
                            isActive
                              ? "bg-ink text-canvas translate-x-0.5 -translate-y-0.5"
                              : "text-ink-soft group-hover:text-ink"
                          }`}
                        >
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right: Kinetic Layered Folio Stage Preview (Hover Synced, Clean Header Only) */}
              <div className="hidden lg:block lg:col-span-5">
                <div className="relative py-4 pl-4 pr-2">
                  {/* Stacked Structural Backing Plates */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-6 top-6 bottom-2 rounded-3xl bg-surface-strong/70 border border-line rotate-[2.2deg] translate-x-2"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-5 top-5 bottom-3 rounded-3xl bg-surface/85 border border-line -rotate-[1.4deg]"
                  />

                  <button
                    type="button"
                    onClick={() => handleSelect(activeTrack, activeIndex)}
                    className="relative w-full text-left rounded-3xl liquid-glass p-8 min-h-[340px] flex flex-col justify-between group cursor-pointer shadow-xl"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="w-12 h-12 rounded-2xl border border-line bg-surface-strong flex items-center justify-center text-2xl text-ink group-hover:bg-accent group-hover:text-accent-ink transition-colors">
                        <ActiveIcon />
                      </div>
                      <span className="font-mono text-xs tracking-widest uppercase text-ink-soft">
                        {String(activeIndex + 1).padStart(2, "0")} / {String(ServicesData.length).padStart(2, "0")}
                      </span>
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeTrack.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                        className="my-6 space-y-2.5"
                      >
                        <span className="inline-block font-mono text-[11px] uppercase tracking-widest text-ink-soft">
                          {activeTrack.specialty}
                        </span>
                        <h3 className="font-display text-3xl font-bold tracking-[-0.02em] leading-tight text-ink m-0">
                          {activeTrack.title}
                        </h3>
                      </motion.div>
                    </AnimatePresence>

                    <div className="pt-5 border-t border-line flex items-center justify-between text-xs font-semibold text-ink">
                      <span className="font-mono uppercase tracking-wider text-ink-soft">
                        Open capability brief
                      </span>
                      <span className="inline-flex items-center gap-1.5 group-hover:translate-x-1 transition-transform">
                        <span>Inspect Scope</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`service-detail-${selectedService.id}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
            >
              <div className="flex items-center justify-between gap-4 pb-6 mb-8 border-b border-line">
                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft hover:text-ink transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>All services ({ServicesData.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  aria-label="Close service details"
                  className="w-9 h-9 rounded-full liquid-glass flex items-center justify-center text-ink-soft hover:text-ink transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start text-left">
                {/* Left Spotlight Card */}
                <motion.div
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                  className="lg:col-span-5 p-8 rounded-3xl liquid-glass space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-14 h-14 rounded-2xl border border-line bg-surface-strong flex items-center justify-center text-2xl text-ink">
                      {React.createElement(selectedService.icon)}
                    </div>
                    <span className="font-mono text-xs text-ink-soft">
                      Track {String(selectedService.index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div>
                    <span className="font-mono text-xs uppercase tracking-wider text-ink-soft">
                      {selectedService.specialty}
                    </span>
                    <h3 className="font-display text-3xl font-bold text-ink mt-1">
                      {selectedService.title}
                    </h3>
                  </div>
                </motion.div>

                {/* Right Full Brief, Key Deliverables & Inquiry CTA */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.42, delay: 0.06, ease: EDITORIAL_EASE }}
                  className="lg:col-span-7 space-y-6"
                >
                  <p className="text-base sm:text-lg text-ink-soft leading-relaxed">
                    {selectedService.description}
                  </p>

                  {selectedService.deliverables && (
                    <div className="p-6 rounded-2xl liquid-glass space-y-3">
                      <h4 className="font-mono text-xs uppercase tracking-wider text-ink-soft mb-2">
                        Key Deliverables
                      </h4>
                      {selectedService.deliverables.map((item, i) => (
                        <div key={i} className="flex items-start gap-3 text-sm sm:text-base text-ink">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-1" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={jumpToContact}
                    className="inline-flex items-center justify-center gap-2.5 py-3.5 px-7 rounded-lg bg-accent text-accent-ink font-semibold text-sm hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <span>Inquire about {selectedService.title}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default Services;
