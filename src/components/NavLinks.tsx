"use client";

import { useEffect, useState } from "react";
import { navLinks } from "@/data/site";

// Desktop links; the one for the section on screen gets an underline.
export default function NavLinks() {
  const [active, setActive] = useState("");

  useEffect(() => {
    const sections = navLinks
      .map((l) => document.querySelector<HTMLElement>(l.href))
      .filter((s): s is HTMLElement => s !== null);
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(`#${e.target.id}`);
        }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <ul className="hidden items-center gap-8 text-[0.95rem] md:flex">
      {navLinks.map((link) => (
        <li key={link.href}>
          <a
            href={link.href}
            aria-current={active === link.href ? "true" : undefined}
            className="draw-line pb-0.5"
          >
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
