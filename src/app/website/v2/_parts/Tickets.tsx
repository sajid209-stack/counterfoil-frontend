"use client";

import { useEffect, useRef } from "react";
import { LOGO_MARK } from "@/components/brand/logoArt";
import { COUNT, FORMATIONS, WHOLE, blank, clampPlan, place, type Pose } from "./stubs";
import { clamp, reduced, smooth } from "./useScrollRaf";

/* Paper, printed once into one texture: four guest halves and the stub. 6 texels to a ticket unit. */
const CELL_W = 1024, CELL_H = 512, U = 6, PAD_X = (CELL_W - 150 * U) / 2, PAD_Y = (CELL_H - 70 * U) / 2;
const SHOWS = [
  ["Planetarium Show", "11:00 AM", "Seat C6"],
  ["Heritage Walk", "4:30 PM", "Adult"],
  ["Badminton Court 1", "6:00 PM", "1 hour"],
  ["General Admission", "All day", "Family of 4"],
];

function print(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 2048; c.height = 2048;
  const g = c.getContext("2d")!;
  const torn = new Path2D(LOGO_MARK);
  const font = getComputedStyle(document.body).fontFamily || "sans-serif";
  SHOWS.forEach(([name, time, seat], i) => {
    // Clip to the cell: the cut-out below erases everything it touches.
    g.save();
    g.beginPath(); g.rect((i % 2) * CELL_W, Math.floor(i / 2) * CELL_H, CELL_W, CELL_H); g.clip();
    g.translate((i % 2) * CELL_W + PAD_X, Math.floor(i / 2) * CELL_H + PAD_Y);
    g.scale(U, U);
    // Unit 0 of this half is ticket unit 40. Its left edge is what is left when the mark is torn away.
    g.fillStyle = "#fff";
    g.beginPath(); g.roundRect(9, 0, 141, 70, [0, 9, 9, 0]); g.fill();
    g.globalCompositeOperation = "destination-out";
    g.save(); g.translate(-40, 0); g.fill(torn); g.restore();
    g.globalCompositeOperation = "source-over";
    g.fillStyle = "#1c1815";
    g.textBaseline = "alphabetic";
    g.font = `600 11px ${font}`; g.fillText(name, 38, 24);
    g.font = `600 19px ${font}`; g.fillText(time, 38, 47);
    g.fillStyle = "#6d655c"; g.font = `500 8px ${font}`; g.fillText(seat, 38, 60);
    g.fillStyle = "#1c1815";
    for (let y = 11, k = 0; y < 59; k++) { const h = 0.7 + ((k * 7) % 5) * 0.5; g.fillRect(132, y, 10, h); y += h + 1.1; }
    g.restore();
  });
  g.save(); g.translate(PAD_X, 2 * CELL_H + PAD_Y); g.scale(U, U); g.fillStyle = "#fff"; g.fill(torn); g.restore();
  return c;
}

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec2 q;
layout(location=1) in vec4 a;   // x y z scale
layout(location=2) in vec4 b;   // rx ry rz curl
layout(location=3) in vec4 c;   // cell, opacity, softness, heat
layout(location=4) in float d;  // pivot, in ticket units
uniform vec2 r; uniform float dpr;
out vec2 uv; out float shade; out float gloss; flat out vec4 k;
void main(){
  bool stub=c.x>3.5;
  // Units: the stub starts at 0, the guest's half at 40. The quad carries padding for soft edges.
  vec2 u=vec2(q.x*${(CELL_W / U).toFixed(3)}-${(PAD_X / U).toFixed(3)},q.y*${(CELL_H / U).toFixed(3)}-${(PAD_Y / U).toFixed(3)});
  if(stub) u.x*=.6;
  float ux=u.x;
  vec2 l=vec2(u.x+(stub?0.:40.)-d,u.y-35.);
  float z=b.w*l.x*l.x*.004; vec3 p=vec3(l,z);
  vec3 n=normalize(vec3(-b.w*l.x*.008,0.,1.));
  vec3 s=sin(b.xyz),o=cos(b.xyz);
  mat3 X=mat3(1,0,0, 0,o.x,s.x, 0,-s.x,o.x), Y=mat3(o.y,0,-s.y, 0,1,0, s.y,0,o.y), Z=mat3(o.z,s.z,0, -s.z,o.z,0, 0,0,1);
  mat3 M=X*Z*Y;
  p=M*(p*a.w)+a.xyz; n=M*n;
  float f=1150./(1150.-min(p.z,900.));
  vec2 v=(p.xy-r*.5)*f/(r*.5);
  gl_Position=vec4(v.x,-v.y,0.,1.);
  vec3 L=normalize(vec3(-.45,-.7,.75));
  float li=dot(n,L); if(n.z<0.) li=-li*.72;
  shade=.44+.7*max(li,0.);
  gloss=pow(max(0.,abs(dot(n,normalize(L+vec3(0,0,1))))),42.);
  float cell=stub?4.:floor(c.x+.5);
  vec2 at=vec2(mod(cell,2.),floor(cell*.5+.01))*vec2(${CELL_W}.,${CELL_H}.);
  uv=(at+vec2(ux*${U}.+${PAD_X}.,u.y*${U}.+${PAD_Y}.))/2048.;
  k=vec4(stub?1.:0.,c.y,c.z,c.w);
}`;
const FRAG = `#version 300 es
precision highp float;
in vec2 uv; in float shade; in float gloss; flat in vec4 k; uniform sampler2D tx; uniform vec2 pane[4]; uniform vec2 px; out vec4 o;
// 1 behind the dashboard's glass: its four corners on screen, clockwise.
float behind(){
  vec2 p=vec2(gl_FragCoord.x,px.y-gl_FragCoord.y)/px.x; float d=1e4;
  for(int i=0;i<4;i++){vec2 a=pane[i],e=pane[(i+1)%4]-a;d=min(d,(e.x*(p.y-a.y)-e.y*(p.x-a.x))/max(length(e),1.));}
  return clamp(d+.5,0.,1.);
}
void main(){
  float g=behind();
  vec4 t=textureLod(tx,uv,max(textureQueryLodish(uv),k.z*6.));
  if(g>0.){
    // Eight soft taps in a ring: a round blur, without the squares one coarse mip would show.
    vec4 w=textureLod(tx,uv,5.); const float R=34./2048.;
    for(int i=0;i<8;i++){float a=float(i)*.7854;w+=textureLod(tx,uv+vec2(cos(a),sin(a))*R,4.8);}
    t=mix(t,w/9.,g);
  }
  if(t.a<.004) discard;
  vec3 ink=t.rgb/max(t.a,.001);
  vec3 col=k.x>.5?mix(vec3(.105,.082,.068),vec3(1.,.29,.0),k.w)*(k.w>.02?mix(1.,shade,.9):shade)
                 :ink*vec3(.97,.93,.87)*shade;
  col+=gloss*(k.x>.5?vec3(.34,.17,.08)*k.w:vec3(.1));
  float al=t.a*k.y*mix(1.,.62,k.z)*mix(1.,.86,g);
  o=vec4(min(col,1.)*al,al);
}`.replace("textureQueryLodish(uv)", "lod(uv)").replace("void main(){", `float lod(vec2 p){vec2 x=dFdx(p)*2048.,y=dFdy(p)*2048.;return max(0.,.5*log2(max(dot(x,x),dot(y,y)))-.35);}
void main(){`);

const STRIDE = 13;
const SEG = 10;

/** The page's one moving picture: tickets. Sits behind everything, so frosted panels show them passing. */
export function Tickets() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });
    if (!canvas || !gl) return;
    const still = reduced();
    let dead = false, frame = 0;

    const prog = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return void console.error(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog); gl.useProgram(prog);
    const strip = new Float32Array((SEG + 1) * 4);
    for (let i = 0; i <= SEG; i++) strip.set([i / SEG, 0, i / SEG, 1], i * 4);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, strip, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const inst = gl.createBuffer();
    const max = COUNT + WHOLE;
    const raw = new Float32Array(max * STRIDE), sorted = new Float32Array(max * STRIDE);
    gl.bindBuffer(gl.ARRAY_BUFFER, inst);
    gl.bufferData(gl.ARRAY_BUFFER, sorted.byteLength, gl.DYNAMIC_DRAW);
    [4, 4, 4, 1].forEach((n, k) => {
      gl.enableVertexAttribArray(k + 1);
      gl.vertexAttribPointer(k + 1, n, gl.FLOAT, false, STRIDE * 4, k * 16);
      gl.vertexAttribDivisor(k + 1, 1);
    });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0.039, 0.039, 0.035, 1);

    let W = 0, H = 0, quality = Math.min(devicePixelRatio || 1, 1.75);
    const size = () => {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.round(W * quality); canvas.height = Math.round(H * quality);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(gl.getUniformLocation(prog, "r"), W, H);
      gl.uniform2f(gl.getUniformLocation(prog, "px"), canvas.width / W, canvas.height);
    };

    const els = FORMATIONS.map((f) => document.querySelector<HTMLElement>(f.sel));
    const planEl = document.querySelector<HTMLElement>("[data-plan]");
    const rects = FORMATIONS.map(() => ({ x: 0, y: 0, w: 0, h: 0 }));
    // Words come first: over these, tickets all but disappear.
    const quiet = [...document.querySelectorAll<HTMLElement>("[data-quiet], #faq > div, #demo .cf-demo")];
    const hush = quiet.map(() => ({ x: 0, y: 0, r: 0, b: 0 }));
    // The frost is done here, not with backdrop-filter: at high density Chrome stops blurring part-way across a pane
    // this large once it is tilted. The corners are read from the page, so the frost leans with the glass.
    const corners = [...document.querySelectorAll<HTMLElement>("[data-corner]")];
    const pane = new Float32Array(8), paneAt = gl.getUniformLocation(prog, "pane");
    const p: Pose = blank();
    const order = Array.from({ length: max }, (_, i) => i);
    const mouse = { x: -9999, y: 0 };
    let clock = 4, last = performance.now(), slow = 0, n = 0;

    const push = (x: number, y: number, z: number, s: number, rx: number, ry: number, rz: number, curl: number, cell: number, a: number, blur: number, heat: number, pivot: number) => {
      raw.set([x, y, z, s, rx, ry, rz, curl, cell, a, blur, heat, pivot], n++ * STRIDE);
    };

    const draw = (now: number) => {
      const gap = now - last;
      last = now;
      clock += Math.min(0.05, gap / 1000);
      slow = gap > 28 && gap < 200 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 70 && quality > 0.75) { quality = Math.max(0.75, quality - 0.35); slow = 0; size(); }

      const vh = innerHeight, mid = vh / 2;
      els.forEach((el, k) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        rects[k].x = r.left; rects[k].y = r.top; rects[k].w = r.width; rects[k].h = r.height;
      });
      corners.forEach((el, j) => {
        const c = el.getBoundingClientRect();
        pane[j * 2] = c.left; pane[j * 2 + 1] = c.top;
      });
      gl.uniform2fv(paneAt, pane);
      quiet.forEach((el, j) => {
        const q = el.getBoundingClientRect();
        hush[j].x = q.left; hush[j].y = q.top; hush[j].r = q.right; hush[j].b = q.bottom;
      });
      let k = 0, u = 0;
      for (let j = 0; j < FORMATIONS.length; j++) {
        // The till is pinned: its hold runs the length of the tall wrapper, not of the stage.
        const box = els[j]?.classList.contains("cf-v2-go-stick") ? els[j]!.parentElement!.getBoundingClientRect() : null;
        const [from, to] = FORMATIONS[j].hold(box ? box.top : rects[j].y, box ? box.height : rects[j].h, vh);
        if (mid < from) break;
        k = j;
        if (mid <= to || j === FORMATIONS.length - 1) { u = 0; continue; }
        const nx = FORMATIONS[j + 1];
        const nb = els[j + 1]?.classList.contains("cf-v2-go-stick") ? els[j + 1]!.parentElement!.getBoundingClientRect() : null;
        const next = nx.hold(nb ? nb.top : rects[j + 1].y, nb ? nb.height : rects[j + 1].h, vh)[0];
        u = clamp((mid - to) / Math.max(1, next - to));
      }

      const view = { W, H: vh, t: clock, phone: W < 768, plan: clampPlan(planEl?.dataset.plan) };
      n = 0;
      for (let i = 0; i < COUNT; i++) {
        place(p, i, k, u, rects, view);
        const seen = p.y > -260 && p.y < H + 260 && p.x > -260 && p.x < W + 260 && p.s > 0.02;
        if (!seen) continue;
        // Where it lands on the glass, not where it is in the room.
        const f = 1150 / (1150 - Math.min(p.z, 900)), sx = W / 2 + (p.x - W / 2) * f, sy = H / 2 + (p.y - H / 2) * f, m = 40 * p.s * f;
        for (const q of hush) {
          if (q.b < -80 || q.y > H + 80) continue;
          const out = Math.max(q.x - sx, sx - q.r, q.y - sy, sy - q.b);
          const see = 0.04 + 0.96 * smooth(m * 0.5, m * 1.5 + 12, out);
          p.a *= see; p.body *= see;
        }
        // The cursor is a draught: tickets lean away from it.
        const dx = p.x - mouse.x, dy = p.y - mouse.y, w = Math.exp(-(dx * dx + dy * dy) / 26000);
        p.x += dx * w * 0.22; p.y += dy * w * 0.22; p.rx += w * 0.5; p.z += w * 40;
        const curl = 0.35 * Math.sin(clock * 0.8 + i * 1.9) * (p.body > 0.01 || p.s > 0.6 ? 1 : 0.2);
        const e = smooth(0, 1, p.tear);
        if (p.body > 0.01 && i < WHOLE)
          // The guest's half goes with the guest: off to the right, turning over.
          push(p.x + e * 330 * p.s, p.y - e * 40 + e * e * 190, p.z + e * 130, p.s, p.rx + e * 0.9, p.ry - e * 1.3, p.rz + e * 0.75, curl, i % 4, p.body, p.blur, 0, 95 + e * 20);
        if (p.a > 0.01) push(p.x, p.y, p.z, p.s, p.rx, p.ry, p.rz, curl, 4, p.a, p.blur, p.heat, i < WHOLE && p.body > 0 ? 95 - e * 60 : 35);
      }
      order.length = n;
      for (let i = 0; i < n; i++) order[i] = i;
      order.sort((a, b) => raw[a * STRIDE + 2] - raw[b * STRIDE + 2]);
      for (let i = 0; i < n; i++) sorted.set(raw.subarray(order[i] * STRIDE, (order[i] + 1) * STRIDE), i * STRIDE);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, sorted, 0, n * STRIDE);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2, n);
    };

    const loop = (now: number) => { draw(now); frame = requestAnimationFrame(loop); };
    const go = () => {
      cancelAnimationFrame(frame);
      if (dead) return;
      last = performance.now();
      if (still) draw(last);
      else if (!document.hidden) frame = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") { mouse.x = e.clientX; mouse.y = e.clientY; } };
    const onSize = () => { size(); if (still) go(); };
    const tx = gl.createTexture();
    // The print waits for the site's own typeface.
    document.fonts.ready.then(() => {
      if (dead) return;
      gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, print());
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      size();
      addEventListener("resize", onSize);
      document.addEventListener("visibilitychange", go);
      if (still) addEventListener("scroll", go, { passive: true });
      else addEventListener("pointermove", onMove, { passive: true });
      go();
      canvas.dataset.on = "";
    });
    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      removeEventListener("resize", onSize);
      document.removeEventListener("visibilitychange", go);
      removeEventListener("scroll", go);
      removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="cf-v2-tickets" />;
}
