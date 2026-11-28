// Palm tree silhouette, generated from a few parameters: a tapered, curving
// trunk and serrated fronds that arch up and droop. Deterministic output.

type Pt = [number, number];

const quad = (p0: Pt, p1: Pt, p2: Pt, t: number): Pt => [
  (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t ** 2 * p2[0],
  (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t ** 2 * p2[1],
];
const quadTangent = (p0: Pt, p1: Pt, p2: Pt, t: number): Pt => [
  2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]),
  2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]),
];
const fmt = (p: Pt) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

function frond(c: Pt, angleDeg: number, len: number, droop: number, width: number) {
  const a = (angleDeg * Math.PI) / 180;
  const dir: Pt = [Math.cos(a), Math.sin(a)];
  const p0 = c;
  const p1: Pt = [c[0] + dir[0] * len * 0.55, c[1] + dir[1] * len * 0.55 - len * 0.22];
  const p2: Pt = [c[0] + dir[0] * len, c[1] + dir[1] * len + droop * len];
  const upper: Pt[] = [];
  const lower: Pt[] = [];
  const steps = 34;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = quad(p0, p1, p2, t);
    const tg = quadTangent(p0, p1, p2, t);
    const l = Math.hypot(tg[0], tg[1]) || 1;
    const n: Pt = [-tg[1] / l, tg[0] / l];
    const jag = i % 2 === 0 ? 1 : 0.74; // softly serrated leaflets
    const w = width * Math.pow(Math.sin(Math.PI * Math.min(t * 1.15, 1)), 0.7) * jag;
    upper.push([p[0] + n[0] * w, p[1] + n[1] * w]);
    lower.push([p[0] - n[0] * w * 0.8, p[1] - n[1] * w * 0.8]);
  }
  return `M${fmt(p0)} L${upper.map(fmt).join(" L")} L${lower.reverse().map(fmt).join(" L")} Z`;
}

function trunk(base: Pt, crown: Pt, bend: number) {
  const ctrl: Pt = [(base[0] + crown[0]) / 2 + bend, (base[1] + crown[1]) / 2];
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i <= 30; i++) {
    const t = i / 30;
    const p = quad(base, ctrl, crown, t);
    const w = 15 - 8 * t + (i % 3 === 0 ? 1.6 : 0); // taper + ring texture
    left.push([p[0] - w, p[1]]);
    right.push([p[0] + w, p[1]]);
  }
  return `M${left.map(fmt).join(" L")} L${right.reverse().map(fmt).join(" L")} Z`;
}

const CROWN: Pt = [250, 150];
const PALM_PATHS = [
  trunk([190, 760], CROWN, 70),
  ...(
    [
      [-172, 200, 0.55, 30],
      [-146, 180, 0.35, 28],
      [-118, 150, 0.15, 24],
      [-80, 140, 0.1, 22],
      [-44, 175, 0.3, 26],
      [-14, 205, 0.5, 30],
      [16, 185, 0.75, 28],
      [160, 175, 0.8, 27],
    ] as const
  ).map(([a, l, d, w]) => frond(CROWN, a, l, d, w)),
];

export default function Palm({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 460 760" className={className} aria-hidden preserveAspectRatio="xMidYMax meet">
      <g fill="#0c0518" transform={flip ? "translate(460 0) scale(-1 1)" : undefined}>
        {PALM_PATHS.map((d, i) => (
          <path key={i} d={d} />
        ))}
        <circle cx={CROWN[0] - 6} cy={CROWN[1] + 10} r={9} />
        <circle cx={CROWN[0] + 8} cy={CROWN[1] + 12} r={8} />
      </g>
    </svg>
  );
}
