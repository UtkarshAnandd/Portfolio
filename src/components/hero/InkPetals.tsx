"use client";

import { useEffect, useRef } from "react";
import { motionOn } from "@/lib/motion";

// Palash petals drifting across the hero, drawn on a light 2D canvas that
// sits in front of the text (so the text's colour-flip blending never tints
// them). They scatter away from the cursor.

type Petal = { x: number; y: number; vx: number; vy: number; sway: number; phase: number; rot: number; spin: number; size: number };

export default function InkPetals({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !motionOn()) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const small = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio, 2);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const spawn = (p: Partial<Petal> = {}): Petal => ({
      x: Math.random() * w * 1.2,
      y: -20 - Math.random() * h * 0.5,
      vx: -10 - Math.random() * 20,
      vy: 25 + Math.random() * 30,
      sway: 10 + Math.random() * 20,
      phase: Math.random() * 10,
      rot: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 1.6,
      size: 5 + Math.random() * 5,
      ...p,
    });
    const petals = Array.from({ length: small ? 14 : 28 }, () => spawn({ y: Math.random() * h }));

    let pointer: { x: number; y: number } | null = null;
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      pointer = y >= 0 && y <= r.height ? { x, y } : null;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(canvas);

    let frame = 0;
    let last = performance.now();
    let t = 0;
    // Petals drift slowly; 30 frames a second keeps the main thread free
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 1000 / 30 - 1) return;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!visible || document.hidden) return;
      t += dt;
      ctx.clearRect(0, 0, w, h);
      for (const p of petals) {
        p.x += (p.vx + Math.sin(t * 1.3 + p.phase) * p.sway) * dt;
        p.y += p.vy * dt;
        if (pointer) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < 120) {
            const push = (120 - d) * 4 * dt;
            p.x += (dx / (d || 1)) * push;
            p.y += (dy / (d || 1)) * push;
            p.spin += (Math.random() - 0.5) * 0.3;
          }
        }
        p.rot += p.spin * dt;
        if (p.y > h + 20 || p.x < -40) Object.assign(p, spawn());

        // Petal: a slightly pointed oval with a lighter tip
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        const g = ctx.createLinearGradient(0, -p.size, 0, p.size);
        g.addColorStop(0, "#e0623f");
        g.addColorStop(1, "#c8211b");
        ctx.fillStyle = g;
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.moveTo(0, -p.size * 1.25);
        ctx.bezierCurveTo(p.size * 0.75, -p.size * 0.6, p.size * 0.6, p.size, 0, p.size);
        ctx.bezierCurveTo(-p.size * 0.6, p.size, -p.size * 0.75, -p.size * 0.6, 0, -p.size * 1.25);
        ctx.fill();
        ctx.restore();
      }
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={className} />;
}
