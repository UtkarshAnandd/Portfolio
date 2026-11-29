"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { getTheme, toggleTheme, type Theme } from "@/lib/theme";

// A cord with a tassel hangs from the top edge. Pull it down and let go to
// switch between the light and dark themes, like a lamp's pull switch.
// Clicking or pressing Enter on the tassel does the same.

const W = 80; // SVG width; the cord hangs from its centre
const PULL = 46; // how far it must be pulled to switch
const STRETCH = 90; // furthest it can be pulled

const subscribe = (cb: () => void) => {
  window.addEventListener("theme:change", cb);
  return () => window.removeEventListener("theme:change", cb);
};

export default function ThemeRope() {
  const svg = useRef<SVGSVGElement>(null);
  const cord = useRef<SVGPathElement>(null);
  const twist = useRef<SVGPathElement>(null);
  const tassel = useRef<SVGGElement>(null);
  const theme = useSyncExternalStore<Theme>(subscribe, getTheme, () => "light");

  useEffect(() => {
    const el = svg.current!;
    const handle = el.querySelector<SVGGElement>(".rope-handle")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // On phones it stays short so the tassel sits just under the menu bar, clear of the seal
    const L = window.innerWidth < 768 ? 64 : 150;
    const ax = W / 2;

    // End of the cord: position and velocity, pulled back to rest by a spring
    const end = { x: ax, y: L, vx: 0, vy: 0 };
    let drag: { id: number; dx: number; dy: number; startY: number; moved: boolean } | null = null;
    let frame = 0;
    let last = 0;

    const draw = () => {
      // The cord bows sideways in the direction it swings
      const mx = (ax + end.x) / 2 - (end.x - ax) * 0.35 - end.vx * 0.02;
      const my = end.y / 2;
      const d = `M${ax} -2 Q${mx.toFixed(1)} ${my.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
      cord.current!.setAttribute("d", d);
      twist.current!.setAttribute("d", d);
      const angle = (Math.atan2(end.x - mx, end.y - my) * -180) / Math.PI;
      tassel.current!.setAttribute("transform", `translate(${end.x.toFixed(1)} ${end.y.toFixed(1)}) rotate(${angle.toFixed(1)})`);
    };

    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      if (!drag) {
        const k = 160;
        const c = 9;
        end.vx += (-(end.x - ax) * k - end.vx * c) * dt;
        end.vy += (-(end.y - L) * k - end.vy * c) * dt;
        end.x += end.vx * dt;
        end.y += end.vy * dt;
      }
      draw();
      const resting = !drag && Math.abs(end.x - ax) < 0.1 && Math.abs(end.y - L) < 0.1 && Math.hypot(end.vx, end.vy) < 1;
      if (resting) {
        end.x = ax;
        end.y = L;
        draw();
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(step);
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };

    const toggle = () => {
      const r = handle.getBoundingClientRect();
      toggleTheme(r.left + r.width / 2, r.top + r.height / 2);
    };

    // A pull played out by itself: for clicks and the keyboard
    const tug = () => {
      if (reduce) {
        toggle();
        return;
      }
      end.vy = 0;
      end.y = L + PULL + 8;
      end.vx = (Math.random() - 0.5) * 60;
      wake();
      toggle();
    };

    const onDown = (e: PointerEvent) => {
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      const box = el.getBoundingClientRect();
      drag = {
        id: e.pointerId,
        dx: end.x - (e.clientX - box.left),
        dy: end.y - (e.clientY - box.top),
        startY: e.clientY,
        moved: false,
      };
      wake();
    };
    let prev = { x: 0, y: 0, t: 0 };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const box = el.getBoundingClientRect();
      let x = e.clientX - box.left + drag.dx;
      let y = e.clientY - box.top + drag.dy;
      // Keep it on a leash: it stretches a little, then stops
      const dist = Math.hypot(x - ax, y);
      const max = L + STRETCH;
      if (dist > max) {
        x = ax + ((x - ax) * max) / dist;
        y = (y * max) / dist;
      }
      y = Math.max(y, 24);
      const now = performance.now();
      const dtm = Math.max(now - prev.t, 1) / 1000;
      end.vx = (x - prev.x) / dtm;
      end.vy = (y - prev.y) / dtm;
      prev = { x, y, t: now };
      end.x = x;
      end.y = y;
      if (Math.abs(e.clientY - drag.startY) > 4) drag.moved = true;
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { moved } = drag;
      drag = null;
      if (!moved) tug();
      else if (end.y - L > PULL) toggle();
      if (reduce) {
        end.x = ax;
        end.y = L;
        end.vx = end.vy = 0;
        draw();
      }
      wake();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        tug();
      }
    };
    // A small nudge when the cursor brushes past
    const onEnter = () => {
      if (reduce || drag) return;
      end.vx += 90;
      wake();
    };

    handle.addEventListener("pointerdown", onDown);
    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onUp);
    handle.addEventListener("pointercancel", onUp);
    handle.addEventListener("keydown", onKey);
    handle.addEventListener("pointerenter", onEnter);

    end.y = L;
    draw();
    // One swing after the page settles, so people notice it
    const hello = reduce
      ? 0
      : window.setTimeout(() => {
          end.vx = 140;
          wake();
          el.classList.add("rope-hello");
          hintOff = window.setTimeout(() => el.classList.remove("rope-hello"), 2600);
        }, 3200);
    let hintOff = 0;

    return () => {
      clearTimeout(hello);
      clearTimeout(hintOff);
      cancelAnimationFrame(frame);
      handle.removeEventListener("pointerdown", onDown);
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", onUp);
      handle.removeEventListener("pointercancel", onUp);
      handle.removeEventListener("keydown", onKey);
      handle.removeEventListener("pointerenter", onEnter);
    };
  }, []);

  const next = theme === "dark" ? "light" : "dark";
  return (
    <svg
      ref={svg}
      width={W}
      height={150 + STRETCH + 60}
      className="pointer-events-none fixed top-0 right-[-26px] z-[60] overflow-visible md:right-[-14px]"
    >
      <path ref={cord} stroke="#8d8880" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path ref={twist} stroke="#5f5b55" strokeWidth="2.6" fill="none" strokeDasharray="2.2 3.2" strokeLinecap="round" opacity="0.8" />
      <g
        ref={tassel}
        className="rope-handle pointer-events-auto cursor-grab touch-none outline-none active:cursor-grabbing"
        role="button"
        tabIndex={0}
        aria-label={`Pull for ${next} mode`}
      >
        {/* Large invisible hit area */}
        <circle cx="0" cy="14" r="22" fill="transparent" />
        {/* Knot, wooden bead, and a red tassel */}
        <circle cx="0" cy="2" r="3" fill="#5f5b55" />
        <ellipse cx="0" cy="11" rx="6" ry="7.5" fill="#3a2a20" />
        <ellipse cx="-1.8" cy="8.4" rx="1.6" ry="2.4" fill="#fff" opacity="0.25" />
        <path d="M-4 18 h8 l1 3 h-10 z" fill="var(--seal)" />
        <g stroke="var(--seal)" strokeWidth="1.4" strokeLinecap="round">
          <path d="M-4 21 L-6 40 M-2 21 L-3 41 M0 21 L0 42 M2 21 L3 41 M4 21 L6 40" />
        </g>
        {/* Hint: shown on hover and focus, and briefly after the first swing */}
        <text className="rope-hint" x="-14" y="30" textAnchor="end" fontSize="13" fontStyle="italic" fontFamily="var(--font-display)" fill="var(--wash)">
          {theme === "dark" ? "pull for light" : "pull for dark"}
        </text>
        <circle className="rope-focus" cx="0" cy="18" r="17" fill="none" stroke="var(--seal)" strokeWidth="1.5" opacity="0" />
      </g>
    </svg>
  );
}
