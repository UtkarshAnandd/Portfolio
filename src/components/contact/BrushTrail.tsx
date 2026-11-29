"use client";

import { useEffect, useRef } from "react";
import { motionOn } from "@/lib/motion";

// Paint on the night: the cursor (or a finger) leaves a pale brush stroke over
// the dark Contact section that fades like ink drying. Slow strokes are thick,
// fast strokes are thin. The loop only runs while there is ink on the canvas.
export default function BrushTrail({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const area = canvas?.parentElement;
    if (!canvas || !area || !motionOn()) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio, 2);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    let last: { x: number; y: number; t: number; width: number } | null = null;
    let inkLeft = 0; // frames until the canvas has fully faded
    let frame = 0;

    const fade = () => {
      // Erase a little of everything each frame, so strokes dry and vanish
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.045)";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
      inkLeft -= 1;
      if (inkLeft > 0) frame = requestAnimationFrame(fade);
      else {
        ctx.clearRect(0, 0, w, h);
        frame = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const t = performance.now();
      if (last && t - last.t < 80) {
        const dist = Math.hypot(x - last.x, y - last.y);
        const speed = dist / Math.max(1, t - last.t); // px per ms
        const target = Math.max(1.5, Math.min(11, 11 - speed * 4));
        const width = last.width + (target - last.width) * 0.35;
        ctx.strokeStyle = "rgba(231,230,226,0.55)";
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(last.x, last.y);
        ctx.lineTo(x, y);
        ctx.stroke();
        // Dry-brush bristles alongside the main stroke
        ctx.lineWidth = Math.max(0.6, width * 0.18);
        ctx.strokeStyle = "rgba(231,230,226,0.35)";
        for (const off of [-0.45, 0.45]) {
          ctx.beginPath();
          ctx.moveTo(last.x + off * width, last.y - off * width * 0.3);
          ctx.lineTo(x + off * width, y - off * width * 0.3);
          ctx.stroke();
        }
        last = { x, y, t, width };
      } else {
        last = { x, y, t, width: 6 };
      }
      inkLeft = 90;
      if (!frame) frame = requestAnimationFrame(fade);
    };
    const onLeave = () => (last = null);

    area.addEventListener("pointermove", onMove, { passive: true });
    area.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
      ro.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={className} />;
}
