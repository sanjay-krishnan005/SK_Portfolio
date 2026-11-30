import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SkillsData from "../data/skills";
import { EDITORIAL_EASE, ScrollReveal, StaggerContainer, StaggerItem } from "./motion/MotionPrimitives";

const SKILL_GROUPS = [
  {
    id: "ai-ml",
    shortLabel: "AI & ML",
    title: "AI, Deep Learning & Vision",
    note: "Neural architectures, real-time computer vision, model training & analytical pipelines.",
    categories: ["AI & ML"],
    offsetClass: "",
  },
  {
    id: "languages-stack",
    shortLabel: "Full-Stack",
    title: "Languages & Full-Stack",
    note: "Type-safe interfaces, high-speed FastAPI/Express services & production web applications.",
    categories: ["Programming", "Development"],
    offsetClass: "lg:mt-14",
  },
  {
    id: "cloud-edge-tools",
    shortLabel: "Cloud & Edge",
    title: "Cloud, Databases, Edge & Tools",
    note: "Cloud infrastructure, embedded Jetson Nano / IoT telemetry & MLOps experimentation tooling.",
    categories: ["Cloud & DB", "IoT & Edge", "Tools"],
    offsetClass: "lg:mt-28",
  },
];

const SkillGroupCard = ({ group, items }) => (
  <article
    aria-labelledby={`skills-${group.id}`}
    className={`border-t-2 border-ink pt-6 lg:pt-7 min-w-0 ${group.offsetClass}`}
  >
    <div className="flex items-baseline justify-between gap-3">
      <h3
        id={`skills-${group.id}`}
        className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] leading-[1.12] text-ink"
      >
        {group.title}
      </h3>
      <span className="font-mono text-xs text-ink-soft shrink-0">{items.length}</span>
    </div>

    <p className="text-sm text-ink-soft leading-relaxed mt-4 mb-5 max-w-[34ch]">
      {group.note}
    </p>

    <ul className="skills-type-mosaic">
      {items.map((skill, idx) => {
        const SkillIcon = skill.icon;
        const isAccent = idx % 4 === 0;
        return (
          <li key={skill.name} className={isAccent ? "skill-highlight" : ""}>
            {SkillIcon && <SkillIcon className="text-base shrink-0 opacity-90" aria-hidden="true" />}
            <span>{skill.name}</span>
          </li>
        );
      })}
    </ul>
  </article>
);

const Skills = () => {
  const [mobileTab, setMobileTab] = useState(0);
  const activeGroup = SKILL_GROUPS[mobileTab] || SKILL_GROUPS[0];
  const activeItems = SkillsData.filter((s) => activeGroup.categories.includes(s.category));

  return (
    <section id="skills" className="section-pad bg-transparent text-ink">
      <div className="wrap">
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10 md:mb-16">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-ink-soft block mb-3">
              Technical Capabilities &middot; {SkillsData.length} Technologies
            </span>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.03em] leading-none text-ink m-0">
              Tech Stack
            </h2>
          </div>
          <p className="text-sm sm:text-lg text-ink-soft max-w-sm leading-relaxed m-0">
            The models, frameworks, cloud databases, and edge hardware behind my work.
          </p>
        </ScrollReveal>

        {/* Mobile Compact Domain Switcher (Fits on 1 Phone Screen) */}
        <div className="lg:hidden space-y-6">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1" role="tablist">
            {SKILL_GROUPS.map((group, idx) => {
              const isSelected = mobileTab === idx;
              return (
                <button
                  key={group.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setMobileTab(idx)}
                  className={`px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                    isSelected
                      ? "bg-accent text-accent-ink font-semibold"
                      : "liquid-glass text-ink-soft"
                  }`}
                >
                  {group.shortLabel}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeGroup.id}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            >
              <SkillGroupCard group={{ ...activeGroup, offsetClass: "" }} items={activeItems} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Desktop Asymmetric Staggered 3-Column Mosaic */}
        <StaggerContainer className="hidden lg:grid lg:grid-cols-3 gap-9 items-start">
          {SKILL_GROUPS.map((group) => {
            const items = SkillsData.filter((s) => group.categories.includes(s.category));
            return (
              <StaggerItem key={group.id}>
                <SkillGroupCard group={group} items={items} />
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
};

export default Skills;
