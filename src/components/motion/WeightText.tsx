"use client";

import { useEffect, useRef } from "react";
import { finePointer, motionOn } from "@/lib/motion";

type Props = {
  text: string;
  className?: string;
  /** Weight/width at rest and at the cursor. */
  rest?: number;
  peak?: number;
  /** How far (px) the cursor's influence reaches. */
  radius?: number;
  /** Mark glyphs for the hero intro animation. */
  intro?: boolean;
};

// Splits text into glyphs whose weight and width swell as the cursor nears them.
// Uses the weight axis of Big Shoulders Display (wght 100–900).
export default function WeightText({
  text,
  className,
  rest = 700,
  peak = 900,
  radius = 260,
  intro = false,
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || !motionOn() || !finePointer()) return;
    const chars = Array.from(root.querySelectorAll<HTMLElement>(".vchar"));
    let frame = 0;
    let px = -9999;
    let py = -9999;

    const update = () => {
      frame = 0;
      for (const c of chars) {
        const r = c.getBoundingClientRect();
        const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
        const t = Math.max(0, 1 - d / radius);
        const e = t * t * (3 - 2 * t); // smoothstep
        c.style.setProperty("--w", String(Math.round(rest + (peak - rest) * e)));
      }
    };
    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [rest, peak, radius]);

  const style = { "--w": rest } as React.CSSProperties;

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      {Array.from(text).map((ch, i) => (
        <span
          key={i}
          aria-hidden
          className="vchar"
          style={style}
          data-intro={intro ? "char" : undefined}
        >
          {ch === " " ? " " : ch}
        </span>
      ))}
    </span>
  );
}
