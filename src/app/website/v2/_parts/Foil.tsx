"use client";

import { useEffect, useRef } from "react";
import { clamp, damp, lerp, reduced } from "./useScrollRaf";

/**
 * The foil in Counterfoil: one long strip of ember metal with a ticket's perforation, torn edge and engraving. It turns
 * through the page in real depth and catches a moving light. Each section gives it eight points to pass through; between
 * sections the points glide, so the strip is never cut or swapped, only bent into its next shape.
 */
const N = 8;
/** x, y and z in px, and how far the strip has turned over there (radians). */
type Point = [x: number, y: number, z: number, turn: number];
type Pose = { pts: Point[]; width: number; light: number };
type Box = { x: number; y: number; w: number; h: number };
type View = { W: number; H: number; phone: boolean; people: number };
type Stop = {
  sel: string;
  /** Page positions of the middle of the screen between which this shape holds. */
  hold: (top: number, h: number, H: number) => [number, number];
  at: (b: Box, v: View) => Pose;
};

/** Where the top of a pinned stage is while its tall wrapper scrolls past. */
const pinned = (b: Box, H: number) => (b.y > 0 ? b.y : Math.min(0, b.y + b.h - H));
/** Points as shares of the screen, measured from `top`. */
const shape = (v: View, top: number, width: number, light: number, pts: Point[]): Pose => ({ width, light, pts: pts.map(([x, y, z, a]) => [x * v.W, top + y * v.H, z, a]) });
/** An open loop about a centre, both ends leading off the right of the screen. */
const loop = (end: number, cx: number, cy: number, rx: number, ry: number, width: number, turn: number, light = 1): Pose => ({
  width, light,
  pts: Array.from({ length: N }, (_, i): Point => {
    const a = -0.9 - (i / (N - 1)) * 5.1;
    if (i === 0) return [end + 260, cy - ry * 1.55, -260, turn];
    if (i === N - 1) return [end + 260, cy + ry * 0.75, -160, turn + i * 0.92];
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, Math.sin(a * 1.5) * rx * 0.35 - 60, turn + i * 0.92];
  }),
});

const STOPS: Stop[] = [
  {
    sel: "#top",
    hold: (y, h, H) => [y - H, y + H * 0.6],
    // Below 1024px the copy sits above the screens, so the strip comes in underneath it.
    at: (b, v) => v.W < 1024
      ? shape(v, b.y, Math.min(210, 60 + v.W * 0.16), 1, [[1.4, 0.4, -200, 0], [1.05, 0.55, -160, 0.7], [0.75, 0.62, -100, 1.6], [0.3, 0.78, 0, 2.6], [0.1, 1.05, 60, 3.6], [0.5, 1.32, 40, 4.5], [0.95, 1.3, 0, 5.4], [1.5, 1.1, -60, 6.2]])
      : shape(v, b.y, Math.min(v.H * 0.3, v.W * 0.19), 1, [[1.22, -0.22, -420, -0.5], [0.99, -0.04, -300, 0.35], [0.76, 0.09, -190, 1.25], [0.575, 0.32, -40, 2.35], [0.545, 0.7, 70, 3.35], [0.68, 0.98, 130, 4.2], [0.9, 0.93, 60, 5.2], [1.24, 0.62, -80, 6.1]]),
  },
  {
    sel: "#office",
    hold: (y, h, H) => [y + H * 0.2, y + H * 0.9],
    at: (b, v) => v.phone
      ? shape(v, b.y, 70, 0.6, [[1.5, -0.2, -200, 0], [1.2, -0.05, -160, 0.8], [1.0, 0.05, -100, 1.7], [0.92, 0.18, 0, 2.6], [1.02, 0.3, 0, 3.5], [1.2, 0.3, 0, 4.3], [1.4, 0.2, -60, 5.2], [1.6, 0.1, -100, 6]])
      : shape(v, b.y, 150, 0.95, [[1.2, -0.3, -400, 0], [1.02, -0.08, -320, 0.8], [0.8, 0.02, -220, 1.8], [0.68, 0.2, -80, 2.9], [0.8, 0.36, 0, 3.8], [0.97, 0.3, -40, 4.7], [1.02, 0.12, -140, 5.6], [1.25, 0.02, -260, 6.4]]),
  },
  {
    sel: "#plate",
    hold: (y, h, H) => [y + H * 0.24, y + h - H * 0.5],
    at: (b, { W, H, phone }) => loop(W, W / 2, b.y + H / 2, phone ? W * 0.4 : H * 0.42, phone ? W * 0.42 : H * 0.36, phone ? 74 : 150, 0.4),
  },
  {
    sel: "#till",
    hold: (y, h, H) => [y + H * 0.35, y + h - H * 0.5],
    at: (b, v) => v.phone
      ? shape(v, 0, 90, 0.35, [[-0.5, 0.7, -100, 0], [-0.15, 0.62, -60, 0.8], [0.1, 0.5, 0, 1.6], [0.35, 0.46, 0, 2.5], [0.6, 0.54, 0, 3.3], [0.85, 0.55, 0, 4.1], [1.15, 0.45, -60, 5], [1.5, 0.35, -100, 6]])
      : shape(v, pinned(b, v.H), 165, 1, [[1.25, 0.02, -360, 0.2], [1.02, 0.1, -260, 1], [0.8, 0.14, -200, 1.9], [0.555, 0.32, -60, 2.9], [0.53, 0.68, 40, 3.8], [0.7, 0.9, 80, 4.7], [0.92, 0.78, 20, 5.6], [1.25, 0.5, -120, 6.4]]),
  },
  {
    sel: "#details",
    hold: (y, h, H) => [y + H * 0.35, y + h - H * 0.5],
    at: (b, v) => shape(v, b.y + b.h - v.H * 0.12, v.phone ? 60 : 130, 0.7, [[1.3, -0.5, -300, 0], [1.08, -0.3, -240, 0.8], [0.98, -0.05, -160, 1.7], [0.8, 0.1, -60, 2.6], [0.55, 0.06, 0, 3.4], [0.3, 0.12, 0, 4.2], [0.02, 0.05, -60, 5.1], [-0.3, -0.05, -120, 6]]),
  },
  {
    sel: "#pricing",
    hold: (y, h, H) => [y + H * 0.3, y + H * 0.8],
    // The more people selling, the wider the loop.
    at: (b, { W, phone, people }) => {
      const R = (84 + Math.min(30, people) * 4.6) * (phone ? 0.5 : 1);
      return loop(W, W * (phone ? 1.02 : 0.83), b.y + (phone ? 120 : 196), R * 1.35, R * 0.92, R * 0.95, 0.5, phone ? 0.6 : 1);
    },
  },
  { sel: "#faq", hold: (y, h, H) => [y + H * 0.3, y + h - H * 0.4], at: (b, v) => shape(v, b.y + b.h * 0.5 - v.H * 0.2, v.phone ? 60 : 130, 0.6, [[-0.3, -0.4, -260, 0], [-0.08, -0.12, -200, 0.8], [0.06, 0.12, -100, 1.8], [0.17, 0.34, 0, 2.8], [0.1, 0.56, 40, 3.7], [-0.04, 0.6, 0, 4.6], [-0.18, 0.5, -60, 5.4], [-0.4, 0.4, -120, 6.2]]) },
  { sel: "#demo", hold: (y, h, H) => [y + H * 0.3, y + h - H * 0.4], at: (b, v) => shape(v, b.y + b.h * 0.5 - v.H * 0.5, v.phone ? 60 : 150, 0.7, [[0.4, -0.2, -300, 0], [0.7, -0.06, -240, 0.8], [0.93, 0.08, -140, 1.8], [1.0, 0.36, 0, 2.7], [0.97, 0.68, 40, 3.6], [0.84, 0.96, 0, 4.5], [0.6, 1.08, -80, 5.4], [0.3, 1.2, -160, 6.2]]) },
  {
    sel: "#start",
    hold: (y, h, H) => [y + H * 0.32, y + h * 9],
    // Round the card. Stacked below 1024px, so there it goes behind the lower half.
    at: (b, { W, H }) => (W < 1024 ? loop(W, W * 0.5, b.y + b.h * 0.7, Math.min(330, W * 0.46), Math.min(330, W * 0.62), Math.min(130, W * 0.24), 0.2) : loop(W, W / 2 + 0.285 * Math.min(W - 64, 1200), b.y + b.h * 0.5, Math.min(H * 0.37, W * 0.24), H * 0.38, 190, 0.2)),
  },
];

const ALONG = 520, ACROSS = 28, QUIET = 8, MEASURE = 48;
/** Text the foil stays dark behind. The FAQ and the demo form are shared with v1, so they are named here instead. */
const HUSH = "[data-quiet], #faq h2, #faq .border-b, #demo .cf-demo-copy, #details ul, #till ol > li > div:last-child";

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec2 q;           // along 0..1, across -1..1
uniform vec4 P[${N}]; uniform float len[${MEASURE + 1}]; uniform vec2 r, m; uniform float t, half_;
out vec3 nor, tan_; out vec2 uv; out vec2 scr; out float al;
vec4 mid(float s){
  float f=clamp(s,0.,1.)*${N - 1}.; int i=min(int(f),${N - 2}); float u=f-float(i);
  vec4 a=P[max(i-1,0)],b=P[i],c=P[i+1],d=P[min(i+2,${N - 1})];
  return .5*(2.*b+(c-a)*u+(2.*a-5.*b+4.*c-d)*u*u+(3.*b-a-3.*c+d)*u*u*u);
}
vec3 pos(float s,float v){
  vec4 c=mid(s), e=mid(s+.004), g=mid(s-.004);
  vec3 T=normalize(e.xyz-g.xyz+1e-4);
  vec3 B=normalize(vec3(T.y,-T.x,0.)+vec3(0.,0.,1e-4)), Z=cross(B,T);
  // A slow turn travels down the strip; the sheet itself flexes across its width.
  float a=c.w+.34*sin(s*7.-t*.42)+.12*sin(s*17.+t*.31);
  vec3 W=B*cos(a)+Z*sin(a), K=cross(T,W);
  float flex=half_*(.20*v*v*sin(s*9.-t*.5)+.075*sin(v*3.6+s*21.-t*.75)+.03*sin(v*7.-s*46.+t*.6));
  vec3 p=c.xyz+vec3(sin(t*.21+s*5.),cos(t*.26+s*4.),0.)*9.;
  return p+W*half_*v+K*flex;
}
void main(){
  float s=q.x, v=q.y, h=.0016;
  vec3 p=pos(s,v), du=pos(s+h,v)-pos(s-h,v), dv=pos(s,v+.03)-pos(s,v-.03);
  tan_=normalize(du); nor=normalize(cross(du,dv));
  // The page is the lens: the pointer moves it a little.
  p.xy+=m*p.z*.09;
  float f=1300./(1300.-min(p.z,700.));
  scr=(p.xy-r*.5)*f+r*.5;
  gl_Position=vec4(scr/r*2.-1.,-p.z/2400.,1.); gl_Position.y*=-1.;
  float k=clamp(s,0.,1.)*${MEASURE}.; int i=min(int(k),${MEASURE - 1});
  al=mix(len[i],len[i+1],k-float(i)); uv=vec2(s,v);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec3 nor, tan_; in vec2 uv, scr; in float al; out vec4 o;
uniform vec4 quiet[${QUIET}]; uniform float t, half_, light, draw; uniform vec2 m; uniform vec2 beat;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
// A dark studio: one long warm softbox overhead, a rose strip to the right, a cool edge to the left, ember from the floor.
vec3 studio(vec3 R){
  float sway=.22*sin(t*.23)+m.x*.25;
  float key=R.y+.42+R.x*.35+sway, key2=key-.40;
  vec3 c=vec3(1.,.93,.86)*(2.5*exp(-key*key*30.)+.9*exp(-key2*key2*130.)+.42*exp(-key*key*3.));
  float a=R.x-.62-sway*.6; c+=vec3(1.,.58,.46)*1.15*exp(-a*a*30.);
  float b=R.x+.80-sway*.4; c+=vec3(.52,.50,1.)*1.25*exp(-b*b*22.);
  c+=vec3(1.,.52,.26)*(.13+.42*smoothstep(-.3,.95,R.y));
  return c;
}
void main(){
  float across=(uv.y+1.)*half_, w2=half_*2., px=max(fwidth(across),.4), k=clamp(half_/90.,.45,1.4);
  // The ticket's own edges: torn teeth on one side, a clean cut on the other, a line of punched holes between.
  float tooth=abs(fract(al/(21.*k))-.5)*2.*10.*k*(1.-smoothstep(1.6,4.,px));
  float a=smoothstep(-px,px,across-tooth)*smoothstep(-px,px,w2-across-1.);
  vec2 hole=vec2((fract(al/(13.*k))-.5)*13.*k,across-32.*k);
  a*=smoothstep(-px,px,length(hole)-2.7*k);
  if(a<.01) discard;

  vec3 n=normalize(nor); bool back=n.z<0.; if(back) n=-n;
  vec3 T=normalize(tan_), W=normalize(cross(n,T));
  // Foil is never quite flat.
  vec2 c=vec2(al*.011,across*.02); float e=.35;
  float n0=noise(c),nx=noise(c+vec2(e,0.)),ny=noise(c+vec2(0.,e));
  n=normalize(n-(T*(nx-n0)+W*(ny-n0))*.17);
  vec3 R=vec3(2.*n.z*n.x,2.*n.z*n.y,2.*n.z*n.z-1.);
  float rim=pow(1.-n.z,3.);
  vec3 metal=back?vec3(.80,.36,.26):vec3(1.,.40,.10);
  // A bright light keeps its own colour; only the dimmer reflections take the metal's.
  vec3 st=studio(R); float hot=smoothstep(.7,2.4,max(st.r,st.b));
  vec3 col=st*mix(metal,vec3(1.),clamp(.08+.5*rim+.42*hot,0.,1.));
  // Security foil: the tint slides from gold through rose to violet as it turns.
  float g=dot(R.xy,vec2(.8,.6))*1.5+across/w2*.7+t*.03;
  float gs=.5+.5*sin(g*6.28);
  vec3 shift=mix(mix(vec3(1.,.70,.26),vec3(1.,.36,.50),smoothstep(0.,.6,gs)),vec3(.52,.42,1.),smoothstep(.72,1.,gs));
  col+=shift*(.05+.24*rim+.10*max(st.r,st.b)*(1.-hot));
  // Two engraved waves crossing, cut fine enough to be felt before they are seen.
  float u=across/w2, wv=.55*sin(al*.021)+.25*sin(al*.047);
  float l1=(u*22.+wv*2.2), l2=(u*22.-wv*2.2), f1=max(fwidth(l1),.04), f2=max(fwidth(l2),.04);
  float cut=(1.-smoothstep(0.,f1*1.3,abs(fract(l1)-.5)))*(1.-smoothstep(.25,.6,f1))+(1.-smoothstep(0.,f2*1.3,abs(fract(l2)-.5)))*(1.-smoothstep(.25,.6,f2));
  float field=smoothstep(40.*k,52.*k,across)*smoothstep(10.*k,22.*k,w2-across);
  col*=1.-cut*field*.17; col+=metal*cut*field*.05*light;
  // A guest let in runs down it as a glint.
  float gl=uv.x*1.15-beat.x; col+=vec3(1.,.8,.66)*exp(-gl*gl*260.)*beat.y*(.35+.65*max(0.,R.y+.5));
  // Far down the strip the studio light falls off.
  col*=light*mix(.62,1.,smoothstep(0.,.3,uv.x))*mix(.62,1.,smoothstep(1.,.75,uv.x));
  col=col/(1.+.32*max(col.r,max(col.g,col.b)));

  float hush=1.;
  for(int j=0;j<${QUIET};j++){vec4 b=quiet[j];vec2 d=max(max(b.xy-scr,scr-b.zw),0.);hush=min(hush,smoothstep(0.,72.,length(d)));}
  // The menu sits on the first strip of the screen.
  hush=min(hush,mix(.3,1.,smoothstep(40.,120.,scr.y)));
  col=mix(vec3(.039,.039,.035),col,mix(.05,1.,hush));
  a*=smoothstep(0.,.05,draw-uv.x);
  o=vec4(col*a,a);
}`;

export function Foil() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });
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
    const U = { P: at("P"), len: at("len"), r: at("r"), m: at("m"), t: at("t"), half: at("half_"), light: at("light"), draw: at("draw"), beat: at("beat"), quiet: at("quiet") };

    const verts = new Float32Array((ALONG + 1) * (ACROSS + 1) * 2);
    for (let i = 0, n = 0; i <= ALONG; i++) for (let j = 0; j <= ACROSS; j++) { verts[n++] = i / ALONG; verts[n++] = (j / ACROSS) * 2 - 1; }
    const tris = new Uint16Array(ALONG * ACROSS * 6);
    for (let i = 0, n = 0; i < ALONG; i++) for (let j = 0; j < ACROSS; j++) {
      const a = i * (ACROSS + 1) + j, b = a + ACROSS + 1;
      tris.set([a, b, a + 1, a + 1, b, b + 1], n); n += 6;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, tris, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0.039, 0.039, 0.035, 1);

    let W = 0, H = 0, quality = Math.min((devicePixelRatio || 1) * 1.4, 1.75);
    const size = () => {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.round(W * quality); canvas.height = Math.round(H * quality);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.r, W, H);
    };

    const els = STOPS.map((s) => document.querySelector<HTMLElement>(s.sel));
    const hushEls = [...document.querySelectorAll<HTMLElement>(HUSH)];
    const peopleEl = document.querySelector<HTMLElement>("[data-people]");
    const boxes: Box[] = STOPS.map(() => ({ x: 0, y: 0, w: 0, h: 0 }));
    const quiet = new Float32Array(QUIET * 4), pts = new Float32Array(N * 4), len = new Float32Array(MEASURE + 1);
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let frame = 0, last = performance.now(), clock = 6, drawn = still ? 1.2 : 0, slow = 0, feed = 0;
    let mid = -1, people = 8, beat = 9;

    const draw = (now: number) => {
      const gap = now - last, dt = Math.min(0.05, gap / 1000);
      last = now; clock += dt; beat += dt * 0.62; feed += dt * 7;
      drawn = Math.min(1.2, drawn + dt * (0.16 + (1.2 - drawn) * 0.6));
      slow = gap > 26 && gap < 200 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 60 && quality > 0.8) { quality = Math.max(0.8, quality - 0.35); slow = 0; size(); }

      const vh = innerHeight, y0 = scrollY, want = y0 + vh / 2;
      mid = mid < 0 || still || Math.abs(want - mid) > vh * 4 ? want : damp(mid, want, 4.2, dt);
      const p = Number(peopleEl?.dataset.people ?? 8);
      people = still ? p : damp(people, p, 5, dt);
      mouse.x = damp(mouse.x, mouse.tx, 2.6, dt); mouse.y = damp(mouse.y, mouse.ty, 2.6, dt);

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
      const b = u > 0 ? STOPS[k + 1].at(boxes[k + 1], view) : a;
      const e = u * u * u * (u * (u * 6 - 15) + 10);
      for (let i = 0; i < N; i++) for (let c = 0; c < 4; c++) pts[i * 4 + c] = lerp(a.pts[i][c], b.pts[i][c], e);
      // Holes and teeth keep their spacing however the strip is stretched.
      const on = (s: number, c: number) => {
        const f = s * (N - 1), i = Math.min(N - 2, Math.floor(f)), w = f - i;
        const [p0, p1, p2, p3] = [Math.max(i - 1, 0), i, i + 1, Math.min(i + 2, N - 1)].map((q) => pts[q * 4 + c]);
        return 0.5 * (2 * p1 + (p2 - p0) * w + (2 * p0 - 5 * p1 + 4 * p2 - p3) * w * w + (3 * p1 - p0 - 3 * p2 + p3) * w * w * w);
      };
      let [x, y, z] = [on(0, 0), on(0, 1), on(0, 2)];
      len[0] = feed;
      for (let i = 1; i <= MEASURE; i++) {
        const [X, Y, Z] = [on(i / MEASURE, 0), on(i / MEASURE, 1), on(i / MEASURE, 2)];
        len[i] = len[i - 1] + Math.hypot(X - x, Y - y, Z - z);
        [x, y, z] = [X, Y, Z];
      }

      let n = 0;
      quiet.fill(-9999);
      for (const el of hushEls) {
        if (n >= QUIET) break;
        const r = el.getBoundingClientRect();
        if (r.bottom < -140 || r.top > vh + 140 || !r.width) continue;
        quiet.set([r.left, r.top, r.right, r.bottom], n++ * 4);
      }

      gl.uniform4fv(U.P, pts); gl.uniform1fv(U.len, len); gl.uniform2f(U.m, mouse.x, mouse.y);
      gl.uniform1f(U.t, clock); gl.uniform1f(U.half, lerp(a.width, b.width, e) / 2);
      gl.uniform1f(U.light, lerp(a.light, b.light, e)); gl.uniform1f(U.draw, drawn);
      gl.uniform2f(U.beat, beat, clamp(1.3 - beat)); gl.uniform4fv(U.quiet, quiet);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, tris.length, gl.UNSIGNED_SHORT, 0);
    };

    const loopFrame = (now: number) => { draw(now); frame = requestAnimationFrame(loopFrame); };
    const go = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (still) draw(last);
      else if (!document.hidden) frame = requestAnimationFrame(loopFrame);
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

  return <canvas ref={ref} aria-hidden className="cf-v2-foil" />;
}
