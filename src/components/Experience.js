import React, { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { ExperienceData, EducationData } from "../data/experience";
import { ScrollReveal } from "./motion/MotionPrimitives";

/**
 * Combined Experience + Education SVG Snake Roadmap.
 * Dynamically ties strokeDashoffset directly to vertical scroll across #experience,
 * so the snake curve moves forward & backward live EVERY time the user scrolls past.
 */
const ArrowGlyph = () => (
  <svg
    width="28"
    height="20"
    viewBox="0 0 28 20"
    fill="none"
    aria-hidden="true"
    className="drop-shadow-sm"
  >
    {/* Arrow shaft */}
    <path
      d="M2 10H18"
      stroke="var(--sc-ink)"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    {/* Tail feather fletching */}
    <path
      d="M5.5 6L1.5 10L5.5 14M9 7L5.5 10L9 13"
      stroke="var(--sc-ink)"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Crisp broadhead tip */}
    <path
      d="M26 10L15.5 4.2L18 10L15.5 15.8L26 10Z"
      fill="var(--sc-ink)"
    />
  </svg>
);

const Experience = () => {
  const roadmapRef = useRef(null);
  const svgRef = useRef(null);
  const pathRef = useRef(null);
  const desktopArrowRef = useRef(null);
  const mobileRailRef = useRef(null);
  const mobileLineRef = useRef(null);
  const mobileArrowRef = useRef(null);
  const [expandedMobileIdx, setExpandedMobileIdx] = useState(0);

  const workRoles = [...ExperienceData].reverse();
  const edu = EducationData[0];

  const stops = [
    {
      kind: "work",
      badge: "Latest Role",
      duration: workRoles[0].duration,
      title: workRoles[0].title,
      place: workRoles[0].company,
      highlights: workRoles[0].description,
      offsetClass: "lg:pt-0",
      isCurrent: true,
    },
    {
      kind: "work",
      duration: workRoles[1].duration,
      title: workRoles[1].title,
      place: workRoles[1].company,
      highlights: workRoles[1].description,
      offsetClass: "lg:pt-24",
    },
    {
      kind: "education",
      badge: edu.cgpa,
      duration: edu.duration,
      title: edu.degree,
      place: edu.institution,
      highlights: edu.description,
      offsetClass: "lg:pt-4",
    },
    {
      kind: "work",
      duration: workRoles[2].duration,
      title: workRoles[2].title,
      place: workRoles[2].company,
      highlights: workRoles[2].description,
      offsetClass: "lg:pt-24",
    },
  ];

  useEffect(() => {
    let rafScheduled = false;
    let cachedPathLen = 0;

    const updateSnake = () => {
      rafScheduled = false;
      const box = roadmapRef.current;
      const svg = svgRef.current;
      const path = pathRef.current;
      const desktopArrow = desktopArrowRef.current;
      const mobileRail = mobileRailRef.current;
      const mobileLine = mobileLineRef.current;
      const mobileArrow = mobileArrowRef.current;
      if (!box) return;

      const rect = box.getBoundingClientRect();
      const vh = window.innerHeight;

      // Desktop horizontal SVG snake progress + tangent-aligned traveling bow arrow (skip on mobile)
      if (path && svg && svg.offsetParent !== null) {
        const start = vh * 0.9;
        const end = vh * 0.25;
        const raw = (start - rect.top) / Math.max(120, start - end);
        const p = Math.min(Math.max(raw, 0), 1);
        path.style.strokeDashoffset = `${(1 - p).toFixed(4)}`;

        if (desktopArrow) {
          if (!cachedPathLen) cachedPathLen = path.getTotalLength();
          const len = cachedPathLen;
          const dist = p * len;
          const delta = Math.min(4, len * 0.01);
          const pt1 = path.getPointAtLength(Math.max(0, dist - delta));
          const pt2 = path.getPointAtLength(Math.min(len, dist + delta));
          const cur = path.getPointAtLength(dist);

          const svgW = svg.clientWidth || 1180;
          const svgH = svg.clientHeight || 180;
          const pxX = (cur.x / 1180) * svgW;
          const pxY = (cur.y / 180) * svgH;

          const dx = ((pt2.x - pt1.x) / 1180) * svgW;
          const dy = ((pt2.y - pt1.y) / 180) * svgH;
          const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

          desktopArrow.style.transform = `translate3d(${pxX.toFixed(1)}px, ${pxY.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${angleDeg.toFixed(1)}deg)`;
          desktopArrow.style.opacity = p > 0.005 ? "1" : "0.75";
        }
      }

      // Mobile vertical timeline progress + downward traveling bow arrow (skip on desktop)
      if (mobileLine && mobileRail && mobileRail.offsetParent !== null) {
        const startY = vh * 0.76;
        const travelDist = Math.max(260, rect.height - vh * 0.18);
        const mobileRaw = (startY - rect.top) / travelDist;
        const mobileP = Math.min(Math.max(mobileRaw, 0), 1);
        mobileLine.style.transform = `scaleY(${mobileP.toFixed(4)})`;

        if (mobileArrow) {
          const railH = mobileRail.clientHeight || rect.height;
          const tipY = mobileP * railH;
          mobileArrow.style.transform = `translate3d(0, ${tipY.toFixed(1)}px, 0) translate(-50%, -50%) rotate(90deg)`;
          mobileArrow.style.opacity = mobileP > 0.005 ? "1" : "0.75";
        }
      }
    };

    const onScroll = () => {
      if (!rafScheduled) {
        rafScheduled = true;
        requestAnimationFrame(updateSnake);
      }
    };

    updateSnake();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const snakePathD =
    "M 135 19 C 286 19, 286 115, 438 115 C 590 115, 590 35, 742 35 C 893 35, 893 115, 1045 115";

  return (
    <section id="experience" className="section-pad bg-transparent text-ink">
      <div className="wrap">
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 md:mb-16">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-ink-soft block mb-3">
              Career &amp; Academic Trajectory
            </span>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.03em] leading-none text-ink m-0">
              Experience.
            </h2>
          </div>
          <p className="text-base sm:text-lg text-ink-soft max-w-xs leading-relaxed m-0">
            Recent roles.
            <br className="hidden md:inline" /> Back to the foundations.
          </p>
        </ScrollReveal>

        <div ref={roadmapRef} className="relative pt-2">
          <svg
            ref={svgRef}
            className="hidden lg:block absolute top-0 left-0 w-full h-[180px] pointer-events-none overflow-visible z-0"
            viewBox="0 0 1180 180"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d={snakePathD}
              fill="none"
              stroke="var(--line-strong)"
              strokeWidth="2"
              strokeDasharray="4 8"
              strokeLinecap="round"
            />
            <path
              ref={pathRef}
              d={snakePathD}
              pathLength="1"
              fill="none"
              stroke="var(--sc-ink)"
              strokeWidth="2"
              strokeDasharray="1"
              strokeDashoffset="1"
              strokeLinecap="round"
            />
          </svg>

          {/* Desktop traveling bow arrow following SVG snake curve */}
          <div
            ref={desktopArrowRef}
            aria-hidden="true"
            className="hidden lg:flex items-center justify-center absolute top-0 left-0 pointer-events-none z-20 will-change-transform"
            style={{ opacity: 0.75 }}
          >
            <ArrowGlyph />
          </div>

          {/* Mobile vertical dashed guide rail + scroll-driven solid progress bar */}
          <div
            ref={mobileRailRef}
            aria-hidden="true"
            className="lg:hidden absolute left-[18px] top-5 bottom-8 w-[2px] pointer-events-none z-0"
          >
            <div className="absolute inset-0 border-l-2 border-dashed border-line-strong" />
            <div
              ref={mobileLineRef}
              className="absolute inset-0 w-[2px] bg-ink origin-top will-change-transform"
              style={{ transform: "scaleY(0)" }}
            />
          </div>

          {/* Mobile traveling bow arrow gliding down the vertical timeline */}
          <div
            aria-hidden="true"
            className="lg:hidden absolute left-[19px] top-5 bottom-8 w-0 pointer-events-none z-20"
          >
            <div
              ref={mobileArrowRef}
              className="absolute top-0 left-0 flex items-center justify-center will-change-transform"
              style={{ opacity: 0.75 }}
            >
              <ArrowGlyph />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-7 relative z-10">
            {stops.map((stop, idx) => {
              const isMobileExpanded = expandedMobileIdx === idx;
              return (
              <ScrollReveal
                key={`${stop.title}-${stop.duration}`}
                delay={idx * 0.05}
                className={`relative pl-14 lg:pl-0 text-left ${stop.offsetClass}`}
              >
                <article>
                  <div
                    className={`absolute left-0 top-0 lg:static lg:mx-auto lg:mb-8 w-[38px] h-[38px] rounded-full border flex items-center justify-center transition-colors ${
                      stop.isCurrent
                        ? "bg-ink border-ink text-canvas shadow-lg"
                        : "bg-canvas border-ink text-ink"
                    }`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        stop.isCurrent ? "bg-canvas" : "bg-ink"
                      }`}
                    />
                  </div>

                  <div className="space-y-2.5 p-4 sm:p-5 rounded-2xl liquid-glass">
                    <div className="flex flex-wrap items-center gap-2 min-h-[24px]">
                      {stop.badge && (
                        <span
                          className={`px-2 py-0.5 rounded font-mono text-[11px] font-medium ${
                            stop.isCurrent
                              ? "bg-ink text-canvas"
                              : "bg-canvas/70 border border-line text-ink"
                          }`}
                        >
                          {stop.badge}
                        </span>
                      )}
                      <span className="font-mono text-xs text-ink-soft">{stop.duration}</span>
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.03em] leading-[1.14] text-ink">
                      {stop.title}
                    </h3>

                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm sm:text-base font-medium text-ink leading-snug m-0">
                        {stop.place}
                      </p>
                      <button
                        type="button"
                        onClick={() => setExpandedMobileIdx(isMobileExpanded ? -1 : idx)}
                        aria-expanded={isMobileExpanded}
                        aria-label={`Toggle details for ${stop.title}`}
                        className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-line bg-canvas font-mono text-[10px] text-ink-soft shrink-0"
                      >
                        <span>{isMobileExpanded ? "Less" : "Details"}</span>
                        <ChevronDown
                          className={`w-3 h-3 transition-transform ${
                            isMobileExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>

                    <ul
                      className={`space-y-2 text-xs sm:text-sm text-ink-soft leading-relaxed pt-1 ${
                        isMobileExpanded ? "block" : "hidden lg:block"
                      }`}
                    >
                      {stop.highlights.map((h, hIdx) => (
                        <li key={hIdx} className="flex items-start gap-2">
                          <span className="w-1 h-1 rounded-full bg-ink-soft mt-2 shrink-0" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Experience;
