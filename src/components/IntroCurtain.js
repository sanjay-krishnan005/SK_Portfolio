import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import ProfileData from "../data/profile";
import { EDITORIAL_EASE } from "./motion/MotionPrimitives";

/**
 * Option 1: Editorial Split Curtain & Masked Telemetry Counter.
 * Runs cleanly on GPU translate3d (~1.25s total) on initial entry and notifies
 * the Hero so masked letters animate in seamlessly right as the veil lifts.
 */
const IntroCurtain = ({ onComplete }) => {
  const shouldReduceMotion = useReducedMotion();
  const [count, setCount] = useState(0);
  const [visible, setVisible] = useState(() => !shouldReduceMotion);

  useEffect(() => {
    if (shouldReduceMotion) {
      setVisible(false);
      if (onComplete) onComplete();
      return undefined;
    }

    const start = performance.now();
    const duration = 950;
    let rafId;

    const step = (now) => {
      const elapsed = now - start;
      const p = Math.min(elapsed / duration, 1);
      // Fast front-loaded deceleration curve
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(Math.round(eased * 100));

      if (p < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setTimeout(() => {
          setVisible(false);
          if (onComplete) onComplete();
        }, 140);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [shouldReduceMotion, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ y: "0%" }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.72, ease: EDITORIAL_EASE }}
          className="fixed inset-0 z-[250] bg-[#141413] text-[#f5f4f0] flex flex-col justify-between p-6 sm:p-10 pointer-events-auto"
        >
          {/* Top Monospace Line */}
          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest text-[#bdbcb6]">
            <span>{ProfileData.name}</span>
            <span>Portfolio &middot; &copy;2026</span>
          </div>

          {/* Center Architectural Brand Reveal */}
          <div className="flex flex-col items-center text-center gap-4">
            <div className="overflow-hidden">
              <motion.p
                initial={{ y: "100%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
                className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#f5f4f0] m-0 flex items-center gap-3"
              >
                <span className="font-mono text-[#bdbcb6] font-normal">&lt;</span>
                <span>AI ENGINEER &amp; DEVELOPER</span>
                <span className="font-mono text-[#bdbcb6] font-normal">/&gt;</span>
              </motion.p>
            </div>

            <div className="w-48 sm:w-64 h-[2px] bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#f5f4f0] transition-[width] duration-75"
                style={{ width: `${count}%` }}
              />
            </div>
          </div>

          {/* Bottom Counter */}
          <div className="flex items-end justify-between">
            <span className="font-mono text-xs text-[#bdbcb6]">
              Chennai, India
            </span>
            <span className="font-display text-4xl sm:text-6xl font-bold tabular-nums tracking-tighter leading-none">
              {String(count).padStart(3, "0")}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default IntroCurtain;
