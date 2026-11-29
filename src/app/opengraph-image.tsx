import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/data/site";

// Preview card shown when the site is shared on X, LinkedIn, WhatsApp, etc.
export const alt = `${site.name}: ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = (pkg: string, file: string) =>
  readFile(join(process.cwd(), "node_modules", pkg, "files", file));

const GLYPH = "M30.4-1.3L30.4-1.3Q24.5-1.3 19.5-4.2Q14.5-7 10.1-13.1Q5.7-19.1 1.8-28.7L1.8-28.7L7.7-31.1Q9.4-27.4 11.4-24.2Q13.3-20.9 15.7-18.4Q18-16 20.7-14.7Q23.4-13.3 26.7-13.3L26.7-13.3Q31-13.3 33.3-15.6Q35.6-17.8 35.6-21Q35.6-24.2 34.2-26.8L34.2-26.8Q33.6-27.9 32.7-28.9L32.7-28.9Q28.7-27.2 23.4-26L23.4-26L18-36.7Q25.8-38.4 30.0-41Q34.1-43.6 34.1-47.2L34.1-47.2Q34.1-49.4 33.1-51.1L33.1-51.1Q32.6-51.8 32.1-52.4L32.1-52.4L-0.5-52.4L-6-61.1L-6-62.5L51.4-62.5L56.9-53.7L56.9-52.4L39.8-52.4Q41-50.9 41.9-49.2L41.9-49.2Q43.5-46 43.5-42L43.5-42Q43.5-36.4 38.3-32.3L38.3-32.3Q38.1-32.1 37.9-31.9L37.9-31.9Q41.2-29 43.3-25.6L43.3-25.6Q46.3-20.7 46.3-15.5L46.3-15.5Q46.3-8.9 41.8-5.1Q37.2-1.3 30.4-1.3Z";

// Simple layered ridges (the image renderer has no SVG filters)
const ridge = (y: number, amp: number, seed: number) => {
  let d = `M0 630 L0 ${y}`;
  for (let x = 0; x <= 1200; x += 20) {
    // Rises toward the right, leaving the text on clear paper
    const rise = 0.08 + 0.92 * Math.pow(x / 1200, 1.6);
    const h = (Math.abs(Math.sin(x / 170 + seed)) * amp + Math.abs(Math.sin(x / 61 + seed * 2)) * amp * 0.35) * rise;
    d += ` L${x} ${(y - h).toFixed(1)}`;
  }
  return `${d} L1200 630 Z`;
};

export default async function OpengraphImage() {
  const [display, body] = await Promise.all([
    font("@fontsource/shippori-mincho", "shippori-mincho-latin-800-normal.woff"),
    font("@fontsource/ibm-plex-sans", "ibm-plex-sans-latin-400-normal.woff"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#e7e6e2",
          color: "#161514",
          fontFamily: "Plex",
        }}
      >
        <div style={{ position: "absolute", right: 150, top: 120, width: 170, height: 170, borderRadius: 9999, background: "#c8211b", opacity: 0.9 }} />
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={ridge(560, 230, 1.3)} fill="#161514" fillOpacity="0.2" />
          <path d={ridge(600, 170, 4.1)} fill="#161514" fillOpacity="0.42" />
          <path d={ridge(640, 90, 2.2)} fill="#161514" fillOpacity="0.8" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", padding: "70px 80px", position: "relative" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 28 }}>
            <div style={{ display: "flex", flexDirection: "column", fontFamily: "Mincho", fontSize: 128, lineHeight: 0.95, letterSpacing: -3 }}>
              <span>Utkarsh</span>
              <span>Anand</span>
            </div>
            <svg width="110" height="110" viewBox="0 0 100 100" style={{ marginTop: 18, transform: "rotate(-4deg)" }}>
              <rect x="4" y="4" width="92" height="92" rx="7" fill="#c8211b" />
              <path d={GLYPH} transform="translate(24.10 82.46) scale(1.0175)" fill="#e7e6e2" />
            </svg>
          </div>
          <div style={{ display: "flex", marginTop: 34, fontSize: 31, maxWidth: 720, lineHeight: 1.4 }}>{site.tagline}</div>
          <div style={{ display: "flex", marginTop: 26, fontSize: 24, color: "#5e5c58" }}>{site.domain}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Mincho", data: display, weight: 800, style: "normal" },
        { name: "Plex", data: body, weight: 400, style: "normal" },
      ],
    },
  );
}
