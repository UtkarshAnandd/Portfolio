import { site, socials } from "@/data/site";
import WeightText from "@/components/motion/WeightText";
import Magnetic from "@/components/motion/Magnetic";
import LocalTime from "@/components/LocalTime";

export default function Contact() {
  return (
    <section id="contact" className="scroll-mt-16 bg-ink text-paper">
      <div className="mx-auto max-w-[1400px] px-6 pt-24 pb-10 md:px-10 md:pt-40">
        <div className="grid gap-y-10 md:grid-cols-12">
          <h2 className="text-[0.95rem] text-night-muted md:col-span-3">Contact</h2>
          <div className="md:col-span-9">
            <p className="font-display max-w-[18ch] text-[clamp(2.25rem,5vw,4.5rem)] leading-[1.02] tracking-[-0.03em] [font-variation-settings:'wght'_520,'wdth'_85]">
              {site.availability} Email is the fastest way to reach me.
            </p>
          </div>
        </div>

        <div className="mt-20 md:mt-32">
          <Magnetic strength={0.15}>
            <a
              href={`mailto:${site.email}`}
              className="font-display block text-[clamp(1.6rem,9.2vw,9rem)] leading-none tracking-[-0.035em] break-all"
            >
              <WeightText text={site.email} rest={{ w: 380, s: 82 }} peak={{ w: 760, s: 100 }} radius={220} />
            </a>
          </Magnetic>
          {site.resumeUrl && (
            <a
              href={site.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="draw-line mt-10 inline-block pb-0.5"
            >
              Download my resume
            </a>
          )}
        </div>

        <footer className="mt-28 grid gap-6 border-t border-white/15 pt-8 text-[0.95rem] text-night-muted md:mt-40 md:grid-cols-12">
          <ul className="flex gap-6 md:col-span-6">
            {socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="draw-line pb-0.5 text-paper"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="md:col-span-3">
            Indore, <LocalTime /> IST
          </p>
          <p className="md:col-span-3 md:text-right">
            © {new Date().getFullYear()} {site.name}
          </p>
        </footer>
      </div>
    </section>
  );
}
