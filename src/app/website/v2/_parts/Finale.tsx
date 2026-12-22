"use client";

import { useRef } from "react";
import { lerp, reduced, smooth, stickyProgress, useScrollRaf } from "./useScrollRaf";

const SQ = 96; // resting square, px
const R0 = 28; // resting radius, px

/**
 * Brand bookend: a small ember mark opens into a full-bleed ember plate that holds the wordmark, then folds back.
 * The plate is ONE fixed 100% x 100% element revealed with `clip-path: inset(... round R)` — no layout work per frame.
 */
export function Finale() {
  const wrap = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLImageElement>(null);
  const rings = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLParagraphElement>(null);

  useScrollRaf(() => {
    if (reduced()) return; // CSS shows the opened panel
    const el = plate.current;
    if (!el) return;
    const p = stickyProgress(wrap.current);
    const vw = innerWidth;
    const vh = innerHeight;

    const open = smooth(0.1, 0.45, p);
    const fold = smooth(0.85, 1, p);
    const s = open * (1 - fold);

    // clip-path inset: from the centred 96px square to 0 on every side
    const ix = lerp((vw - SQ) / 2, 0, s);
    const iy = lerp((vh - SQ) / 2, 0, s);
    // radius eases to 0 only at the end of the stretch, and returns at the start of the fold
    const rOpen = smooth(0.3, 0.45, p);
    const rFold = smooth(0.85, 0.95, p);
    const r = lerp(R0, 0, rOpen * (1 - rFold));
    el.style.clipPath = `inset(${iy}px ${ix}px ${iy}px ${ix}px round ${r}px)`;

    const ghostIn = smooth(0.25, 0.45, p) * (1 - smooth(0.85, 0.9, p));
    if (ghost.current) ghost.current.style.opacity = String(ghostIn);

    // mark visible at rest, fades while the plate opens, returns as it folds
    const markO = 1 - smooth(0.1, 0.22, p) * (1 - smooth(0.9, 1, p));
    if (mark.current) mark.current.style.opacity = String(markO);
    if (rings.current) rings.current.style.opacity = String(1 - smooth(0.06, 0.16, p) * (1 - smooth(0.92, 1, p)));

    // content rises in, staggered; fades out first on the fold
    const out = 1 - smooth(0.85, 0.9, p);
    const a = smooth(0.4, 0.58, p);
    const b = smooth(0.52, 0.7, p);
    if (logo.current) {
      logo.current.style.opacity = String(a * out);
      logo.current.style.transform = `translate3d(0, ${lerp(40, 0, a)}px, 0)`;
    }
    if (line.current) {
      line.current.style.opacity = String(b * out);
      line.current.style.transform = `translate3d(0, ${lerp(40, 0, b)}px, 0)`;
    }
  });

  return (
    <section ref={wrap} className="cf-v2-fin" aria-label="Counterfoil">
      <div className="cf-v2-fin-stick">
        <div ref={rings} aria-hidden className="cf-v2-fin-rings">
          <i />
          <i />
          <i />
        </div>
        <div ref={plate} className="cf-v2-fin-plate">
          <div className="cf-v2-fin-sheen" aria-hidden />
          <div ref={ghost} className="cf-v2-fin-ghost" aria-hidden />
          <div className="cf-v2-fin-content">
            <div ref={logo} className="cf-v2-fin-logo">
              {/* eslint-disable-next-line @next/next/no-img-element -- fixed brand mark */}
              <img src="/logo-counterfoil.png" alt="Counterfoil" width={1410} height={240} />
            </div>
            <p ref={line} className="cf-v2-fin-line">
              One system for the office and the till.
            </p>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- fixed brand mark */}
        <img ref={mark} src="/mark-plain.png" alt="" aria-hidden width={512} height={512} className="cf-v2-fin-mark" />
      </div>
    </section>
  );
}
