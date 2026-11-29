"use client";

import { useRef } from "react";
import { gsap, useGSAP, motionOn } from "@/lib/motion";

// Paragraph whose words soak into the paper one by one as it scrolls into view.
export default function ScrubText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      if (!motionOn()) return;
      gsap.to(".scrub-word", {
        opacity: 1,
        filter: "blur(0px)",
        ease: "none",
        stagger: 0.1,
        scrollTrigger: { trigger: ref.current, start: "top 82%", end: "bottom 50%", scrub: 0.6 },
      });
    },
    { scope: ref },
  );

  return (
    <p ref={ref} className={className}>
      {text.split(" ").map((word, i) => (
        <span key={i} className="scrub-word">
          {word}{" "}
        </span>
      ))}
    </p>
  );
}
