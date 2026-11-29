"use client";

import { gsap, ScrollTrigger, useGSAP, motionOn } from "@/lib/motion";

// Clip-path reveals, driven by attributes so sections stay server components:
//   data-clip="up"    headline wipes up from its baseline as it enters
//   data-clip="rows"  each child row wipes in from the left, one after another
//   data-clip="drop"  the section spreads open from its top edge like an ink drop
// Nothing is hidden by CSS, so content stays visible if JavaScript or motion is off.
export default function ClipReveals() {
  useGSAP(() => {
    if (!motionOn()) return;

    gsap.utils.toArray<HTMLElement>("[data-clip='up']").forEach((el) => {
      gsap.fromTo(
        el,
        { clipPath: "inset(100% 0% 0% 0%)", y: 40 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          y: 0,
          duration: 1.1,
          ease: "power4.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        },
      );
    });

    gsap.utils.toArray<HTMLElement>("[data-clip='rows']").forEach((list) => {
      gsap.fromTo(
        list.children,
        { clipPath: "inset(0% 100% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.9,
          ease: "power3.inOut",
          stagger: 0.08,
          scrollTrigger: { trigger: list, start: "top 85%", once: true },
        },
      );
    });

    gsap.utils.toArray<HTMLElement>("[data-clip='drop']").forEach((section) => {
      gsap.fromTo(
        section,
        // A dome of ink that spreads down from the section's top edge
        { clipPath: "circle(6% at 50% 0%)" },
        {
          clipPath: "circle(125% at 50% 0%)",
          ease: "power1.in",
          scrollTrigger: { trigger: section, start: "top 95%", end: "top 10%", scrub: 0.6 },
        },
      );
    });

    // Pinned sections above change the page height; re-measure once settled
    ScrollTrigger.refresh();
  });

  return null;
}
