"use client";

import { useEffect, useRef, useState } from "react";
import Seal from "@/components/Seal";
import { gsap, motionOn } from "@/lib/motion";

// The email as a button: clicking copies it and stamps a red "Copied" seal.
// A plain mailto link sits underneath for anyone who prefers their mail app.
export default function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const stamp = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!copied) {
      // Fade the stamp out (the stamp-in tween leaves an inline opacity behind)
      if (stamp.current) gsap.to(stamp.current, { opacity: 0, duration: 0.4, ease: "power1.out" });
      return;
    }
    if (motionOn() && stamp.current) {
      gsap.fromTo(
        stamp.current,
        { opacity: 0, scale: 1.8, rotate: -16 },
        { opacity: 1, scale: 1, rotate: -6, duration: 0.35, ease: "power4.in" },
      );
    }
    const id = window.setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(id);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      // Clipboard blocked (older browser or insecure context): open the mail app instead
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <div className="relative flex flex-col items-center">
      <button
        type="button"
        onClick={copy}
        className="email-btn font-display group relative px-4 text-[clamp(1.1rem,2.5vw,2.25rem)] leading-tight font-semibold break-all transition-colors duration-500 hover:text-seal"
        aria-describedby="copy-hint"
      >
        {email}
        <span
          ref={stamp}
          aria-hidden
          className={`pointer-events-none absolute -top-10 -right-6 flex items-center gap-2 transition-opacity md:-right-14 ${copied ? "" : "opacity-0"}`}
        >
          <Seal className="h-9 w-9" title="" />
          <span className="font-sans text-sm font-medium text-seal">Copied</span>
        </span>
      </button>
      <p id="copy-hint" className="mt-4 text-[0.9rem] text-night-wash">
        Click to copy, or{" "}
        <a href={`mailto:${email}`} className="draw-line pb-0.5 text-chalk">
          open your mail app
        </a>
      </p>
      <p role="status" aria-live="polite" className="sr-only">
        {copied ? "Email address copied" : ""}
      </p>
    </div>
  );
}
