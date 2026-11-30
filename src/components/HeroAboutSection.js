import React, { useState, useEffect, useRef } from "react";
import { Link as ScrollLink } from "react-scroll";
import { ArrowUpRight, FileText } from "lucide-react";
import ProfileData from "../data/profile";
import CodeGlyphBackground from "./CodeGlyphBackground";
import PortraitJourney from "./PortraitJourney";
import { ScrollReveal } from "./motion/MotionPrimitives";

const MaskedLineLetters = ({ text, baseDelay = 0 }) => (
  <>
    {text.split("").map((char, idx) => (
      <span key={idx} className="hero-letter-window">
        <span
          className="hero-letter-rise"
          style={{ animationDelay: `${baseDelay + idx * 0.028}s` }}
        >
          {char === " " ? "\u00A0" : char}
        </span>
      </span>
    ))}
  </>
);

const HeroAboutSection = ({ introDone = true }) => {
  const line1Ref = useRef(null);
  const line2Ref = useRef(null);
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % ProfileData.professions.length);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="about" className="about-section relative bg-transparent text-ink">
      <PortraitJourney line1Ref={line1Ref} line2Ref={line2Ref} />

      {/* ================================================================
          HERO STAGE (Centered Monumental Two-Line < AI ENGINEER / & DEVELOPER />)
         ================================================================ */}
      <div id="home" className="hero relative flex flex-col justify-between pt-24 pb-7 overflow-x-clip">
        {/* Full-Width Edge-to-Edge Code Tapestry */}
        <CodeGlyphBackground />

        <div className="h-3 sm:h-5 shrink-0" aria-hidden="true" />

        {/* Centered Monumental Composition */}
        <div className="wrap relative z-10 my-auto flex flex-col items-center justify-center">
          <div className="relative z-[3] mb-3 sm:-mb-5 pointer-events-none select-none">
            <h1 className="hero-title" aria-label="AI Engineer & Developer">
              {/* Line 1: < AI ENGINEER */}
              <span
                ref={line1Ref}
                className="block will-change-transform whitespace-nowrap"
              >
                <span className="inline-flex items-center justify-center">
                  <svg
                    viewBox="20 0 110 160"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="15"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                    className="w-[0.38em] h-[0.68em] mr-1.5 sm:mr-3 opacity-95 shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M105 30 48 80 105 130" opacity="0.2" transform="translate(5 6)" />
                    <path d="M105 30 48 80 105 130" />
                  </svg>
                  {introDone ? (
                    <MaskedLineLetters text="AI ENGINEER" baseDelay={0.02} />
                  ) : (
                    <span>AI ENGINEER</span>
                  )}
                </span>
              </span>

              {/* Line 2: & DEVELOPER /> */}
              <span
                ref={line2Ref}
                className="block will-change-transform whitespace-nowrap"
              >
                <span className="inline-flex items-center justify-center">
                  {introDone ? (
                    <MaskedLineLetters text="& DEVELOPER" baseDelay={0.18} />
                  ) : (
                    <span>&amp; DEVELOPER</span>
                  )}
                  <svg
                    viewBox="0 0 180 160"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="15"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                    className="w-[0.52em] h-[0.68em] ml-1.5 sm:ml-3 opacity-95 shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      d="M65 30 25 130M100 30 157 80 100 130"
                      opacity="0.2"
                      transform="translate(5 6)"
                    />
                    <path d="M65 30 25 130M100 30 157 80 100 130" />
                  </svg>
                </span>
              </span>
            </h1>
          </div>

          {/* Invisible Hero Portrait Anchor */}
          <ScrollLink
            id="hero-portrait-anchor"
            to="biography"
            smooth={true}
            duration={750}
            offset={-110}
            className="hero-portrait-anchor cursor-pointer opacity-0 relative z-[2]"
            aria-label={`Scroll to About ${ProfileData.name}`}
          />
        </div>

        {/* Hero Footer Metadata */}
        <div className="wrap relative z-10 flex items-end justify-between gap-3 pt-4 shrink-0">
          <span className="font-display font-semibold tracking-tight text-2xl sm:text-4xl md:text-5xl text-ink leading-none shrink-0">
            &copy;2026
          </span>

          <div className="flex flex-col items-end text-right gap-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] sm:text-xs text-ink-soft whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span>Open to Roles &amp; Freelance &middot; Chennai, India</span>
            </span>
            <span className="font-mono text-[9.5px] sm:text-xs md:text-sm text-ink-soft tracking-tight leading-snug whitespace-nowrap">
              <span className="hidden sm:inline">&#123;&#123;&nbsp;</span>
              /DEEP LEARNING &middot; VISION &middot; FULL-STACK AI
              <span className="hidden sm:inline">&nbsp;&#125;&#125;</span>
            </span>
          </div>
        </div>
      </div>

      {/* ================================================================
          BIOGRAPHY / ABOUT SECTION (Spacious Runway)
         ================================================================ */}
      <div
        id="biography"
        className="wrap pt-24 pb-12 sm:pt-52 sm:pb-22 lg:pt-[460px] lg:pb-28"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <ScrollReveal className="lg:col-span-4 flex flex-col gap-7 text-left">
            <div>
              <h2 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold tracking-[-0.04em] leading-[0.98] text-ink">
                Hi, I&apos;m
                <br />
                Sanjay.
              </h2>

              <p className="mt-5 text-xl sm:text-2xl font-bold text-ink tracking-tight leading-tight min-h-[2em]">
                {ProfileData.professions[roleIndex]}.
              </p>
            </div>

            <div className="border-t border-line pt-5">
              <span className="block font-mono text-xs text-ink-soft mb-2">
                Most recent role
              </span>
              <p className="text-base sm:text-lg font-medium text-ink leading-snug">
                <strong className="font-bold">Sortyx Ventures</strong>
                <br />
                AI Engineer
                <br />
                <span className="text-ink-soft">Chennai, India</span>
              </p>
            </div>
          </ScrollReveal>

          <div className="lg:col-span-4 flex justify-center">
            <div
              id="bio-portrait-anchor"
              className="bio-portrait-anchor w-64 sm:w-80 lg:w-full max-w-[350px] opacity-0 pointer-events-none"
              aria-hidden="true"
            />
          </div>

          <ScrollReveal delay={0.08} className="lg:col-span-4 flex flex-col gap-7 text-left">
            <p className="text-2xl sm:text-[26px] font-medium leading-[1.32] tracking-[-0.025em] text-ink text-pretty">
              {ProfileData.bio}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <ScrollLink
                to="projects"
                smooth={true}
                duration={700}
                offset={-90}
                className="cursor-pointer inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-lg bg-accent text-accent-ink font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                <span>Explore projects</span>
                <ArrowUpRight className="w-4 h-4" />
              </ScrollLink>

              <a
                href={`${process.env.PUBLIC_URL}${ProfileData.resume}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg liquid-glass liquid-glass-interactive text-ink font-medium text-sm"
              >
                <FileText className="w-4 h-4" />
                <span>Resume</span>
              </a>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

export default HeroAboutSection;
