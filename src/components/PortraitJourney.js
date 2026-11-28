import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import ProfileData from "../data/profile";

/**
 * Single Travelling Portrait controller + Monumental Two-Line Scroll Split Parallax:
 * - #hero-portrait-anchor & #bio-portrait-anchor remain invisible anchors.
 * - Pre-baked grayscale front face flips cleanly in 3D (rotateY 0 -> 180deg) to full color.
 * - Line 1 (< AI ENGINEER) & Line 2 (& DEVELOPER />) glide smoothly apart on scroll.
 */
const PortraitJourney = ({ line1Ref, line2Ref }) => {
  const outerRef = useRef(null);
  const flipRef = useRef(null);
  const frontCanvasRef = useRef(null);
  const rafRef = useRef(null);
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
    let lastScrollY = -1;
    let idleFrames = 0;
    let baseW = 0;
    let baseH = 0;

    const tick = () => {
      const heroSlot = document.getElementById("hero-portrait-anchor");
      const bioSlot = document.getElementById("bio-portrait-anchor");
      const outer = outerRef.current;
      const flip = flipRef.current;

      if (!heroSlot || !bioSlot || !outer || !flip) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      const heroRect = heroSlot.getBoundingClientRect();
      const bioRect = bioSlot.getBoundingClientRect();

      // Lock fixed outer box to bio dimensions cleanly without per-frame layout reflow
      if (
        Math.abs(bioRect.width - baseW) > 0.5 ||
        Math.abs(bioRect.height - baseH) > 0.5
      ) {
        baseW = Math.max(1, bioRect.width);
        baseH = Math.max(1, bioRect.height);
        outer.style.width = `${baseW}px`;
        outer.style.height = `${baseH}px`;
      }

      const y = window.scrollY;
      const heroCenterPageY = heroRect.top + y;
      const bioCenterPageY = bioRect.top + y;
      const targetScroll = Math.max(120, bioCenterPageY - heroCenterPageY - 90);

      const rawProgress = y / targetScroll;
      const progress = Math.min(Math.max(rawProgress, 0), 1);
      const ease = progress * progress * (3 - 2 * progress);

      // Option A Two-Line Monumental Split Scroll (< AI ENGINEER left, & DEVELOPER /> right)
      const heroP = Math.min(Math.max(y / Math.max(420, window.innerHeight * 0.8), 0), 1);
      if (!shouldReduceMotion) {
        if (line1Ref?.current) {
          line1Ref.current.style.transform = `translate3d(${-heroP * 115}px, ${-heroP * 18}px, 0)`;
          line1Ref.current.style.opacity = `${Math.max(0.12, 1 - heroP * 0.9)}`;
        }
        if (line2Ref?.current) {
          line2Ref.current.style.transform = `translate3d(${heroP * 115}px, ${-heroP * 12}px, 0)`;
          line2Ref.current.style.opacity = `${Math.max(0.12, 1 - heroP * 0.9)}`;
        }
      }

      // Navbar wordmark subtle rotation on scroll
      const wordmark = document.getElementById("nav-wordmark");
      if (wordmark && !shouldReduceMotion) {
        const tilt = Math.sin(Math.min(y, 1200) * 0.005) * -14;
        wordmark.style.transform = `rotate(${tilt.toFixed(2)}deg)`;
      }

      // Pure GPU-composited Portrait Interpolation (translate3d + uniform scale)
      const left = heroRect.left + (bioRect.left - heroRect.left) * ease;
      const top = heroRect.top + (bioRect.top - heroRect.top) * ease;
      const curW = heroRect.width + (bioRect.width - heroRect.width) * ease;
      const scale = curW / Math.max(1, baseW);

      const visible = top + baseH * scale > -180 && top < window.innerHeight + 180;

      if (!visible) {
        outer.style.opacity = "0";
      } else {
        outer.style.opacity = "1";
        outer.style.transform = `translate3d(${left}px, ${top}px, 0) scale(${scale})`;

        if (shouldReduceMotion) {
          flip.style.transform = "perspective(1200px) rotateY(180deg)";
        } else {
          const rotY = ease * 180;
          flip.style.transform = `perspective(1200px) rotateY(${rotY}deg)`;
        }
      }

      if (Math.abs(y - lastScrollY) > 0.1) {
        lastScrollY = y;
        idleFrames = 0;
        rafRef.current = requestAnimationFrame(tick);
      } else if (idleFrames < 8) {
        idleFrames++;
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    const wake = () => {
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake, { passive: true });

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, [shouldReduceMotion, line1Ref, line2Ref]);

  return (
    <div
      ref={outerRef}
      aria-hidden="true"
      style={{
        position: "fixed",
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
