import React, { useEffect, useRef } from "react";

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

/**
 * Lightweight IntersectionObserver reveal (fires once cleanly like scrollcraft's data-sc-in).
 * Zero ongoing scroll subscriptions or Framer Motion overhead during page scrolling.
 */
export const ScrollReveal = ({ children, className = "", delay = 0 }) => {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    if (typeof IntersectionObserver === "undefined") {
      el.setAttribute("data-visible", "true");
      return undefined;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.setAttribute("data-visible", "true");
            obs.unobserve(el);
            break;
          }
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={delay ? { transitionDelay: `${delay}s` } : undefined}
      className={`sc-reveal ${className}`}
    >
      {children}
    </div>
  );
};

export const StaggerContainer = ({ children, className = "" }) => {
  return <div className={className}>{children}</div>;
};

export const StaggerItem = ({ children, className = "" }) => {
  return <ScrollReveal className={className}>{children}</ScrollReveal>;
};
