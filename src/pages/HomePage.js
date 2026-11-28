import React from "react";
import HeroAboutSection from "../components/HeroAboutSection";
import Skills from "../components/Skills";
import Projects from "../components/Projects";
import Services from "../components/Services";
import Experience from "../components/Experience";
import Achievements from "../components/Achievements";
import Contact from "../components/Contact";
import Footer from "../components/Footer";
import ScrollToTopButton from "../components/ScrollToTop";

const HomePage = ({ introDone = true }) => {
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
};

export default HomePage;
