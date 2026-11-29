"use client";

import { useRef } from "react";
import { gsap, useGSAP, motionOn, finePointer } from "@/lib/motion";

// An ensō, the Zen circle painted in one stroke, drawn as you scroll into view.
// Several offset strokes of different widths give it a dry-brush edge.
// Its open gap slowly turns to face the cursor.
const STROKE =
  "M 330 118 C 268 58, 160 52, 104 112 C 42 178, 50 290, 118 346 C 190 404, 300 392, 352 322 C 398 258, 386 176, 344 132";

export default function Enso({ className }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      if (!motionOn()) return;
      gsap.fromTo(
        ".enso-stroke",
        { strokeDashoffset: 1.02 },
        {
          strokeDashoffset: 0,
          ease: "none",
          stagger: 0.03,
          scrollTrigger: { trigger: ref.current, start: "top 85%", end: "center 45%", scrub: 0.8 },
        },
      );

      // Turn the circle so its gap faces the cursor
      if (!finePointer()) return;
      const svg = ref.current!;
      const GAP_ANGLE = -39; // where the gap sits in the drawing, in degrees
      const turn = gsap.quickTo(svg, "rotation", { duration: 1.4, ease: "power3.out" });
      let current = 0;
      const onMove = (e: PointerEvent) => {
        const r = svg.getBoundingClientRect();
        if (e.clientY < r.top - 200 || e.clientY > r.bottom + 200) return;
        const angle = (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
        // Shortest way round, so it never spins the long way
        let delta = angle - GAP_ANGLE - current;
        delta = ((((delta + 180) % 360) + 360) % 360) - 180;
        current += delta;
        turn(current);
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      return () => window.removeEventListener("pointermove", onMove);
    },
    { scope: ref },
  );

  return (
    <svg ref={ref} viewBox="0 0 440 440" className={className} aria-hidden fill="none">
      <defs>
        <filter id="enso-brush" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02 0.35" numOctaves="3" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="5" />
        </filter>
      </defs>
      <g filter="url(#enso-brush)" stroke="currentColor" strokeLinecap="round">
        <path className="enso-stroke" d={STROKE} pathLength={1} strokeWidth={26} opacity={0.92} />
        <path className="enso-stroke" d={STROKE} pathLength={1} strokeWidth={18} opacity={0.6} transform="translate(5 -4)" />
        <path className="enso-stroke" d={STROKE} pathLength={1} strokeWidth={6} opacity={0.5} transform="translate(-9 7)" />
      </g>
    </svg>
  );
}
