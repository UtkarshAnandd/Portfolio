# Portfolio

Personal portfolio of Utkarsh Anand, built with Next.js 16, React 19 and Tailwind CSS v4.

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
    layout.tsx        # fonts, metadata
    page.tsx          # assembles the sections
    globals.css       # design tokens (colours) + animation hooks
  components/
    Navbar.tsx
    Footer.tsx
    Section.tsx       # shared section wrapper
    sections/         # Hero, About, Skills, OpenSource, Projects, Contact
  data/
    site.ts           # ALL content lives here
```

## Editing content

Everything shown on the site comes from `src/data/site.ts`: name, links, about text, skills, open source PRs and projects. Components only render that data.

## Animations

No animation library is used: everything is IntersectionObserver plus CSS.

| Effect | Where |
| --- | --- |
| Scroll reveal with automatic stagger | `components/motion/RevealOnScroll.tsx` + `[data-reveal]` in `globals.css` |
| Scroll progress bar | `components/motion/ScrollProgress.tsx` |
| Mouse-follow glow on cards | `components/motion/Spotlight.tsx` + `[data-spotlight]` |
| Active section in the navbar | `components/NavLinks.tsx` |
| Hero glow, grid, name shine, pulsing dot | `globals.css` (Motion section) |

- To animate a new element on scroll, add `data-reveal` to it.
- To give a card the glow, add `data-spotlight` (and `card-hover` for the lift).
- Visitors with "reduce motion" turned on get no animations, and the content stays visible if JavaScript is disabled.
