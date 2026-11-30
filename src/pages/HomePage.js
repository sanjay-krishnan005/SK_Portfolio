import React, { useEffect, memo } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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
      duration: 1.05,
      lerp: 0.125,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.05,
      syncTouch: false,
    });

    gsap.registerPlugin(ScrollTrigger);

    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const tickLenis = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickLenis);
      lenis.destroy();
      if (window.__lenis === lenis) {
        delete window.__lenis;
      }
    };
  }, []);

  return (
    <main id="main" className="relative z-[1] bg-transparent text-ink">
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
