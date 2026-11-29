// Light (rice paper) and dark (night paper) themes.
// The theme lives on <html data-theme>, set before paint by the head script in layout.tsx.

export type Theme = "light" | "dark";

export const THEME_COLOR: Record<Theme, string> = { light: "#e7e6e2", dark: "#191817" };

// Colours for the WebGL painting, as 0-255 sRGB triples.
// paper: sky and paper; ink: the wash in the ridges; line: graph-paper and lens rim.
export const SHADER_PALETTE: Record<Theme, { paper: number[]; ink: number[]; line: number[] }> = {
  light: { paper: [0xe7, 0xe6, 0xe2], ink: [0x16, 0x15, 0x14], line: [0x16, 0x15, 0x14] },
  dark: { paper: [0x19, 0x18, 0x17], ink: [0x02, 0x02, 0x02], line: [0xe6, 0xe3, 0xdc] },
};

export const getTheme = (): Theme =>
  typeof document !== "undefined" && document.documentElement.dataset.theme === "dark" ? "dark" : "light";

declare global {
  interface WindowEventMap {
    "theme:change": CustomEvent<Theme>;
  }
}

export function setTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {}
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
  window.dispatchEvent(new CustomEvent("theme:change", { detail: theme }));
}

// Switch themes with an ink-spread reveal from (x, y) where the browser supports
// view transitions and motion is allowed; otherwise switch instantly.
export function toggleTheme(x: number, y: number) {
  const next: Theme = getTheme() === "dark" ? "light" : "dark";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("startViewTransition" in document)) {
    setTheme(next);
    return next;
  }
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const t = document.startViewTransition(() => setTheme(next));
  t.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 750, easing: "cubic-bezier(0.7, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    })
    .catch(() => {});
  return next;
}
