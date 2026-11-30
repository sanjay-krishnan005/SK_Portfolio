import React, { useEffect, memo } from "react";
import Lenis from "lenis";
import HeroAboutSection from "../components/HeroAboutSection";
import Skills from "../components/Skills";
import Projects from "../components/Projects";
import Services from "../components/Services";
import Experience from "../components/Experience";
import Achievements from "../components/Achievements";
import Contact from "../components/Contact";
import Footer from "../components/Footer";
import ScrollToTopButton from "../components/ScrollToTop";

const HomePage = memo(({ introDone = true }) => {
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) return undefined;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: true,
      syncTouchLerp: 0.085,
      touchInertiaExponent: 1.55,
      touchMultiplier: 1.15,
    });

    window.__lenis = lenis;
    let rafId;

    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      if (window.__lenis === lenis) {
        delete window.__lenis;
      }
    };
  }, []);

  return (
    <main id="main" className="bg-canvas text-ink">
      <HeroAboutSection introDone={introDone} />
      <Skills />
      <Projects />
      <Services />
      <Experience />
      <Achievements />
      <Contact />
      <Footer />
      <ScrollToTopButton />
    </main>
  );
});

export default HomePage;
