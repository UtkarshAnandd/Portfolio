"use client";

import { useEffect, useRef } from "react";
import { gsap, motionOn } from "@/lib/motion";
import { lens } from "@/lib/lens";

// A small anime-style character hidden on a ridge as part of "the sketch
// underneath". When the cursor's lens passes over it, it appears and waves hi.
export default function HeroWaver({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !motionOn()) return;
    const hero = el.parentElement!;
    const arm = el.querySelector<SVGGElement>(".waver-arm")!;
    const hi = el.querySelector<SVGGElement>(".waver-hi")!;
    let shown = false;
    let wave: gsap.core.Timeline | null = null;

    const show = () => {
      shown = true;
      gsap.to(el, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" });
      wave?.kill();
      wave = gsap
        .timeline()
        .fromTo(hi, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.25 })
        .fromTo(arm, { rotation: 8 }, { rotation: -26, duration: 0.18, ease: "sine.inOut", yoyo: true, repeat: 5, svgOrigin: "30 65" }, 0);
    };
    const hide = () => {
      shown = false;
      gsap.to(el, { opacity: 0, scale: 0.85, duration: 0.3, ease: "power2.in" });
    };

    // Its centre within the hero only changes on resize, so measure it then,
    // not every frame
    const spot = { x: 0, y: 0, w: 0 };
    const measure = () => {
      spot.x = el.offsetLeft + el.offsetWidth / 2;
      spot.y = el.offsetTop + el.offsetHeight / 2;
      spot.w = el.offsetWidth;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(hero);

    let frame = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      const inside = lens.strength > 0.3 && Math.hypot(lens.x - spot.x, lens.y - spot.y) < lens.radius + spot.w * 0.3;
      if (inside && !shown) show();
      else if (!inside && shown) hide();
    };
    // Only watch while the hero is on screen
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      frame = entry.isIntersecting ? requestAnimationFrame(loop) : 0;
    });
    io.observe(hero);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      wave?.kill();
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className={className} style={{ opacity: 0, transform: "scale(0.85)" }}>
      <svg viewBox="0 0 80 100" className="h-full w-full overflow-visible" fill="none" stroke="var(--seal)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {/* Speech bubble */}
        <g className="waver-hi" opacity="0">
          <path d="M-14 4 h22 a7 7 0 0 1 7 7 v2 a7 7 0 0 1 -7 7 h-8 l-6 6 v-6 h-8 a7 7 0 0 1 -7 -7 v-2 a7 7 0 0 1 7 -7 z" fill="#fbf6ec" />
          <text x="-3" y="16.2" textAnchor="middle" fill="var(--seal)" stroke="none" fontSize="9.5" fontWeight="700" fontFamily="var(--font-display)">
            hi!
          </text>
        </g>
        {/* Legs and shoes */}
        <path d="M35 86 L34 95 M45 86 L46 95" strokeWidth="2.2" />
        <path d="M31 96 h6 M43 96 h6" strokeWidth="3" />
        {/* Hoodie */}
        <path d="M33 60 C27 64, 25 76, 27 87 L53 87 C55 76, 53 64, 47 60 Z" fill="var(--seal)" fillOpacity="0.85" />
        <path d="M36 60 L40 67 L44 60" stroke="#fbf6ec" strokeWidth="1.2" />
        {/* Resting arm and hand */}
        <path d="M51 66 C56 72, 57 78, 55 82" strokeWidth="3.4" />
        <circle cx="55" cy="83.5" r="2.6" fill="#fbf6ec" />
        {/* Waving arm, pivots at the shoulder */}
        <g className="waver-arm">
          <path d="M30 65 C24 60, 21 53, 20 45" strokeWidth="3.4" />
          <circle cx="19.6" cy="42.2" r="3.4" fill="#fbf6ec" />
          <path d="M16.6 39.6 l-1.6 -2.4 M19.4 38.6 l-0.4 -2.8 M22.2 39.4 l1 -2.6" strokeWidth="1.1" />
        </g>
        {/* Face */}
        <path d="M23 38 C22 52, 30 61, 40 61 C50 61, 58 52, 57 38 Z" fill="#fbf6ec" />
        {/* Eyes: big and glossy */}
        <ellipse cx="32.5" cy="47" rx="3.6" ry="4.8" fill="#3b1612" stroke="none" />
        <ellipse cx="47.5" cy="47" rx="3.6" ry="4.8" fill="#3b1612" stroke="none" />
        <ellipse cx="32.5" cy="48.6" rx="2.4" ry="2.6" fill="var(--seal)" stroke="none" opacity="0.55" />
        <ellipse cx="47.5" cy="48.6" rx="2.4" ry="2.6" fill="var(--seal)" stroke="none" opacity="0.55" />
        <circle cx="33.8" cy="45.2" r="1.5" fill="#fff" stroke="none" />
        <circle cx="48.8" cy="45.2" r="1.5" fill="#fff" stroke="none" />
        <circle cx="31.4" cy="49.6" r="0.7" fill="#fff" stroke="none" />
        <circle cx="46.4" cy="49.6" r="0.7" fill="#fff" stroke="none" />
        {/* Blush and an open smile */}
        <ellipse cx="27.5" cy="53.2" rx="3" ry="1.4" fill="#ef8f86" stroke="none" opacity="0.7" />
        <ellipse cx="52.5" cy="53.2" rx="3" ry="1.4" fill="#ef8f86" stroke="none" opacity="0.7" />
        <path d="M37.6 54.4 Q40 58 42.4 54.4 Q40 55.4 37.6 54.4 Z" fill="var(--seal)" strokeWidth="1" />
        {/* Spiky hair with a fringe and a cowlick */}
        <path
          d="M19 46 C14 28, 22 13, 37 11 C46 9, 60 15, 62 31 C63 38, 62 43, 61 47 L57 37 L54 43 L50 33 L45 40 L41 31 L36 39 L32 32 L28 41 L25 35 L23 44 Z"
          fill="var(--seal)"
        />
        <path d="M40 11 C37 3, 45 1, 47 5" strokeWidth="1.8" />
        <path d="M30 18 C34 15, 40 14, 44 15" stroke="#fbf6ec" strokeWidth="1.1" opacity="0.8" />
      </svg>
    </div>
  );
}
