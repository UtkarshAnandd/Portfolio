"use client";

import { useRef } from "react";
import { projects } from "@/data/site";
import InkRidge from "@/components/InkRidge";
import { gsap, useGSAP } from "@/lib/motion";

// A handscroll: on desktop the section pins and the panels unroll sideways,
// with ink mountains running along the bottom at two depths.
export default function Projects() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const distance = () => track.current!.scrollWidth - window.innerWidth;
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        tl.to(track.current, { x: () => -distance(), ease: "none" }, 0)
          // The far ridge drifts slower than the panels, for depth
          .to(".far-ridge", { x: () => -distance() * 0.35, ease: "none" }, 0);
      });
    },
    { scope: section },
  );

  return (
    <section
      id="projects"
      ref={section}
      className="relative scroll-mt-16 overflow-hidden border-t border-mist lg:h-screen"
    >
      <InkRidge
        className="far-ridge pointer-events-none absolute bottom-[10vh] left-0 hidden h-[26vh] w-[260vw] lg:block"
        seed={5}
        peaks={9}
        tone={0.32}
      />

      <div ref={track} className="relative flex flex-col lg:h-full lg:w-max lg:flex-row lg:items-stretch">
        <InkRidge
          className="pointer-events-none absolute bottom-0 left-0 hidden h-[26vh] w-full lg:block"
          seed={11}
          peaks={14}
          tone={0.88}
        />

        <div className="relative flex shrink-0 flex-col px-6 pt-24 pb-10 md:px-10 lg:w-[34vw] lg:pt-28 lg:pb-[30vh]">
          <h2 className="text-[0.95rem] text-wash">Projects</h2>
          <p className="font-display mt-8 max-w-[14ch] text-[clamp(2.25rem,4vw,3.75rem)] leading-[1.15] font-extrabold">
            What I&apos;m building now.
          </p>
        </div>

        {projects.map((p) => (
          <article
            key={p.name}
            className="relative flex shrink-0 flex-col border-t border-mist px-6 py-14 md:px-10 lg:w-[min(56vw,820px)] lg:border-t-0 lg:py-28 lg:pb-[30vh]"
          >
            <div className="reg flex h-full flex-col p-6 md:p-10">
              <p className="flex items-center gap-2 text-[0.95rem] text-wash">
                <span
                  aria-hidden
                  className={`h-2 w-2 rounded-full ${p.status === "Shipped" ? "bg-ink" : "bg-seal"}`}
                />
                {p.status}
              </p>
              <h3 className="font-display mt-10 text-[clamp(2.75rem,6vw,6rem)] leading-[1] font-extrabold tracking-[-0.02em] lg:mt-16">
                {p.name}
              </h3>
              <p className="mt-6 max-w-[46ch] text-lg leading-relaxed">{p.description}</p>
              <p className="mt-5 text-[0.95rem] text-wash">{p.tech.join(", ")}</p>
              {p.href && (
                <a
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="draw-line mt-6 self-start pb-0.5"
                >
                  View on GitHub
                </a>
              )}
            </div>
          </article>
        ))}
        <div aria-hidden className="hidden w-[12vw] shrink-0 lg:block" />
      </div>
    </section>
  );
}
