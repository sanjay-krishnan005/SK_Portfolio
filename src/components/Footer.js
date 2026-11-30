import React from "react";
import { Link as RouterLink } from "react-router-dom";
import { scroller } from "react-scroll";
import { ArrowUpRight, Compass } from "lucide-react";
import ProfileData from "../data/profile";
import ContactData from "../data/contact";
import Navlinks from "../data/navlinks";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const scrollTo = (target) => {
    const el = document.getElementById(target);
    if (window.__lenis && el) {
      window.__lenis.scrollTo(el, { offset: -95, duration: 1.05 });
    } else {
      scroller.scrollTo(target, { smooth: true, duration: 700, offset: -95 });
    }
  };

  return (
    <footer className="bg-[#0b0b0a] text-[#f5f4f0] border-t border-white/10 pt-16 pb-10">
      <div className="wrap">
        {/* Top Multi-Column Editorial Footer */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-white/10 text-left">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-3">
            <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#f5f4f0] m-0">
              {ProfileData.name}
            </h2>
            <p className="text-sm text-[#a9a8a2] leading-relaxed max-w-xs">
              AI Engineer &amp; Machine Learning Specialist. Architecting deep learning, computer vision, and full-stack AI systems.
            </p>
          </div>

          {/* Navigation Column */}
          <nav aria-label="Footer navigation" className="md:col-span-4">
            <p className="font-mono text-xs uppercase tracking-widest text-[#a9a8a2] mb-4">
              Explore
            </p>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {[...Navlinks.primary, ...Navlinks.secondary].map((item) =>
                item.type === "route" ? (
                  <RouterLink
                    key={item.title}
                    to={item.link}
                    className="text-[#f5f4f0] hover:underline underline-offset-4 inline-flex items-center gap-1"
                  >
                    <span>{item.title}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </RouterLink>
                ) : (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => scrollTo(item.link)}
                    className="text-left text-[#d5d4ce] hover:text-white hover:underline underline-offset-4"
                  >
                    {item.title}
                  </button>
                )
              )}
            </div>
          </nav>

          {/* Direct Contact & Credentials */}
          <div className="md:col-span-4 space-y-3">
            <p className="font-mono text-xs uppercase tracking-widest text-[#a9a8a2] mb-4">
              Connect
            </p>
            <a
              href={`mailto:${ContactData.email}`}
              className="block text-sm text-[#f5f4f0] hover:underline underline-offset-4 break-all"
            >
              {ContactData.email}
            </a>
            <a
              href={`tel:${ContactData.phone}`}
              className="block text-sm text-[#a9a8a2] hover:text-white transition-colors"
            >
              {ContactData.phone}
            </a>
            <div className="flex flex-wrap gap-4 pt-2 text-xs text-[#a9a8a2]">
              {ContactData.links.map((l) => (
                <a
                  key={l.name}
                  href={l.url}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white hover:underline underline-offset-4"
                >
                  {l.name}
                </a>
              ))}
              <a
                href={`${process.env.PUBLIC_URL}${ProfileData.resume}`}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white hover:underline underline-offset-4"
              >
                Resume PDF
              </a>
            </div>
          </div>
        </div>

        {/* Interactive World Finale Callout */}
        <div className="py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-white/10">
          <div className="text-left">
            <span className="font-mono text-xs uppercase tracking-widest text-[#a9a8a2] block mb-1">
              Interactive Experience
            </span>
            <p className="font-display text-2xl sm:text-4xl font-medium tracking-tight text-[#f5f4f0] m-0">
              Take a drive through my engineering journey.
            </p>
          </div>
          <RouterLink
            to="/world"
            className="inline-flex items-center justify-center gap-3 px-6 py-4 rounded-xl bg-[#f5f4f0] text-[#141413] font-semibold text-sm hover:bg-white transition-colors shrink-0"
          >
            <Compass className="w-4 h-4" />
            <span>Launch World of Sanjay</span>
            <ArrowUpRight className="w-4 h-4" />
          </RouterLink>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#a9a8a2]">
          <p className="m-0">
            &copy; {currentYear} {ProfileData.name}. All rights reserved.
          </p>
          <p className="m-0 font-mono">
            {ContactData.address}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
