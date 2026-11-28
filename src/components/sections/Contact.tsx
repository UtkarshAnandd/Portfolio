import { site, socials } from "@/data/site";
import WeightText from "@/components/motion/WeightText";
import Magnetic from "@/components/motion/Magnetic";
import LocalTime from "@/components/LocalTime";
import Palm from "@/components/hero/Palm";

export default function Contact() {
  return (
    <section id="contact" className="relative isolate scroll-mt-16 overflow-hidden text-night">
      {/* Sunset band */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{ background: "linear-gradient(180deg, #7b2ff7 0%, #ff2e88 38%, #ff8a3d 72%, #ffc857 100%)" }}
      />
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-[-8vw] -z-10 hidden h-[85%] opacity-90 md:block">
        <Palm className="h-full w-auto" flip />
      </div>

      <div className="mx-auto max-w-[1400px] px-6 pt-24 pb-10 md:px-10 md:pt-40">
        <div className="grid gap-y-10 md:grid-cols-12">
          <h2 className="text-[0.95rem] text-cream md:col-span-3">Contact</h2>
          <div className="md:col-span-9">
            <p className="font-display max-w-[20ch] text-[clamp(2.5rem,5.6vw,5rem)] leading-[1] text-cream [font-variation-settings:'wght'_750]">
              {site.availability} Email is the fastest way to reach me.
            </p>
          </div>
        </div>

        <div className="mt-20 md:mt-32 md:pl-[25%]">
          <Magnetic strength={0.15}>
            <a
              href={`mailto:${site.email}`}
              className="font-display block text-[clamp(1.75rem,8vw,8rem)] leading-none break-all transition-colors duration-500 hover:text-cream"
            >
              <WeightText text={site.email} rest={500} peak={900} radius={220} />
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

        <footer className="mt-28 grid gap-6 border-t border-night/25 pt-8 text-[0.95rem] md:mt-40 md:grid-cols-12 md:pl-[25%]">
          <ul className="flex gap-6 md:col-span-6">
            {socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="draw-line pb-0.5 font-medium">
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
