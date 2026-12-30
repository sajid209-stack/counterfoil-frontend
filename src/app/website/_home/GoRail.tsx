"use client";

import { Dots } from "../_components/Dots";
import { useRef } from "react";
import { useLocal, useMarket } from "../_market/client";
import { Section } from "../_components/ui";
import { Clip, Phone, Still } from "../_components/media";
import { scrollToTarget } from "../_components/motion";
import { GetGo } from "./GetGo";
import { Head } from "./Head";
import { view as screen } from "../_components/frame";
import { clamp, lerp, reduced, smooth, stickyProgress, useGlide } from "./useScrollRaf";
import { picture } from "../_components/picture";

/* One real sale on the demo till, start to finish. `at` is where each part begins, as a share of the pinned scroll. */
const STEPS_BD = [
  { at: 0, title: "Sell", body: "Tickets, lanes, classes and snacks on one wall. Tap, and it is in the sale.", shot: "go-sell", label: "Selling on the Counterfoil Go till: choosing a session and adding it to the cart" },
  { at: 0.2, title: "Book any length", body: "Drag on a lane for as long as they want. It joins the same sale.", shot: "go-schedule-select", label: "Dragging a new booking across Lane 3 on the Counterfoil Go schedule" },
  { at: 0.44, title: "Get paid", body: "Cash, bKash, Bangla QR or card, in full or in part. It works out the change.", shot: "go-cart", label: "The sale on Counterfoil Go, ready to take payment" },
  { at: 0.67, title: "Give the ticket", body: "Print it or send it, one QR code for each guest.", shot: "go-ticket", label: "A ticket on Counterfoil Go" },
  { at: 0.84, title: "Let them in", body: "Any phone scans at the gate. Groups can arrive in parts.", shot: "go-scan", label: "A scanned ticket on Counterfoil Go showing Let in" },
] as const;

/* What the tablet shows. `zoom` leans in at `x`, looking from `y` down to `end`; `tap` is where a finger lands just before the next screen. */
const SCREENS: { at: number; zoom: number; x: number; y: number; end: number; tap?: [number, number] }[] = [
  { at: 0, zoom: 1, x: 0.5, y: 0.5, end: 0.5, tap: [0.31, 0.79] },
  { at: 0.1, zoom: 1.34, x: 0.55, y: 0.1, end: 1, tap: [0.603, 0.951] },
  { at: 0.2, zoom: 1, x: 0.5, y: 0.5, end: 0.5, tap: [0.83, 0.4] },
  { at: 0.32, zoom: 1.46, x: 1, y: 0.2, end: 1, tap: [0.875, 0.931] },
  { at: 0.44, zoom: 1.42, x: 1, y: 0, end: 1, tap: [0.835, 0.955] },
  { at: 0.55, zoom: 1.46, x: 1, y: 0, end: 1, tap: [0.835, 0.96] },
  { at: 0.67, zoom: 1, x: 0.5, y: 0.5, end: 0.5 },
];
const FADE = 0.016;

const TITLE = "A till that keeps up with the queue, on any device.";
const LEAD = "Counterfoil Go turns any tablet or phone into a full till. Sell, book, take payment and scan at the gate. Free with every plan.";

/** Pinned from 768px: scrolling plays one sale on the tablet, then a phone steps in to scan the ticket at the gate. */
export function GoRail() {
  const STEPS = useLocal(STEPS_BD);
  const us = useMarket() === "us";
  const wrap = useRef<HTMLDivElement>(null);
  const tablet = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const finger = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const shots = useRef<(HTMLImageElement | null)[]>([]);
  const steps = useRef<(HTMLLIElement | null)[]>([]);
  /** With reduced motion nothing is pinned, so the step you choose is the one you see. */
  const chosen = useRef(0);

  /* The tablet lies back as it comes into view and stands up as the section settles. */
  useGlide(() => (reduced() || !wrap.current ? 1 : clamp(1 - wrap.current.getBoundingClientRect().top / screen.h)), (v) => {
    const t = smooth(0.15, 1, v);
    wrap.current?.style.setProperty("--lie", (1 - t).toFixed(4));
  });

  useGlide(() => (reduced() ? chosen.current : stickyProgress(wrap.current)), (p) => {
    let zoom = SCREENS[0].zoom, x = SCREENS[0].x, y = SCREENS[0].y;
    let tap = 0;
    SCREENS.forEach((s, i) => {
      const img = shots.current[i];
      if (img && i) img.style.opacity = smooth(s.at - FADE, s.at + FADE, p).toFixed(3);
      if (i) {
        const k = smooth(s.at - 0.03, s.at + 0.055, p);
        zoom = lerp(zoom, s.zoom, k);
        x = lerp(x, s.x, k);
        y = lerp(y, s.y, k);
      }
      const next = SCREENS[i + 1];
      // Look down the screen in time for the tap.
      if (next) y = lerp(y, s.end, smooth(s.at + 0.03, next.at - 0.045, p));
      if (!s.tap || !next || !finger.current) return;
      const a = smooth(next.at - 0.062, next.at - 0.04, p) * (1 - smooth(next.at - 0.008, next.at + 0.012, p));
      if (a <= tap) return;
      tap = a;
      const press = smooth(next.at - 0.034, next.at - 0.02, p) * (1 - smooth(next.at - 0.018, next.at - 0.004, p));
      finger.current.style.left = `${s.tap[0] * 100}%`;
      finger.current.style.top = `${s.tap[1] * 100}%`;
      finger.current.style.transform = `translate(-50%, -50%) scale(${(1.35 - 0.35 * a - 0.28 * press).toFixed(3)})`;
    });
    if (finger.current) finger.current.style.opacity = tap.toFixed(3);
    if (view.current) view.current.style.transform = `translate3d(${(-(zoom - 1) * x * 100).toFixed(3)}%, ${(-(zoom - 1) * y * 100).toFixed(3)}%, 0) scale(${zoom.toFixed(4)})`;

    const gate = smooth(0.78, 0.89, p);
    wrap.current?.style.setProperty("--gate", gate.toFixed(4));
    if (phone.current) phone.current.style.visibility = gate > 0.001 ? "visible" : "hidden";

    const active = STEPS.reduce((n, s, i) => (p >= s.at - 0.01 ? i : n), 0);
    steps.current.forEach((el, i) => {
      if (!el) return;
      el.toggleAttribute("data-active", i === active);
      el.firstElementChild?.firstElementChild?.setAttribute("aria-current", i === active ? "step" : "false");
    });
    if (fill.current) fill.current.style.transform = `scaleY(${p})`;
  });

  const go = (i: number) => {
    const end = STEPS[i + 1]?.at ?? 1;
    const p = STEPS[i].at + (end - STEPS[i].at) * (i === STEPS.length - 1 ? 0.7 : 0.3);
    chosen.current = p;
    if (reduced()) {
      dispatchEvent(new Event("scroll"));
      return;
    }
    const r = wrap.current?.getBoundingClientRect();
    if (r) scrollToTarget(r.top + scrollY + p * (r.height - innerHeight));
  };

  return (
    <Section id="till" className="cf-v2-go">
      {/* desktop and tablet: pinned */}
      <div ref={wrap} className="cf-v2-go-wrap hidden md:block">
        <div className="cf-v2-go-stick">
          <div className="cf-v2-go-left">
            <Head title={TITLE} lead={LEAD} />
            <GetGo />
            <div className="cf-v2-go-text">
              <span aria-hidden className="cf-v2-go-bar">
                <span ref={fill} />
              </span>
              <ol>
                {STEPS.map((s, i) => (
                  <li key={s.title} ref={(el) => void (steps.current[i] = el)}>
                    <h3>
                      <button type="button" onClick={() => go(i)}>
                        {s.title}
                      </button>
                    </h3>
                    <p>{s.body}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div className="cf-v2-go-counter">
            <div ref={tablet} role="img" aria-label={`One sale on the Counterfoil ${us ? "register" : "till"}: two admission tickets, a bowling lane from 4:00 to 5:45 PM, ${us ? "$119.76" : "৳3,162.50"} paid in cash and three tickets with QR codes`} className="cf-v2-tab">
              <div className="cf-v2-tab-screen">
                <div ref={view} className="cf-v2-tab-view">
                  {SCREENS.map((s, i) => (
                    // eslint-disable-next-line @next/next/no-img-element -- static captures; next/image adds nothing here
                    <img key={s.at} ref={(el) => void (shots.current[i] = el)} {...picture(`/website/dark${us ? "-us" : ""}/till-${i + 1}.jpg`, "(min-width: 1024px) 56vw, 90vw")} alt="" loading="lazy" decoding="async" style={i ? { opacity: 0 } : undefined} />
                  ))}
                  <span ref={finger} aria-hidden className="cf-v2-tab-finger" />
                </div>
              </div>
            </div>
            <div ref={phone} className="cf-v2-go-phone">
              <Phone>
                <Still name="till-gate" alt={STEPS[4].label} />
              </Phone>
            </div>
          </div>
        </div>
      </div>

      {/* phone: the same sale on a phone, to swipe through */}
      <div className="md:hidden">
        <Head title={TITLE} lead={LEAD} />
        <GetGo />
        <ol className="cf-v2-go-swipe" tabIndex={0} aria-label="One sale on a phone">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <Phone>{i === 0 ? <Clip name={s.shot} label={s.label} /> : <Still name={s.shot} alt={s.label} />}</Phone>
              <h3 className="cf-h3">{s.title}</h3>
              <p className="cf-body mt-2 text-[15px]">{s.body}</p>
            </li>
          ))}
        </ol>
        <Dots n={STEPS.length} />
      </div>
    </Section>
  );
}
