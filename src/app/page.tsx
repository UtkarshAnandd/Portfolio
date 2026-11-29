import Navbar from "@/components/Navbar";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import OpenSource from "@/components/sections/OpenSource";
import Projects from "@/components/sections/Projects";
import Contact from "@/components/sections/Contact";
import SmoothScroll from "@/components/motion/SmoothScroll";
import Cursor from "@/components/motion/Cursor";
import ThemeRope from "@/components/ThemeRope";
import ClipReveals from "@/components/motion/ClipReveals";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Cursor />
      <ThemeRope />
      <Navbar />
      <main>
        <Hero />
        <About />
        <OpenSource />
        <Projects />
        <Contact />
      </main>
      <ClipReveals />
    </>
  );
}
