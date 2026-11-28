"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import dynamic from "next/dynamic";
import Skyline from "@/components/hero/Skyline";
import Palm from "@/components/hero/Palm";
import WeightText from "@/components/motion/WeightText";
import LocalTime from "@/components/LocalTime";
import { gsap, useGSAP, motionOn } from "@/lib/motion";

// Three.js is the heaviest dependency; load it after the page has painted.
const NeonSea = dynamic(() => import("@/components/hero/NeonSea"), { ssr: false });

// Horizon sits at 62% of the hero height; every layer below lines up to it.
export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  // Mount the WebGL sea after the page has loaded and gone idle, so it never
  // competes with the first paint of the text.
  const [seaReady, setSeaReady] = useState(false);
  useEffect(() => {
    let idle = 0;
    const start = () => {
      // Safari has no requestIdleCallback
      idle =
        typeof window.requestIdleCallback === "function"
          ? window.requestIdleCallback(() => setSeaReady(true), { timeout: 1200 })
          : window.setTimeout(() => setSeaReady(true), 300);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
      clearTimeout(idle);
    };
  }, []);

  useGSAP(
    () => {
      if (!motionOn()) return;

      // Load: the sun rises, the city appears, the sea powers on, the name rises.
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(".hero-sun", { yPercent: 70 }, { yPercent: 0, duration: 2.2, ease: "power2.out" }, 0)
        .fromTo(".hero-skyline", { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.4 }, 0.3)
        .fromTo(".hero-palm", { yPercent: 18, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.4, stagger: 0.15 }, 0.5)
        .call(
          () => {
            // Flag it too, in case the lazily loaded sea mounts after this fires
            window.__signalOn = true;
            window.dispatchEvent(new Event("signal:on"));
          },
          [],
          0.5,
        )
        .fromTo(
          "[data-intro='char']",
          { yPercent: 110, y: 0 },
          { yPercent: 0, y: 0, duration: 1.2, stagger: 0.04, ease: "power4.out" },
          0.7,
        )
        .fromTo(
          "[data-intro='fade']",
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.9, stagger: 0.1 },
          0.9,
        );

      // Scroll: the sun sets and night falls.
      gsap
        .timeline({
          scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
        })
        .to(".hero-sun", { yPercent: 85, ease: "none" }, 0)
        .to(".hero-night", { opacity: 0.85, ease: "none" }, 0)
        .to(".hero-palm", { yPercent: 6, ease: "none" }, 0);

      // Palms sway gently in the breeze
      gsap.to(".hero-palm svg", {
        rotate: 1.6,
        transformOrigin: "50% 100%",
        duration: 4,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        stagger: 1.3,
      });
    },
    { scope: ref },
  );

  return (
    <section
      id="top"
      ref={ref}
      className="relative isolate flex h-[100svh] min-h-[640px] flex-col overflow-hidden"
    >
      {/* Sky */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(180deg, #1d0f36 0%, #3a1670 22%, #7b2ff7 38%, #ff2e88 52%, #ff8a3d 59%, #ffc857 62%, #1d0f36 62%)",
        }}
      />

      {/* Sun, clipped at the horizon so it can set behind it */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-[62%] overflow-hidden">
        <div className="hero-sun absolute bottom-[-6%] left-1/2 aspect-square w-[72vw] -translate-x-1/2 md:left-[62%] md:w-[min(32vw,460px)]">
          <div className="sun h-full w-full" />
        </div>
      </div>

      {/* City on the horizon */}
      <div aria-hidden className="hero-skyline absolute inset-x-0 bottom-[38%] h-[14vh] md:h-[18vh]">
        <Skyline className="h-full w-full" />
      </div>

      {/* Water */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-[62%] bottom-0"
        style={{ background: "linear-gradient(180deg, #2a1150 0%, #140a26 70%)" }}
      />

      {/* Night falls on scroll */}
      <div aria-hidden className="hero-night pointer-events-none absolute inset-0 bg-night opacity-0" />

      {seaReady && <NeonSea className="absolute inset-0" />}

      {/* Palms in the foreground */}
      <div aria-hidden className="hero-palm pointer-events-none absolute right-[-30vw] bottom-0 h-[72%] md:right-[-3vw] md:h-[96%]">
        <Palm className="h-full w-auto" />
      </div>
      <div aria-hidden className="hero-palm pointer-events-none absolute right-[18vw] bottom-0 hidden h-[64%] md:block">
        <Palm className="h-full w-auto" flip />
      </div>

      <div className="pointer-events-none relative mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-6 pt-[calc(var(--nav-h)+3vh)] pb-8 md:px-10">
        <h1 className="font-display poster-shadow uppercase text-[25vw] leading-[0.82] tracking-[-0.01em] md:text-[clamp(5rem,17vw,16rem)]">
          <span className="mask-line">
            <WeightText text="Utkarsh" intro />
          </span>
          <span className="mask-line">
            <WeightText text="Anand" intro />
          </span>
        </h1>

        <div className="pointer-events-auto mt-auto max-w-[44ch]">
          {/* Visible from first paint: it's the largest text, so delaying it hurts load metrics */}
          <p className="text-lg leading-relaxed md:text-xl">
            {site.tagline}
          </p>
          <div data-intro="fade" className="mt-6 flex items-center gap-10 text-[0.95rem] text-haze">
            <p>
              Indore, <LocalTime /> IST
            </p>
            <a href="#about" className="flex items-center gap-3">
              Scroll
              <span className="relative block h-8 w-px overflow-hidden bg-line">
                <span className="cue-line absolute inset-0 bg-teal" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
