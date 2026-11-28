import { site, socials } from "@/data/site";

export default function Hero() {
  return (
    <section
      id="top"
      data-section="hero"
      className="relative isolate overflow-hidden py-28 sm:py-40"
    >
      {/* Decorative background: drifting glow + faded grid */}
      <div aria-hidden className="hero-bg pointer-events-none absolute inset-0 -z-10">
        <div className="hero-grid absolute inset-0" />
        <div className="hero-blob hero-blob-1" />
        <div className="hero-blob hero-blob-2" />
      </div>

      <div className="mx-auto max-w-5xl px-6">
        <p
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted backdrop-blur"
          data-reveal
        >
          <span className="relative flex h-2 w-2">
            <span className="pulse-ring absolute inline-flex h-full w-full rounded-full bg-accent" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          Open to internships and remote roles
        </p>
        <p className="mb-4 font-mono text-sm text-accent" data-reveal>
          Hi, I&apos;m
        </p>
        <h1
          className="text-gradient text-5xl font-semibold tracking-tight sm:text-7xl"
          data-reveal
        >
          {site.name}
        </h1>
        <p className="mt-4 text-xl text-muted sm:text-2xl" data-reveal>
          {site.role}
        </p>
        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted" data-reveal>
          {site.tagline}
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4" data-reveal>
          <a
            href="#projects"
            className="group rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-transform duration-300 hover:-translate-y-0.5"
          >
            View my work{" "}
            <span className="inline-block transition-transform duration-300 group-hover:translate-y-0.5">
              ↓
            </span>
          </a>
          <a
            href="#contact"
            className="rounded-full border border-border px-6 py-3 text-sm font-medium transition-all duration-300 hover:-translate-y-0.5 hover:border-accent hover:text-accent"
          >
            Get in touch
          </a>
          {site.resumeUrl && (
            <a
              href={site.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-border px-6 py-3 text-sm font-medium transition-all duration-300 hover:-translate-y-0.5 hover:border-accent hover:text-accent"
            >
              Resume
            </a>
          )}
        </div>

        <ul className="mt-12 flex gap-6 text-sm text-muted" data-reveal>
          {socials.map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="link-arrow transition-colors hover:text-foreground"
              >
                {s.label} <span>↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
