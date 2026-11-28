import { aboutStatement, facts, skills } from "@/data/site";
import ScrubText from "@/components/motion/ScrubText";

export default function About() {
  return (
    <section id="about" className="scroll-mt-16 border-t border-rule">
      <div className="mx-auto grid max-w-[1400px] gap-y-10 px-6 py-24 md:grid-cols-12 md:px-10 md:py-40">
        <h2 className="text-[0.95rem] text-graphite md:col-span-3">About</h2>

        <div className="md:col-span-9">
          <ScrubText
            text={aboutStatement}
            className="font-display max-w-[26ch] text-[clamp(2rem,4.4vw,4rem)] leading-[1.08] tracking-[-0.025em] [font-variation-settings:'wght'_520,'wdth'_88]"
          />

          <dl className="mt-20 grid gap-8 border-t border-rule pt-8 sm:grid-cols-3">
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="text-[0.95rem] text-graphite">{f.label}</dt>
                <dd className="mt-2 max-w-[28ch]">{f.value}</dd>
              </div>
            ))}
          </dl>

          <dl className="mt-12 grid gap-8 border-t border-rule pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {skills.map((g) => (
              <div key={g.group}>
                <dt className="text-[0.95rem] text-graphite">{g.group}</dt>
                <dd className="mt-2">
                  <ul>
                    {g.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
