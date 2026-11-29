"use client";

import { useEffect, useRef } from "react";
import { gsap, finePointer, motionOn } from "@/lib/motion";

// Dot follows the pointer exactly; ring trails it and grows over links/buttons.
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!motionOn() || !finePointer() || !dot.current || !ring.current) return;

    const html = document.documentElement;
    const dotX = gsap.quickTo(dot.current, "x", { duration: 0.08 });
    const dotY = gsap.quickTo(dot.current, "y", { duration: 0.08 });
    const ringX = gsap.quickTo(ring.current, "x", { duration: 0.45, ease: "power3" });
    const ringY = gsap.quickTo(ring.current, "y", { duration: 0.45, ease: "power3" });

    const onMove = (e: PointerEvent) => {
      html.dataset.cursor = "on";
      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);
      const interactive = (e.target as Element | null)?.closest("a, button, [data-cursor]");
      ring.current!.dataset.hover = interactive ? "true" : "false";
    };
    const onLeave = () => delete html.dataset.cursor;

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      delete html.dataset.cursor;
    };
  }, []);

  return (
    <>
      <div ref={ring} aria-hidden className="cursor cursor-ring" />
      <div ref={dot} aria-hidden className="cursor cursor-dot" />
    </>
  );
}
