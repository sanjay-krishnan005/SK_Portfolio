import React from "react";
import { GraduationCap } from "lucide-react";
import { EducationData } from "../data/experience";
import { ScrollReveal } from "./motion/MotionPrimitives";

const Education = () => {
  return (
    <section id="education" className="section-pad editorial-divider bg-canvas text-ink">
      <div className="wrap">
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-ink-soft block mb-3">
              Academic Foundation
            </span>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.03em] leading-none text-ink m-0">
              Education
            </h2>
          </div>
          <p className="text-base sm:text-lg text-ink-soft max-w-md leading-relaxed m-0">
            Formal specialization in Artificial Intelligence, Deep Learning, Computer Vision, and Data Science.
          </p>
        </ScrollReveal>

        <div className="space-y-6">
          {EducationData.map((edu, idx) => (
            <ScrollReveal key={idx}>
              <article className="p-6 sm:p-10 rounded-2xl border border-line bg-surface flex flex-col lg:flex-row lg:items-start justify-between gap-8 text-left">
                <div className="lg:max-w-md space-y-3">
                  <div className="inline-flex items-center gap-2 font-mono text-xs text-ink-soft">
                    <GraduationCap className="w-4 h-4 text-ink" />
                    <span>{edu.duration}</span>
                    {edu.cgpa && (
                      <>
                        <span>&middot;</span>
                        <span className="px-2.5 py-0.5 rounded-full border border-line bg-canvas text-ink font-semibold">
                          {edu.cgpa}
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                    {edu.degree}
                  </h3>
                  <p className="text-base font-medium text-ink-soft">{edu.institution}</p>
                </div>

                <ul className="lg:max-w-xl space-y-3 text-sm sm:text-base text-ink-soft leading-relaxed border-t lg:border-t-0 lg:border-l border-line pt-6 lg:pt-0 lg:pl-8">
                  {edu.description.map((point, pIdx) => (
                    <li key={pIdx} className="flex items-start gap-3">
                      <span className="w-1.5 h-1.5 rounded-full bg-ink mt-2 shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Education;
