"use client";

import { useRef } from "react";
import { Section, SectionHead } from "../../_components/ui";
import { Clip } from "../../_components/media";
import { Backdrop } from "./Backdrop";
import { lerp, reduced, smooth, stickyProgress, useScrollRaf } from "./useScrollRaf";

/** A small ember mark; scroll and it opens into a glass plate that holds the real product, then folds back into the mark. */
export function Plate() {
  const wrap = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const ember = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLImageElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);

  useScrollRaf(() => {
    const p = reduced() ? 0.5 : stickyProgress(wrap.current);
    const open = smooth(0.1, 0.42, p);
    const fold = smooth(0.84, 1, p);
    const s = open * (1 - fold);
    const vw = innerWidth;
    const vh = innerHeight;
    const el = plate.current;
    if (!el) return;
    el.style.width = lerp(92, Math.min(1180, vw * 0.92), s) + "px";
    el.style.height = lerp(92, Math.min(vh * 0.74, 720), s) + "px";
    el.style.borderRadius = lerp(28, 34, s) + "px";
    if (ember.current) ember.current.style.opacity = String(1 - smooth(0.1, 0.34, p) * (1 - fold));
    if (mark.current) mark.current.style.opacity = String(1 - smooth(0.1, 0.26, p) * (1 - fold));
    if (body.current) body.current.style.opacity = String(smooth(0.24, 0.4, p) * (1 - smooth(0.78, 0.9, p)));
    if (cursor.current) {
      const k = smooth(0, 0.1, p);
      cursor.current.style.transform = `translate3d(${lerp(170, 26, k)}px, ${lerp(150, 24, k)}px, 0) scale(${1 - smooth(0.08, 0.14, p) * 0.15})`;
      cursor.current.style.opacity = String(smooth(0, 0.03, p) * (1 - smooth(0.12, 0.2, p)));
    }
  });

  return (
    <Section id="plate" className="!pb-0">
      <SectionHead eyebrow="One plate" title="Every surface opens from the same mark." shine="the same mark." lead="The office, the counter and the gate are one product. Scroll, and it opens." />
      <div ref={wrap} className="cf-v2-plate-wrap">
        <div className="cf-v2-plate-stick">
          <Backdrop kind="rings" />
          <div ref={plate} className="cf-v2-plate">
            <div className="cf-v2-plate-glass" />
            <div ref={ember} className="cf-v2-plate-ember" />
            {/* eslint-disable-next-line @next/next/no-img-element -- fixed brand mark */}
            <img ref={mark} src="/mark-plain.png" alt="" className="cf-v2-plate-mark" />
            <div ref={body} className="cf-v2-plate-body">
              <Clip name="os-orders" label="Counterfoil OS running: the orders list, opening an order to see what was sold and what is still owed" className="h-full w-full object-cover object-left-top" />
              <p className="cf-v2-plate-cap">Orders, live: every sale, and what is still owed.</p>
            </div>
          </div>
          <span ref={cursor} aria-hidden className="cf-v2-cursor">
            <svg width="26" height="26" viewBox="0 0 24 24">
              <path d="M5 3l14 7-6 2-2 6z" fill="#fff" stroke="#0a0a09" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
      </div>
    </Section>
  );
}
