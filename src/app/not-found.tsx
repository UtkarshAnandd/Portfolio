import Link from "next/link";
import Seal from "@/components/Seal";
import InkRidge from "@/components/InkRidge";
import ThemeRope from "@/components/ThemeRope";

// 404: the page has washed away; a single ridge and a way home.
export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-[100svh] flex-col justify-center overflow-hidden px-6 md:px-16">
      <ThemeRope />
      <Seal className="w-14 md:w-16" />
      <h1 className="font-display mt-10 max-w-[14ch] text-[clamp(2.5rem,7vw,5.5rem)] leading-[1.05] font-extrabold">
        This page has washed away.
      </h1>
      <p className="mt-6 max-w-[42ch] text-lg text-wash">The link may be old, or the address may have a typo.</p>
      <Link href="/" className="draw-line mt-10 self-start pb-0.5 text-lg">
        Back to the front page
      </Link>
      <InkRidge className="pointer-events-none absolute bottom-0 left-0 -z-10 h-[28vh] w-full" seed={8} peaks={7} tone={0.5} />
    </main>
  );
}
