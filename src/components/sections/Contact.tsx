import { site, socials } from "@/data/site";
import Magnetic from "@/components/motion/Magnetic";
import BrushTrail from "@/components/contact/BrushTrail";
import CopyEmail from "@/components/contact/CopyEmail";
import Enso from "@/components/motion/Enso";
import Seal from "@/components/Seal";
import LocalTime from "@/components/LocalTime";

// The page ends at night: ink-black paper, and an ensō brushed around the email.
// The cursor paints fading strokes on the dark paper, the ensō turns its gap
// toward the cursor, and clicking the email copies it with a seal stamp.
export default function Contact() {
  return (
    <section id="contact" data-clip="drop" className="relative isolate scroll-mt-16 overflow-hidden bg-night text-paper">
      <BrushTrail className="pointer-events-none absolute inset-0 h-full w-full" />
      <div className="relative mx-auto max-w-[1400px] px-6 pt-24 pb-10 md:px-10 md:pt-36">
        <div className="grid gap-y-10 md:grid-cols-12">
          <h2 className="text-[0.95rem] text-night-wash md:col-span-3">Contact</h2>
          <p data-clip="up" className="font-display max-w-[20ch] text-[clamp(2rem,4.4vw,3.9rem)] leading-[1.2] font-semibold md:col-span-9">
            {site.availability} Email is the fastest way to reach me.
          </p>
        </div>

        <div className="enso-area relative mt-16 flex min-h-[min(118vw,840px)] items-center justify-center md:mt-24">
          <Enso className="enso absolute top-1/2 left-1/2 w-[min(118vw,840px)] -translate-x-1/2 -translate-y-1/2 text-paper" />
          <div className="relative flex flex-col items-center text-center">
            <Magnetic strength={0.15}>
              <CopyEmail email={site.email} />
            </Magnetic>
            {site.resumeUrl && (
              <a
                href={site.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="draw-line mt-6 inline-block pb-0.5 text-night-wash"
              >
                Download my resume
              </a>
            )}
          </div>
          <Seal className="contact-seal absolute right-[8%] bottom-[6%] w-14 md:right-[calc(50%-min(46vw,310px))] md:w-20" />
        </div>

        <footer className="mt-20 grid gap-6 border-t border-white/15 pt-8 text-[0.95rem] text-night-wash md:mt-28 md:grid-cols-12">
          <ul className="flex gap-6 md:col-span-6">
            {socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="draw-line pb-0.5 text-paper">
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
