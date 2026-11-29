"use client";

import { useRef } from "react";
import { gsap, useGSAP, motionOn } from "@/lib/motion";

// A loop drawn in chalk around the email, the way you'd circle something on a
// blackboard: two passes that overshoot where they started. It draws as you scroll.
const PASS_1 =
  "M 468 50 C 380 18, 190 22, 92 70 C 18 108, 18 236, 110 280 C 210 328, 420 326, 510 270 C 582 226, 584 120, 500 66 C 470 47, 430 38, 380 34";
const PASS_2 =
  "M 532 104 C 480 44, 290 26, 168 46 C 56 66, 22 168, 66 238 C 124 318, 380 336, 494 292 C 574 260, 592 170, 548 112";

export default function ChalkRing({ className }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      if (!motionOn()) return;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: ref.current, start: "top 85%", end: "center 45%", scrub: 0.8 },
      });
      tl.fromTo(".chalk-1", { strokeDashoffset: 1.02 }, { strokeDashoffset: 0, ease: "power1.inOut", duration: 1 }).fromTo(
        ".chalk-2",
        { strokeDashoffset: 1.02 },
        { strokeDashoffset: 0, ease: "power1.inOut", duration: 0.8 },
        0.55,
      );
    },
    { scope: ref },
  );

  return (
    <svg ref={ref} viewBox="0 0 600 340" className={className} aria-hidden fill="none">
      <defs>
        <filter id="chalk" x="-5%" y="-10%" width="110%" height="120%">
          {/* Fine grain eats holes into the stroke, like chalk skipping on a board */}
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.6 0 0 0 1.75" result="mask" />
          <feComposite in="SourceGraphic" in2="mask" operator="in" result="chalky" />
          {/* A slight wobble of the hand */}
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="wobble" />
          <feDisplacementMap in="chalky" in2="wobble" scale="4" />
        </filter>
      </defs>
      <g filter="url(#chalk)" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* Dust halo, then the main line, then a lighter second pass */}
        <path className="chalk-stroke chalk-1" d={PASS_1} pathLength={1} strokeWidth={15} opacity={0.07} />
        <path className="chalk-stroke chalk-1" d={PASS_1} pathLength={1} strokeWidth={6.5} opacity={0.92} />
        <path className="chalk-stroke chalk-2" d={PASS_2} pathLength={1} strokeWidth={4} opacity={0.55} />
      </g>
    </svg>
  );
}
