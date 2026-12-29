"use client";

import { useRef } from "react";
import { LOGO_MARK } from "@/components/brand/logoArt";
import { view } from "../_components/frame";
import { clamp, reduced, smooth, useGlide } from "./useScrollRaf";

const LINE = "A counterfoil is the half of the ticket you keep. Every sale leaves one.";
/** Middle of the mark's solid body, in its own 70-unit box. Growing from here fills the screen before the torn edge does. */
const CX = 26;
const CY = 35;

/** The torn-ticket mark itself, in ember, grows until it is the page; the line that explains the name lands on it in
 *  white. The mark is the panel, so no second logo ever sits on the brand colour. Leaves by a torn bottom edge. */
export function Stub() {
  const wrap = useRef<HTMLElement>(null);
  const path = useRef<SVGPathElement>(null);
  const words = useRef<(HTMLSpanElement | null)[]>([]);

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
          <path ref={path} d={LOGO_MARK} fill="#f94a00" />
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
