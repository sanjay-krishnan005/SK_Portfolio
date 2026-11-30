import React, { useState, useEffect } from "react";
import { flushSync } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { scroller } from "react-scroll";
import { motion, AnimatePresence } from "framer-motion";
import { Compass, MoreHorizontal, Moon, Sun, X, ArrowUpRight, FileText } from "lucide-react";
import Navlinks from "../data/navlinks";
import ProfileData from "../data/profile";
import ContactData from "../data/contact";
import { EDITORIAL_EASE } from "./motion/MotionPrimitives";

const GRAVITY_EASE = [0.42, 0, 0.85, 0.55];

/**
 * Renders lightweight single-node text during opening/idle for 60fps performance,
 * and switches cleanly to per-character falling gravity fragments all the way down
 * to the bottom edge of the menu box on close.
 */
const GravityText = ({ text, isDropping, rowSeed = 0, noWrap = false }) => {
  if (!isDropping) {
    return (
      <span className={noWrap ? "inline-block whitespace-nowrap" : "inline-block"}>
        {text}
      </span>
    );
  }

  return (
    <span
      className={noWrap ? "inline-flex whitespace-nowrap" : "inline-flex flex-wrap"}
      aria-label={text}
    >
      {text.split("").map((char, idx) => {
        const rotateDir = (idx + rowSeed) % 2 === 0 ? 1 : -1;
        const dropDelay = ((idx * 13 + rowSeed * 23) % 7) * 0.022;
        const rotAngle = rotateDir * (14 + ((idx * 11 + rowSeed * 19) % 26));
        const xDrift = rotateDir * (6 + ((idx * 7) % 16));

        return (
          <motion.span
            key={idx}
            aria-hidden="true"
            className="inline-block will-change-transform"
            initial={{ y: 0, x: 0, rotate: 0, opacity: 1 }}
            animate={{
              y: 760 + (idx % 4) * 50,
              x: xDrift,
              rotate: rotAngle,
              opacity: 0,
            }}
            transition={{ duration: 0.7, delay: dropDelay, ease: GRAVITY_EASE }}
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>
        );
      })}
    </span>
  );
};

const Navbar = ({ theme: controlledTheme, onThemeChange }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropping, setIsDropping] = useState(false);
  const [mobileWave, setMobileWave] = useState(null);
  const [internalTheme, setInternalTheme] = useState(() => {
    try {
      return document.documentElement.dataset.theme === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });

  const theme = controlledTheme ?? internalTheme;

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const closeWithDrop = (afterClose) => {
    if (isDropping) return;
    setIsDropping(true);
    // Let every gravity letter finish falling all the way down to the menu bottom first
    setTimeout(() => {
      document.body.style.overflow = "";
      window.__lenis?.start();
      setIsMenuOpen(false);
      setIsDropping(false);
      if (afterClose) {
        // Brief settle while drawer veil finishes folding away before gliding smoothly
        setTimeout(() => {
          afterClose();
        }, 180);
      }
    }, 760);
  };

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeWithDrop();
    };
    document.body.style.overflow = "hidden";
    window.__lenis?.stop();
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.__lenis?.start();
      window.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMenuOpen]);

  const applyThemeUpdate = (nextTheme) => {
    document.documentElement.dataset.theme = nextTheme;
    if (onThemeChange) {
      onThemeChange(nextTheme);
    } else {
      setInternalTheme(nextTheme);
    }
  };

  const toggleTheme = (e) => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = e?.currentTarget?.getBoundingClientRect();
    const x = rect ? Math.round(rect.left + rect.width / 2) : Math.round(vw / 2);
    const y = rect ? Math.round(rect.top + rect.height / 2) : 44;
    const maxRadius = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y));

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobileDevice =
      vw < 768 ||
      (typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(pointer: coarse)").matches);

    if (prefersReduced) {
      applyThemeUpdate(nextTheme);
      return;
    }

    // Mobile GPU 60fps Background Circle Reveal: expands at z-0 behind #main text, glyphs & cards
    if (isMobileDevice) {
      if (mobileWave) return;
      const targetScale = Math.ceil((maxRadius * 2.2) / 20);
      const prevColor = theme === "dark" ? "#171716" : "#f7f4f0";
      const nextColor = nextTheme === "light" ? "#f7f4f0" : "#171716";
      setMobileWave({ x, y, scale: targetScale, color: nextColor });

      // Keep root html/body pinned to prevColor outside the wave while ink & cards fade smoothly mid-sweep
      setTimeout(() => {
        document.documentElement.style.backgroundColor = prevColor;
        document.body.style.backgroundColor = prevColor;
        document.documentElement.classList.add("theme-mobile-fade");
        applyThemeUpdate(nextTheme);
      }, 170);

      // Once z-0 circle fills viewport behind content, release root backdrop cleanly to var(--sc-canvas)
      setTimeout(() => {
        document.documentElement.style.backgroundColor = "";
        document.body.style.backgroundColor = "";
        setMobileWave(null);
      }, 610);

      setTimeout(() => {
        document.documentElement.classList.remove("theme-mobile-fade");
      }, 660);
      return;
    }

    if (typeof document.startViewTransition === "function") {
      const rootStyle = document.documentElement.style;
      rootStyle.setProperty("--theme-x", `${x}px`);
      rootStyle.setProperty("--theme-y", `${y}px`);
      rootStyle.setProperty("--theme-r", `${Math.ceil(maxRadius)}px`);

      document.documentElement.classList.add("theme-switching");
      const transition = document.startViewTransition(() => {
        flushSync(() => {
          applyThemeUpdate(nextTheme);
        });
      });
      transition.finished.finally(() => {
        document.documentElement.classList.remove("theme-switching");
      });
    } else {
      applyThemeUpdate(nextTheme);
    }
  };

  const scrollToSection = (sectionId) => {
    document.body.style.overflow = "";
    const targetEl = document.getElementById(sectionId);
    if (window.__lenis && targetEl) {
      window.__lenis.start();
      window.__lenis.scrollTo(targetEl, { offset: -95, duration: 1.55, force: true });
    } else if (targetEl) {
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      scroller.scrollTo(sectionId, {
        smooth: true,
        duration: 950,
        offset: -95,
      });
    }
  };

  const handleNavClick = (item) => {
    closeWithDrop(() => {
      if (item.type === "route") {
        navigate(item.link);
        return;
      }

      if (location.pathname !== "/") {
        navigate("/");
        setTimeout(() => scrollToSection(item.link), 120);
      } else {
        scrollToSection(item.link);
      }
    });
  };

  const handleBrandClick = () => {
    if (isMenuOpen) closeWithDrop();
    if (location.pathname !== "/") {
      navigate("/");
    } else if (window.__lenis) {
      window.__lenis.scrollTo(0, { duration: 1.0 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (location.pathname === "/world") {
    return null;
  }

  return (
    <>
      {/* Mobile 60fps Pure-GPU Circle Theme Reveal (z-0: sweeps cleanly behind content) */}
      {mobileWave && (
        <motion.div
          aria-hidden="true"
          initial={{ scale: 0.05 }}
          animate={{ scale: mobileWave.scale }}
          transition={{
            duration: 0.56,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            position: "fixed",
            left: `${mobileWave.x - 10}px`,
            top: `${mobileWave.y - 10}px`,
            width: "20px",
            height: "20px",
            borderRadius: "9999px",
            backgroundColor: mobileWave.color,
            zIndex: 0,
            pointerEvents: "none",
            willChange: "transform",
          }}
        />
      )}

      <header className="fixed top-5 left-1/2 -translate-x-1/2 z-[100] w-[340px] max-w-[calc(100%-28px)]">
        <div className="bg-[#141414] text-[#f5f4f0] border border-white/15 rounded-[20px] h-[58px] px-4 flex items-center justify-between shadow-2xl shadow-black/40">
          <button
            type="button"
            onClick={handleBrandClick}
            className="flex items-center gap-2 text-left group focus:outline-none"
            aria-label="Go to top of portfolio"
          >
            <span
              id="nav-wordmark"
              className="font-display font-bold text-[19px] tracking-[-0.04em] text-[#f5f4f0] group-hover:opacity-80 transition-opacity inline-block will-change-transform"
            >
              Sanjay.
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => navigate("/world")}
              title="World of Sanjay"
              aria-label="Open World of Sanjay interactive journey"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#bdbcb6] hover:text-white hover:bg-white/10 transition-colors"
            >
              <Compass className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              aria-label="Toggle color theme"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#bdbcb6] hover:text-white hover:bg-white/10 transition-transform active:scale-90"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ rotate: -90, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 90, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.22 }}
                  className="inline-flex items-center justify-center"
                >
                  {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </motion.span>
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsDropping(false);
                setIsMenuOpen(true);
              }}
              aria-label="Open navigation menu"
              aria-expanded={isMenuOpen}
              className="h-9 px-3 rounded-full bg-[#f5f4f0] text-[#141413] hover:bg-white flex items-center gap-1.5 text-xs font-semibold tracking-tight transition-transform active:scale-95"
            >
              <span>Menu</span>
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Architectural Navigation Overlay Drawer with Masked Unfold + Gravity Drop Exit */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
            onClick={() => closeWithDrop()}
            className="fixed inset-0 z-[180] bg-black/65 p-3 sm:p-6 flex justify-end items-start"
          >
            <motion.nav
              aria-label="Site navigation"
              initial={{ clipPath: "inset(0% 0% 100% 0% round 24px)", y: -12, opacity: 0.85 }}
              animate={{ clipPath: "inset(0% 0% 0% 0% round 24px)", y: 0, opacity: 1 }}
              exit={{ clipPath: "inset(0% 0% 100% 0% round 24px)", y: -8, opacity: 0.7 }}
              transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[600px] max-h-[calc(100svh-24px)] sm:max-h-[calc(100svh-48px)] rounded-3xl bg-[#f7f4f0] border border-[#deddd8] text-[#141414] p-6 sm:p-10 flex flex-col justify-between shadow-2xl overflow-hidden will-change-transform"
            >
              {/* Top Close Bar */}
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.14, duration: 0.38, ease: EDITORIAL_EASE }}
                className="flex items-center justify-between gap-4 pb-4 border-b border-black/10"
              >
                <span className="font-mono text-xs uppercase tracking-widest text-[#5b5a57]">
                  {ProfileData.name}
                </span>
                <button
                  type="button"
                  onClick={() => closeWithDrop()}
                  aria-label="Close navigation menu"
                  className="inline-flex items-center gap-3 text-base font-medium leading-none group cursor-pointer"
                >
                  <span className="inline-flex items-center leading-none">
                    <GravityText text="close" isDropping={isDropping} rowSeed={0} noWrap />
                  </span>
                  <span className="w-10 h-10 rounded-full bg-[#141414] text-[#f7f4f0] flex items-center justify-center transition-transform duration-300 group-hover:rotate-90 shrink-0">
                    <X className="w-4 h-4" />
                  </span>
                </button>
              </motion.div>

              {/* Primary + Secondary Links */}
              <div className="py-6 sm:py-8 flex flex-col gap-7 overflow-hidden">
                <div className="flex flex-col items-start gap-1">
                  {Navlinks.primary.map((item, idx) => (
                    <div key={item.title} className="overflow-hidden">
                      <motion.button
                        type="button"
                        initial={{ y: "110%", opacity: 0 }}
                        animate={{ y: "0%", opacity: 1 }}
                        transition={{
                          delay: 0.14 + idx * 0.065,
                          duration: 0.48,
                          ease: EDITORIAL_EASE,
                        }}
                        onClick={() => handleNavClick(item)}
                        className="font-display text-4xl sm:text-6xl font-semibold tracking-[-0.04em] leading-[1.08] text-left hover:translate-x-2 transition-transform cursor-pointer block"
                      >
                        <GravityText
                          text={item.title}
                          isDropping={isDropping}
                          rowSeed={idx + 1}
                          noWrap
                        />
                      </motion.button>
                    </div>
                  ))}
                </div>

                {/* Clean 2-column aligned secondary grid with smooth staggered entry */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 pt-5 border-t border-black/10">
                  {Navlinks.secondary.map((item, idx) => (
                    <motion.button
                      key={item.title}
                      type="button"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: 0.28 + idx * 0.04,
                        duration: 0.4,
                        ease: EDITORIAL_EASE,
                      }}
                      onClick={() => handleNavClick(item)}
                      className={`text-left py-1 text-sm sm:text-[15px] font-medium flex items-center justify-between gap-2 hover:underline underline-offset-4 cursor-pointer ${
                        item.type === "route" ? "text-[#141414] font-semibold" : "text-[#4a4945]"
                      }`}
                    >
                      <GravityText
                        text={item.title}
                        isDropping={isDropping}
                        rowSeed={idx + 5}
                        noWrap
                      />
                      {item.type === "route" && !isDropping && (
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-75" />
                      )}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Footer Contact & Resume */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.36, duration: 0.42, ease: EDITORIAL_EASE }}
                className="pt-5 border-t border-black/10 flex flex-wrap items-center justify-between gap-4"
              >
                <a
                  href={`mailto:${ContactData.email}`}
                  className="text-xs sm:text-sm font-medium hover:underline underline-offset-4 break-all"
                >
                  <GravityText
                    text={ContactData.email}
                    isDropping={isDropping}
                    rowSeed={11}
                  />
                </a>
                <a
                  href={`${process.env.PUBLIC_URL}${ProfileData.resume}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#141414] text-[#f7f4f0] text-xs font-semibold hover:opacity-90 transition-opacity shrink-0"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Resume PDF</span>
                </a>
              </motion.div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
