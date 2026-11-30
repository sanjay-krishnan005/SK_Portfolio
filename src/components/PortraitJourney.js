import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ProfileData from "../data/profile";

gsap.registerPlugin(ScrollTrigger);

/**
 * GSAP ScrollTrigger Portrait Controller + Hero Split Parallax:
 * - Renders `position: absolute` directly inside `#about` so once scrubbed to
 *   `#bio-portrait-anchor`, the portrait locks 1:1 with document flow (0px jitter/shake).
 * - Pre-baked grayscale front canvas flips smoothly in 3D (rotateY 0 -> 180deg) to color.
 */
const PortraitJourney = ({ line1Ref, line2Ref }) => {
  const outerRef = useRef(null);
  const flipRef = useRef(null);
  const frontCanvasRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.src = ProfileData.img;
    img.onload = () => {
      if (cancelled || !frontCanvasRef.current) return;
      const canvas = frontCanvasRef.current;
      const w = 520;
      const h = 598;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.filter = "grayscale(100%) contrast(1.06)";
      ctx.drawImage(img, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
    };
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const aboutEl = document.getElementById("about");
    const heroSlot = document.getElementById("hero-portrait-anchor");
    const bioSlot = document.getElementById("bio-portrait-anchor");
    const outer = outerRef.current;
    const flip = flipRef.current;

    if (!aboutEl || !heroSlot || !bioSlot || !outer || !flip) return undefined;

    const computeCoords = () => {
      const aboutRect = aboutEl.getBoundingClientRect();
      const heroRect = heroSlot.getBoundingClientRect();
      const bioRect = bioSlot.getBoundingClientRect();
      const bioW = Math.max(1, bioRect.width);
      const bioH = Math.max(1, bioRect.height);

      outer.style.width = `${bioW}px`;
      outer.style.height = `${bioH}px`;

      const heroX = heroRect.left - aboutRect.left;
      const heroY = heroRect.top - aboutRect.top;
      const bioX = bioRect.left - aboutRect.left;
      const bioY = bioRect.top - aboutRect.top;
      const scrollDistance = Math.max(180, bioY + bioH * 0.5 - window.innerHeight * 0.52);

      return {
        heroX,
        heroY,
        bioX,
        bioY,
        startScale: heroRect.width / bioW,
        scrollDistance,
      };
    };

    computeCoords();

    const ctx = gsap.context(() => {
      gsap.set(outer, { opacity: 1 });

      // Monumental Hero Title Split (< AI ENGINEER left, & DEVELOPER /> right)
      if (!shouldReduceMotion && line1Ref?.current && line2Ref?.current) {
        const heroTl = gsap.timeline({
          scrollTrigger: {
            trigger: "#home",
            start: "top top",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        heroTl
          .fromTo(
            line1Ref.current,
            { x: 0, y: 0, opacity: 1 },
            { x: -115, y: -18, opacity: 0.12, ease: "none" },
            0
          )
          .fromTo(
            line2Ref.current,
            { x: 0, y: 0, opacity: 1 },
            { x: 115, y: -12, opacity: 0.12, ease: "none" },
            0
          );
      }

      // Navbar wordmark subtle rotation near top of page
      const wordmark = document.getElementById("nav-wordmark");
      if (wordmark && !shouldReduceMotion) {
        gsap.fromTo(
          wordmark,
          { rotate: 0 },
          {
            rotate: -14,
            ease: "none",
            scrollTrigger: {
              trigger: document.documentElement,
              start: 0,
              end: 900,
              scrub: 0.25,
            },
          }
        );
      }

      // Document-locked Portrait travel: starts in hero slot, arrives & locks cleanly in bio slot
      const portraitTl = gsap.timeline({
        scrollTrigger: {
          trigger: aboutEl,
          start: "top top",
          end: () => `+=${computeCoords().scrollDistance}`,
          scrub: true,
          invalidateOnRefresh: true,
          onRefresh: () => computeCoords(),
        },
      });

      portraitTl.fromTo(
        outer,
        {
          x: () => computeCoords().heroX,
          y: () => computeCoords().heroY,
          scale: () => computeCoords().startScale,
        },
        {
          x: () => computeCoords().bioX,
          y: () => computeCoords().bioY,
          scale: 1,
          ease: "power1.inOut",
        },
        0
      );

      portraitTl.fromTo(
        flip,
        {
          rotateY: shouldReduceMotion ? 180 : 0,
          transformPerspective: 1200,
        },
        {
          rotateY: 180,
          transformPerspective: 1200,
          ease: "power1.inOut",
        },
        0
      );
    }, aboutEl);

    // Re-sync coordinates cleanly when fonts load or section height changes (e.g., mobile bar)
    let refreshRaf = null;
    const scheduleRefresh = () => {
      if (refreshRaf) return;
      refreshRaf = requestAnimationFrame(() => {
        refreshRaf = null;
        ScrollTrigger.refresh();
      });
    };

    let ro;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(scheduleRefresh);
      ro.observe(aboutEl);
      ro.observe(bioSlot);
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(scheduleRefresh).catch(() => {});
    }

    return () => {
      if (refreshRaf) cancelAnimationFrame(refreshRaf);
      ro?.disconnect();
      ctx.revert();
    };
  }, [shouldReduceMotion, line1Ref, line2Ref]);

  return (
    <div
      ref={outerRef}
      aria-hidden="true"
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: 25,
        pointerEvents: "none",
        opacity: 0,
        transformOrigin: "top left",
        willChange: "transform",
      }}
    >
      <div
        ref={flipRef}
        className="w-full h-full rounded-[15px] relative"
        style={{
          transformStyle: "preserve-3d",
          willChange: "transform",
        }}
      >
        <div className="portrait-face portrait-face-front">
          <canvas ref={frontCanvasRef} aria-label={ProfileData.name} />
        </div>
        <div className="portrait-face portrait-face-back">
          <img src={ProfileData.img} alt={ProfileData.name} decoding="async" />
        </div>
      </div>
    </div>
  );
};

export default PortraitJourney;
