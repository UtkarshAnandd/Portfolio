import { site } from "@/data/site";
import NavLinks from "@/components/NavLinks";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/70 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        <a href="#top" className="group font-mono text-sm font-semibold">
          {site.shortName}
          <span className="inline-block text-accent transition-transform duration-300 group-hover:scale-150">
            .
          </span>
        </a>
        <NavLinks />
        <a
          href="#contact"
          className="rounded-full border border-border px-4 py-1.5 text-sm transition-colors hover:border-accent hover:text-accent sm:hidden"
        >
          Contact
        </a>
      </nav>
    </header>
  );
}
