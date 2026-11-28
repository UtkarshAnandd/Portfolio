"use client";

import { useRef } from "react";
import { site } from "@/data/site";
import SignalField from "@/components/hero/SignalField";
import WeightText from "@/components/motion/WeightText";
import LocalTime from "@/components/LocalTime";
import { gsap, useGSAP, motionOn } from "@/lib/motion";

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  // The one orchestrated load moment: name rises, then supporting text.
  useGSAP(
    () => {
      if (!motionOn()) return;
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.fromTo(
        "[data-intro='char']",
        { yPercent: 110, y: 0 },
        { yPercent: 0, y: 0, duration: 1.3, stagger: 0.045, delay: 0.15 },
      ).fromTo(
        "[data-intro='fade']",
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 1, stagger: 0.1, ease: "power3.out" },
        "-=0.7",
      );
    },
    { scope: ref },
  );

  return (
    <section
      id="top"
      ref={ref}
      className="relative flex min-h-[640px] flex-col overflow-hidden h-[100svh]"
    >
      <SignalField className="absolute inset-x-0 bottom-0 top-[30%] md:top-[36%] [mask-image:linear-gradient(to_bottom,black_0%,black_55%,transparent_88%)]" />

      <div className="relative mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-6 pt-[calc(var(--nav-h)+4vh)] pb-8 md:px-10">
        <h1 className="font-display text-[23vw] md:text-[clamp(4.75rem,19vw,18rem)] leading-[0.8] tracking-[-0.045em]">
          <span className="mask-line">
            <WeightText text="Utkarsh" intro />
          </span>
          <span className="mask-line pl-[0.6em]">
            <WeightText text="Anand" intro />
          </span>
        </h1>

        <div className="mt-auto grid gap-6 md:grid-cols-12 md:items-end">
          <p
            data-intro="fade"
            className="max-w-[42ch] text-lg leading-relaxed md:col-span-6 md:text-xl"
          >
            {site.tagline}
          </p>
          <div
            data-intro="fade"
            className="flex items-end justify-between gap-6 text-[0.95rem] text-graphite md:col-span-6 md:justify-end md:gap-16"
          >
            <p>
              Indore, <LocalTime /> IST
            </p>
            <a href="#about" className="group flex items-center gap-3">
              Scroll
              <span className="relative block h-10 w-px overflow-hidden bg-rule">
                <span className="cue-line absolute inset-0 bg-ink" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
