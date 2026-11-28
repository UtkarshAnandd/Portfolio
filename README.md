# Portfolio

Personal portfolio of Utkarsh Anand, built with Next.js 16, React 19, Tailwind CSS v4, Three.js, GSAP and Lenis.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Structure

```
src/
  app/
    layout.tsx            # fonts, metadata, motion on/off script
    page.tsx              # assembles the sections
    globals.css           # design tokens + motion styles
  components/
    Navbar.tsx, NavLinks.tsx, MobileMenu.tsx, LocalTime.tsx
    hero/SignalField.tsx  # Three.js waveform field
    motion/               # SmoothScroll (Lenis), Cursor, WeightText, Magnetic, ScrubText
    sections/             # Hero, About, OpenSource, Projects, Contact
  data/site.ts            # ALL content lives here
  lib/motion.ts           # GSAP + ScrollTrigger setup, shared Lenis instance
```

## Editing content

Everything shown on the site comes from `src/data/site.ts`. Components only render that data.

## Design

- **Palette:** paper `#e8e9ec`, ink `#15171c`, graphite `#5a5f6b`, rule `#c8cad0`, cobalt `#2b3ff0`.
- **Type:** Bricolage Grotesque (variable weight and width) for display, IBM Plex Sans for body.

## Motion

| Effect | Where |
| --- | --- |
| Waveform field that powers on, ripples under the cursor and flattens on scroll | `hero/SignalField.tsx` |
| Name glyphs rise on load; weight and width swell near the cursor | `sections/Hero.tsx`, `motion/WeightText.tsx` |
| Smooth scrolling synced with ScrollTrigger | `motion/SmoothScroll.tsx` |
| About statement inks in word by word as you scroll | `motion/ScrubText.tsx` |
| Projects pin and scroll sideways (desktop) | `sections/Projects.tsx` |
| Navbar hides on scroll down, shows on scroll up | `Navbar.tsx` |
| Custom cursor, magnetic email link | `motion/Cursor.tsx`, `motion/Magnetic.tsx` |

Visitors with "reduce motion" turned on get a still version of the page: no smooth scrolling, no animation, and a static waveform. Content stays visible if JavaScript fails to load.
