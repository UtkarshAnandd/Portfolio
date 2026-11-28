"use client";

import { useEffect, useState } from "react";
import { navLinks } from "@/data/site";

// Desktop nav links that highlight the section currently on screen.
export default function NavLinks() {
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    const sections = navLinks
      .map((l) => document.querySelector<HTMLElement>(l.href))
      .filter((s): s is HTMLElement => s !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <ul className="hidden gap-1 text-sm sm:flex">
      {navLinks.map((link) => {
        const isActive = active === link.href;
        return (
          <li key={link.href}>
            <a
              href={link.href}
              aria-current={isActive ? "true" : undefined}
              className={`relative isolate rounded-full px-3 py-1.5 transition-colors duration-300 ${
                isActive ? "text-foreground" : "text-muted hover:text-foreground"
              }`}
            >
              <span
                aria-hidden
                className={`absolute inset-0 -z-10 rounded-full bg-foreground/[0.07] transition-all duration-300 ${
                  isActive ? "scale-100 opacity-100" : "scale-90 opacity-0"
                }`}
              />
              {link.label}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
