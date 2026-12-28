/* Pictures for posts and news, drawn in the crowd's own dots: seats, lines and rooms filling up. Plain SVG, made on the server. */

type P = [number, number];
type Art = { dim?: P[]; lit?: P[]; hot?: P[] };
const W = 480, H = 300;

const grid = (x: number, y: number, cols: number, rows: number, gap = 13): P[] => Array.from({ length: cols * rows }, (_, i) => [x + (i % cols) * gap, y + Math.floor(i / cols) * gap]);
const disc = (cx: number, cy: number, n: number, gap: number): P[] => Array.from({ length: n }, (_, i) => { const r = gap * Math.sqrt(i + 0.5), a = i * 2.39996; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const split = (all: P[], hot: (p: P, i: number) => boolean, dim: (p: P, i: number) => boolean): Art => ({ hot: all.filter(hot), dim: all.filter((p, i) => !hot(p, i) && dim(p, i)), lit: all.filter((p, i) => !hot(p, i) && !dim(p, i)) });
const TWO = ["011110", "110011", "000011", "000110", "001100", "011000", "110000", "111111"];

const ART: Record<string, () => Art> = {
  // Six time slots, filling from the front; the next party in ember.
  room: () => [0, 1, 2, 3, 4, 5].reduce<Art>((a, k) => { const g = grid(46 + k * 68, 78, 4, 12, 13), n = [44, 40, 47, 26, 15, 6][k]; return { lit: [...a.lit!, ...g.slice(0, n)], hot: [...a.hot!, ...(k === 3 ? g.slice(n, n + 4) : [])], dim: [...a.dim!, ...g.slice(k === 3 ? n + 4 : n)] }; }, { lit: [], hot: [], dim: [] }),
  // Hours of a day as columns; the evening ones cost more.
  bands: () => { const h = [3, 4, 5, 5, 6, 8, 12, 15, 16, 14, 9]; return { lit: h.flatMap((n, x) => (x < 6 ? grid(52 + x * 36, 262 - (n - 1) * 13, 2, n) : [])), hot: h.flatMap((n, x) => (x >= 6 ? grid(52 + x * 36, 262 - (n - 1) * 13, 2, n) : [])), dim: h.flatMap((n, x) => grid(52 + x * 36, 262 - 16 * 13, 2, 17 - n)) }; },
  // A line of people that winds to one gate.
  queue: () => { const all: P[] = Array.from({ length: 120 }, (_, i) => { const t = i / 119, row = Math.min(3, Math.floor(t * 4)), f = t * 4 - row; return [row % 2 ? 60 + f * 320 : 380 - f * 320, 254 - row * 58 - (f > 0.94 ? (f - 0.94) * 900 : 0)]; }); return { lit: all.slice(0, 100), hot: all.slice(100), dim: grid(414, 40, 2, 18) }; },
  // Ten classes, six used.
  pack: () => [...Array(10)].reduce<Art>((a, _, k) => { const d = disc(70 + (k % 5) * 85, 98 + Math.floor(k / 5) * 105, 34, 5.6), key = k < 6 ? "dim" : k === 6 ? "hot" : "lit"; return { ...a, [key]: [...(a[key] ?? []), ...d] }; }, {}),
  // One room's guests crossing to another.
  move: () => ({ dim: grid(42, 92, 9, 10), lit: grid(334, 92, 9, 10), hot: Array.from({ length: 26 }, (_, i) => { const t = i / 25; return [160 + t * 162, 150 - Math.sin(t * Math.PI) * 74 + (i % 3) * 7]; }) }),
  // A third paid now.
  deposit: () => split(disc(240, 150, 420, 6.3), ([x, y]) => { const a = (Math.atan2(x - 240, 150 - y) + Math.PI * 2) % (Math.PI * 2); return a < Math.PI * 0.667; }, () => false),
  // A full house with a few empty seats.
  noshow: () => { const g = Array.from({ length: 11 }, (_, r) => Array.from({ length: 18 + r }, (_, i): P => { const n = 18 + r, a = (i / (n - 1) - 0.5) * 1.5; return [240 + Math.sin(a) * (150 + r * 13), -20 + Math.cos(a) * (150 + r * 15)]; })).flat(); return split(g, (_, i) => [21, 47, 48, 90, 118, 119, 163, 201, 236].includes(i), () => false); },
  sold: () => split(disc(240, 150, 640, 5.4), (_, i) => i > 560, (_, i) => i < 60),
  gallery: () => ({ dim: grid(40, 40, 32, 18).filter(([x, y]) => Math.abs(x - 240) > 150 || Math.abs(y - 150) > 88), lit: grid(40, 40, 32, 18).filter(([x, y]) => { const a = Math.abs(x - 240), b = Math.abs(y - 150); return a < 126 && b < 72 && !(a < 78 && b < 40); }), hot: grid(40, 40, 32, 18).filter(([x, y]) => Math.abs(x - 240) < 60 && Math.abs(y - 150) < 26) }),
  pay: () => split([...disc(180, 150, 260, 6), ...disc(300, 150, 260, 6)], ([x, y]) => Math.hypot(x - 180, y - 150) < 97 && Math.hypot(x - 300, y - 150) < 97, ([x]) => x < 240),
  centre: () => ({ dim: [[58, 50], [58, 182], [366, 50], [366, 182]].flatMap(([x, y]) => grid(x, y, 5, 6)), hot: disc(240, 150, 150, 5.6), lit: [[-1, -1], [-1, 1], [1, -1], [1, 1]].flatMap(([a, b]) => Array.from({ length: 5 }, (_, i): P => [240 + a * (74 + i * 10), 150 + b * (34 + i * 7)])) }),
  two: () => ({ hot: TWO.flatMap((r, y) => [...r].flatMap((c, x) => (c === "1" ? grid(154 + x * 28, 38 + y * 28, 2, 2, 14) : []))), dim: TWO.flatMap((r, y) => [...r].flatMap((c, x) => (c === "0" ? grid(154 + x * 28, 38 + y * 28, 2, 2, 14) : []))) }),
};

const d = (p?: P[]) => p?.map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h0`).join("");

export function Cover({ kind }: { kind: string }) {
  const a = ART[kind]();
  return (
    <svg aria-hidden viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="cf-cover" fill="none" strokeLinecap="round" strokeWidth="7">
      <path d={d(a.dim)} stroke="#393632" />
      <path d={d(a.lit)} stroke="#cfcbc2" />
      <path d={d(a.hot)} stroke="#f94a00" />
    </svg>
  );
}
