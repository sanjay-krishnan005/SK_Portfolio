import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  BookOpen,
  ExternalLink,
  Trophy,
  X,
} from "lucide-react";
import AchievementsData from "../data/achievements";
import CertificationsData from "../data/certifications";
import { EDITORIAL_EASE, ScrollReveal } from "./motion/MotionPrimitives";

const Achievements = () => {
  const [selectedAchievement, setSelectedAchievement] = useState(null);
  const [mobileHonorIdx, setMobileHonorIdx] = useState(0);

  useEffect(() => {
    if (!selectedAchievement) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedAchievement(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedAchievement]);

  const handleSelect = (item) => {
    setSelectedAchievement(item);
  };

  return (
    <section
      id="achievements"
      className="section-pad bg-transparent text-ink overflow-x-hidden md:overflow-visible"
    >
      <div className="wrap space-y-16">
        <div>
          <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-ink-soft block mb-3">
                Honors, Research &amp; Credentials
              </span>
              <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.03em] leading-[1.02] text-ink m-0">
                Achievements &amp; Publications
              </h2>
            </div>
            <p className="text-base sm:text-lg text-ink-soft max-w-md leading-relaxed m-0">
              Peer-reviewed Explainable AI research, national-level data hackathons, startup showcases, and verified credentials.
            </p>
          </ScrollReveal>

          <AnimatePresence mode="wait">
            {!selectedAchievement ? (
              <motion.div
                key="achievements-grid"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12, scale: 0.98 }}
                transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
              >
                {/* Mobile Single-Spotlight Switcher (Zero Horizontal Overflow) */}
                <div className="md:hidden space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {AchievementsData.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setMobileHonorIdx(idx)}
                        className={`px-3 py-1.5 rounded-full font-mono text-[11px] transition-colors ${
                          mobileHonorIdx === idx
                            ? "bg-accent text-accent-ink font-semibold"
                            : "liquid-glass text-ink-soft"
                        }`}
                      >
                        0{idx + 1} {item.badge}
                      </button>
                    ))}
                  </div>

                  {(() => {
                    const item = AchievementsData[mobileHonorIdx] || AchievementsData[0];
                    const isPub = item.type.toLowerCase().includes("publication");
                    return (
                      <button
                        type="button"
                        onClick={() => handleSelect(item)}
                        className="w-full text-left p-6 rounded-2xl liquid-glass flex flex-col justify-between gap-5 cursor-pointer"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-4">
                            <span className="px-2.5 py-1 rounded bg-canvas/60 border border-line font-mono text-[11px] uppercase tracking-wider text-ink">
                              {item.type}
                            </span>
                            <span className="font-mono text-[11px] text-ink-soft">
                              {item.badge}
                            </span>
                          </div>
                          <h3 className="font-display text-xl font-semibold text-ink leading-snug mb-2">
                            {item.title}
                          </h3>
                          <p className="text-xs font-mono text-ink-soft mb-3">{item.organization}</p>
                          <p className="text-sm text-ink-soft leading-relaxed">{item.summary}</p>
                        </div>
                        <div className="pt-4 border-t border-line flex items-center justify-between text-xs font-semibold text-ink">
                          <span className="inline-flex items-center gap-2">
                            {isPub ? <BookOpen className="w-4 h-4 text-ink-soft" /> : <Trophy className="w-4 h-4 text-ink-soft" />}
                            <span>Inspect details</span>
                          </span>
                          <ArrowUpRight className="w-4 h-4" />
                        </div>
                      </button>
                    );
                  })()}
                </div>

                {/* Desktop 3-Column Grid */}
                <div className="hidden md:grid md:grid-cols-3 gap-5">
                  {AchievementsData.map((item) => {
                    const isPub = item.type.toLowerCase().includes("publication");
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item)}
                        className="w-full h-full text-left p-6 sm:p-7 rounded-2xl liquid-glass liquid-glass-interactive flex flex-col justify-between gap-6 group cursor-pointer"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-5">
                            <span className="px-2.5 py-1 rounded bg-canvas/60 border border-line font-mono text-[11px] uppercase tracking-wider text-ink">
                              {item.type}
                            </span>
                            <span className="font-mono text-[11px] text-ink-soft">
                              {item.badge}
                            </span>
                          </div>

                          <h3 className="font-display text-xl sm:text-2xl font-semibold text-ink leading-snug mb-3">
                            {item.title}
                          </h3>

                          <p className="text-xs font-mono text-ink-soft mb-3">{item.organization}</p>

                          <p className="text-sm text-ink-soft leading-relaxed line-clamp-3">
                            {item.summary}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-line flex items-center justify-between text-xs font-semibold text-ink">
                          <span className="inline-flex items-center gap-2">
                            {isPub ? (
                              <BookOpen className="w-4 h-4 text-ink-soft" />
                            ) : (
                              <Trophy className="w-4 h-4 text-ink-soft" />
                            )}
                            <span>Inspect details</span>
                          </span>
                          <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`achievement-detail-${selectedAchievement.id}`}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
              >
                <div className="flex items-center justify-between gap-4 pb-6 mb-8 border-b border-line">
                  <button
                    type="button"
                    onClick={() => setSelectedAchievement(null)}
                    className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft hover:text-ink transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>All achievements ({AchievementsData.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedAchievement(null)}
                    aria-label="Close achievement details"
                    className="w-9 h-9 rounded-full liquid-glass flex items-center justify-center text-ink-soft hover:text-ink transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start text-left">
                  <motion.div
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                    className="lg:col-span-5 p-7 rounded-2xl liquid-glass space-y-4"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded bg-canvas/60 border border-line font-mono text-xs text-ink">
                        {selectedAchievement.type}
                      </span>
                      <span className="font-mono text-xs text-ink-soft">
                        {selectedAchievement.badge}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-ink leading-snug">
                      {selectedAchievement.title}
                    </h3>
                    <p className="text-sm font-mono text-ink-soft">
                      {selectedAchievement.organization}
                    </p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.42, delay: 0.06, ease: EDITORIAL_EASE }}
                    className="lg:col-span-7 space-y-6"
                  >
                    <p className="text-base sm:text-lg text-ink-soft leading-relaxed">
                      {selectedAchievement.summary}
                    </p>

                    {selectedAchievement.details && (
                      <ul className="p-6 rounded-2xl liquid-glass space-y-3">
                        {selectedAchievement.details.map((detail, idx) => (
                          <li
                            key={idx}
                            className="text-sm sm:text-base text-ink leading-relaxed flex items-start gap-3"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-ink-soft mt-2 shrink-0" />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {selectedAchievement.link && selectedAchievement.link !== "#" && (
                      <a
                        href={selectedAchievement.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-accent text-accent-ink text-sm font-semibold hover:opacity-90 transition-opacity"
                      >
                        <span>Verify Online</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Compact Verified Certifications Strip (Liquid Glass Tiles) */}
        <ScrollReveal className="pt-4">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-ink flex items-center gap-2.5 m-0">
              <Award className="w-5 h-5 text-ink-soft" />
              <span>Verified Certifications</span>
            </h3>
            <span className="font-mono text-xs text-ink-soft">
              {CertificationsData.length} Credentials
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {CertificationsData.map((cert, idx) => (
              <div
                key={idx}
                className="p-3.5 sm:p-4 rounded-xl liquid-glass liquid-glass-interactive text-left flex flex-col justify-between gap-2"
              >
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-ink-soft mb-1">
                    {cert.issuer}
                  </span>
                  <h4 className="font-display text-sm font-semibold text-ink leading-snug">
                    {cert.title}
                  </h4>
                </div>
                <p className="font-mono text-[11px] text-ink-soft leading-relaxed">
                  {cert.skills.slice(0, 3).join(" · ")}
                </p>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default Achievements;
