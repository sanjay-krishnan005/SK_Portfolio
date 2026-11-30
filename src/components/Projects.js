import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  FileText,
  Github,
  ExternalLink,
  LayoutGrid,
  X,
} from "lucide-react";
import ProjectsData from "../data/projects";
import { EDITORIAL_EASE, ScrollReveal } from "./motion/MotionPrimitives";

const CATEGORIES = [
  "All",
  "AI & IoT",
  "AI & Automation",
  "AI & Data Science",
  "AI & ML",
  "Full-Stack",
];

const Projects = () => {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [showAll, setShowAll] = useState(false);
  const [mobileGrid, setMobileGrid] = useState(false);
  const [mobileSlide, setMobileSlide] = useState(0);
  const [selectedProject, setSelectedProject] = useState(null);

  const filteredProjects =
    activeCategory === "All"
      ? ProjectsData
      : ProjectsData.filter((p) => p.category === activeCategory);

  const displayedProjects =
    activeCategory === "All" && !showAll
      ? filteredProjects.slice(0, 6)
      : filteredProjects;

  useEffect(() => {
    if (!selectedProject) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject]);

  const handleSelectProject = (project) => {
    setSelectedProject(project);
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="section-pad bg-transparent text-ink overflow-x-hidden sm:overflow-visible"
    >
      <div className="wrap">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-6">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-ink-soft block mb-3">
              Selected Engineering Works &middot; {ProjectsData.length} Builds
            </span>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.03em] leading-[0.98] text-ink m-0">
              Featured
              <br />
              Projects
            </h2>
          </div>

          <a
            href="https://github.com/sanjay-krishnan005"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:underline underline-offset-4 self-start sm:self-end"
          >
            <span>GitHub Profile</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </ScrollReveal>

        <ScrollReveal delay={0.05}>
          <p className="text-base sm:text-lg text-ink-soft max-w-xl mb-8 leading-relaxed">
            Production computer vision systems, LLM automation pipelines, environmental AI forecasting, and full-stack applications. Select any folder to expand its full case study.
          </p>
        </ScrollReveal>

        <AnimatePresence mode="wait">
          {!selectedProject ? (
            <motion.div
              key="projects-grid"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            >
              {/* Category Filter Tabs + Mobile Deck/Grid Switch */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-8 sm:mb-12">
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((category) => {
                    const isActive = activeCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => {
                          setActiveCategory(category);
                          setShowAll(false);
                          setMobileSlide(0);
                          if (trackRef.current) trackRef.current.scrollTo({ left: 0 });
                        }}
                        className={`relative px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                          isActive
                            ? "text-accent-ink"
                            : "liquid-glass liquid-glass-interactive text-ink-soft hover:text-ink"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="projectFilterPill"
                            transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                            className="absolute inset-0 rounded-full bg-accent -z-0"
                          />
                        )}
                        <span className="relative z-10">{category}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setMobileGrid((v) => !v)}
                  className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full liquid-glass font-mono text-[11px] text-ink"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>{mobileGrid ? "Deck View" : "Grid View"}</span>
                </button>
              </div>

              {/* Mobile Interactive Swipe Folder Deck (Zero Off-Screen Overflow) */}
              {!mobileGrid && displayedProjects.length > 0 && (
                <div className="sm:hidden space-y-4">
                  <AnimatePresence mode="wait">
                    {(() => {
                      const safeIdx = Math.min(mobileSlide, displayedProjects.length - 1);
                      const project = displayedProjects[safeIdx];
                      if (!project) return null;
                      return (
                        <motion.div
                          key={project.id}
                          initial={{ opacity: 0, x: 24 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -24 }}
                          transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                          drag="x"
                          dragConstraints={{ left: 0, right: 0 }}
                          dragElastic={0.22}
                          onDragEnd={(_, info) => {
                            if (info.offset.x < -45) {
                              setMobileSlide((i) => Math.min(displayedProjects.length - 1, i + 1));
                            } else if (info.offset.x > 45) {
                              setMobileSlide((i) => Math.max(0, i - 1));
                            }
                          }}
                          className="flex flex-col"
                        >
                          <button
                            type="button"
                            onClick={() => handleSelectProject(project)}
                            className="project-folder group"
                            aria-label={`Inspect ${project.name}`}
                          >
                            <span className="sr-only">{project.name}</span>
                            <span className="folder-scene" aria-hidden="true">
                              <span className="folder-back" />
                              <span className="folder-paper folder-paper-back flex flex-col justify-between">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-ink-soft">
                                  <FileText className="w-3.5 h-3.5" />
                                  <span>Overview</span>
                                </span>
                                <span className="block border-t border-b border-line h-7 opacity-60" />
                              </span>
                              <span className="folder-paper folder-paper-preview flex flex-col justify-between">
                                <img
                                  src={project.image}
                                  alt={project.name}
                                  decoding="async"
                                  onError={(e) => {
                                    e.currentTarget.style.opacity = "0.25";
                                  }}
                                />
                                <span className="block px-1.5 pt-1 text-[10px] font-mono text-ink-soft truncate">
                                  {project.category}
                                </span>
                              </span>
                              <span className="folder-paper folder-paper-front flex flex-col justify-between">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-ink-soft">
                                  <FileText className="w-3.5 h-3.5" />
                                  <span>Repository &amp; Specs</span>
                                </span>
                                <span className="block border-t border-b border-line h-6 opacity-50" />
                              </span>
                              <span className="folder-front">
                                <span className="text-left pr-2 min-w-0">
                                  <span className="block font-display font-semibold text-base leading-snug text-ink line-clamp-2">
                                    {project.name}
                                  </span>
                                </span>
                                <span className="shrink-0 w-8 h-8 rounded-full border border-line bg-canvas/70 flex items-center justify-center text-ink">
                                  <ArrowUpRight className="w-4 h-4" />
                                </span>
                              </span>
                            </span>
                          </button>

                          <div className="mt-2 pt-2 flex items-center justify-between gap-3 px-1">
                            <span className="font-mono text-xs text-ink-soft truncate">
                              {project.category}
                            </span>
                            <div className="flex items-center gap-3 shrink-0">
                              {project.github && (
                                <a
                                  href={project.github}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-medium text-ink-soft hover:text-ink"
                                >
                                  <Github className="w-3.5 h-3.5" />
                                  <span>Code</span>
                                </a>
                              )}
                              {project.demo && project.demo !== "#" && (
                                <a
                                  href={project.demo}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400"
                                >
                                  <span>Live</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => handleSelectProject(project)}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-ink"
                              >
                                <span>Inspect</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })()}
                  </AnimatePresence>

                  {/* Mobile Deck Nav Arrows + Dot Counter */}
                  {displayedProjects.length > 1 && (
                    <div className="flex items-center justify-between gap-4 pt-1">
                      <span className="font-mono text-xs text-ink-soft">
                        {String(Math.min(mobileSlide, displayedProjects.length - 1) + 1).padStart(2, "0")} /{" "}
                        {String(displayedProjects.length).padStart(2, "0")} &middot; Swipe folder
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Previous project"
                          disabled={mobileSlide <= 0}
                          onClick={() => setMobileSlide((i) => Math.max(0, i - 1))}
                          className="w-9 h-9 rounded-full liquid-glass flex items-center justify-center text-ink disabled:opacity-35"
                        >
                          <ArrowLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Next project"
                          disabled={mobileSlide >= displayedProjects.length - 1}
                          onClick={() =>
                            setMobileSlide((i) => Math.min(displayedProjects.length - 1, i + 1))
                          }
                          className="w-9 h-9 rounded-full liquid-glass flex items-center justify-center text-ink disabled:opacity-35"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Desktop / Tablet Grid (and Optional Mobile Grid View) */}
              <div
                className={
                  mobileGrid
                    ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10"
                    : "hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10"
                }
              >
                {displayedProjects.map((project) => (
                  <div key={project.id} className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => handleSelectProject(project)}
                      className="project-folder group"
                      aria-label={`Inspect ${project.name}`}
                    >
                      <span className="sr-only">{project.name}</span>

                      <span className="folder-scene" aria-hidden="true">
                        <span className="folder-back" />

                        <span className="folder-paper folder-paper-back flex flex-col justify-between">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-ink-soft">
                            <FileText className="w-3.5 h-3.5" />
                            <span>Overview</span>
                          </span>
                          <span className="block border-t border-b border-line h-7 opacity-60" />
                        </span>

                        <span className="folder-paper folder-paper-preview flex flex-col justify-between">
                          <img
                            src={project.image}
                            alt={project.name}
                            decoding="async"
                            onError={(e) => {
                              e.currentTarget.style.opacity = "0.25";
                            }}
                          />
                          <span className="block px-1.5 pt-1 text-[10px] font-mono text-ink-soft truncate">
                            {project.category}
                          </span>
                        </span>

                        <span className="folder-paper folder-paper-front flex flex-col justify-between">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-ink-soft">
                            <FileText className="w-3.5 h-3.5" />
                            <span>Repository &amp; Specs</span>
                          </span>
                          <span className="block border-t border-b border-line h-6 opacity-50" />
                        </span>

                        <span className="folder-front">
                          <span className="text-left pr-2 min-w-0">
                            <span className="block font-display font-semibold text-base sm:text-lg leading-snug text-ink line-clamp-2">
                              {project.name}
                            </span>
                          </span>
                          <span className="shrink-0 w-8 h-8 rounded-full border border-line bg-canvas/70 flex items-center justify-center text-ink group-hover:bg-accent group-hover:text-accent-ink transition-colors">
                            <ArrowUpRight className="w-4 h-4" />
                          </span>
                        </span>
                      </span>
                    </button>

                    <div className="mt-2 pt-2 flex items-center justify-between gap-3 px-1">
                      <span className="font-mono text-xs text-ink-soft truncate">
                        {project.category}
                      </span>
                      <div className="flex items-center gap-3 shrink-0">
                        {project.github && (
                          <a
                            href={project.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-ink-soft hover:text-ink transition-colors"
                            aria-label={`${project.name} GitHub repository`}
                          >
                            <Github className="w-3.5 h-3.5" />
                            <span>Code</span>
                          </a>
                        )}
                        {project.demo && project.demo !== "#" && (
                          <a
                            href={project.demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:underline underline-offset-4"
                            aria-label={`${project.name} live demo`}
                          >
                            <span>Live</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleSelectProject(project)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-ink hover:underline underline-offset-4"
                        >
                          <span>Inspect</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {activeCategory === "All" && filteredProjects.length > 6 && (
                <div className="flex justify-center mt-8 sm:mt-14">
                  <button
                    type="button"
                    onClick={() => setShowAll(!showAll)}
                    className="inline-flex items-center gap-2.5 px-7 py-3 rounded-lg liquid-glass liquid-glass-interactive text-ink font-semibold text-sm"
                  >
                    <span>
                      {showAll ? "Show Less Projects" : `View All ${filteredProjects.length} Projects`}
                    </span>
                    {showAll ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key={`project-detail-${selectedProject.id}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
              className="pt-4"
            >
              <div className="flex items-center justify-between gap-4 pb-6 mb-8 border-b border-line">
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft hover:text-ink transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>All projects ({ProjectsData.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close project details"
                  className="w-9 h-9 rounded-full liquid-glass flex items-center justify-center text-ink-soft hover:text-ink transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                <motion.div
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
                  className="lg:col-span-5 lg:sticky lg:top-28 space-y-4"
                >
                  <div className="rounded-2xl liquid-glass p-3 overflow-hidden">
                    <div className="rounded-xl overflow-hidden bg-canvas aspect-[16/10]">
                      <img
                        src={selectedProject.image}
                        alt={selectedProject.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {selectedProject.icons && selectedProject.icons.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <span className="font-mono text-xs text-ink-soft mr-1">Stack:</span>
                      {selectedProject.icons.map((Icon, iIdx) => (
                        <span
                          key={iIdx}
                          className="w-9 h-9 rounded-lg liquid-glass flex items-center justify-center text-base text-ink"
                        >
                          <Icon />
                        </span>
                      ))}
                    </div>
                  )}
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, delay: 0.06, ease: EDITORIAL_EASE }}
                  className="lg:col-span-7 text-left space-y-6"
                >
                  <div>
                    <span className="font-mono text-xs uppercase tracking-widest text-ink-soft">
                      {selectedProject.category}
                    </span>
                    <h3 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink mt-2">
                      {selectedProject.name}
                    </h3>
                  </div>

                  <p className="text-base sm:text-lg text-ink-soft leading-relaxed">
                    {selectedProject.description}
                  </p>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-y border-line text-sm">
                    <div>
                      <dt className="font-mono text-xs text-ink-soft mb-1">Domain</dt>
                      <dd className="font-semibold text-ink">{selectedProject.category}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-xs text-ink-soft mb-1">Availability</dt>
                      <dd className="font-semibold text-ink">
                        {selectedProject.demo && selectedProject.demo !== "#"
                          ? "Open Source + Live Deployment"
                          : "Open Source Repository"}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {selectedProject.github && (
                      <a
                        href={selectedProject.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-accent text-accent-ink font-semibold text-sm hover:opacity-90 transition-opacity"
                      >
                        <Github className="w-4 h-4" />
                        <span>View Source on GitHub</span>
                      </a>
                    )}
                    {selectedProject.demo && selectedProject.demo !== "#" && (
                      <a
                        href={selectedProject.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-lg liquid-glass liquid-glass-interactive text-ink font-semibold text-sm"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Open Live Demo</span>
                      </a>
                    )}
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default Projects;
