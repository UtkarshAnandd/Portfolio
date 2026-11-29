import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/data/site";
import "./globals.css";

// Self-hosted through next/font: preloaded, with a size-matched fallback so
// the page doesn't jump when the web fonts arrive.
const mincho = localFont({
  src: [
    { path: "../../node_modules/@fontsource/shippori-mincho/files/shippori-mincho-latin-600-normal.woff2", weight: "600" },
    { path: "../../node_modules/@fontsource/shippori-mincho/files/shippori-mincho-latin-800-normal.woff2", weight: "800" },
  ],
  variable: "--font-mincho",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const body = localFont({
  src: [
    { path: "../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2", weight: "400" },
    { path: "../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-500-normal.woff2", weight: "500" },
  ],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(`https://${site.domain}`),
  title: `${site.name} — ${site.role}`,
  description: site.tagline,
  openGraph: {
    title: site.name,
    description: site.tagline,
    url: `https://${site.domain}`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.tagline,
  },
};

export const viewport: Viewport = {
  themeColor: "#e7e6e2",
};

// Runs before first paint.
// 1. Always open at the top: stop the browser restoring the old scroll
//    position on reload, and drop any #section left in the URL by nav clicks.
// 2. Safari (and every iOS browser, which all use WebKit) can't blend HTML text
//    over a WebGL canvas, so the hero's colour-flip text falls back to plain ink.
// 3. Turn motion on unless the visitor prefers reduced motion. If the animation
//    code has not started within 4s (script error, slow network), motion is
//    switched off again so content is never left hidden.
const motionScript = `try{if("scrollRestoration" in history){history.scrollRestoration="manual"}if(location.hash){history.replaceState(null,"",location.pathname+location.search)}}catch(e){}try{var u=navigator.userAgent;if(/iPhone|iPad|iPod/.test(u)||(/AppleWebKit/.test(u)&&!/Chrome|Chromium|Edg|OPR/.test(u))){document.documentElement.dataset.blend="off"}}catch(e){}try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches){var d=document.documentElement;d.dataset.motion="on";setTimeout(function(){if(!window.__motionReady){delete d.dataset.motion}},4000)}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${mincho.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
      </head>
      <body className="min-h-screen">
        {children}
        <div aria-hidden className="grain" />
      </body>
    </html>
  );
}
