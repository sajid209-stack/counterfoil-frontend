"use client";

import { Pause, Play, Plus } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useMarket, useSay } from "../_market/client";
import { Container } from "../_components/ui";
import { drop, next, view, WRITE } from "../_components/frame";
import { damp, reduced, smooth } from "./useScrollRaf";

/* Real companies only: a name here tells visitors that company uses Counterfoil. `logo` is its own artwork in white, from
   /public/website/trust, with the size it is shown at. `beside` sets the name next to a logo that is only a symbol. `localTo`: known there only, so not shown elsewhere. */
type Company = { name: string; does: string; href: string; logo?: { file: string; w: number; h: number }; beside?: true; localTo?: "bd" };
const COMPANIES: readonly Company[] = [
  { name: "bKash", does: "Mobile payments", href: "https://www.bkash.com/", logo: { file: "bkash.svg", w: 122, h: 56 }, localTo: "bd" },
  { name: "RYZE", does: "Mobile network", href: "https://ryze.live/", logo: { file: "ryze.png", w: 65, h: 44 }, beside: true },
  { name: "Turfly", does: "Turf booking", href: "https://turfly.app/", logo: { file: "turfly.svg", w: 97, h: 45 } },
  { name: "ArtPix", does: "3D art gallery", href: "https://artpix.limited/", logo: { file: "artpix.png", w: 50, h: 46 }, beside: true },
];

/* Made up, to show the range. Each one says "Example venue" under its name for as long as it is on screen: never drop that. */
const EXAMPLES: readonly { name: string; look: CSSProperties; mark: ReactNode }[] = [
  { name: "Dighi Lanes", look: { fontWeight: 700, letterSpacing: "-0.04em" }, mark: <><circle cx="12" cy="12" r="10" /><path d="M9 7.5v.01M13.5 6.5v.01M12.5 11v.01" strokeWidth="3" /></> },
  { name: "Shimul Courts", look: { fontWeight: 500 }, mark: <path d="M2 5h20v14H2zM12 5v14M2 9.5h4v5H2M22 9.5h-4v5h4" /> },
  { name: "TARA TALKIES", look: { fontWeight: 600, fontSize: "0.82em", letterSpacing: "0.12em" }, mark: <path d="M12 1.5c.8 6.6 3.9 9.7 10.5 10.5C15.9 12.8 12.8 15.9 12 22.5 11.2 15.9 8.1 12.8 1.5 12 8.1 11.2 11.2 8.1 12 1.500Z" fill="currentColor" /> },
  { name: "Mohona Boats", look: { fontFamily: "Georgia, serif", fontStyle: "italic", letterSpacing: "-0.01em" }, mark: <path d="M2 15h20c-1.5 4-4 6-7 6H9c-3 0-5.5-2-7-6ZM12 2v10M12 3c4 1.5 6.5 5 7 9h-7" /> },
  { name: "jhinuk pools", look: { fontWeight: 600, letterSpacing: "-0.05em" }, mark: <path d="M12 21C5 19 2 14 2 9c4-6 16-6 20 0 0 5-3 10-10 12ZM12 21V5M12 21 6.5 6M12 21l5.5-15" /> },
  { name: "Palki Walks", look: { fontFamily: "Georgia, serif", letterSpacing: "-0.02em" }, mark: <path d="M3 22V11a9 9 0 0 1 18 0v11M8 22V12a4 4 0 0 1 8 0v10M1 22h22" /> },
  { name: "Ektara Studio", look: { fontWeight: 400, letterSpacing: "-0.03em" }, mark: <path d="M12 23a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM12 18V1M8 14 11 3M16 14 13 3" /> },
  { name: "KANTHA HOUSE", look: { fontWeight: 700, fontSize: "0.78em", letterSpacing: "0.04em" }, mark: <><path d="M12 1.5 22.5 12 12 22.5 1.5 12Z" strokeDasharray="3.2 2.2" /><path d="M12 8l4 4-4 4-4-4Z" fill="currentColor" /></> },
];

/** The same marks with American names. */
const US_NAME = ["Tenpin Row", "Baseline Courts", "NORTH STAR", "Harborlight Boats", "blue shell pools", "Old Gate Walks", "Fretwork Studio", "QUILT HOUSE"];

/** Names a second, at rest. */
const PACE = 0.5;
/** The same as `perspective` on the list in v2.css. */
const DEPTH = 1500;
/** A real name, then two examples, so a customer is always in view. */
const order = <A, B>(real: readonly A[], eg: readonly B[]) => {
  const out: ({ real: A } | { eg: B; i: number })[] = [];
  let e = 0;
  real.forEach((r, k) => {
    out.push({ real: r });
    for (const end = Math.round(((k + 1) * eg.length) / real.length); e < end; e++) out.push({ eg: eg[e], i: e });
  });
  return out;
};
const wrap = (v: number, n: number) => ((v % n) + n) % n;
/** How far `a` is from `b` round the ring, the short way. */
const apart = (a: number, b: number, n: number) => wrap(a - b + n / 2, n) - n / 2;

/** Who uses it: one line of names round a wide drum that turns slowly towards you. Each name rests at the front, full size and
 *  lit, and the turn never quite stops, so nothing starts or lands with a jerk. It can be spun by hand, paused, or walked
 *  through with Tab. Scrolling turns it a little faster. */
export function Trust() {
  const us = useMarket() === "us";
  const say = useSay();
  const stage = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLSpanElement>(null);
  const [paused, setPaused] = useState(false);
  const stop = useRef(false);
  useEffect(() => {
    stop.current = paused;
  }, [paused]);

  useEffect(() => {
    const box = stage.current;
    if (!box || reduced()) return;
    const items = [...box.querySelectorAll<HTMLElement>("li")], n = items.length;
    let R = 1, pitch = 1, edge = 1;   // the drum's radius, the space between two names, and where a name is gone
    let u = 0, push = 0, pace = 1, y = scrollY, on = false, over = false, aim: number | null = null;
    let held: { id: number; from: number; at: number; moved: boolean } | null = null;

    const place = () => {
      items.forEach((li, i) => {
        const d = apart(i, u, n), x = d * pitch, far = Math.abs(x), a = x / R;
        // Out of sight, not taken away: Tab and screen readers still find every name.
        if (far > edge) {
          if (li.style.opacity !== "0") li.style.cssText = "opacity: 0; pointer-events: none; transform: translate(-50%, -50%)";
          return;
        }
        li.style.pointerEvents = "";
        const near = smooth(0, 1, 1 - Math.abs(d));
        const z = (Math.cos(a) - 1) * R;
        // Evenly spaced as seen, whatever the depth, so two names never touch. Turned only half as far as the drum, so a name can be read for as long as it can be seen.
        li.style.transform = `translate(-50%, -50%) translate3d(${(x * (1 - z / DEPTH)).toFixed(2)}px, ${((Math.cos(a) - 1) * 26).toFixed(2)}px, ${z.toFixed(2)}px) rotateY(${(a * 0.55).toFixed(4)}rad)`;
        li.style.opacity = ((0.64 + 0.36 * near) * (1 - smooth(edge - 110, edge, far))).toFixed(3);
      });
      if (glow.current) glow.current.style.opacity = (0.35 + 0.65 * smooth(0.5, 1, 1 - Math.abs(u - Math.round(u)))).toFixed(3);
    };
    const fit = () => {
      const w = box.clientWidth;
      pitch = w < 640 ? 218 : w < 1024 ? 260 : 312;
      R = Math.max(w * 0.8, 330);
      edge = w / 2 + (w < 1024 ? 90 : -40);
      next(WRITE, place);
    };
    const run = (_: number, dt: number) => {
      const hurry = Math.min(2, Math.abs(view.y - y) / dt / 900);
      y = view.y;
      if (!held?.moved) {
        pace = damp(pace, stop.current || over || aim !== null ? 0 : 1 + hurry, 4, dt);
        push = damp(push, 0, 2.6, dt);
        if (aim !== null) u += apart(aim, u, n) * (1 - Math.exp(-7 * dt));
        // Slowest with a name at the front, quickest between two.
        else u += (PACE * pace * (0.3 + 0.7 * (1 - Math.cos(u * Math.PI * 2))) + push) * dt;
        u = wrap(u, n);
      }
      place();
      if (on) next(WRITE, run);
    };

    const down = (e: PointerEvent) => {
      if (e.button === 0) held = { id: e.pointerId, from: e.clientX, at: e.timeStamp, moved: false };
    };
    const move = (e: PointerEvent) => {
      if (!held || e.pointerId !== held.id) return;
      const dx = held.from - e.clientX;
      if (!held.moved && Math.abs(dx) < 6) return;
      if (!held.moved) box.setPointerCapture(e.pointerId);
      const turn = dx / pitch, dt = Math.max(1, e.timeStamp - held.at) / 1000;
      push = Math.max(-5, Math.min(5, push * 0.5 + (turn / dt) * 0.5));
      u = wrap(u + turn, n);
      aim = null;
      held = { ...held, from: e.clientX, at: e.timeStamp, moved: true };
    };
    let dragged = false;
    const up = (e: PointerEvent) => {
      if (!held || e.pointerId !== held.id) return;
      dragged = held.moved;
      if (e.timeStamp - held.at > 90) push = 0;
      held = null;
      setTimeout(() => (dragged = false));
    };
    const click = (e: MouseEvent) => dragged && e.preventDefault();
    const enter = (e: PointerEvent) => void (over = e.pointerType === "mouse");
    const leave = () => void (over = false);
    /* Tab brings the name you are on to the front. */
    const focus = (e: FocusEvent) => {
      const t = e.target as HTMLElement;
      if (t.matches(":focus-visible")) aim = items.indexOf(t.closest("li")!);
    };
    const blur = () => void (aim = null);
    const hear: [string, (e: never) => void][] = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up], ["pointerenter", enter], ["pointerleave", leave], ["focusin", focus], ["focusout", blur]];
    hear.forEach(([type, f]) => box.addEventListener(type, f as EventListener));
    box.addEventListener("click", click, true);

    const size = new ResizeObserver(fit);
    size.observe(box);
    const seen = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      y = scrollY;
      if (on) next(WRITE, run);
    });
    seen.observe(box);
    return () => {
      on = false;
      drop(WRITE, run);
      drop(WRITE, place);
      seen.disconnect();
      size.disconnect();
      hear.forEach(([type, f]) => box.removeEventListener(type, f as EventListener));
      box.removeEventListener("click", click, true);
    };
  }, []);

  return (
    <section aria-labelledby="v2-trust" className="cf-v2-trust">
      <Container>
        <div data-reveal className="cf-v2-trust-say">
          <h2 id="v2-trust">They run on Counterfoil.</h2>
          <button type="button" className="cf-v2-trust-stop" aria-label={paused ? "Play the moving names" : "Pause the moving names"} onClick={() => setPaused(!paused)}>
            {paused ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />}
          </button>
          <a href="#start" className="cf-v2-trust-you">
            <Plus size={16} aria-hidden /> Add yours
          </a>
        </div>
      </Container>
      <div ref={stage} className="cf-v2-drum">
        <span aria-hidden className="cf-v2-drum-edge">
          <span ref={glow} />
        </span>
        <ul aria-labelledby="v2-trust">
          {order(COMPANIES.filter((c) => !us || !c.localTo), EXAMPLES).map((x, i) => (
            <li key={"real" in x ? x.real.name : x.eg.name} style={{ ["--i" as string]: i }}>
              {"real" in x ? (
                <a href={x.real.href} target="_blank" rel="noopener noreferrer" draggable={false}>
                  <span>
                    {x.real.logo && (
                      // eslint-disable-next-line @next/next/no-img-element -- small one-colour files
                      <img src={`/website/trust/${x.real.logo.file}`} alt={x.real.beside ? "" : x.real.name} width={x.real.logo.w} height={x.real.logo.h} draggable={false} />
                    )}
                    {(!x.real.logo || x.real.beside) && x.real.name}
                  </span>
                  <small>{say(x.real.does)}</small>
                </a>
              ) : (
                <>
                  <span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      {x.eg.mark}
                    </svg>
                    <span style={x.eg.look}>{us ? US_NAME[x.i] : x.eg.name}</span>
                  </span>
                  <small>Example venue</small>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
