# Portfolio

Personal portfolio of Utkarsh Anand, built with Next.js 16, React 19, Tailwind CSS v4, Three.js, GSAP and Lenis. Visual direction: sumi-e (Japanese ink-wash) painting, inspired by d-a-d.gr but with original artwork generated in code.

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
    hero/InkLandscape.tsx # Three.js ink-wash landscape
    Seal.tsx, InkRidge.tsx
    motion/               # SmoothScroll (Lenis), Cursor, Magnetic, ScrubText, Enso
    sections/             # Hero, About, OpenSource, Projects, Contact
  data/site.ts            # ALL content lives here
  lib/motion.ts           # GSAP + ScrollTrigger setup, shared Lenis instance
```

## Editing content

Everything shown on the site comes from `src/data/site.ts`. Components only render that data.

## Design

- **Palette:** paper `#e7e6e2`, ink `#161514`, wash `#5e5c58`, mist `#cfcdc7`, seal red `#c8211b`.
- **Type:** Shippori Mincho for headings, IBM Plex Sans for body.
- **Signature:** a red hanko-style seal with the Devanagari letter उ (`components/Seal.tsx`).

## Motion

| Effect | Where |
| --- | --- |
| Ink-wash landscape shader (Three.js): layered ridges, mist, red sun | `hero/InkLandscape.tsx` |
| Liquid cursor reveal: the cursor drags a metaball lens that shows the sketch under the painting (graph paper, red ridge contours, sun outline) | `hero/InkLandscape.tsx`, `sections/Hero.tsx` |
| Palash petals that scatter from the cursor (2D canvas, in front of the text) | `hero/InkPetals.tsx` |
| Clip-path reveals: headlines wipe up, PR rows wipe in, project panels unmask as they slide in, Contact spreads open like an ink drop | `motion/ClipReveals.tsx`, `sections/Projects.tsx` |
| Name bleeds in like wet ink; the seal stamps down | `globals.css`, `sections/Hero.tsx` |
| Smooth scrolling synced with ScrollTrigger | `motion/SmoothScroll.tsx` |
| About statement soaks into the paper word by word | `motion/ScrubText.tsx` |
| Projects unroll sideways like a handscroll, over parallax ink ridges (desktop) | `sections/Projects.tsx`, `InkRidge.tsx` |
| Open-source rows flood with ink on hover and show a seal | `sections/OpenSource.tsx` |
| An ensō is brushed around the email as you scroll | `motion/Enso.tsx` |
| Navbar hides on scroll down; custom cursor; magnetic email | `Navbar.tsx`, `motion/Cursor.tsx`, `motion/Magnetic.tsx` |

Visitors with "reduce motion" turned on get a still version of the page: no smooth scrolling, no animation, and a static waveform. Content stays visible if JavaScript fails to load.
