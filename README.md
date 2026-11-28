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
    hero/                 # NeonSea (Three.js), Skyline, Palm
    motion/               # SmoothScroll (Lenis), Cursor, WeightText, Magnetic, ScrubText
    sections/             # Hero, About, OpenSource, Projects, Contact
  data/site.ts            # ALL content lives here
  lib/motion.ts           # GSAP + ScrollTrigger setup, shared Lenis instance
```

## Editing content

Everything shown on the site comes from `src/data/site.ts`. Components only render that data.

## Design

Sunset theme (original artwork, all generated in code):

- **Palette:** night `#140a26`, cream `#fff4ea`, haze `#b9a6cf`, pink `#ff2e88`, orange `#ff8a3d`, teal `#2de2e6`, sun `#ffc857`.
- **Type:** Big Shoulders Display (variable weight) for display, IBM Plex Sans for body.

## Motion

| Effect | Where |
| --- | --- |
| Neon sea (Three.js): sun reflection, cursor ripples, stars at night | `hero/NeonSea.tsx` |
| Sunrise on load; sunset and nightfall on scroll; palms sway | `sections/Hero.tsx` |
| Procedural skyline and palm silhouettes | `hero/Skyline.tsx`, `hero/Palm.tsx` |
| Name glyphs rise on load; weight and width swell near the cursor | `sections/Hero.tsx`, `motion/WeightText.tsx` |
| Smooth scrolling synced with ScrollTrigger | `motion/SmoothScroll.tsx` |
| About statement inks in word by word as you scroll | `motion/ScrubText.tsx` |
| Projects pin and scroll sideways (desktop) | `sections/Projects.tsx` |
| Navbar hides on scroll down, shows on scroll up | `Navbar.tsx` |
| Custom cursor, magnetic email link | `motion/Cursor.tsx`, `motion/Magnetic.tsx` |

Visitors with "reduce motion" turned on get a still version of the page: no smooth scrolling, no animation, and a static waveform. Content stays visible if JavaScript fails to load.
