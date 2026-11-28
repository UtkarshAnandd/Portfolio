// A procedurally generated city skyline silhouette with a few lit windows.
// Seeded, so it renders identically on the server and the client.

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Building = { x: number; w: number; h: number; antenna: boolean; windows: { x: number; y: number }[] };

function buildRow(seed: number, minH: number, maxH: number, peakAt: number): Building[] {
  const rand = mulberry32(seed);
  const out: Building[] = [];
  let x = -10;
  while (x < 1450) {
    const w = 22 + rand() * 46;
    // Taller towers cluster around `peakAt` (0–1440), like a downtown
    const near = 1 - Math.min(1, Math.abs(x - peakAt) / 520);
    const h = minH + (maxH - minH) * (0.25 + 0.75 * rand()) * (0.35 + 0.65 * near);
    const windows: { x: number; y: number }[] = [];
    for (let wy = 220 - h + 10; wy < 210; wy += 11) {
      for (let wx = x + 5; wx < x + w - 6; wx += 8) {
        if (rand() < 0.11) windows.push({ x: wx, y: wy });
      }
    }
    out.push({ x, w, h, antenna: h > maxH * 0.7 && rand() < 0.5, windows });
    x += w + (rand() < 0.3 ? 2 + rand() * 6 : 0);
  }
  return out;
}

const back = buildRow(7, 30, 120, 420);
const front = buildRow(23, 18, 190, 980);

export default function Skyline({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 220"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      aria-hidden
    >
      <g fill="#3b1763">
        {back.map((b, i) => (
          <rect key={i} x={b.x} y={220 - b.h} width={b.w} height={b.h} />
        ))}
      </g>
      <g fill="#220c3e">
        {front.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={220 - b.h} width={b.w} height={b.h} />
            {b.antenna && (
              <>
                <rect x={b.x + b.w / 2 - 1} y={220 - b.h - 26} width={2} height={26} />
                <circle cx={b.x + b.w / 2} cy={220 - b.h - 27} r={2.6} fill="#ff2e88" className="blink" />
              </>
            )}
          </g>
        ))}
      </g>
      <g>
        {front.flatMap((b, i) =>
          b.windows.map((w, j) => (
            <rect
              key={`${i}-${j}`}
              x={w.x}
              y={w.y}
              width={3}
              height={4}
              fill={(i + j) % 3 === 0 ? "#2de2e6" : "#ffc857"}
              opacity={0.75}
            />
          )),
        )}
      </g>
    </svg>
  );
}
