"use client";

import { useEffect, useRef } from "react";
import { gsap, motionOn } from "@/lib/motion";
import { lens } from "@/lib/lens";

// A small figure sketched in red, hidden on a ridge as part of "the sketch
// underneath". When the cursor's lens passes over it, it appears and waves hi.
export default function HeroWaver({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !motionOn()) return;
    const hero = el.parentElement!;
    const arm = el.querySelector<SVGGElement>(".waver-arm")!;
    const hi = el.querySelector<SVGTextElement>(".waver-hi")!;
    let shown = false;
    let wave: gsap.core.Timeline | null = null;

    const show = () => {
      shown = true;
      gsap.to(el, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" });
      wave?.kill();
      wave = gsap
        .timeline()
        .fromTo(hi, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.25 })
        .fromTo(arm, { rotation: 0 }, { rotation: -38, duration: 0.18, ease: "sine.inOut", yoyo: true, repeat: 5, transformOrigin: "0% 100%", svgOrigin: "26 34" }, 0);
    };
    const hide = () => {
      shown = false;
      gsap.to(el, { opacity: 0, scale: 0.85, duration: 0.3, ease: "power2.in" });
    };

    let frame = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      const heroBox = hero.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      const cx = box.left - heroBox.left + box.width / 2;
      const cy = box.top - heroBox.top + box.height / 2;
      const inside = lens.strength > 0.3 && Math.hypot(lens.x - cx, lens.y - cy) < lens.radius + box.width * 0.3;
      if (inside && !shown) show();
      else if (!inside && shown) hide();
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      wave?.kill();
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className={className} style={{ opacity: 0, transform: "scale(0.85)" }}>
      <svg viewBox="0 0 64 80" className="h-full w-full overflow-visible" fill="none" stroke="var(--seal)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {/* head */}
        <circle cx="32" cy="22" r="7" />
        {/* body and legs */}
        <path d="M32 29 C 31.5 38, 32.5 46, 32 54" />
        <path d="M32 54 L 26 70 M32 54 L 38.5 70" />
        {/* resting arm */}
        <path d="M32 36 L 40 47" />
        {/* waving arm, pivots at the shoulder */}
        <g className="waver-arm">
          <path d="M31 35 L 22 27 L 20 17" />
        </g>
        <text className="waver-hi" x="2" y="10" fill="var(--seal)" stroke="none" fontSize="12" fontStyle="italic" fontFamily="var(--font-display)" opacity="0">
          hi!
        </text>
      </svg>
    </div>
  );
}
