"use client";

import { useEffect, useRef } from "react";
import { Frost } from "./Frost";
import { ART } from "../_brand/_lib/art.mjs";
import { DRAW, drop, next, READ, view as screen, watchScroll } from "../_components/frame";
import { clamp, damp, reduced } from "./useScrollRaf";

/**
 * Every point of light is a guest. One crowd takes its seats in an arena behind the product, then regroups down the page:
 * rows of an open day, a rush through the logo, a gate round the till, the tracks a booking rides, a theatre with a lit row for each person selling, a queue, a clock, and
 * a full house, and under the last links the seats they take spell the name. Grey seats are empty; ember ones are taken.
 *
 * Each point works out its own place in the vertex shader, so nothing is simulated or uploaded per frame.
 */
const FORM = { arena: 0, rows: 1, rush: 2, gate: 3, theatre: 4, queue: 5, clock: 6, name: 7, rails: 8, mark: 9 } as const;
type Pose = {
  form: number;
  /** Centre and size in px. */
  x: number; y: number; r: number;
  /** Radians. Pitch 0 faces the screen; about 1 looks down on it. */
  pitch: number; yaw: number; roll: number;
  /** Share of the seats that are taken, or for the theatre how many rows. */
  fill: number;
  light: number;
  /** Where the light falls off towards the copy: dark at the first point, full at the second. */
  shade: Shade;
  /** Where the light has gone out again, further down the screen. */
  floor?: number;
};
type Shade = [x0: number, y0: number, x1: number, y1: number];
type Box = { x: number; y: number; w: number; h: number };
type View = { W: number; H: number; phone: boolean; people: number; travel: number; still: boolean };
type Stop = {
  sel: string;
  /** The copy the crowd must not compete with. */
  copy?: string;
  /** Page positions of the middle of the screen between which this shape holds. */
  hold: (top: number, h: number, H: number) => [number, number];
  at: (b: Box, v: View, copy: Box) => Pose;
  /** How far the lights go down while the crowd moves on to the next shape. */
  dip?: number;
};

/** Where the top of a pinned stage is while its tall wrapper scrolls past. */
const pinned = (b: Box, H: number) => (b.y > 0 ? b.y : Math.min(0, b.y + b.h - H));
/** How wide the page's grid is: the same sums as `--grid-m` and `--grid-w` in v2.css. */
const column = (W: number) => Math.min(W - 2 * (W < 768 ? 20 : W < 1024 ? 32 : clamp(W * 0.08 - 50, 32, 88)), 1560);

/* The light falls off across the whole screen, as it would from a lamp. Never darken a box round the text: it reads as a card. */
const LIT: Shade = [0, -99999, 0, -90000];
const beside = (c: Box, from: number, to: number): Shade => [c.x + c.w * from, c.y + c.h / 2, c.x + c.w * to, c.y + c.h / 2 + c.w * 0.16];
const below = (c: Box, fade: number): Shade => [0, c.y + c.h - 24, 0, c.y + c.h + fade];
const above = (c: Box, fade: number): Shade => [0, c.y + 20, 0, c.y - fade];

const STOPS: Stop[] = [
  {
    sel: "#top", copy: ".cf-v2-hero-side", dip: 0.9,
    hold: (y, h, H) => [y - H, y + H * 0.62],
    // The screens stand on the stage. Below 1024px they sit under the copy, and so does the arena.
    at: (b, { W, H }, c) => W < 1024
      ? { shade: below(c, 190), form: FORM.arena, x: W * 0.56, y: b.y + H * 0.8, r: Math.max(W * 0.72, 300), pitch: 0.8, yaw: 0, roll: -0.1, fill: 0.62, light: 1 }
      : { shade: W < 1240 ? beside(c, 0.92, 1.6) : beside(c, 0.7, 1.45), form: FORM.arena, x: W * 0.735, y: b.y + H * 0.56, r: Math.max(H * 0.7, W * 0.42), pitch: 0.8, yaw: 0, roll: -0.13, fill: 0.62, light: 1 },
  },
  {
    sel: "#office", copy: ".cf-v2-headline",
    // Not before the line of venues has gone by.
    hold: (y, h, H) => [y + H * 0.44, y + H * 0.98],
    at: (b, { W, H, phone }, c) => ({ shade: phone ? above(c, 90) : beside(c, 0.94, 1.45), form: FORM.rows, x: W * (phone ? 0.9 : 0.8), y: b.y + H * (phone ? 0.12 : 0.13), r: Math.max(W * 0.4, 260), pitch: 0.7, yaw: -0.45, roll: 0.06, fill: 0.55, light: phone ? 0.6 : 0.9 }),
  },
  {
    sel: "#plate",
    hold: (y, h, H) => [y + H * 0.2, y + h - H * 0.5],
    at: (b, { W, H }) => ({ shade: LIT, form: FORM.rush, x: W / 2, y: b.y + H / 2, r: Math.min(H * 0.5, W * 0.62), pitch: 0.5, yaw: 0.25, roll: 0, fill: 0.7, light: 1 }),
  },
  {
    sel: "#till", copy: ".cf-v2-headline", dip: 0.6,
    hold: (y, h, H) => [y + H * 0.35, y + h - H * 0.5],
    at: (b, v, c) => v.phone
      ? { shade: LIT, form: FORM.gate, x: v.W * 0.5, y: v.H * 0.5, r: v.H * 0.4, pitch: 0, yaw: -0.2, roll: 0, fill: 0.6, light: 0.13 }
      : { shade: beside(c, 0.75, 1.55), form: FORM.gate, x: v.W / 2 + column(v.W) * 0.24, y: pinned(b, v.H) + v.H * 0.5, r: v.H * 0.5, pitch: 0.04, yaw: -0.42, roll: 0, fill: 0.6, light: 1 },
  },
  {
    // The ground the slot rides over: `fill` is how many stations it has passed, `r` the distance between two.
    // Not on small screens or with reduced motion: there is text where the tracks would cross.
    sel: "#rails", dip: 0.7,
    hold: (y, h, H) => [y + H * 0.42, y + h - H * 0.5],
    at: (b, { W, H, travel, still }) => ({ shade: LIT, form: FORM.rails, x: W / 2, y: pinned(b, H) + H * 0.7, r: W < 1024 ? 520 : Math.min(W * 0.62, 940), pitch: 0.62, yaw: 0, roll: 0, fill: travel, light: W < 1024 || still ? 0.05 : 1 }),
  },
  {
    sel: "#details", copy: ".cf-v2-reel", dip: 0.6,
    hold: (y, h, H) => [y + H * 0.7, y + h - H * 0.5],
    // Rows of seats at the foot of the deck. Without the deck there are cards over most of it, so it stays low.
    at: (b, v, c) => {
      const { W, H } = v;
      return !c.w
        ? { shade: LIT, form: FORM.rows, x: W * 0.62, y: pinned(b, H) + H * 0.9, r: 320, pitch: 0.3, yaw: 0.35, roll: -0.04, fill: 0.6, light: 0.3 }
        : { shade: beside(c, 0.95, 1.8), form: FORM.rows, x: W * 0.66, y: pinned(b, H) + H * 0.86, r: W * 0.6, pitch: 0.34, yaw: 0.3, roll: -0.04, fill: 0.6, light: 0.85 };
    },
  },
  {
    sel: "#pricing", copy: ".cf-v2-headline",
    hold: (y, h, H) => [y + H * 0.25, y + H * 0.8],
    // It stands on the top edge of the panel. Below 1024px, on top of the heading.
    at: (b, { W, phone, people }, c) => W < 1024
      ? { shade: LIT, form: FORM.theatre, x: W * 0.62, y: c.y - 14, r: phone ? 190 : 300, pitch: 0.42, yaw: 0, roll: 0, fill: people, light: 0.8 }
      : { shade: beside(c, 0.78, 1.25), form: FORM.theatre, x: W / 2 + column(W) * 0.27, y: c.y + c.h + 44, r: Math.min(column(W) * 0.4, 470), pitch: 0.5, yaw: 0, roll: 0, fill: people, light: 1 },
  },
  { sel: "#faq", copy: "h2", dip: 0.8, hold: (y, h, H) => [y + H * 0.3, y + h - H * 0.4], at: (b, { W, H, phone }, c) => ({ shade: W < 1024 ? below(b, 60) : [0, c.y + c.h + 24, 0, c.y + c.h + 330], form: FORM.queue, x: phone ? 0 : W / 2 - column(W) * 0.36, y: b.y + b.h * 0.56, r: H * 0.4, pitch: 0.1, yaw: 0.2, roll: 0.16, fill: 0.55, light: phone ? 0.6 : 0.9 }) },
  { sel: "#demo", hold: (y, h, H) => [y + H * 0.3, y + h - H * 0.4], at: (b, { W, H }) => ({ shade: LIT, form: FORM.clock, x: W / 2, y: b.y + b.h * 0.5, r: Math.max(W * 0.33, Math.min(b.h * 0.5, H * 0.52)), pitch: 0, yaw: 0, roll: 0, fill: 0.7, light: 0.95 }) },
  {
    sel: "#start", copy: ".cf-v2-close-copy", dip: 0.88,
    hold: (y, h, H) => [y + H * 0.34, y + h - H * 0.3],
    // A full house round your own counter. Stacked below 1024px, so there it goes behind the lower half.
    at: (b, { W, H }, c) => W < 1024
      ? { shade: below(c, 190), floor: b.y + b.h + 40, form: FORM.arena, x: W * 0.5, y: b.y + b.h * 0.76, r: Math.max(W * 0.62, 290), pitch: 0.95, yaw: 0, roll: 0.08, fill: 1, light: 1 }
      : { shade: beside(c, 0.92, 1.5), form: FORM.arena, x: W / 2 + 0.25 * column(W), y: b.y + b.h * 0.5, r: Math.max(H * 0.62, W * 0.34), pitch: 0.98, yaw: 0, roll: 0.1, fill: 1, light: 1 },
  },
  {
    // The last seats: empty ones in grey, and the taken ones light up from left to right as the page runs out.
    sel: "#name",
    hold: (y, h, H) => [y + h - H * 0.5 - h * 0.55, y + h],
    at: (b, { W, H }) => ({ shade: [0, b.y - 30, 0, b.y + b.h * 0.24], form: FORM.name, x: W / 2, y: b.y + b.h * 0.5, r: nameWidth(W) / 2, pitch: 0, yaw: 0, roll: 0, fill: clamp((H - b.y) / b.h - 0.12, 0, 0.88) / 0.88, light: 1 }),
  },
];

/** The brand page: the crowd takes its seats as the mark, in white, because the mark is never ember. Then it keeps out of the way. */
const BRAND: Stop[] = [
  {
    sel: "#top", copy: ".cf-v2-hero-copy", dip: 0.8,
    hold: (y, h, H) => [y - H, y + H * 0.62],
    at: (b, { W, H }, c) => W < 1024
      ? { shade: below(c, 60), form: FORM.mark, x: W * 0.5, y: (c.y + c.h + b.y + b.h) / 2 + 8, r: Math.min(W * 0.27, 170), pitch: 0.06, yaw: -0.42, roll: 0, fill: 1, light: 1 }
      : { shade: beside(c, 0.9, 1.2), form: FORM.mark, x: W / 2 + column(W) * 0.255, y: b.y + H * 0.53, r: Math.min(H * 0.31, W * 0.17), pitch: 0.08, yaw: -0.46, roll: 0, fill: 1, light: 1 },
  },
  {
    sel: "#guide",
    hold: (y, h, H) => [y + H * 0.5, y + h - H * 0.4],
    at: (b, { W, H }) => ({ shade: [0, H * 0.56, 0, H * 1.06], form: FORM.rows, x: W * 0.5, y: H * 0.98, r: Math.max(W * 0.55, 300), pitch: 0.36, yaw: 0.3, roll: -0.03, fill: 0.55, light: W < 1024 ? 0.05 : 0.22 }),
  },
  STOPS[STOPS.length - 1],
];

/** The shape an inner page opens on. */
export type Shape = "arena" | "rows" | "rush" | "gate" | "theatre" | "queue" | "clock";
const OPEN: Record<Shape, (W: number, H: number) => Pick<Pose, "r" | "pitch" | "yaw" | "roll" | "fill">> = {
  arena: (W, H) => ({ r: Math.max(H * 0.52, W * 0.29), pitch: 0.86, yaw: 0, roll: -0.12, fill: 0.7 }),
  rows: (W) => ({ r: W * 0.36, pitch: 0.72, yaw: -0.45, roll: 0.05, fill: 0.55 }),
  rush: (W, H) => ({ r: Math.min(H * 0.52, W * 0.34), pitch: 0.5, yaw: 0.25, roll: 0, fill: 0.7 }),
  gate: (W, H) => ({ r: H * 0.44, pitch: 0.04, yaw: -0.42, roll: 0, fill: 0.6 }),
  theatre: (W) => ({ r: Math.min(W * 0.31, 560), pitch: 0.55, yaw: 0, roll: 0, fill: 24 }),
  queue: (W, H) => ({ r: H * 0.42, pitch: 0.12, yaw: 0.2, roll: 0.3, fill: 0.55 }),
  clock: (W, H) => ({ r: Math.min(H * 0.34, W * 0.2), pitch: 0, yaw: 0, roll: 0, fill: 0.7 }),
};
/** An inner page: one shape beside its title, a low floor of seats under the reading, then the name as at home. */
const inner = (shape: Shape): Stop[] => [
  {
    sel: "#top", copy: ".cf-in-copy", dip: 0.8,
    hold: (y, h, H) => [y - H, y + Math.min(h, H) * 0.7],
    at: (b, { W, H }, c) => {
      const form = FORM[shape], h = Math.min(b.h, H);
      if (W >= 1024) return { shade: beside(c, 0.98, 1.42), form, x: W / 2 + column(W) * 0.25, y: b.y + h * (shape === "theatre" ? 0.72 : h < 520 ? 0.44 : 0.55), light: 1, ...OPEN[shape](W, Math.max(h, 560)) };
      const o = OPEN[shape](W * 1.7, 560), under = c.y + c.h, room = b.y + b.h - under;
      return { shade: [0, under + 6, 0, under + 96], floor: b.y + b.h + 24, form, x: W * 0.5, y: under + Math.min(room / 2, 190) + 10, light: 0.9, ...o, r: shape === "theatre" ? W * 0.5 : Math.min(o.r, 250) };
    },
  },
  { ...BRAND[1], sel: "#body" },
  STOPS[STOPS.length - 1],
];

/** Seats for the mark on a grid, in units of half its width: x, y and the row back from the front, from 1. Zero is a guest still outside. */
function markSeats(total: number) {
  const out = new Float32Array(total * 3), n = 84, k = 4;
  const c = document.createElement("canvas");
  c.width = c.height = n * k;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return out;
  g.scale((n * k) / 80, (n * k) / 80);
  g.fill(new Path2D(ART.mark));
  const px = g.getImageData(0, 0, c.width, c.height).data, seats: [number, number][] = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++)
    if (px[((y * k + k / 2) * c.width + x * k + k / 2) * 4 + 3] > 127) seats.push([((x + 0.5) / n) * 2 - 1, ((y + 0.5) / n) * 2 - 1]);
  // The front row fills first, and one guest in eight stays outside, so a slow machine that draws fewer still shows both.
  for (let i = 0, j = 0; i < total; i++) {
    if (i % 8 === 7) continue;
    out.set([...seats[j % seats.length], 1 + Math.floor(j / seats.length)], i * 3);
    j++;
  }
  return out;
}

const nameWidth = column;
/**
 * Seats on a grid for the name, in units of half its width: x, y and 1 for a seat in a letter, 0 for one outside, -1 for a
 * guest without a seat. Letters come first, so a slow machine that draws fewer points still spells the whole name.
 */
function nameSeats(W: number, total: number, font: string) {
  const key = [W, total, font, document.fonts?.status].join();
  if (named?.key !== key) named = { key, seats: spell(W, total, font) };
  return named.seats;
}
let named: { key: string; seats: Float32Array } | undefined;
function spell(W: number, total: number, font: string) {
  const out = new Float32Array(total * 3);
  for (let i = 0; i < total; i++) out[i * 3 + 2] = -1;
  const width = nameWidth(W), pitch = width < 700 ? 2.9 : Math.max(4.4, width / 270);
  const wide = Math.round(width / pitch), tall = Math.round(wide * 0.27);
  const c = document.createElement("canvas");
  const k = 4;
  c.width = wide * k; c.height = tall * k;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return out;
  g.font = `600 100px ${font}`;
  if ("letterSpacing" in g) g.letterSpacing = "-4px";
  const m = g.measureText("counterfoil"), left = -m.actualBoundingBoxLeft, span = m.actualBoundingBoxRight - left, up = m.actualBoundingBoxAscent;
  const s = (c.width - k * 2) / span;
  g.setTransform(s, 0, 0, s, k - left * s, c.height / 2 + (up * s) / 2);
  g.fillText("counterfoil", 0, 0);
  const px = g.getImageData(0, 0, c.width, c.height).data;
  const seats: [number, number, number][] = [];
  for (let y = 0; y < tall; y++) for (let x = 0; x < wide; x++) {
    const inside = px[((y * k + k / 2) * c.width + x * k + k / 2) * 4 + 3] > 127;
    seats.push([((x + 0.5) / wide) * 2 - 1, ((y + 0.5 - tall / 2) / wide) * 2, inside ? 1 : 0]);
  }
  seats.sort((a, b) => b[2] - a[2]);
  // Outside the letters, seats are picked at random if there are not guests enough for all of them.
  const letters = seats.findIndex((q) => !q[2]);
  for (let i = letters; i < seats.length; i++) { const j = i + Math.floor(Math.random() * (seats.length - i)), q = seats[i]; seats[i] = seats[j]; seats[j] = q; }
  seats.slice(0, total).forEach((q, i) => out.set(q, i * 3));
  return out;
}

const VERT = `#version 300 es
precision highp float;
#define TAU 6.28318531
layout(location=0) in vec4 a;            // rank 0..1, golden angle 0..1, two randoms
layout(location=1) in vec3 n;            // seat in the name
layout(location=2) in vec3 m;            // seat in the mark
float faint, grow=1.;                    // below 1 for seats that must stay in the background; size of the dots in the name
uniform int form[2]; uniform vec4 P[2], Q[2];   // x y r fill / pitch yaw roll light
uniform vec4 S[2]; uniform float F[2]; uniform vec2 res, mouse, beat; uniform float u, t, dpr, born, hand;
out vec4 tint; out float soft;
mat2 rot(float x){float c=cos(x),s=sin(x);return mat2(c,s,-s,c);}

// Every form returns a place in units of its radius (y down, z to the viewer) and how lit the point is: 0 empty, 1 taken, more is hot, -1 hidden.
vec4 arena(float fill){
  float th=a.y*TAU, lit=step(fract(a.z*7.13),fill);
  if(a.w<.06){                            // haze in the beams above the stage
    float up=fract(a.x*17.+t*(.015+.03*a.z));
    return vec4(cos(th+t*.06)*a.z*1.05,-up*.95,sin(th+t*.06)*a.z,.75*sin(up*3.14));
  }
  float row=floor(a.x*34.), k=row/33., tier=step(14.,row);
  float r=.46+.54*k+.05*tier, block=abs(fract(a.y*18.+tier*.5)-.5);
  if(block>.462) return vec4(0.,0.,0.,-1.);
  float ph=th+t*.035;                     // the house turns; the wave goes round it faster
  float wave=pow(.5+.5*cos(th-t*.75+k*.35),40.);
  float ring=exp(-pow((k-beat.x*1.5+.15)*7.,2.))*beat.y;
  float y=-(pow(k,1.25)*.40+.07*tier)-.075*wave-.05*ring;
  r+=(a.z-.5)*.006;
  return vec4(cos(ph)*r*1.16,y+.12,sin(ph)*r,lit*(.72+.28*sin(t*.9+a.w*40.))+1.5*wave+1.3*ring);
}
vec4 rows(float fill){
  float z=(floor(a.x*30.)+.5)/30.*2.-1., x=a.y*2.6-1.3;
  float w=.13*sin(x*2.6+t*.5+z*1.7)+.07*sin(x*5.1-t*.36+z*3.)+.05*sin(z*5.+t*.4);
  float slot=floor((x+1.3)*7.+floor(a.x*30.)*.37), h=fract(sin(slot*12.99+floor(a.x*30.)*78.2)*43758.5);
  float gap=abs(fract((x+1.3)*7.+floor(a.x*30.)*.37)-.5);
  if(gap>.46) return vec4(0.,0.,0.,-1.);
  float now=exp(-pow((x-mod(t*.16,3.2)+1.6)*7.,2.));   // the time of day passing over the bookings
  float edge=smoothstep(1.3,.8,abs(x))*smoothstep(1.,.7,abs(z));
  return vec4(x,w,z*.95,(step(h,fill)*.85+now*1.3)*edge+(edge-1.)*.9);
}
vec4 rush(float fill){
  float q=fract(a.x+t*.045*(1.+a.z*.5)), r=mix(1.75,.36,pow(q,.72));
  float arm=floor(a.w*5.)/5.;
  float th=(arm+(a.y-.5)*.13)*TAU+2.1/r+t*.12;
  float y=(a.z-.5)*.16*r*r;
  return vec4(cos(th)*r,sin(th)*r,y*2.+(1.-q)*-.5,smoothstep(0.,.12,q)*smoothstep(1.,.93,q)*(1.45*q*q+.5*step(a.z,fill))-.02);
}
vec4 gate(float fill){
  float n=26., j=floor(a.x*n), d=fract((j+.5)/n+t*.022), z=mix(-3.6,.95,d);
  float s=a.y*4., f=fract(s); vec2 h=vec2(.60,1.02), p;
  if(s<1.) p=vec2(-1.+2.*f,-1.); else if(s<2.) p=vec2(1.,-1.+2.*f); else if(s<3.) p=vec2(1.-2.*f,1.); else p=vec2(-1.,1.-2.*f);
  p*=h; float R=.22; vec2 c=clamp(p,-(h-R),h-R); vec2 e=p-c; p=c+normalize(e+1e-5)*R;
  p*=1.+(a.z-.5)*.02;
  float run=pow(.5+.5*cos((a.y*TAU-t*.8)+d*9.),18.);
  float through=0.;
  if(a.w<.16){                            // guests on their way in
    float g=fract(a.x*31.+t*(.05+.05*a.z)); z=mix(1.1,-3.4,g); float th=a.y*TAU; p=vec2(cos(th)*.42,sin(th)*.8)*sqrt(a.z); through=1.; d=1.-g;
  }
  float show=smoothstep(0.,.35,d)*smoothstep(1.,.9,d);
  return vec4(p,z,(through>0.?.9:step(fract(a.z*9.7),fill)*.7+run*1.5+.12)*show-(1.-show)*.5);
}
vec4 theatre(float people){
  // Thirty rows, and one lights for each person selling. The newest row is the brightest.
  float r=sqrt(mix(.075,1.,a.x)), row=min(floor((r-.274)/.726*30.),29.), k=row/29.;
  float on=clamp(people-row,0.,1.), th=mix(3.02,6.40,a.y);
  float aisle=abs(fract(a.y*9.)-.5);
  // Empty seats are thinner, and the rows thin out at both ends.
  if(aisle>.478||a.w>.34+.42*on||min(a.y,1.-a.y)*9.<fract(a.w*53.)) return vec4(0.,0.,0.,-1.);
  r=.27+.73*k+(a.z-.5)*.006;
  float edge=exp(-pow(row+1.-people,2.)*.9), pulse=pow(.5+.5*cos(k*5.-t*.8),30.)*on;
  float y=-pow(k,1.3)*.34-.02*pulse;
  return vec4(cos(th)*r*1.12,y,sin(th)*r,on*(.62+.24*sin(t*.9+a.w*40.)+.62*edge+.7*pulse));
}
vec4 queue(float fill){
  float s=fract(a.x+t*.012), lane=floor(a.w*7.)/6.-.5, y=(s-.5)*3.2;
  float ph=s*8.5+t*.12;
  float person=step(.12,fract(s*70.+lane*3.));
  vec3 p=vec3(sin(ph)*.42,y,cos(ph)*.42)+vec3(cos(ph),0.,-sin(ph))*lane*.34;
  float step_=pow(.5+.5*cos(s*20.-t*1.1),20.);
  return vec4(p,(step(fract(a.z*5.3),fill)*.8+step_*1.1)*smoothstep(0.,.15,s)*smoothstep(1.,.85,s)*person-(1.-person));
}
vec4 clock(float fill){
  float hand=t*.2+2.4, top=-TAU*.25;
  if(a.w<.46){
    float k=floor(a.y*60.), hour=step(mod(k,5.),.5), th=k/60.*TAU+top;
    float near=pow(.5+.5*cos(th-hand-top),60.), r=mix(mix(.93,.80,hour),1.,a.x);
    vec2 across=vec2(-sin(th),cos(th))*(a.z-.5)*mix(.006,.020,hour);
    return vec4(vec2(cos(th),sin(th))*r+across,0.,mix(.25,1.,hour)+near*1.3);
  }
  // The hour just gone, trailing behind the hand.
  float back=a.y*a.y*4.6, th=hand-back+top, q=floor(a.x*26.)/26., r=q<.4?.2+q:1.07+(q-.4)*.95;
  return vec4(cos(th)*r,sin(th)*r,(a.z-.5)*.03,(1.5*exp(-back*3.)+.75*step(a.z,fill))*exp(-back*.42)-.03);
}
vec4 rails(float at){
  float x=mod(a.y*3.-at,3.)-1.5, w=x+at, side=a.z<.5?-1.:1.;
  float open=.5-.5*cos(w*TAU); open*=open;     // tracks part between two stations and meet again at each
  float went=smoothstep(.02,-.04,x), dusk=smoothstep(1.5,1.,abs(x));
  if(a.w<.13){                                 // the main line, lit as far as the slot has come
    float run=pow(.5+.5*cos(w*TAU*1.5-t*1.4),40.);
    faint=dusk*mix(.55,1.,went);
    return vec4(x,0.,side*.017,went*.85+run*.7*went);
  }
  if(a.w<.23){                                 // its sleepers
    float s=(floor(w*30.)+.5)/30.;
    faint=dusk*.5;
    return vec4(s-at,.004,(a.z*2.-1.)*.034,went*.6);
  }
  float k=1.+floor(fract(a.x*41.)*6.), z=-k*.125*open*(1.+.12*sin(w*2.+k));
  if(a.w<.86){                                 // every other marketplace's line
    faint=dusk*mix(.62,.22,k/6.)*smoothstep(.0,.12,open);
    return vec4(x,0.,z+side*.011,step(fract(k*.37),.62)*.6*went);
  }
  float go_=mod(a.y*3.+t*(.05+.06*a.z)-at,3.)-1.5, ww=go_+at;   // guests on their way
  open=.5-.5*cos(ww*TAU); open*=open;
  faint=smoothstep(1.5,1.,abs(go_))*.9*step(a.w,.95);
  return vec4(go_,-.004,-k*.125*open*(1.+.12*sin(ww*2.+k)),1.3);
}
vec4 name(float fill){
  if(n.z<0.) return vec4(0.,0.,0.,-1.);
  float wave=pow(.5+.5*cos(n.x*2.6-t*.55+n.y*1.6),90.);
  float y=n.y-.012*wave;
  if(n.z<.5){                              // empty seats, thinning out away from the letters
    faint=.20*smoothstep(1.,.86,abs(n.x))*smoothstep(.27,.10,abs(n.y))+.25*wave*smoothstep(.27,.1,abs(n.y));
    return vec4(n.x,y,0.,0.);
  }
  float on=smoothstep(0.,.10,fill*1.2-(n.x*.5+.5)-a.z*.10);
  faint=mix(.42,1.,on);
  float front=on*(1.-on)*4.;
  return vec4(n.x,y,0.,on*(.86+.2*sin(t*.9+a.w*40.))+front*1.1+.75*wave*on);
}
vec4 mark(){
  if(m.z<.5){                              // guests on their way to the torn edge
    float q=fract(a.x*37.+t*(.02+.035*a.z)), k=1.-q;
    faint=.8*smoothstep(0.,.2,q)*smoothstep(1.,.8,q);
    return vec4(.95+k*k*1.5,(a.w-.5)*(1.7+k*1.4)+.05*sin(t*.6+a.w*30.),(a.z-.5)*(.4+k*1.6),step(.35,fract(a.z*9.7)));
  }
  float back=m.z-1., wave=pow(.5+.5*cos(m.x*2.2+m.y*1.1-t*.6),24.);
  faint=back<.5?.92:.5/(back+.4);
  return vec4(m.xy,.17-back*.075+.05*wave,back<.5?1.75+.12*sin(t*.9+a.w*40.)+.5*wave:0.);
}
vec4 place(int f,float fill){
  faint=1.;
  if(f==0) return arena(fill); if(f==1) return rows(fill); if(f==2) return rush(fill); if(f==3) return gate(fill);
  if(f==4) return theatre(fill); if(f==5) return queue(fill); if(f==6) return clock(fill); if(f==7) return name(fill); if(f==9) return mark(); return rails(fill);
}
float shade(int i,vec2 s){
  vec2 d=S[i].zw-S[i].xy; float q=clamp(dot(s-S[i].xy,d)/dot(d,d),0.,1.);
  return q*q*q*(q*(q*6.-15.)+10.);
}
// Below its floor the light is out: there is text under some of the shapes.
float ends(int i,vec2 s){ return 1.-smoothstep(F[i]-150.,F[i],s.y); }
// Into page pixels.
vec4 stand(int i){
  vec4 p=place(form[i],P[i].w); vec3 q=p.xyz;
  q.yz=rot(-Q[i].x-mouse.y*.05)*q.yz; q.xz=rot(Q[i].y+mouse.x*.07)*q.xz; q.xy=rot(Q[i].z)*q.xy;
  return vec4(q*P[i].z+vec3(P[i].xy,0.),p.w);
}
void main(){
  vec4 p=stand(0); float light=Q[0].w*faint, away=0., e=0.;
  // Dots keep the same share of their seat at any size of the name.
  float big=P[form[0]==7?0:1].z<350.?.95:max(1.35,P[form[0]==7?0:1].z/440.);
  if(form[0]==7) grow=big;
  if(u>0.){
    // They do not all leave at once, and they take a curve to get there.
    e=clamp(u*1.55-a.w*.55,0.,1.); e=e*e*e*(e*(e*6.-15.)+10.);
    vec4 b=stand(1); away=4.*e*(1.-e);
    vec3 way=b.xyz-p.xyz;
    p.w=max(p.w,0.)*(1.-e)+max(b.w,0.)*e-(p.w<0.?1.-e:0.)-(b.w<0.?e:0.);
    p.xyz=mix(p.xyz,b.xyz,e)+away*(vec3(-way.y,way.x,length(way.xy)*.5)*(.10+.12*(a.z-.5))+vec3(sin(p.y*.006+a.z*6.),cos(p.x*.006+a.w*6.),sin(a.z*9.+t))*38.);
    light=mix(light,Q[1].w*faint,e);
    if(form[1]==7) grow=mix(1.,big,e);
  }
  // On load they walk in from all round.
  float in_=clamp(born*1.5-a.z*.5,0.,1.); in_=1.-pow(1.-in_,4.);
  p.xyz+=(1.-in_)*vec3(cos(a.w*TAU)*560.,sin(a.w*TAU)*360.+120.,a.x*700.-200.);

  float z=min(p.z,1080.), f=1300./(1300.-z);
  vec2 s=(p.xy-res*.5)*f+res*.5;
  // The pointer parts the crowd.
  vec2 d=s-(mouse*.5+.5)*res; float push=hand*exp(-dot(d,d)/11000.);
  s+=normalize(d+1e-3)*push*26.;

  float hush=mix(shade(0,s)*ends(0,s),u>0.?shade(1,s)*ends(1,s):0.,e);
  hush*=.08+.92*smoothstep(52.,216.,s.y);   // the menu

  float lit=max(p.w,0.), hot=smoothstep(1.,2.1,lit);
  // Close and far points fall out of focus: larger, softer, no brighter.
  float blur=abs(z-60.)*(z>60.?.0085:.0016), core=mix(1.5,2.15,clamp(lit,0.,1.))*(.75+.5*a.z)*(1.+.7*hot)*f*grow;
  float size=core+blur;
  float seen=(p.w<0.?0.:1.)*in_*hush*light*min(1.,(core*core)/(size*size)*1.6)*smoothstep(3200.,300.,-z)*(1.+.5*away);
  vec3 ember=mix(vec3(1.,.225,.02),vec3(1.,.52,.16),fract(a.z*3.7)*fract(a.z*3.7));
  vec3 c=mix(vec3(.36,.38,.46),ember,smoothstep(0.,.55,lit));
  c=mix(c,vec3(1.,.90,.78)*1.25,hot);
  float white=form[0]==9?1.-e:u>0.&&form[1]==9?e:0.;   // the mark is black or white, never ember
  c=mix(c,vec3(.80,.79,.77),white*step(1.3,lit));
  c+=push*vec3(.35,.14,.05)*step(0.,p.w);
  tint=vec4(c*seen,1.); soft=clamp(blur/size*1.4,0.,1.);
  gl_PointSize=max(size*1.55*dpr,1.);
  gl_Position=seen<.004?vec4(2.,2.,2.,1.):vec4(s.x/res.x*2.-1.,1.-s.y/res.y*2.,0.,1.);
}`;

const FRAG = `#version 300 es
precision mediump float;
in vec4 tint; in float soft; out vec4 o;
void main(){
  float d=length(gl_PointCoord-.5)*2.;
  // In focus: a crisp dot. Out of focus: a flat disc of light, as a lens draws it.
  float a=mix(smoothstep(1.,.25,d),smoothstep(1.,.86,d)*(.62+.38*d),soft);
  o=vec4(tint.rgb*a,1.);
}`;

/* How finely the crowd is drawn, best first. It starts where the device should cope and steps down for good the moment it
   does not, so the page keeps its pace and the light gives way: `sharp` is the share of the screen's own pixels, `crowd` the
   share of the people, `every` draws one frame in so many. */
const QUALITY = [
  { sharp: 1, crowd: 1, every: 1 },
  { sharp: 0.75, crowd: 1, every: 1 },
  { sharp: 0.66, crowd: 0.7, every: 1 },
  { sharp: 0.5, crowd: 0.5, every: 1 },
  { sharp: 0.5, crowd: 0.4, every: 2 },
] as const;

/** The seats of the crowd, x y z w each. Kept from page to page: making them takes a phone longer than a frame. */
let kept: Float32Array | undefined;
function crowd(total: number) {
  if (kept?.length === total * 4) return kept;
  const seats = new Float32Array(total * 4);
  // Ranked and spread by the golden angle, so rows fill evenly instead of clumping.
  for (let i = 0; i < total; i++) seats.set([(i + 0.5) / total, (i * 0.6180339887) % 1, Math.random(), Math.random()], i * 4);
  // Shuffled, so a slow machine can draw fewer of them and still get every shape whole.
  for (let i = total - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    for (let c = 0; c < 4; c++) { const s = seats[i * 4 + c]; seats[i * 4 + c] = seats[j * 4 + c]; seats[j * 4 + c] = s; }
  }
  return (kept = seats);
}

export function Crowd({ page = "home" }: { page?: "home" | "brand" | Shape }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
    if (!canvas || !gl) return;
    const still = reduced(), stops = page === "home" ? STOPS : page === "brand" ? BRAND : inner(page).filter((s) => document.querySelector(s.sel));
    const prog = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src); gl.compileShader(s);
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    /** Runs once the program is ready, and returns how to stop it. */
    const begin = () => {
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return void console.error(gl.getProgramInfoLog(prog), ...(gl.getAttachedShaders(prog) ?? []).map((x) => gl.getShaderInfoLog(x)));
      gl.useProgram(prog);
      const at = (n: string) => gl.getUniformLocation(prog, n);
      const U = { form: at("form"), P: at("P"), Q: at("Q"), S: at("S"), F: at("F"), res: at("res"), mouse: at("mouse"), beat: at("beat"), u: at("u"), t: at("t"), dpr: at("dpr"), born: at("born"), hand: at("hand") };

      const total = innerWidth < 768 ? 20000 : 46000;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, crowd(total), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      const names = gl.createBuffer(), family = getComputedStyle(canvas).fontFamily;
      let namedAt = 0;
      const seatName = () => {
        if (namedAt === W) return;
        namedAt = W;
        gl.bindBuffer(gl.ARRAY_BUFFER, names); gl.bufferData(gl.ARRAY_BUFFER, nameSeats(W, total, family), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
      };
      if (page === "brand") {
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, markSeats(total), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 0, 0);
      }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      gl.clearColor(0.039, 0.039, 0.035, 1);

      const device = navigator as Navigator & { deviceMemory?: number };
      let level = (device.deviceMemory ?? 8) <= 4 || (device.hardwareConcurrency || 8) <= 4 ? 1 : 0;
      let W = 0, H = 0, dpr = 1, count = total;
      /** A phone's address bar sliding away is a resize too. Setting a canvas's size wipes it, so only when it has changed. */
      const size = (force = false) => {
        const w = canvas.clientWidth, h = canvas.clientHeight, ratio = Math.max(Math.min(devicePixelRatio || 1, 2) * QUALITY[level].sharp, 0.75);
        if (!force && w === W && h === H && ratio === dpr) return;
        W = w; H = h; dpr = ratio;
        count = Math.round(total * QUALITY[level].crowd);
        canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(U.res, W, H); gl.uniform1f(U.dpr, dpr);
      };

      const els = stops.map((s) => document.querySelector<HTMLElement>(s.sel));
      const travelEl = document.querySelector<HTMLElement>("[data-travel]");
      const peopleEl = document.querySelector<HTMLElement>("[data-people]");
      const copyEls = stops.map((s, k) => (s.copy ? els[k]?.querySelector<HTMLElement>(s.copy) ?? null : null));
      const empty = (): Box => ({ x: 0, y: 0, w: 0, h: 0 }), boxes = stops.map(empty), copies = stops.map(empty);
      const measure = (el: HTMLElement | null, b: Box) => {
        if (!el) return;
        let r = el.getBoundingClientRect();
        // `display: contents` has no box of its own (the hero on a phone): the words in it do.
        if (!r.width && el.firstElementChild) r = el.firstElementChild.getBoundingClientRect();
        b.x = r.left; b.y = r.top; b.w = r.width; b.h = r.height;
      };
      const S = new Float32Array(8), F = new Float32Array(2), P = new Float32Array(8), Q = new Float32Array(8), forms = new Int32Array(2);
      const mouse = { x: 0, y: 0, tx: 0, ty: 0, hand: 0, on: 0 };   // on: there is a mouse, and it has moved
      let clock = 20, born = still ? 1 : 0, mid = -1, people = 8, beat = 9, k = 0, u = 0;
      let seen = 0, late = -60, tick = 0, at0 = 0;   // `late` starts below zero: the page is still loading in its first second

      /** Too many frames out of the last forty came late: draw less. */
      const pace = (now: number) => {
        const gap = now - at0;
        at0 = now;
        if (gap > 1000) return;   // the tab was away
        if (late < 0) { late++; return; }
        seen++;
        if (gap > 22) late++;
        if (seen < 40) return;
        if (late > 12 && level < QUALITY.length - 1) { level++; size(true); late = -20; } else late = 0;
        seen = 0;
      };

      /** READ: where everything is. */
      const look = (now: number, dt: number) => {
        if (!still) pace(now);
        clock += dt; beat += dt * 0.6; born = Math.min(1, born + dt / 2.6);
        const vh = screen.H, y0 = screen.y, want = y0 + vh / 2;
        mid = mid < 0 || still || Math.abs(want - mid) > vh * 4 ? want : damp(mid, want, 5, dt);
        const p = Number(peopleEl?.dataset.people ?? 8);
        people = still ? p : damp(people, p, 6, dt);
        mouse.x = damp(mouse.x, mouse.tx, 5, dt); mouse.y = damp(mouse.y, mouse.ty, 5, dt); mouse.hand = damp(mouse.hand, mouse.on, 3, dt);

        els.forEach((el, i) => measure(el, boxes[i]));
        k = 0; u = 0;
        for (let j = 0; j < stops.length; j++) {
          const [from, to] = stops[j].hold(boxes[j].y + y0, boxes[j].h, vh);
          if (mid < from) break;
          k = j; u = 0;
          if (mid > to && j < stops.length - 1) {
            const after = stops[j + 1].hold(boxes[j + 1].y + y0, boxes[j + 1].h, vh)[0];
            u = clamp((mid - to) / Math.max(1, after - to));
          }
        }
        measure(copyEls[k], copies[k]);
        if (k < stops.length - 1) measure(copyEls[k + 1], copies[k + 1]);
        // Behind the open menu nobody sees it, and the menu gets the whole frame.
        if ((++tick % QUALITY[level].every === 0 || still) && !("menu" in document.documentElement.dataset)) next(DRAW, draw);
        if (!still) next(READ, look);
      };

      const draw = () => {
        const view = { W, H: screen.H, phone: W < 768, people, travel: Number(travelEl?.dataset.travel ?? 0), still };
        const dim = 1 - (stops[k].dip ?? 0) * Math.min(1, 5.5 * u * (1 - u)) ** 2;
        [k, Math.min(k + 1, stops.length - 1)].forEach((s, i) => {
          const o = stops[s].at(boxes[s], view, copies[s]);
          forms[i] = o.form; P.set([o.x, o.y, o.r, o.fill], i * 4); Q.set([o.pitch, o.yaw, o.roll, o.light * dim], i * 4); S.set(o.shade, i * 4); F[i] = o.floor ?? 1e6;
        });

        gl.uniform1iv(U.form, forms); gl.uniform4fv(U.P, P); gl.uniform4fv(U.Q, Q); gl.uniform4fv(U.S, S); gl.uniform1fv(U.F, F);
        gl.uniform2f(U.mouse, mouse.x, mouse.y); gl.uniform2f(U.beat, beat, clamp(1.2 - beat));
        gl.uniform1f(U.u, u); gl.uniform1f(U.t, clock); gl.uniform1f(U.born, born); gl.uniform1f(U.hand, mouse.hand);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.POINTS, 0, count);
      };

      const go = () => next(READ, look);
      const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") { mouse.on = 1; mouse.tx = (e.clientX / innerWidth) * 2 - 1; mouse.ty = (e.clientY / innerHeight) * 2 - 1; } };
      const onSize = () => { size(); seatName(); go(); };
      const onGuest = () => { beat = 0; };
      size(); seatName();
      // Once more in the real typeface, if it was still on its way.
      document.fonts?.ready.then(() => { namedAt = 0; seatName(); if (still) go(); });
      addEventListener("resize", onSize);
      addEventListener("cf-guest", onGuest);
      const off = watchScroll(look);
      if (!still) addEventListener("pointermove", onMove, { passive: true });
      canvas.dataset.on = "";
      return () => {
        off();
        drop(READ, look);
        drop(DRAW, draw);
        removeEventListener("resize", onSize);
        removeEventListener("cf-guest", onGuest);
        removeEventListener("pointermove", onMove);
      };
    };

    // The graphics driver builds the program on its own thread. Asking for the result too early makes the page wait for it,
    // so ask only whether it is done, a frame at a time, and let the page come in meanwhile.
    const wait = gl.getExtension("KHR_parallel_shader_compile");
    let stop: (() => void) | void, frame = 0;
    const poll = () => { if (!wait || gl.getProgramParameter(prog, wait.COMPLETION_STATUS_KHR)) stop = begin(); else frame = requestAnimationFrame(poll); };
    frame = requestAnimationFrame(poll);
    return () => { cancelAnimationFrame(frame); stop?.(); gl.deleteProgram(prog); };
  }, [page]);

  return (
    <>
      <canvas ref={ref} aria-hidden className="cf-v2-crowd" />
      <Frost />
    </>
  );
}
