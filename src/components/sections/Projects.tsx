"use client";

import { useRef } from "react";
import { projects } from "@/data/site";
import { gsap, useGSAP } from "@/lib/motion";

export default function Projects() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  // Desktop: pin the section and scroll the panels sideways.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const distance = () => track.current!.scrollWidth - window.innerWidth;
        gsap.to(track.current, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
      });
    },
    { scope: section },
  );

  return (
    <section id="projects" ref={section} className="scroll-mt-16 overflow-hidden border-t border-rule">
      <div
        ref={track}
        className="flex flex-col lg:h-screen lg:w-max lg:flex-row lg:items-stretch"
      >
        <div className="flex shrink-0 flex-col justify-between px-6 pt-24 pb-10 md:px-10 lg:w-[34vw] lg:py-28">
          <h2 className="text-[0.95rem] text-graphite">Projects</h2>
          <p className="font-display mt-8 max-w-[14ch] text-[clamp(2.25rem,4vw,3.75rem)] leading-[1.02] tracking-[-0.03em] [font-variation-settings:'wght'_560,'wdth'_85]">
            What I&apos;m building now.
          </p>
        </div>

        {projects.map((p) => (
          <article
            key={p.name}
            className="flex shrink-0 flex-col justify-between border-t border-rule px-6 py-14 md:px-10 lg:w-[min(62vw,900px)] lg:border-t-0 lg:border-l lg:py-28"
          >
            <p className="text-[0.95rem] text-graphite">{p.status}</p>
            <div className="mt-16 lg:mt-0">
              <h3 className="font-display text-[clamp(3rem,7.5vw,7.5rem)] leading-[0.9] tracking-[-0.04em] [font-variation-settings:'wght'_640,'wdth'_78]">
                {p.name}
              </h3>
              <p className="mt-8 max-w-[46ch] text-lg leading-relaxed">{p.description}</p>
              <p className="mt-6 text-[0.95rem] text-graphite">{p.tech.join(", ")}</p>
              {p.href && (
                <a
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="draw-line mt-8 inline-block pb-0.5"
                >
                  View on GitHub
                </a>
              )}
            </div>
          </article>
        ))}
        <div aria-hidden className="hidden w-[10vw] shrink-0 lg:block" />
      </div>
    </section>
  );
}
