import { ImageResponse } from "next/og";

// Home-screen icon: the seal on rice paper
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const GLYPH = "M30.4-1.3L30.4-1.3Q24.5-1.3 19.5-4.2Q14.5-7 10.1-13.1Q5.7-19.1 1.8-28.7L1.8-28.7L7.7-31.1Q9.4-27.4 11.4-24.2Q13.3-20.9 15.7-18.4Q18-16 20.7-14.7Q23.4-13.3 26.7-13.3L26.7-13.3Q31-13.3 33.3-15.6Q35.6-17.8 35.6-21Q35.6-24.2 34.2-26.8L34.2-26.8Q33.6-27.9 32.7-28.9L32.7-28.9Q28.7-27.2 23.4-26L23.4-26L18-36.7Q25.8-38.4 30.0-41Q34.1-43.6 34.1-47.2L34.1-47.2Q34.1-49.4 33.1-51.1L33.1-51.1Q32.6-51.8 32.1-52.4L32.1-52.4L-0.5-52.4L-6-61.1L-6-62.5L51.4-62.5L56.9-53.7L56.9-52.4L39.8-52.4Q41-50.9 41.9-49.2L41.9-49.2Q43.5-46 43.5-42L43.5-42Q43.5-36.4 38.3-32.3L38.3-32.3Q38.1-32.1 37.9-31.9L37.9-31.9Q41.2-29 43.3-25.6L43.3-25.6Q46.3-20.7 46.3-15.5L46.3-15.5Q46.3-8.9 41.8-5.1Q37.2-1.3 30.4-1.3Z";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#e7e6e2" }}>
        <svg width="132" height="132" viewBox="0 0 100 100">
          <rect x="4" y="4" width="92" height="92" rx="10" fill="#c8211b" />
          <path d={GLYPH} transform="translate(24.10 82.46) scale(1.0175)" fill="#e7e6e2" />
        </svg>
      </div>
    ),
    size,
  );
}
