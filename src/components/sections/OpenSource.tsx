import { contributions } from "@/data/site";
import Seal from "@/components/Seal";

export default function OpenSource() {
  const merged = contributions.filter((c) => c.status === "Merged");
  const orgs = Array.from(new Set(merged.map((c) => c.org.replace(/ \(.*\)/, ""))));
  const orgList = `${orgs.slice(0, -1).join(", ")} and ${orgs.at(-1)}`;

  return (
    <section id="open-source" className="scroll-mt-16 border-t border-mist">
      <div className="mx-auto grid max-w-[1400px] gap-y-10 px-6 py-24 md:grid-cols-12 md:px-10 md:py-40">
        <h2 className="text-[0.95rem] text-wash md:col-span-3">Open source</h2>

        <div className="md:col-span-9">
          <p data-clip="up" className="font-display max-w-[24ch] text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.25] font-semibold">
            {merged.length} merged pull requests to {orgList}.
          </p>

          <ul data-clip="rows" className="mt-14 border-t border-mist">
            {merged.map((c) => (
              <li key={c.href} className="border-b border-mist">
                <a
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ink-row grid gap-1 px-1 py-6 md:grid-cols-12 md:items-start md:gap-6 md:px-4"
                >
                  <span className="md:col-span-8">
                    <span className="font-display block text-[clamp(1.2rem,1.9vw,1.55rem)] leading-snug font-semibold">
                      {c.title}
                    </span>
                    <span className="ink-row-muted mt-1 block max-w-[60ch] text-base text-wash transition-colors">
                      {c.impact}
                    </span>
                  </span>
                  <span className="ink-row-muted flex items-center gap-3 text-[0.95rem] text-wash transition-colors md:col-span-4 md:justify-end">
                    {c.repo} #{c.number}
                    <Seal className="ink-row-seal hidden h-7 w-7 md:block" title="Merged" />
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
