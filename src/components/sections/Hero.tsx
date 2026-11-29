"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { site } from "@/data/site";
import Seal from "@/components/Seal";
import InkFallback from "@/components/hero/InkFallback";
import InkPetals from "@/components/hero/InkPetals";
import HeroWaver from "@/components/hero/HeroWaver";
import { webglAvailable } from "@/lib/webgl";
import LocalTime from "@/components/LocalTime";
import { gsap, useGSAP, motionOn } from "@/lib/motion";

// Three.js is the heaviest dependency; load it after the page has painted.
const InkLandscape = dynamic(() => import("@/components/hero/InkLandscape"), { ssr: false });

const reveal = () => {
  window.__inkReveal = true;
  window.dispatchEvent(new Event("ink:reveal"));
};

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  // Mount the WebGL painting once the page has loaded and gone idle.
  const [paintReady, setPaintReady] = useState(false);
  const [noWebgl, setNoWebgl] = useState(false);
  useEffect(() => {
    let idle = 0;
    const start = () => {
      if (!webglAvailable()) {
        setNoWebgl(true);
        return;
      }
      idle =
        typeof window.requestIdleCallback === "function"
          ? window.requestIdleCallback(() => setPaintReady(true), { timeout: 1200 })
          : window.setTimeout(() => setPaintReady(true), 300);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
      clearTimeout(idle);
    };
  }, []);

  // The one orchestrated moment: the landscape emerges from mist, the name
  // bleeds onto the paper like wet ink (a CSS animation, see globals.css),
  // then the seal is stamped beside it.
  useGSAP(
    () => {
      if (!motionOn()) return;
      gsap
        .timeline()
        .call(reveal, [], 0.1)
        .fromTo(".hero-petals", { opacity: 0 }, { opacity: 1, duration: 2, ease: "power1.out" }, 0.8)
        .fromTo(
          "[data-intro='seal']",
          { opacity: 0, scale: 1.8, rotate: -14 },
          { opacity: 1, scale: 1, rotate: -4, duration: 0.42, ease: "power4.in" },
          1.5,
        )
        // A small bounce as the stamp lifts
        .to("[data-intro='seal']", { scale: 1.04, duration: 0.12, yoyo: true, repeat: 1, ease: "power1.out" })
        .fromTo(
          "[data-intro='fade']",
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: "power3.out" },
          1.8,
        );
    },
    { scope: ref },
  );

  return (
    <section
      id="top"
      ref={ref}
      className="relative isolate flex h-[100svh] min-h-[640px] flex-col overflow-hidden bg-paper"
    >
      {paintReady && <InkLandscape className="absolute inset-0 -z-10" />}
      {/* Hidden on a ridge; appears and waves when the cursor's lens finds it */}
      {paintReady && (
        <HeroWaver className="pointer-events-none absolute bottom-[34%] left-[62%] -z-[5] h-[4.5rem] w-14 md:bottom-[36%] md:left-[63%] md:h-24 md:w-[4.8rem]" />
      )}
      {noWebgl && <InkFallback className="absolute inset-0 -z-10" />}

      <div className="relative mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-6 pt-[calc(var(--nav-h)+5vh)] pb-8 md:px-10">
        <div className="flex items-start gap-5 md:gap-8">
          <h1 className="font-display text-[19vw] leading-[0.92] font-extrabold tracking-[-0.03em] md:text-[clamp(4.5rem,11vw,11rem)]">
            <span data-intro="ink" className="block">
              Utkarsh
            </span>
            <span data-intro="ink" className="block">
              Anand
            </span>
          </h1>
          <Seal className="mt-[1.2vw] w-[15vw] shrink-0 md:w-[clamp(4rem,7vw,7rem)]" data-intro="seal" />
        </div>

        {/* Visible from first paint: it's the largest text block, so delaying it hurts load metrics */}
        <p className="mt-8 max-w-[38ch] text-lg leading-relaxed md:text-xl">{site.tagline}</p>

        <div data-intro="fade" className="mt-auto flex items-center gap-10 text-[0.95rem] text-wash">
          <p>
            Indore, <LocalTime /> IST
          </p>
          <a href="#about" className="flex items-center gap-3">
            Scroll
            <span className="relative block h-8 w-px overflow-hidden bg-mist">
              <span className="cue-line absolute inset-0 bg-ink" />
            </span>
          </a>
        </div>
      </div>
      <InkPetals className="hero-petals pointer-events-none absolute inset-0 z-10 h-full w-full" />
    </section>
  );
}
