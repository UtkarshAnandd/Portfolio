"use client";

import { useEffect } from "react";

// Fades/slides in every [data-reveal] element as it enters the viewport.
// Siblings are staggered automatically. Content stays visible without JS,
// because the hidden state only applies when <html data-motion="on">.
export default function RevealOnScroll() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));

    els.forEach((el) => {
      const siblings = Array.from(el.parentElement?.children ?? []).filter((c) =>
        c.hasAttribute("data-reveal"),
      );
      const index = Math.min(siblings.indexOf(el), 8);
      el.style.setProperty("--reveal-delay", `${index * 80}ms`);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-visible", "true");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return null;
}
