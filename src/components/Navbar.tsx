"use client";

import { useRef } from "react";
import { site } from "@/data/site";
import NavLinks from "@/components/NavLinks";
import MobileMenu from "@/components/MobileMenu";
import Seal from "@/components/Seal";
import { gsap, ScrollTrigger, useGSAP, motionOn } from "@/lib/motion";

export default function Navbar() {
  const ref = useRef<HTMLElement>(null);

  // Hide while scrolling down, show again on the way up.
  useGSAP(() => {
    if (!motionOn()) return;
    const show = gsap.quickTo(ref.current, "yPercent", { duration: 0.45, ease: "power3.out" });
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => show(self.direction === 1 && self.scroll() > 120 ? -100 : 0),
    });
    gsap.fromTo(ref.current, { yPercent: -100 }, { yPercent: 0, duration: 0.9, delay: 0.9, ease: "power3.out" });
  });

  return (
    <header
      ref={ref}
      className="fixed inset-x-0 top-0 z-50 bg-paper/80 backdrop-blur-md"
    >
      <nav className="mx-auto flex h-[var(--nav-h)] max-w-[1400px] items-center justify-between px-6 md:px-10">
        {/* Logo: the उ seal on its own; the name is kept for screen readers */}
        <a href="#top" className="nav-logo flex items-center" aria-label={`${site.name}, back to top`}>
          <Seal className="nav-seal h-9 w-9 shrink-0" aria-hidden title="" />
        </a>
        <NavLinks />
        <MobileMenu />
      </nav>
    </header>
  );
}
