import { clamp, lerp, smooth } from "./useScrollRaf";

/**
 * Where every ticket on the page is. A ticket enters whole, tears in two at the gate, and its stub (the logo mark's own
 * shape) goes on down the page, taking part in whatever the section is about. Each formation places stub `i` in screen
 * pixels; scrolling hands a stub from one formation to the next. Pure maths, no WebGL: Tickets.tsx draws the result.
 */
export type Pose = {
  x: number; y: number; z: number; s: number; rx: number; ry: number; rz: number;
  /** opacity, softness (0 sharp to 1 out of focus), heat (0 unsold, 1 sold) */
  a: number; blur: number; heat: number;
  /** the guest's half: opacity, how far it has left the stub (0 joined), and which show is printed on it */
  body: number; tear: number;
};
export type View = { W: number; H: number; t: number; phone: boolean; plan: number };
type Formation = {
  sel: string;
  /** Page position of the middle of the screen between which this formation holds, from the section's rect. */
  hold: (top: number, h: number, H: number) => [number, number];
  put: (o: Pose, i: number, r: { x: number; y: number; w: number; h: number }, v: View) => void;
};

export const rnd = (i: number, k = 0) => {
  const x = Math.sin(i * 127.1 + k * 311.7 + 7.3) * 43758.5453;
  return x - Math.floor(x);
};
/** Tickets with a printed half; the rest are only ever stubs. */
export const WHOLE = 64;
export const COUNT = 620;
/** A ticket is 190 units long and 70 tall. */
export const LONG = 190;

const mix3 = (pts: number[][], s: number, k: number) => {
  const n = pts.length - 1;
  const f = clamp(s) * n;
  const i = Math.min(n - 1, Math.floor(f));
  const u = f - i;
  const [a, b, c, d] = [pts[Math.max(0, i - 1)][k], pts[i][k], pts[i + 1][k], pts[Math.min(n, i + 2)][k]];
  return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
};

/* ── hero: in from the street, through the gate, down the page ── */
const OUT = [[0.5, 0.74, 40], [0.44, 0.97, 120], [0.4, 1.3, 140]];
const IN = [
  [[0.98, -0.34, -520], [0.88, -0.04, -380], [0.76, 0.2, -250], [0.62, 0.48, -90], ...OUT],
  [[1.28, 0.78, -420], [1.05, 0.62, -330], [0.84, 0.5, -230], [0.63, 0.52, -90], ...OUT],
];
const IN_M = [[1.2, 0.3, -500], [1.0, 0.5, -380], [0.78, 0.68, -240], [0.5, 0.82, -90], [0.34, 1.0, 20], [0.2, 1.2, 60], [0.1, 1.5, 80]];
const GATE = 0.52;
const HERO = 58;
const hero: Formation["put"] = (o, i, r, { W, H, t, phone }) => {
  if (i >= HERO) {
    o.x = W * (0.5 + rnd(i)); o.y = r.y + H * (1.2 + rnd(i, 1) * 0.5);
    return;
  }
  const s = (i / HERO + rnd(i, 9) * 0.012 + t * 0.021) % 1;
  const p = phone ? IN_M : IN[i % 2];
  // A loose crowd that files through the gate one at a time.
  const file = 1 - 0.6 * Math.exp(-(((s - GATE) / 0.13) ** 2));
  const k = phone ? 0.5 : 1;
  o.x = mix3(p, s, 0) * W + (rnd(i, 1) - 0.5) * 400 * k * file;
  o.y = r.y + mix3(p, s, 1) * H + (rnd(i, 2) - 0.5) * 360 * k * file;
  o.z = mix3(p, s, 2) + (rnd(i, 3) - 0.5) * 260 * file;
  o.s = (0.78 + rnd(i, 4) * 0.3) * (phone ? 0.52 : Math.max(0.8, W / 1440));
  o.rx = Math.sin(t * 0.5 + i * 2.1) * 0.6 * file;
  o.ry = Math.cos(t * 0.42 + i * 1.7) * 0.55 * file;
  // Never on its side for long: a stub with its teeth up reads as a crown.
  o.rz = -0.24 + Math.sin(i * 3.3 + t * 0.2) * 0.5 * file;
  o.tear = clamp((s - GATE) / 0.24);
  // Torn, it settles upright: the mark as it is drawn.
  o.rz = lerp(o.rz, 0.1 + Math.sin(i * 3.3 + t * 0.3) * 0.22, smooth(0, 1, o.tear));
  o.a = smooth(0, 0.05, s) * (1 - smooth(0.93, 1, s));
  o.blur = clamp((-o.z - 330) / 460);
  o.heat = 1;
  o.body = o.a * (1 - smooth(0.55, 1, o.tear));
};

/* ── the day: a timetable, one stub to an hour, filling as it sells ── */
const COLS = 22;
const day: Formation["put"] = (o, i, r, { W, t, phone }) => {
  const col = i % COLS, row = Math.floor(i / COLS);
  if (row > 15) return;
  const g = phone ? 34 : 58;
  // Lies back like a floor seen from the counter, rows running away to the right.
  const u = (col - 4) * g, v = (row - 5) * g * 1.02;
  const lean = 0.98;
  o.x = (phone ? 0.62 : 0.68) * W + u * 0.94 + v * 0.34;
  o.y = r.y + (phone ? 520 : 250) + v * Math.cos(lean) - u * 0.2;
  o.z = v * Math.sin(lean) - 120;
  const booked = rnd(i, 5) < 0.56 ? 1 : 0;
  const sweep = ((t * 0.09 + 2) % 1) * (COLS + 8) - 4;
  o.heat = booked * smooth(0, 3, (sweep - col + COLS * 2) % (COLS + 8)) * (1 - smooth(COLS + 2, COLS + 7, (sweep - col + COLS * 2) % (COLS + 8)));
  o.s = (g / 70) * 0.74;
  o.rx = lean; o.rz = -0.21;
  o.z += o.heat * 14;
  const edge = smooth(0.42, 0.62, o.x / W);
  o.a = (phone ? 0.5 : edge) * (1 - smooth(10, 16, row)) * lerp(0.9, 1, o.heat);
};

/* ── the mark: every stub goes back into the one they are all cut from ── */
const mark: Formation["put"] = (o, i, r, { W, H, t }) => {
  const a = rnd(i, 6) * 6.283 + t * 0.25, d = 34 * rnd(i, 7);
  o.x = W / 2 + Math.cos(a) * d; o.y = r.y + H / 2 + Math.sin(a) * d;
  o.s = 0.2; o.a = 1; o.heat = 1;
};

/* ── the till: a roll of tickets feeding out behind the phones ── */
const ROUTE = [[1.12, 0.6], [0.95, 0.8], [0.76, 0.95], [0.56, 0.9], [0.46, 0.68], [0.5, 0.4], [0.66, 0.2], [0.86, 0.13], [1.12, -0.04]];
const STEPS = 240;
const path = { W: 0, H: 0, x: new Float32Array(STEPS + 1), y: new Float32Array(STEPS + 1), d: new Float32Array(STEPS + 1) };
/** The route measured out in pixels, so tickets on it keep one length and stay joined. */
const measure = (W: number, H: number) => {
  if (path.W === W && path.H === H) return;
  path.W = W; path.H = H;
  for (let i = 0; i <= STEPS; i++) {
    path.x[i] = mix3(ROUTE, i / STEPS, 0) * W; path.y[i] = mix3(ROUTE, i / STEPS, 1) * H;
    path.d[i] = i ? path.d[i - 1] + Math.hypot(path.x[i] - path.x[i - 1], path.y[i] - path.y[i - 1]) : 0;
  }
};
const along = (d: number): [number, number] => {
  let lo = 0, hi = STEPS;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (path.d[m] <= d) lo = m; else hi = m; }
  const u = (d - path.d[lo]) / Math.max(0.001, path.d[hi] - path.d[lo]);
  return [lerp(path.x[lo], path.x[hi], u), lerp(path.y[lo], path.y[hi], u)];
};
const till: Formation["put"] = (o, i, r, { W, H, t, phone }) => {
  if (phone || i >= WHOLE) return;
  measure(W, H);
  const L = path.d[STEPS];
  const count = Math.ceil(L / (LONG * 0.86 * Math.max(0.85, W / 1440)));
  if (i >= count) return;
  const pitch = L / count;
  const d = (i * pitch + t * 30) % L;
  const [x, y] = along(d);
  const [x1, y1] = along(Math.min(L, d + pitch / 2)), [x0, y0] = along(Math.max(0, d - pitch / 2));
  o.x = x; o.y = r.y + y; o.z = 0;
  o.s = pitch / (LONG - 2);
  o.rz = Math.atan2(y1 - y0, x1 - x0);
  o.a = 1; o.body = 1; o.heat = 1;
};

/* ── quiet stretches: a few stubs out of focus at the edges ── */
const drift = (seed: number): Formation["put"] => (o, i, r, { W, H, t, phone }) => {
  if (i >= 15) return;
  const left = rnd(i, seed) < 0.42;
  const e = rnd(i, seed + 1);
  o.x = left ? W * (-0.03 + e * 0.07) : W * (0.95 + e * 0.08);
  o.y = r.y + (i / 15) * r.h + Math.sin(t * 0.3 + i) * 18 + (r.y - H * 0.3) * 0.12 * e;
  o.z = -160 + e * 380;
  o.s = (phone ? 0.5 : 0.85) + rnd(i, seed + 2) * 0.7;
  o.rx = Math.sin(t * 0.24 + i) * 0.7; o.ry = Math.cos(t * 0.2 + i * 2) * 0.7; o.rz = (rnd(i, 3) - 0.5) * 1.1 + Math.sin(t * 0.15 + i) * 0.2;
  o.a = 0.9; o.blur = 0.25 + e * 0.55; o.heat = 0.55 + rnd(i, 4) * 0.45;
};

/* ── plans: one stub per person selling. 1, 3, 10 and 25, as in the plans themselves ── */
const SEATS = [1, 3, 10, 25];
const piles: Formation["put"] = (o, i, r, { W, t, phone, plan }) => {
  let n = 0, j = i;
  while (n < 4 && j >= SEATS[n]) j -= SEATS[n++];
  if (n > 3 || phone) return;
  const k = Math.max(0.8, Math.min(1.15, W / 1440));
  const on = plan === n;
  o.x = W * 0.6 + n * 134 * k + (rnd(i, 3) - 0.5) * 9;
  o.y = r.y + 336 - j * 10.5 * k - (on ? 5 + Math.sin(t * 1.6 - j * 0.35) * 3 : 0);
  o.z = -40 + j * 0.4;
  o.s = 1.42 * k;
  o.rx = 1.12; o.rz = -0.5 + (rnd(i, 8) - 0.5) * 0.24;
  o.a = 1; o.heat = (on ? 1 : 0.26) * (j % 2 ? 0.8 : 1);
};

/* ── the close: a full house, seen from the stage ── */
const house: Formation["put"] = (o, i, r, { W, t, phone }) => {
  let row = 0, j = i;
  const seats = (n: number) => (phone ? 22 : 34) + n * 3;
  while (j >= seats(row)) j -= seats(row++);
  if (row > (phone ? 7 : 12)) return;
  const n = seats(row);
  const a = -0.5 + ((j + 0.5) / n) * (Math.PI + 1.0);
  const R = (phone ? Math.max(206, W * 0.55) : Math.max(430, W * 0.33)) + row * (phone ? 30 : 47) * Math.max(1, W / 1700);
  const lift = row * row * (phone ? 0.5 : 1.1);
  o.x = W / 2 + Math.cos(a) * R * (phone ? 0.95 : 1.08);
  o.y = r.y + r.h * 0.43 + Math.sin(a) * R * (phone ? 1.05 : 0.74) - lift;
  o.z = -40 - row * 8;
  o.s = (phone ? 0.24 : 0.42) * Math.max(1, W / 1700);
  o.rz = (a - Math.PI / 2) * 0.4; o.rx = 0.2;
  // The house fills from the front, then a wave goes round it.
  const wave = 0.5 + 0.5 * Math.sin(a * 2.2 - t * 0.9 + row * 0.42);
  const sold = rnd(i, 5) < 0.86 ? 1 : 0;
  o.heat = sold * (0.42 + 0.58 * wave);
  o.y -= wave * wave * sold * 7;
  o.a = 1 - smooth(phone ? 5 : 8, phone ? 8 : 13, row) * 0.75;
};

export const FORMATIONS: Formation[] = [
  { sel: "#top", hold: (y, h, H) => [y - H, y + h * 0.5 + H * 0.16], put: hero },
  { sel: "#office", hold: (y, h, H) => [y + H * 0.2, y + h - H * 0.35], put: day },
  { sel: "#plate", hold: (y, h, H) => [y + H * 0.62, y + h], put: mark },
  { sel: "#till .cf-v2-go-stick", hold: (y, h, H) => [y + H * 0.2, y + h + H * 0.1], put: till },
  { sel: "#details", hold: (y, h, H) => [y + H * 0.25, y + h - H * 0.55], put: drift(20) },
  { sel: "#pricing", hold: (y, h, H) => [y + H * 0.3, y + H * 0.75], put: piles },
  { sel: "#faq", hold: (y, h, H) => [y + H * 0.2, y + h], put: drift(40) },
  { sel: "#demo", hold: (y, h, H) => [y + H * 0.1, y + h - H * 0.45], put: drift(60) },
  { sel: "#start", hold: (y, h, H) => [y + H * 0.22, y + h * 9], put: house },
];

export const blank = (): Pose => ({ x: 0, y: 0, z: 0, s: 0, rx: 0, ry: 0, rz: 0, a: 0, blur: 0, heat: 0, body: 0, tear: 0 });
const reset = (o: Pose, W: number, y: number) => {
  o.x = W * 0.75; o.y = y; o.z = -200; o.s = 0.3;
  o.rx = o.ry = o.rz = o.a = o.blur = o.heat = o.body = o.tear = 0;
};
const A = blank(), B = blank();
type Rect = { x: number; y: number; w: number; h: number };

/** Writes stub `i` into `o`: held in formation `k`, or `u` of the way from `k` to `k + 1`. */
export function place(o: Pose, i: number, k: number, u: number, rects: Rect[], v: View) {
  const r = rects[k];
  reset(A, v.W, r.y + r.h * 0.5);
  FORMATIONS[k].put(A, i, r, v);
  if (u <= 0 || k + 1 >= FORMATIONS.length) return void Object.assign(o, A);
  const q = rects[k + 1];
  reset(B, v.W, q.y + q.h * 0.5);
  FORMATIONS[k + 1].put(B, i, q, v);
  // Not all at once: each stub leaves when it is ready.
  const e = smooth(0, 1, clamp(u * 1.55 - rnd(i, 11) * 0.55));
  if (!A.a && !A.body) { A.x = B.x + (rnd(i, 12) - 0.5) * 500; A.y = B.y - 260 - rnd(i, 13) * 420; }
  if (!B.a) { B.x = A.x + (rnd(i, 12) - 0.5) * 500; B.y = A.y + 260 + rnd(i, 13) * 420; }
  const arc = Math.sin(e * Math.PI);
  o.x = lerp(A.x, B.x, e) + arc * (rnd(i, 14) - 0.5) * v.W * 0.2;
  o.y = lerp(A.y, B.y, e) + arc * (rnd(i, 15) - 0.5) * 220;
  o.z = lerp(A.z, B.z, e) + arc * (rnd(i, 16) - 0.35) * 420;
  o.s = lerp(A.s, B.s, e);
  o.rx = lerp(A.rx, B.rx, e) + arc * (rnd(i, 17) - 0.5) * 5;
  o.ry = lerp(A.ry, B.ry, e) + arc * (rnd(i, 18) - 0.5) * 5;
  o.rz = lerp(A.rz, B.rz, e) + arc * (rnd(i, 19) - 0.5) * 2;
  o.a = lerp(A.a, B.a, e);
  o.blur = lerp(A.blur, B.blur, e);
  o.heat = lerp(A.heat, B.heat, e);
  o.body = A.body * (1 - smooth(0, 0.45, e)) + B.body * smooth(0.6, 1, e);
  o.tear = A.body ? A.tear : B.tear;
}

export const clampPlan = (v?: string) => (v === undefined ? -1 : Number(v));
