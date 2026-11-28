import React from "react";
import { Award } from "lucide-react";
import CertificationsData from "../data/certifications";
import { ScrollReveal, StaggerContainer, StaggerItem } from "./motion/MotionPrimitives";

const Certifications = () => {
  return (
    <section id="certifications" className="section-pad editorial-divider bg-canvas text-ink">
      <div className="wrap">
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-ink-soft block mb-3">
              Verified Credentials &middot; {CertificationsData.length} Certificates
            </span>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.03em] leading-none text-ink m-0">
              Certifications
            </h2>
          </div>
          <p className="text-base sm:text-lg text-ink-soft max-w-md leading-relaxed m-0">
            Academic &amp; industry coursework across Stanford/DeepLearning.AI, IIT NPTEL, IBM, Kaggle, and Data Science.
          </p>
        </ScrollReveal>

        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {CertificationsData.map((cert, index) => (
            <StaggerItem key={index}>
              <article className="h-full p-6 sm:p-7 rounded-2xl border border-line bg-surface hover:border-ink-soft transition-colors flex flex-col justify-between gap-5 text-left">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl border border-line bg-canvas flex items-center justify-center text-ink shrink-0 mt-0.5">
                    <Award className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">
                      {cert.date}
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-semibold text-ink leading-snug mt-0.5">
                      {cert.title}
                    </h3>
                    <p className="text-sm text-ink-soft mt-1">{cert.issuer}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-4 border-t border-line">
                  {cert.skills.map((skill, sIdx) => (
                    <span
                      key={sIdx}
                      className="px-2.5 py-1 rounded bg-canvas border border-line font-mono text-xs text-ink-soft"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
};

export default Certifications;
