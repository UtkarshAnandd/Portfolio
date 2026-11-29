// A long, procedurally generated ink-wash ridge for the projects handscroll.
// Seeded, so the server and client render the same shape.

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ridgePath(seed: number, width: number, height: number, peaks: number) {
  const rand = mulberry32(seed);
  // 1D value noise on a lattice, smoothly interpolated, summed over octaves
  const lattice = Array.from({ length: 512 }, () => rand());
  const vnoise = (x: number) => {
    const i = Math.floor(x);
    const f = x - i;
    const u = f * f * (3 - 2 * f);
    return lattice[i & 511] * (1 - u) + lattice[(i + 1) & 511] * u;
  };
  const height01 = (x: number) => {
    let v = 0;
    let a = 0.55;
    let f = peaks / width;
    for (let o = 0; o < 5; o++) {
      const n = vnoise(x * f + o * 17);
      v += a * (o === 0 ? n : 1 - Math.abs(n * 2 - 1)); // broad shape + craggy detail
      a *= 0.48;
      f *= 2.2;
    }
    return v;
  };
  const steps = 600;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * width;
    const y = height * (0.95 - height01(x) * 0.9);
    pts.push(`${x.toFixed(1)} ${Math.max(2, y).toFixed(1)}`);
  }
  return `M0 ${height} L${pts.join(" L")} L${width} ${height} Z`;
}

export default function InkRidge({
  className,
  seed = 11,
  peaks = 9,
  tone = 0.85,
}: {
  className?: string;
  seed?: number;
  peaks?: number;
  tone?: number;
}) {
  const id = `ridge-${seed}`;
  return (
    <svg viewBox="0 0 3000 260" preserveAspectRatio="none" className={className} aria-hidden>
      <defs>
        {/* Dark along the ridge line, dissolving into mist below */}
        <linearGradient id={`${id}-wash`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.1" stopColor="var(--ridge)" stopOpacity={tone} />
          <stop offset="0.55" stopColor="var(--ridge)" stopOpacity={tone * 0.3} />
          <stop offset="1" stopColor="var(--ridge)" stopOpacity={0} />
        </linearGradient>
        <filter id={`${id}-brush`} x="0" y="-10%" width="100%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03 0.05" numOctaves="2" seed={seed} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="4" />
        </filter>
      </defs>
      <path d={ridgePath(seed, 3000, 260, peaks)} fill={`url(#${id}-wash)`} filter={`url(#${id}-brush)`} />
    </svg>
  );
}
