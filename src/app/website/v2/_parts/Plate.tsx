"use client";

import { useRef } from "react";
import { Section, SectionHead } from "../../_components/ui";
import { Clip } from "../../_components/media";
import { Backdrop } from "./Backdrop";
import { lerp, reduced, smooth, stickyProgress, useScrollRaf } from "./useScrollRaf";

/**
 * The plate. A small ember mark with a cursor on it; scroll and the mark opens into a vivid ember plate
 * that nearly fills the screen, a window is drawn on it, the real product plays inside that window, and
 * then the whole thing folds back into the mark. Ink on ember throughout: the brand's contrast rule.
 */
export function Plate() {
  const wrap = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLImageElement>(null);
  const win = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const cap = useRef<HTMLParagraphElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);

  useScrollRaf(() => {
    const p = reduced() ? 0.6 : stickyProgress(wrap.current);
    const open = smooth(0.08, 0.36, p);
    const fold = smooth(0.82, 0.98, p);
    const s = open * (1 - fold);
    const el = plate.current;
    if (!el) return;
    const vw = innerWidth;
    const vh = innerHeight;
    const small = vw < 768;
    el.style.width = lerp(96, small ? vw - 24 : Math.min(1240, vw - 96), s) + "px";
    el.style.height = lerp(96, small ? vh * 0.7 : Math.min(vh - 120, 780), s) + "px";
    el.style.borderRadius = lerp(28, small ? 32 : 48, s) + "px";

    // The mark sits on top until the window is ready, pressed once by the cursor on the way in.
    const press = 1 - 0.12 * Math.sin(Math.PI * smooth(0.04, 0.09, p) * (1 - smooth(0.09, 0.12, p)));
    if (mark.current) {
      mark.current.style.opacity = String(1 - smooth(0.36, 0.44, p) * (1 - smooth(0.9, 0.97, p)));
      mark.current.style.transform = `translate(-50%, -50%) scale(${(press * lerp(1, 1.5, open * (1 - fold))).toFixed(3)})`;
    }
    // The window: first a ghost outline drawn on the ember, then the product inside it.
    if (win.current) win.current.style.opacity = String(smooth(0.2, 0.34, p) * (1 - smooth(0.84, 0.9, p)));
    if (body.current) body.current.style.opacity = String(smooth(0.38, 0.5, p) * (1 - smooth(0.8, 0.86, p)));
    if (cap.current) {
      const c = smooth(0.46, 0.56, p) * (1 - smooth(0.8, 0.85, p));
      cap.current.style.opacity = String(c);
      cap.current.style.transform = `translate3d(0, ${(1 - c) * 14}px, 0)`;
    }
    if (cursor.current) {
      const k = smooth(0, 0.06, p);
      cursor.current.style.transform = `translate3d(${lerp(180, 18, k)}px, ${lerp(160, 16, k)}px, 0) scale(${press})`;
      cursor.current.style.opacity = String(smooth(0, 0.02, p) * (1 - smooth(0.12, 0.18, p)));
    }
  });

  return (
    <Section id="plate" className="!pb-0">
      <SectionHead eyebrow="One plate" title="Every surface opens from the same mark." shine="the same mark." lead="The office, the counter and the gate are one product. Scroll, and it opens." />
      <div ref={wrap} className="cf-v2-plate-wrap">
        <div className="cf-v2-plate-stick">
          <Backdrop kind="rings" />
          <div ref={plate} className="cf-v2-plate">
            <span aria-hidden className="cf-v2-plate-sheen" />
            <div ref={win} className="cf-v2-plate-win">
              <div ref={body} className="cf-v2-plate-body">
                <Clip name="os-orders" label="Counterfoil OS running: the orders list, opening an order to see what was sold and what is still owed" className="h-full w-full object-cover object-left-top" />
              </div>
            </div>
            <p ref={cap} className="cf-v2-plate-cap">
              Orders, live: every sale, and what is still owed.
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element -- fixed brand mark */}
            <img ref={mark} src="/mark-plain.png" alt="" className="cf-v2-plate-mark" />
          </div>
          <span ref={cursor} aria-hidden className="cf-v2-cursor">
            <svg width="26" height="26" viewBox="0 0 24 24">
              <path d="M5 3l14 7-6 2-2 6z" fill="#0a0a09" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
      </div>
    </Section>
  );
}
