"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, motionOn, setLenis } from "@/lib/motion";

declare global {
  interface Window {
    __motionReady?: boolean;
    __inkReveal?: boolean;
  }
}

// Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync.
export default function SmoothScroll() {
  useEffect(() => {
    window.__motionReady = true;
    window.scrollTo(0, 0);
    if (!motionOn()) return;

    const lenis = new Lenis({
      lerp: 0.1,
      anchors: { offset: -64 },
    });
    lenis.scrollTo(0, { immediate: true });
    setLenis(lenis);

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // Layout shifts once web fonts load; re-measure pinned/scrubbed sections.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
