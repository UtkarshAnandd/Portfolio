"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { navLinks, site } from "@/data/site";
import { gsap, getLenis, motionOn } from "@/lib/motion";

// Full-screen menu for small screens. Rendered into <body> so the header's
// transform and backdrop blur can't clip it.
export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const openButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  const close = () => {
    setOpen(false);
    openButton.current?.focus();
  };

  useEffect(() => {
    const el = panel.current;
    const lenis = getLenis();
    if (!open || !el) {
      lenis?.start();
      document.body.style.overflow = "";
      return;
    }
    lenis?.stop();
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    if (motionOn()) {
      gsap.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.6, ease: "power4.inOut" });
      gsap.fromTo(
        el.querySelectorAll("li"),
        { yPercent: 100, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.6, stagger: 0.06, delay: 0.25, ease: "power3.out" },
      );
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        ref={openButton}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(true)}
        className="text-[0.95rem]"
      >
        Menu
      </button>
      {open &&
        createPortal(
          <div
            id="mobile-menu"
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-[80] flex flex-col bg-ink px-6 text-paper"
          >
            <div className="flex h-[var(--nav-h)] items-center justify-between">
              <span className="text-[0.95rem] font-medium">{site.name}</span>
              <button ref={closeButton} type="button" onClick={close} className="text-[0.95rem]">
                Close
              </button>
            </div>
            <ul className="mt-16 space-y-2">
              {navLinks.map((l) => (
                <li key={l.href} className="overflow-hidden">
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="font-display block text-6xl leading-tight"
                    style={{ fontVariationSettings: '"wght" 600, "wdth" 80' }}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <a href={`mailto:${site.email}`} className="mt-auto mb-10 text-night-muted">
              {site.email}
            </a>
          </div>,
          document.body,
        )}
    </div>
  );
}
