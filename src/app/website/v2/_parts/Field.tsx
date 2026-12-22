"use client";

import { useEffect, useRef } from "react";

/* One full-page field of moving ember light, drawn by a fragment shader at half resolution.
   Domain-warped noise gives slow smoke; the flow speeds up while the page scrolls and a soft light
   follows the pointer. No WebGL: the canvas stays empty and the page keeps its CSS glows. */

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;uniform float s;uniform vec2 m;uniform float k;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1.,0.)),u.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float a=.5,o=0.;mat2 R=mat2(.8,.6,-.6,.8);for(int j=0;j<5;j++){o+=a*n(p);p=R*p*2.03;a*=.5;}return o;}
void main(){
vec2 uv=gl_FragCoord.xy/r;
vec2 p=(gl_FragCoord.xy-.5*r)/r.y;
p.y+=s*1.6;
vec2 q=vec2(fbm(p*1.3+vec2(0.,t)),fbm(p*1.3+vec2(5.2,1.3)-t));
vec2 w=vec2(fbm(p*1.5+3.2*q+vec2(1.7,9.2)+t*1.4),fbm(p*1.5+3.2*q+vec2(8.3,2.8)-t*.8));
float f=fbm(p*1.1+2.8*w);
float rib=smoothstep(.52,.92,f);
vec3 base=vec3(.039,.039,.035);
vec3 deep=vec3(.30,.07,.0);
vec3 ember=vec3(.976,.29,.0);
vec3 warm=vec3(1.,.66,.42);
vec3 col=base+deep*f*f*.9+ember*rib*.42+warm*pow(rib,4.)*.22;
vec2 mp=(m*r-.5*r)/r.y;mp.y+=s*1.6;
float d=length(p-mp);
col+=ember*.12*exp(-d*d*5.);
float vig=smoothstep(1.15,.15,length((uv-.5)*vec2(1.25,1.)));
col=mix(base,col,(.25+.75*vig)*k);
gl_FragColor=vec4(col,1.);
}`;

export function Field() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, powerPreference: "low-power", preserveDrawingBuffer: false });
    if (!gl) return;

    const sh = (type: number, src: string) => {
      const o = gl.createShader(type)!;
      gl.shaderSource(o, src);
      gl.compileShader(o);
      return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null;
    };
    const vs = sh(gl.VERTEX_SHADER, VERT);
    const fs = sh(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (name: string) => gl.getUniformLocation(prog, name);
    const uR = u("r"), uT = u("t"), uS = u("s"), uM = u("m"), uK = u("k");

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0;
    const size = () => {
      // Half resolution: the field is soft by nature, so a quarter of the pixels costs nothing visible.
      const scale = Math.min(devicePixelRatio || 1, 2) * 0.5;
      w = Math.max(1, Math.round(innerWidth * scale));
      h = Math.max(1, Math.round(innerHeight * scale));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    };
    size();

    let phase = 7.3;
    let lastY = scrollY;
    let last = performance.now();
    const mouse = { x: 0.5, y: 0.62, tx: 0.5, ty: 0.62 };
    let k = 0;
    let frame = 0;

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const dy = Math.abs(scrollY - lastY);
      lastY = scrollY;
      // The flow drifts on its own and runs faster while the page moves.
      phase += dt * 0.045 + Math.min(dy, 120) * 0.00045;
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      k += (1 - k) * 0.03;
      const max = document.documentElement.scrollHeight - innerHeight;
      gl.uniform2f(uR, w, h);
      gl.uniform1f(uT, phase);
      gl.uniform1f(uS, max > 0 ? scrollY / max : 0);
      gl.uniform2f(uM, mouse.x, mouse.y);
      gl.uniform1f(uK, still ? 1 : k);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      draw(now);
      frame = document.hidden ? 0 : requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse.tx = e.clientX / innerWidth;
      mouse.ty = 1 - e.clientY / innerHeight;
    };
    const onVis = () => {
      if (!document.hidden && !frame && !still) {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      }
    };
    const onResize = () => {
      size();
      if (still) draw(performance.now());
    };

    addEventListener("resize", onResize);
    if (still) {
      draw(performance.now());
      addEventListener("scroll", () => draw(performance.now()), { passive: true });
    } else {
      addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("visibilitychange", onVis);
      frame = requestAnimationFrame(loop);
    }
    canvas.dataset.on = "";

    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", onResize);
      removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="cf-v2-field" />;
}
