"use client";

import { useEffect, useRef } from "react";
import { LOGO_MARK } from "@/components/brand/logoArt";
import { view } from "../_components/frame";
import { clamp, reduced, smooth, useGlide } from "./useScrollRaf";

const LINE = "A counterfoil is the half of the ticket you keep. Every sale leaves one.";
/** Middle of the mark's solid body, in its own 70-unit box. Growing from here fills the screen before the torn edge does. */
const CX = 26;
const CY = 35;

/** A torn tooth, in px: this wide, and half as deep. The width gives a little so a whole number fits the screen. */
const TOOTH = 56;

/** The torn-ticket mark itself, in ember, grows until it is the page; the line that explains the name lands on it in
 *  white. The mark is the panel, so no second logo ever sits on the brand colour. Leaves by a torn bottom edge. */
export function Stub() {
  const wrap = useRef<HTMLElement>(null);
  const path = useRef<SVGPathElement>(null);
  const tear = useRef<SVGPathElement>(null);
  const words = useRef<(HTMLSpanElement | null)[]>([]);

  /* The torn bottom edge, like the mark's own. A path, not a CSS gradient mask: gradients with hard stops are not
     smoothed, and their diagonals come out as steps. */
  useEffect(() => {
    const svg = tear.current?.ownerSVGElement;
    if (!svg) return;
    const cut = () => {
      const { width: w, height: h } = svg.getBoundingClientRect();
      const n = Math.max(1, Math.round(w / TOOTH)), half = w / n / 2, top = h - TOOTH / 2;
      let d = `M0 0H${w}V${top}`;
      for (let i = 2 * n - 1; i >= 0; i--) d += `L${(i * half).toFixed(2)} ${i % 2 ? h : top}`;
      tear.current?.setAttribute("d", `${d}Z`);
    };
    const size = new ResizeObserver(cut);
    size.observe(svg);
    return () => size.disconnect();
  }, []);

  useGlide(() => {
    const r = wrap.current?.getBoundingClientRect();
    if (!r) return 0;
    const vh = view.h;
    // Starts while the stage is still arriving, so the mark is already moving when it is first seen.
    return reduced() ? 1 : clamp((vh * 0.4 - r.top) / (r.height - vh + vh * 0.4));
  }, (p) => {
    if (!path.current) return;
    const vw = view.w;
    const vh = view.h;
    const s0 = 1.5;
    const s1 = Math.max(vw / 44, vh / 50);
    const s = s0 * Math.pow(s1 / s0, smooth(0, 0.46, p));
    path.current.setAttribute("transform", `translate(${vw / 2} ${vh / 2}) scale(${s.toFixed(4)}) translate(${-CX} ${-CY})`);
    const n = words.current.length;
    const from = vw < 768 ? 0.27 : 0.36;   // the panel is shorter on a phone, and full sooner
    words.current.forEach((w, i) => {
      if (!w) return;
      const k = smooth(from + (i / n) * 0.32, from + 0.18 + (i / n) * 0.32, p);
      w.style.opacity = k.toFixed(3);
      w.style.transform = `translate3d(0, ${((1 - k) * 0.35).toFixed(3)}em, 0)`;
    });
  });

  return (
    <section ref={wrap} id="plate" aria-label={LINE} className="cf-v2-stub">
      <div className="cf-v2-stub-stage">
        <svg aria-hidden width="100%" height="100%">
          <clipPath id="cf-tear">
            <path ref={tear} />
          </clipPath>
          <g clipPath="url(#cf-tear)">
            <path ref={path} d={LOGO_MARK} fill="#f94a00" />
          </g>
        </svg>
        <p aria-hidden>
          {LINE.split(" ").map((w, i) => (
            <span key={i} ref={(el) => void (words.current[i] = el)}>
              {w}{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
