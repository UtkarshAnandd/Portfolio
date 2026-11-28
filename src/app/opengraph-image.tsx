import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/data/site";

const font = (pkg: string, file: string) =>
  readFile(join(process.cwd(), "node_modules", pkg, "files", file));

// Preview card shown when the site is shared on X, LinkedIn, WhatsApp, etc.
export const alt = `${site.name}: ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const [display, body] = await Promise.all([
    font("@fontsource/big-shoulders-display", "big-shoulders-display-latin-900-normal.woff"),
    font("@fontsource/ibm-plex-sans", "ibm-plex-sans-latin-400-normal.woff"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          color: "#fff4ea",
          fontFamily: "Plex",
          background:
            "linear-gradient(180deg, #1d0f36 0%, #3a1670 30%, #7b2ff7 52%, #ff2e88 74%, #ff8a3d 90%, #ffc857 100%)",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: 80,
            top: 70,
            width: 260,
            height: 260,
            borderRadius: 9999,
            background: "linear-gradient(180deg, #ffe08a, #ffc857 30%, #ff8a3d 70%, #ff2e88)",
          }}
        />
        <div style={{ display: "flex", fontSize: 30, opacity: 0.85 }}>{site.domain}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontFamily: "Shoulders",
              fontSize: 158,
              fontWeight: 900,
              lineHeight: 0.86,
              letterSpacing: -1,
              textTransform: "uppercase",
              textShadow: "7px 7px 0 #ff2e88",
            }}
          >
            {site.name}
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 34, maxWidth: 900, lineHeight: 1.35 }}>
            {site.tagline}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Shoulders", data: display, weight: 900, style: "normal" },
        { name: "Plex", data: body, weight: 400, style: "normal" },
      ],
    },
  );
}
