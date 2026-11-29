// Single source of truth for all portfolio content.
// Edit this file to update the site — components only render what is here.

export const site = {
  name: "Utkarsh Anand",
  shortName: "Utkarsh",
  role: "Full-stack engineer and open source contributor",
  location: "Indore, India",
  tagline:
    "Computer science student shipping code to CNCF and Sugar Labs open source projects. I work in TypeScript, React and Node.",
  email: "utkarsha137@gmail.com",
  domain: "utarx.in",
  timezone: "Asia/Kolkata",
  availability: "Open to internships and remote roles.",
  resumeUrl: "", // TODO: add a link to your resume PDF, then a Resume link appears in Contact.
};

// Large statement in About. Each word inks in as you scroll.
export const aboutStatement =
  "I learn by shipping in public codebases. I contribute to Meshery under the CNCF and to Sugar Labs Music Blocks, where my work covers bug fixes, test coverage and CI checks such as DCO sign-off.";

export const facts = [
  { label: "Studying", value: "B.Tech Computer Science, LNCT Bhopal, graduating May 2028" },
  { label: "Based in", value: "Indore, India (IST, UTC+5:30)" },
  { label: "Looking for", value: "Remote full-stack and AI engineering roles" },
  // TODO(Utkarsh): confirm this is accurate before publishing.
  { label: "Exploring", value: "AI tooling, starting with Sugar Labs' AI reflection engine" },
];

export const socials = [
  { label: "GitHub", href: "https://github.com/UtkarshAnandd" },
  { label: "X", href: "https://x.com/anand369903" },
  { label: "Instagram", href: "https://instagram.com/anand369903" },
  // TODO: add LinkedIn, e.g. { label: "LinkedIn", href: "https://linkedin.com/in/..." },
];

export const navLinks = [
  { label: "About", href: "#about" },
  { label: "Open source", href: "#open-source" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

export const skills: { group: string; items: string[] }[] = [
  {
    group: "Languages",
    items: ["TypeScript", "JavaScript", "Python (learning)", "Go (learning)"],
  },
  { group: "Frontend", items: ["React", "Next.js", "Tailwind CSS"] },
  { group: "Backend & Data", items: ["Node.js", "PostgreSQL"] },
  {
    group: "Testing & Tooling",
    items: ["Playwright", "Jest", "GitHub Actions", "Git"],
  },
];

export type Contribution = {
  org: string;
  repo: string;
  title: string;
  number: number;
  status: "Merged" | "Open";
  href: string;
  /** One line on why it mattered, for readers outside the project. */
  impact: string;
};

export const contributions: Contribution[] = [
  {
    org: "Sugar Labs",
    repo: "sugarlabs/musicblocks",
    title: "CI: DCO sign-off check workflow",
    number: 8092,
    status: "Merged",
    href: "https://github.com/sugarlabs/musicblocks/pull/8092",
    impact:
      "Every commit to Music Blocks must now be signed off; maintainers enabled the check after this merged.",
  },
  {
    org: "Sugar Labs",
    repo: "sugarlabs/musicblocks",
    title: "CI: replace hard-coded coverage thresholds with a base-branch delta check",
    number: 8153,
    status: "Merged",
    href: "https://github.com/sugarlabs/musicblocks/pull/8153",
    impact:
      "CI now fails a pull request only when it lowers test coverage against the base branch, instead of against fixed numbers.",
  },
  {
    org: "Sugar Labs",
    repo: "sugarlabs/musicblocks",
    title: "Test coverage for turtle-painter.js",
    number: 8123,
    status: "Merged",
    href: "https://github.com/sugarlabs/musicblocks/pull/8123",
    impact:
      "Added unit tests for the module that draws the turtle's graphics.",
  },
  {
    org: "Sugar Labs",
    repo: "sugarlabs/musicblocks",
    title: "Auto-follow OS theme changes via matchMedia listener",
    number: 7480,
    status: "Merged",
    href: "https://github.com/sugarlabs/musicblocks/pull/7480",
    impact:
      "Music Blocks now switches light and dark themes when the operating system does, with a Firefox fallback and 11 Jest tests.",
  },
  {
    org: "Sugar Labs",
    repo: "sugarlabs/musicblocks",
    title: "Docs: add REVIEW_GUIDELINES.md",
    number: 7506,
    status: "Merged",
    href: "https://github.com/sugarlabs/musicblocks/pull/7506",
    impact:
      "Turned a community discussion (#6925) into the project's written review guidelines.",
  },
  {
    org: "Meshery (CNCF)",
    repo: "meshery/meshery",
    title: "Migrate Playwright E2E tests from JavaScript to TypeScript",
    number: 19454,
    status: "Merged",
    href: "https://github.com/meshery/meshery/pull/19454",
    impact:
      "Moved six end-to-end test files to TypeScript; my first Meshery contribution.",
  },
  {
    org: "Layer5",
    repo: "layer5io/sistent",
    title: "ChevronRight icon component (icon consolidation)",
    number: 1428,
    status: "Merged",
    href: "https://github.com/layer5io/sistent/pull/1428",
    impact:
      "Added a shared icon component while consolidating icons in Sistent, Layer5's design system.",
  },
];

export type Project = {
  name: string;
  description: string;
  tech: string[];
  status: "In progress" | "Shipped";
  href?: string; // repo or live link; leave empty until it exists
};

export const projects: Project[] = [
  {
    name: "EnvSync Guard",
    description:
      "A CLI and VS Code extension that detects drift between local .env files and remote platforms such as Vercel, GitHub Secrets, Cloudflare and Railway. It never stores secrets itself.",
    tech: ["TypeScript", "Node.js", "VS Code API"],
    status: "In progress",
  },
  {
    name: "PocketDesk",
    description:
      "A free personal tool to control my MacBook from my phone, so I can keep working away from the laptop. I am building it in public on X.",
    tech: ["TypeScript"],
    status: "In progress",
  },
  {
    name: "Portfolio",
    description: "This site, built with Next.js 16, React 19 and Tailwind CSS v4.",
    tech: ["Next.js", "React", "Tailwind CSS"],
    status: "Shipped",
    href: "https://github.com/UtkarshAnandd/Portfolio",
  },
];
