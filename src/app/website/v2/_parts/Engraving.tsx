"use client";

import { useEffect, useRef } from "react";
import { clamp, damp, lerp, reduced } from "./useScrollRaf";

/**
 * Guilloché: the woven line engraving printed on tickets and banknotes so they cannot be copied. One engraving runs the
 * whole page. It is a rosette behind the product, unrolls into a border behind the till, and rolls up again. Every pose
 * is the same few numbers, so any one glides into any other with nothing to cut between.
 */
type Pose = {
  /** middle, in screen px */ x: number; y: number;
  /** radius when rolled up; unrolled, the strip is as long as the rim was */ R: number;
  /** 1 a closed rosette, 0 a straight strip */ roll: number;
  /** height of the weave, px, and how far apart its three bands sit (share of R) */ amp: number; gap: number;
  rot: number; tilt: number; alpha: number;
  /** nothing is drawn left of this x */ from: number;
};
type Box = { x: number; y: number; w: number; h: number };
type View = { W: number; H: number; phone: boolean; people: number };
/** Where the top of a pinned stage is while its tall wrapper `b` scrolls past. */
const pinned = (b: Box, H: number) => (b.y > 0 ? b.y : Math.min(0, b.y + b.h - H));
const pose = (p: Partial<Pose>): Pose => ({ x: 0, y: 0, R: 300, roll: 1, amp: 50, gap: 0.3, rot: 0, tilt: 0, alpha: 1, from: -4000, ...p });

type Stop = {
  sel: string;
  /** Page positions of the middle of the screen between which this pose holds. */
  hold: (top: number, h: number, H: number) => [number, number];
  at: (b: Box, v: View) => Pose;
};
const STOPS: Stop[] = [
  {
    sel: "#top",
    hold: (y, h, H) => [y - H, y + H * 0.62],
    at: (b, { W, H, phone }) => (phone ? pose({ x: W * 0.72, y: b.y + H * 0.94, R: 200, amp: 40 }) : pose({ x: W * 0.755, y: b.y + H * 0.52, R: Math.min(H * 0.47, W * 0.32), amp: H * 0.085, tilt: 0.22 })),
  },
  {
    sel: "#office",
    hold: (y, h, H) => [y + H * 0.2, y + H * 0.9],
    at: (b, { W, phone }) => (phone ? pose({ x: W, y: b.y + 120, R: 120, amp: 24, alpha: 0.5 }) : pose({ x: W * 0.84, y: b.y + 190, R: 250, amp: 46, tilt: 0.75, rot: 0.8, alpha: 0.85 })),
  },
  {
    sel: "#plate",
    hold: (y, h, H) => [y + H * 0.24, y + h - H * 0.5],
    at: (b, { W, H, phone }) => pose({ x: W / 2, y: b.y + H / 2, R: phone ? 140 : H * 0.34, amp: phone ? 22 : H * 0.055, gap: 0.16, rot: 1.6 }),
  },
  {
    sel: "#till",
    hold: (y, h, H) => [y + H * 0.35, y + h - H * 0.5],
    at: (b, { W, H, phone }) => (phone ? pose({ x: W / 2, y: H / 2, R: W * 0.3, roll: 0, amp: 40, alpha: 0.28 }) : pose({ x: W * 0.8, y: pinned(b, H) + H * 0.53, R: W * 0.25, roll: 0, amp: H * 0.15, gap: 0.0, rot: -0.2, from: W * 0.42 })),
  },
  {
    sel: "#details",
    hold: (y, h, H) => [y + H * 0.35, y + h - H * 0.5],
    at: (b, { W, phone }) => pose({ x: W * 0.62, y: b.y + b.h - 30, R: W * 0.3, roll: 0, amp: phone ? 20 : 46, gap: 0.0, rot: 0.06, alpha: 0.5, from: W * 0.1 }),
  },
  {
    sel: "#pricing",
    hold: (y, h, H) => [y + H * 0.3, y + H * 0.8],
    // Grows with the number of people selling, set by the slider below it.
    at: (b, { W, phone, people }) => { const R = 62 + Math.min(30, people) * 3.6; return pose({ x: W * (phone ? 0.98 : 0.81), y: b.y + 196, R: phone ? R * 0.6 : R, amp: R * 0.19, rot: 2.4 + people * 0.06, alpha: phone ? 0.6 : 1 }); },
  },
  { sel: "#faq", hold: (y, h, H) => [y + H * 0.3, y + h - H * 0.4], at: (b, { W, phone }) => pose({ x: W * 0.02, y: b.y + b.h * 0.72, R: phone ? 140 : 300, amp: phone ? 24 : 54, rot: 3, alpha: 0.4 }) },
  { sel: "#demo", hold: (y, h, H) => [y + H * 0.3, y + h - H * 0.4], at: (b, { W, phone }) => pose({ x: W * 0.98, y: b.y + b.h * 0.5, R: phone ? 150 : 330, amp: phone ? 24 : 60, rot: 4, alpha: 0.4 }) },
  {
    sel: "#start",
    hold: (y, h, H) => [y + H * 0.32, y + h * 9],
    // Stacked below 1024px, so it goes behind the card rather than beside the words.
    at: (b, { W, H }) => (W < 1024 ? pose({ x: W * 0.5, y: b.y + b.h * 0.72, R: Math.min(300, W * 0.49), amp: Math.min(56, W * 0.1), rot: 5 }) : pose({ x: W / 2 + 0.285 * Math.min(W - 64, 1200), y: b.y + b.h * 0.5, R: Math.min(H * 0.44, W * 0.27), amp: H * 0.075, rot: 5, tilt: -0.2 })),
  },
];
const KEYS = ["x", "y", "R", "roll", "amp", "gap", "rot", "tilt", "alpha", "from"] as const;

const BANDS = 3;
const LINES = 32;
const SEG = 420;
const QUIET = 6;

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec2 q;            // step along the line, side
uniform vec2 r; uniform vec4 A,B; uniform vec4 C; uniform float t,draw,q1; uniform vec3 beat;
uniform vec4 quiet[${QUIET}]; uniform vec2 pane[4];
out float side; out float al; out vec3 col; out float wide;
const float PI=3.14159265;
// A: x y R roll   B: amp gap rot tilt   C: alpha from mouseX mouseY
vec3 at(float s,float band,float ph,out float crest){
  float k1=band<.5?14.:band<1.5?11.:8., k2=band<.5?5.:band<1.5?4.:3.;
  float w=cos(k1*s+ph+t*.12)*(.64+.36*cos(k2*s-ph*2.+t*.09+band));
  crest=w;
  float amp=B.x*(1.-.22*band);
  float d=w*amp-band*B.y*A.z;
  float R=A.z, kap=max(A.w,.0008)/R, u=s*R;
  vec2 p=vec2(sin(kap*u)/kap,-(1.-cos(kap*u))/kap+A.w*R);
  vec2 n=vec2(sin(kap*u),cos(kap*u));
  p+=n*d;
  // Unrolled, the strip hangs in a long slow curve.
  p.y+=(1.-A.w)*sin(s*1.15+t*.16)*B.x*.55;
  float a=B.z+t*.012*A.w; p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
  float tx=B.w+C.w*.16, ty=C.z*.2;
  vec3 v=vec3(p.x,p.y*cos(tx),p.y*sin(tx)); v=vec3(v.x*cos(ty)+v.z*sin(ty),v.y,v.z*cos(ty)-v.x*sin(ty));
  return v;
}
vec2 screen(vec3 v){ float f=1500./(1500.-v.z); return A.xy+v.xy*f; }
void main(){
  float id=float(gl_InstanceID), band=floor(id/${LINES}.), i=mod(id,${LINES}.), ph=i/${LINES}.*2.*PI;
  float s=(q.x*2.-1.)*PI, e=2.*PI/${SEG}., c,c1;
  vec3 v=at(s,band,ph,c);
  vec2 p=screen(v), nx=screen(at(s+e,band,ph,c1))-screen(at(s-e,band,ph,c1));
  vec2 n=normalize(vec2(-nx.y,nx.x)+1e-5);
  // Inside the office window the line goes soft, so the figures stay in front.
  float in_=1e4; for(int j=0;j<4;j++){vec2 a=pane[j],g=pane[(j+1)%4]-a;in_=min(in_,(g.x*(p.y-a.y)-g.y*(p.x-a.x))/max(length(g),1.));}
  in_=smoothstep(-2.,14.,in_);
  float w=mix(.5,2.6,in_); wide=w;
  gl_Position=vec4((p+n*q.y*(w+.9))/r*2.-1.,0.,1.); gl_Position.y*=-1.;
  side=q.y*(w+.9);
  float hush=1.; for(int j=0;j<${QUIET};j++){vec4 b=quiet[j];float o=max(max(b.x-p.x,p.x-b.z),max(b.y-p.y,p.y-b.w));hush=min(hush,smoothstep(0.,90.,o));}
  float ends=mix(smoothstep(PI,PI*.72,abs(s)),1.,A.w);
  float drawn=smoothstep(0.,.22,draw*1.5-q.x-.28*fract(i*.618));
  // A guest let in runs once round the engraving as a glint.
  float g=beat.x-(s+PI); float glint=beat.y*exp(-g*g*5.)*step(-2.,g);
  float lift=.5+.5*c;
  // Cut into metal: a line catches the light when it lies across it, and the light drifts.
  float la=t*.1+.8+C.z*.5; float sheen=pow(abs(dot(n,vec2(cos(la),sin(la)))),7.);
  col=mix(vec3(.55,.15,.02),vec3(1.,.32,.04),smoothstep(.05,.7,lift));
  col=mix(col,vec3(1.,.83,.70),clamp(sheen*.62*smoothstep(.2,.9,lift)+glint*.9,0.,1.));
  al=C.x*mix(.62,.3,in_)*mix(.1,1.,hush)*ends*drawn*(.38+.4*lift+sheen*.5+glint*.5)*smoothstep(C.y,C.y+220.,p.x)*(1.-band*.16);
}`;
const FRAG = `#version 300 es
precision highp float;
in float side; in float al; in vec3 col; in float wide; out vec4 o; uniform float q1;
void main(){ float a=al*(1.-smoothstep(max(0.,wide-.55/q1),wide+.55/q1,abs(side))); o=vec4(col*a,a); }`;

export function Engraving() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!canvas || !gl) return;
    const still = reduced();
    const prog = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return void console.error(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog); gl.useProgram(prog);
    const at = (n: string) => gl.getUniformLocation(prog, n);
    const U = { r: at("r"), A: at("A"), B: at("B"), C: at("C"), t: at("t"), draw: at("draw"), q1: at("q1"), beat: at("beat"), quiet: at("quiet"), pane: at("pane") };
    const strip = new Float32Array((SEG + 1) * 4);
    for (let i = 0; i <= SEG; i++) strip.set([i / SEG, -1, i / SEG, 1], i * 4);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, strip, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0.039, 0.039, 0.035, 1);

    let W = 0, H = 0, quality = Math.min(devicePixelRatio || 1, 2);
    const size = () => {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.round(W * quality); canvas.height = Math.round(H * quality);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.r, W, H); gl.uniform1f(U.q1, quality);
    };

    const els = STOPS.map((s) => document.querySelector<HTMLElement>(s.sel));
    const hushEls = [...document.querySelectorAll<HTMLElement>("[data-quiet]")];
    const corners = [...document.querySelectorAll<HTMLElement>("[data-corner]")];
    const peopleEl = document.querySelector<HTMLElement>("[data-people]");
    const boxes: Box[] = STOPS.map(() => ({ x: 0, y: 0, w: 0, h: 0 }));
    const quiet = new Float32Array(QUIET * 4), pane = new Float32Array(8);
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let frame = 0, last = performance.now(), clock = 0, drawn = still ? 2 : 0, slow = 0;
    let mid = -1, people = 8, beat = 99;

    const draw = (now: number) => {
      const gap = now - last;
      const dt = Math.min(0.05, gap / 1000);
      last = now; clock += dt; beat += dt * 2.9;
      drawn = Math.min(2, drawn + dt * (0.3 + drawn * 0.35));
      slow = gap > 26 && gap < 200 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 60 && quality > 1) { quality = Math.max(1, quality - 0.5); slow = 0; size(); }

      const vh = innerHeight, y0 = scrollY;
      // The page itself moves with the finger; the engraving's change of shape follows it, eased.
      const want = y0 + vh / 2;
      mid = mid < 0 || still ? want : Math.abs(want - mid) > vh * 4 ? want : damp(mid, want, 4.5, dt);
      people = still ? Number(peopleEl?.dataset.people ?? 8) : damp(people, Number(peopleEl?.dataset.people ?? 8), 5, dt);
      mouse.x = damp(mouse.x, mouse.tx, 3, dt); mouse.y = damp(mouse.y, mouse.ty, 3, dt);

      els.forEach((el, k) => {
        if (!el) return;
        const r = el.getBoundingClientRect(), b = boxes[k];
        b.x = r.left; b.y = r.top; b.w = r.width; b.h = r.height;
      });
      const view = { W, H: vh, phone: W < 768, people };
      let k = 0, u = 0;
      for (let j = 0; j < STOPS.length; j++) {
        const [from, to] = STOPS[j].hold(boxes[j].y + y0, boxes[j].h, vh);
        if (mid < from) break;
        k = j; u = 0;
        if (mid > to && j < STOPS.length - 1) {
          const next = STOPS[j + 1].hold(boxes[j + 1].y + y0, boxes[j + 1].h, vh)[0];
          u = clamp((mid - to) / Math.max(1, next - to));
        }
      }
      const a = STOPS[k].at(boxes[k], view);
      if (u > 0) {
        const b = STOPS[k + 1].at(boxes[k + 1], view);
        const e = u * u * u * (u * (u * 6 - 15) + 10);
        for (const key of KEYS) a[key] = lerp(a[key], b[key], e);
      }

      let n = 0;
      quiet.fill(-9999);
      for (const el of hushEls) {
        if (n >= QUIET) break;
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100 || !r.width) continue;
        quiet.set([r.left - 12, r.top - 12, r.right + 12, r.bottom + 12], n++ * 4);
      }
      corners.forEach((el, j) => { const r = el.getBoundingClientRect(); pane[j * 2] = r.left; pane[j * 2 + 1] = r.top; });

      gl.uniform4f(U.A, a.x, a.y, a.R, a.roll); gl.uniform4f(U.B, a.amp, a.gap, a.rot, a.tilt);
      gl.uniform4f(U.C, a.alpha, a.from, mouse.x, mouse.y);
      gl.uniform1f(U.t, clock); gl.uniform1f(U.draw, drawn);
      gl.uniform3f(U.beat, beat, clamp(1.4 - beat / 8), 0);
      gl.uniform4fv(U.quiet, quiet); gl.uniform2fv(U.pane, pane);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2, BANDS * LINES);
    };

    const loop = (now: number) => { draw(now); frame = requestAnimationFrame(loop); };
    const go = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (still) draw(last);
      else if (!document.hidden) frame = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") { mouse.tx = (e.clientX / innerWidth) * 2 - 1; mouse.ty = (e.clientY / innerHeight) * 2 - 1; } };
    const onSize = () => { size(); if (still) go(); };
    const onGuest = () => { beat = 0; };
    size();
    addEventListener("resize", onSize);
    addEventListener("cf-guest", onGuest);
    document.addEventListener("visibilitychange", go);
    if (still) addEventListener("scroll", go, { passive: true });
    else addEventListener("pointermove", onMove, { passive: true });
    canvas.dataset.on = "";
    go();
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", onSize);
      removeEventListener("cf-guest", onGuest);
      document.removeEventListener("visibilitychange", go);
      removeEventListener("scroll", go);
      removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="cf-v2-engraving" />;
}
