import type { Metadata, Viewport } from "next";
import "@fontsource-variable/big-shoulders-display";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import { site } from "@/data/site";
import "./globals.css";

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
};

export const viewport: Viewport = {
  themeColor: "#140a26",
};

// Runs before first paint.
// 1. Always open at the top: stop the browser restoring the old scroll
//    position on reload, and drop any #section left in the URL by nav clicks.
// 2. Turn motion on unless the visitor prefers reduced motion. If the animation
//    code has not started within 4s (script error, slow network), motion is
//    switched off again so content is never left hidden.
const motionScript = `try{if("scrollRestoration" in history){history.scrollRestoration="manual"}if(location.hash){history.replaceState(null,"",location.pathname+location.search)}}catch(e){}try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches){var d=document.documentElement;d.dataset.motion="on";setTimeout(function(){if(!window.__motionReady){delete d.dataset.motion}},4000)}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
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
