"use client";

import { useEffect, useRef } from "react";

/* One bundle of light runs the length of the page. It is pinched to a point beside the headline, fans out,
   drops out of focus behind anything you read, sharpens again in the gaps, and closes into a ring at the end.

   How it works: the bundle's spine is a list of knots tied to real sections (KNOTS). Each frame the CPU samples the
   part of the spine that is on screen; the vertex shader lays every strand along it as a thin ribbon. "Out of focus"
   is not a filter: the ribbons get wide and faint, so it costs less than the sharp state, not more.
   No WebGL: the canvas stays empty and the page is plain near-black. Reduced motion: one still frame per scroll. */

const SAMPLES = 96;
const STRANDS = 120;
const DUST = 220;
const RING_LAYERS = 40;
const RING_DOTS = 520;

type Knot = { sel: string; at: number; x: number; spread: number; soft: number; power: number; mx?: number };

/** `at`: 0 top of the section, 1 bottom. `x` and `spread`: share of the window width (`mx`: x on phones). */
const KNOTS: Knot[] = [
  { sel: "#top", at: -0.25, x: 1.5, spread: 0.26, soft: 0, power: 0.8, mx: 1.6 },
  { sel: "#top", at: 0.1, x: 0.86, spread: 0.17, soft: 0, power: 0.9, mx: 1.45 },
  { sel: "#top", at: 0.62, x: 0.475, spread: 0.008, soft: 0, power: 1, mx: 0.52 },
  { sel: "#top", at: 0.94, x: 0.68, spread: 0.12, soft: 0, power: 0.9, mx: 1.1 },
  { sel: "#use-cases", at: 0.45, x: 1.12, spread: 0.12, soft: 0.5, power: 0.6 },
  { sel: "#office", at: 0.12, x: 0.82, spread: 0.2, soft: 1, power: 0.7 },
  { sel: "#office", at: 0.6, x: 0.16, spread: 0.2, soft: 1, power: 0.75 },
  { sel: "#plate", at: 0.05, x: 0.6, spread: 0.12, soft: 0.5, power: 0.8 },
  { sel: "#till", at: 0.05, x: 0.9, spread: 0.18, soft: 1, power: 0.7 },
  { sel: "#till", at: 0.5, x: 0.66, spread: 0.2, soft: 1, power: 0.85 },
  { sel: "#till", at: 0.98, x: 0.86, spread: 0.16, soft: 1, power: 0.7 },
  { sel: "#details", at: 0.55, x: 0.95, spread: 0.2, soft: 1, power: 0.7 },
  { sel: "#details", at: 0.97, x: 0.7, spread: 0.07, soft: 0.02, power: 0.8 },
  { sel: "#pricing", at: 0.14, x: 0.92, spread: 0.16, soft: 0.9, power: 0.8 },
  { sel: "#pricing", at: 0.6, x: 0.62, spread: 0.24, soft: 1, power: 0.75 },
  { sel: "#faq", at: 0.5, x: 0.12, spread: 0.16, soft: 1, power: 0.7 },
  { sel: "#demo", at: 0.5, x: 0.85, spread: 0.2, soft: 1, power: 0.7 },
  { sel: "#start", at: -0.06, x: 0.66, spread: 0.06, soft: 0.02, power: 0.8 },
  { sel: "#start", at: 0.075, x: 0.5, spread: 0.012, soft: 0, power: 0.5 },
  { sel: "#start", at: 0.105, x: 0.485, spread: 0.02, soft: 0, power: 0 },
  { sel: "#start", at: 1.4, x: 0.5, spread: 0.1, soft: 0, power: 0 },
];

/* Shared by strands and dust: where strand `o` sits at sample `i`. S = x, y, spread, soft + 2 * power step. */
const PATH = `precision highp float;
uniform vec4 S[${SAMPLES}];uniform vec2 r;uniform vec2 m;uniform float t,d0,dd,q,rv,pd;
vec4 at(float i){return S[int(clamp(i,0.,${SAMPLES - 1}.)+.5)];}
float soft(vec4 s){return min(1.,fract(s.w)*1.02);}
float power(vec4 s){return floor(s.w)/50.;}
vec2 P(float i,float o,float f){
vec4 s=at(i);vec2 g=at(i+1.).xy-at(i-1.).xy;vec2 n=normalize(vec2(g.y,-g.x)+vec2(1e-4,0.));
float d=d0+i*dd;
float w=o+.2*sin(d*.0031+f*6.28+t*.35)+.1*sin(d*.0073-f*9.+t*.22);
vec2 p=s.xy+n*w*s.z;
vec2 k=p-m;float e=exp(-dot(k,k)/(170.*170.*q*q));
return p+normalize(k+vec2(.01))*e*26.*q*(1.-soft(s));}
float shown(float i){return smoothstep(rv,rv-420.*q,abs(d0+i*dd-pd));}
vec3 tone(float c,float hot){
vec3 a=c<.5?vec3(1.,.27,.03):c<.74?vec3(.82,.15,.03):c<.87?vec3(1.,.56,.34):vec3(.30,.42,.95);
return mix(a,vec3(1.,.66,.46),hot);}`;

const STRAND_V = `${PATH}
attribute vec4 a;attribute vec3 b;uniform float halo;varying float v;varying vec4 c;
void main(){float i=a.x,o=a.z,f=a.w;vec4 s=at(i);float z=soft(s);
vec2 p=P(i,o,f),g=P(i+1.,o,f)-P(i-1.,o,f);vec2 n=normalize(vec2(-g.y,g.x)+vec2(1e-4,0.));
float w=(halo>.5?11.:mix(1.35+b.x*.7,64.+b.x*46.,z))*q;
float d=d0+i*dd;
float run=exp(-pow((fract(d/(1500.*q)-t*(.05+.05*b.x)+f)-.5)*11.,2.));
float al=power(s)*(.34+.5*b.x)*(1.+1.5*run*(1.-z))*mix(1.,2.3,z)/(1.+50.*z);
al*=mix(1.,step(b.z,.42),smoothstep(.2,.6,z));
if(halo>.5)al*=.085*(1.-z);
float edge=smoothstep(0.,6.,i)*smoothstep(${SAMPLES - 1}.,${SAMPLES - 7}.,i);
c=vec4(tone(b.y,(1.-smoothstep(.0,.05,s.z/r.x))*.62*(1.-z)+run*.25*(1.-z)),al*shown(i)*edge);
v=a.y;vec2 x=(p+n*a.y*w)/r*2.-1.;gl_Position=vec4(x.x,-x.y,0.,1.);}`;

const STRAND_F = `precision highp float;varying float v;varying vec4 c;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){float g=exp(-v*v*4.5)-.011;vec3 o=c.rgb*c.a*max(g,0.);
gl_FragColor=vec4(o+(h(gl_FragCoord.xy)-.5)*.0009*step(.0001,c.a),1.);}`;

const DUST_V = `${PATH}
attribute vec4 a;varying vec4 c;
void main(){float i=fract(a.x+t*.006*(.4+a.y)-d0/(dd*${SAMPLES}.))*${SAMPLES - 1}.;float j=floor(i);vec4 s=at(j);
vec2 p=mix(P(j,a.z*1.7,a.w),P(j+1.,a.z*1.7,a.w),i-j)+vec2(a.y-.5,a.w-.5)*26.*q;
float big=step(.93,a.y);
gl_PointSize=(big>.5?13.:1.3+a.w*2.)*q;
float tw=.45+.55*sin(t*(.8+a.y*1.6)+a.w*40.);
c=vec4(tone(a.w,.35),power(s)*(1.-soft(s)*.85)*tw*(big>.5?.13:.8)*shown(j));
gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);}`;

const DOT_F = `precision highp float;varying vec4 c;
void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb*c.a*smoothstep(1.,.35,d),1.);}`;

/* The ring: forty loops of dots, each a little out of step with the next, so they weave into a mesh. */
const RING_V = `precision highp float;attribute vec2 a;uniform vec2 r,o,m;uniform float R,t,q,k;varying vec4 c;
void main(){float g=a.x,j=a.y;float l=j*2.6;
float n=sin(g*3.+t*.5+l)*.45+sin(g*5.-t*.38+l*1.7)*.3+sin(g*11.+t*.6-l*2.2)*.14+sin(g*19.-t*.5+l*3.)*.07;
float rad=R*(1.+n*(.035+.12*j)+(j-.35)*.05)*mix(.72,1.,k);
vec2 e=vec2(cos(g),sin(g));vec2 p=o+e*rad;
vec2 h=p-m;p+=normalize(h+.01)*exp(-dot(h,h)/(150.*150.*q*q))*30.*q;
float lit=.35+.65*pow(.5+.5*sin(g*2.-t*.45+l*.5),2.);
float cool=smoothstep(.15,.95,e.y);
vec3 hue=mix(mix(vec3(1.,.27,.03),vec3(1.,.55,.32),j*j),vec3(.30,.42,.95),cool*.8);
c=vec4(hue,k*lit*mix(1.2,.5,j));
gl_PointSize=(1.7+.9*(1.-j))*q;
gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);}`;

/** The same page always draws the same strands. */
function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

type Placed = { y: number; x: number; spread: number; soft: number; power: number };

/** Hermite interpolation with finite-difference slopes: passes through every knot, bends smoothly between. */
function curve(ks: Placed[], i: number, u: number, key: "x" | "spread") {
  const a = ks[i], b = ks[i + 1], h = b.y - a.y;
  const slope = (j: number) => {
    const p = ks[Math.max(0, j - 1)], n = ks[Math.min(ks.length - 1, j + 1)];
    return (n[key] - p[key]) / Math.max(1, n.y - p.y);
  };
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * a[key] + (u3 - 2 * u2 + u) * h * slope(i) + (3 * u2 - 2 * u3) * b[key] + (u3 - u2) * h * slope(i + 1);
}

export function Strands() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { antialias: false, alpha: false, depth: false, powerPreference: "high-performance" });
    if (!canvas || !gl) return;

    const program = (vs: string, fs: string) => {
      const p = gl.createProgram()!;
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        gl.attachShader(p, s);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
      const seen = new Map<string, WebGLUniformLocation | null>();
      return { p, u: (n: string) => (seen.has(n) ? seen.get(n)! : (seen.set(n, gl.getUniformLocation(p, n)), seen.get(n)!)) };
    };
    const strand = program(STRAND_V, STRAND_F);
    const dust = program(DUST_V, DOT_F);
    const ring = program(RING_V, DOT_F);
    if (!strand || !dust || !ring) return;

    const buffer = (data: number[]) => {
      const b = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      return b;
    };
    const rnd = random(4127);
    const sv: number[] = [];
    const si: number[] = [];
    for (let k = 0; k < STRANDS; k++) {
      const o = (rnd() + rnd() + rnd()) * 0.8 - 1.2, f = rnd(), w = rnd(), hue = rnd(), keep = rnd();
      const base = sv.length / 7;
      for (let i = 0; i < SAMPLES; i++) {
        for (const side of [-1, 1]) sv.push(i, side, o, f, w, hue, keep);
        if (i) {
          const v = base + i * 2;
          si.push(v - 2, v - 1, v, v, v - 1, v + 1);
        }
      }
    }
    const strandBuf = buffer(sv);
    const index = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(si), gl.STATIC_DRAW);
    const dustBuf = buffer(Array.from({ length: DUST }, () => [rnd(), rnd(), rnd() * 2 - 1, rnd()]).flat());
    const ringBuf = buffer(
      Array.from({ length: RING_LAYERS * RING_DOTS }, (_, i) => {
        const j = Math.floor(i / RING_DOTS) / (RING_LAYERS - 1);
        return [((i % RING_DOTS) / RING_DOTS) * Math.PI * 2, j];
      }).flat(),
    );
    const bind = (p: WebGLProgram, buf: WebGLBuffer, parts: [string, number][]) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      const stride = parts.reduce((s, [, n]) => s + n, 0) * 4;
      let off = 0;
      for (const [name, n] of parts) {
        const loc = gl.getAttribLocation(p, name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, n, gl.FLOAT, false, stride, off);
        off += n * 4;
      }
    };

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let quality = 1;
    let q = 1, W = 0, H = 0;
    let knots: Placed[] = [];
    let pinch = 0;
    let end = { x: 0, y: 0, R: 0, top: Infinity, h: 1 };
    const size = () => {
      q = Math.min(devicePixelRatio || 1, 1.5) * quality;
      W = canvas.width = Math.round(innerWidth * q);
      H = canvas.height = Math.round(innerHeight * q);
      gl.viewport(0, 0, W, H);
    };
    const place = () => {
      const phone = innerWidth < 768;
      const list: Placed[] = [];
      KNOTS.forEach((k, i) => {
        const el = document.querySelector(k.sel);
        if (!el) return;
        const b = el.getBoundingClientRect();
        const y = b.top + scrollY + b.height * (phone && i === 2 ? 0.72 : k.at);
        if (list.length && y <= list[list.length - 1].y) return;
        if (i === 2) pinch = y;
        // On a phone the copy fills the width, so soft light hugs the nearer edge instead of running under it.
        const x = !phone ? k.x : (k.mx ?? (k.soft < 0.8 ? k.x : k.x > 0.5 ? k.x + 0.22 : k.x - 0.2));
        list.push({ y, x: x * innerWidth, spread: k.spread * innerWidth * (phone ? 1.5 : 1), soft: k.soft, power: k.power * (phone ? 0.75 : 1) });
      });
      knots = list;
      const s = document.querySelector("#start")?.getBoundingClientRect();
      if (s) end = { x: innerWidth / 2, y: s.top + scrollY + s.height / 2, R: Math.min(innerWidth * (phone ? 0.56 : 0.36), s.height * 0.41), top: s.top + scrollY, h: s.height };
    };
    size();
    place();

    const S = new Float32Array(SAMPLES * 4);
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    let clock = 20;
    let reveal = still ? 1e6 : 0;
    let last = performance.now();
    let slow = 0;
    let frame = 0;

    const draw = (now: number) => {
      const gap = now - last;
      const dt = Math.min(0.05, gap / 1000);
      last = now;
      clock += dt;
      // Two seconds of dropped frames: drop resolution rather than smoothness.
      slow = gap > 30 && gap < 200 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 70 && quality > 0.5) {
        quality -= 0.25;
        slow = 0;
        size();
      }
      // The opening is for the top of the page. Arriving deeper, or scrolling off early, finds the light already there.
      if (scrollY > innerHeight * 0.6) reveal = 1e6;
      if (reveal < 1e6) {
        reveal += dt * (500 + reveal * 1.9);
        if (reveal > 9000) reveal = 1e6;
      }
      mouse.x += (mouse.tx - mouse.x) * 0.12;
      mouse.y += (mouse.ty - mouse.y) * 0.12;

      const y0 = scrollY;
      const vh = innerHeight;
      // Samples sit on a grid fixed to the page, so strands scroll with it instead of swimming over it.
      const step = (vh * 1.5) / (SAMPLES - 1);
      const from = Math.floor((y0 - vh * 0.25) / step) * step;
      let k = 0;
      for (let i = 0; i < SAMPLES; i++) {
        const y = from + i * step;
        while (k < knots.length - 2 && y > knots[k + 1].y) k++;
        const a = knots[k], b = knots[k + 1];
        if (!a || !b) return;
        const u = Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y)));
        const e = u * u * (3 - 2 * u);
        S[i * 4] = curve(knots, k, u, "x") * q;
        S[i * 4 + 1] = (y - y0) * q;
        S[i * 4 + 2] = Math.max(innerWidth * 0.005, curve(knots, k, u, "spread")) * q;
        S[i * 4 + 3] = Math.floor((a.power + (b.power - a.power) * e) * 50) + Math.min(0.98, a.soft + (b.soft - a.soft) * e);
      }

      gl.clearColor(0.039, 0.039, 0.035, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
      const path = (g: typeof strand) => {
        gl.useProgram(g.p);
        gl.uniform4fv(g.u("S"), S);
        gl.uniform2f(g.u("r"), W, H);
        gl.uniform2f(g.u("m"), mouse.x * q, mouse.y * q);
        gl.uniform1f(g.u("t"), clock);
        gl.uniform1f(g.u("d0"), from * q);
        gl.uniform1f(g.u("dd"), step * q);
        gl.uniform1f(g.u("q"), q);
        gl.uniform1f(g.u("rv"), reveal * q);
        gl.uniform1f(g.u("pd"), pinch * q);
      };
      path(strand);
      bind(strand.p, strandBuf, [["a", 4], ["b", 3]]);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
      for (const halo of [1, 0]) {
        gl.uniform1f(strand.u("halo"), halo);
        gl.drawElements(gl.TRIANGLES, si.length, gl.UNSIGNED_SHORT, 0);
      }
      path(dust);
      bind(dust.p, dustBuf, [["a", 4]]);
      gl.drawArrays(gl.POINTS, 0, DUST);

      const near = Math.min(1, Math.max(0, (y0 + vh - end.top) / (end.h * 0.85)));
      if (near > 0.02) {
        gl.useProgram(ring.p);
        gl.uniform2f(ring.u("r"), W, H);
        gl.uniform2f(ring.u("o"), end.x * q, (end.y - y0) * q);
        gl.uniform2f(ring.u("m"), mouse.x * q, mouse.y * q);
        gl.uniform1f(ring.u("R"), end.R * q);
        gl.uniform1f(ring.u("t"), clock);
        gl.uniform1f(ring.u("q"), q);
        gl.uniform1f(ring.u("k"), near * near * (3 - 2 * near));
        bind(ring.p, ringBuf, [["a", 2]]);
        gl.drawArrays(gl.POINTS, 0, RING_LAYERS * RING_DOTS);
      }
    };

    const loop = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };
    const go = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (still) draw(performance.now());
      else if (!document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      }
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (mouse.x < -999) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      }
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
    };
    const onResize = () => {
      size();
      place();
      if (still) go();
    };
    // Sections change height (an answer opens, a font lands): the knots follow.
    const ro = new ResizeObserver(() => {
      place();
      if (still) go();
    });
    ro.observe(document.body);
    addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", go);
    if (still) addEventListener("scroll", go, { passive: true });
    else addEventListener("pointermove", onMove, { passive: true });
    canvas.dataset.on = "";
    go();

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", go);
      removeEventListener("scroll", go);
      removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="cf-v2-strands" />;
}
