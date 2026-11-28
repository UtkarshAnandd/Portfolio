import { contributions } from "@/data/site";

export default function OpenSource() {
  const merged = contributions.filter((c) => c.status === "Merged");
  const orgs = Array.from(new Set(merged.map((c) => c.org.replace(/ \(.*\)/, ""))));
  const orgList = `${orgs.slice(0, -1).join(", ")} and ${orgs.at(-1)}`;

  return (
    <section id="open-source" className="scroll-mt-16 border-t border-rule">
      <div className="mx-auto grid max-w-[1400px] gap-y-10 px-6 py-24 md:grid-cols-12 md:px-10 md:py-40">
        <h2 className="text-[0.95rem] text-graphite md:col-span-3">Open source</h2>

        <div className="md:col-span-9">
          <p className="font-display max-w-[24ch] text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.1] tracking-[-0.02em] [font-variation-settings:'wght'_520,'wdth'_88]">
            {merged.length} merged pull requests to {orgList}.
          </p>

          <ul className="mt-14 border-t border-rule">
            {merged.map((c) => (
              <li key={c.href} className="border-b border-rule">
                <a
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ink-row grid gap-1 px-1 py-6 md:grid-cols-12 md:items-baseline md:gap-6 md:px-4"
                >
                  <span className="font-display text-[clamp(1.25rem,2vw,1.6rem)] leading-snug [font-variation-settings:'wght'_560,'wdth'_90] md:col-span-8">
                    {c.title}
                  </span>
                  <span className="ink-row-muted text-[0.95rem] text-graphite transition-colors md:col-span-4 md:text-right">
                    {c.repo} #{c.number}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <a
            href="https://github.com/UtkarshAnandd"
            target="_blank"
            rel="noopener noreferrer"
            className="draw-line mt-8 inline-block pb-0.5"
          >
            See all my work on GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
