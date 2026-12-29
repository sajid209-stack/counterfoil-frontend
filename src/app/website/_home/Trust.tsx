"use client";

import { Pause, Play, Plus } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useMarket } from "../_market/client";
import { Container, delay } from "../_components/ui";
import { drop, next, view, WRITE } from "../_components/frame";
import { damp, reduced } from "./useScrollRaf";

/* Real companies only: a name here tells visitors that company uses Counterfoil. `logo` is its own artwork in white, from
   /public/website/trust, with the size it is shown at. `beside` sets the name next to a logo that is only a symbol. `localTo`: known there only, so not shown elsewhere. */
type Company = { name: string; href: string; logo?: { file: string; w: number; h: number }; beside?: true; localTo?: "bd" };
const COMPANIES: readonly Company[] = [
  { name: "bKash", href: "https://www.bkash.com/", logo: { file: "bkash.svg", w: 122, h: 56 }, localTo: "bd" },
  { name: "RYZE", href: "https://ryze.live/", logo: { file: "ryze.png", w: 65, h: 44 }, beside: true },
  { name: "Turfly", href: "https://turfly.app/", logo: { file: "turfly.svg", w: 97, h: 45 } },
  { name: "ArtPix", href: "https://artpix.limited/", logo: { file: "artpix.png", w: 50, h: 46 }, beside: true },
];

/* Made up, to show the range. They keep their own row, and the row says so: never move one up among the customers. */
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

/** Where the gate stands along the rows. The same share is in `.cf-v2-trust` as `--gate`. */
const GATE = 0.4;
/** Pixels a second, at rest. */
const SPEEDS = [38, 25];

type Row = { el: HTMLElement; track: HTMLElement; x: number; w: number; mids: number[]; push: number; wide: number };
const wrap = (v: number, w: number) => (w ? ((v % w) + w) % w : 0);

/** Who uses it. Names queue on the right, pass the gate and light up, the way guests are let in. Scrolling hurries the
 *  queue, and it can be dragged, paused or walked through with Tab. */
export function Trust() {
  const us = useMarket() === "us";
  const box = useRef<HTMLDivElement>(null);
  const gate = useRef<HTMLSpanElement>(null);
  const [paused, setPaused] = useState(false);
  const stop = useRef(false);
  useEffect(() => {
    stop.current = paused;
  }, [paused]);

  useEffect(() => {
    const root = box.current;
    if (!root || reduced()) return;
    const rows: Row[] = [...root.querySelectorAll<HTMLElement>(".cf-v2-rail")].map((el) => ({ el, track: el.firstElementChild as HTMLElement, x: 0, w: 0, mids: [], push: 0, wide: 0 }));
    const measure = () => {
      for (const r of rows) {
        const group = r.track.firstElementChild as HTMLElement;
        r.w = group.offsetWidth;
        r.wide = r.el.clientWidth;
        r.mids = [...group.children].map((li) => (li as HTMLElement).offsetLeft + (li as HTMLElement).offsetWidth / 2);
      }
    };
    measure();
    const size = new ResizeObserver(measure);
    rows.forEach((r) => size.observe(r.track.firstElementChild as HTMLElement));

    let pace = 1, hit = 0, y = scrollY, lit = "", on = false;
    let held: { row: Row; id: number; from: number; at: number; moved: boolean } | null = null;
    const run = (_: number, dt: number) => {
      const hurry = Math.min(5, Math.abs(view.y - y) / dt / 420);
      y = view.y;
      const still = stop.current || !!root.querySelector(".cf-v2-rail:hover, .cf-v2-rail :focus-visible");
      pace = damp(pace, still ? 0 : 1 + hurry, still ? 9 : 3.5, dt);
      hit = damp(hit, 0, 3.2, dt);
      rows.forEach((r, i) => {
        if (held?.row === r && held.moved) return;
        r.push = damp(r.push, 0, 3, dt);
        const step = (SPEEDS[i] * pace + r.push) * dt;
        const line = r.wide * GATE;
        for (const m of r.mids) {
          const d = wrap(m - r.x - line, r.w);
          if (step > 0 && d < step) hit = 1;
        }
        r.x = wrap(r.x + step, r.w);
        r.track.style.transform = `translate3d(${-r.x.toFixed(2)}px, 0, 0)`;
      });
      if (lit !== (lit = hit.toFixed(2))) gate.current?.style.setProperty("--hit", lit);
      if (on) next(WRITE, run);
    };

    const rowOf = (t: EventTarget | null) => rows.find((r) => r.el.contains(t as Node));
    const down = (e: PointerEvent) => {
      const row = rowOf(e.target);
      if (row && e.button === 0) held = { row, id: e.pointerId, from: e.clientX, at: e.timeStamp, moved: false };
    };
    const move = (e: PointerEvent) => {
      if (!held || e.pointerId !== held.id) return;
      const dx = held.from - e.clientX;
      if (!held.moved && Math.abs(dx) < 6) return;
      if (!held.moved) held.row.el.setPointerCapture(e.pointerId);
      const dt = Math.max(1, e.timeStamp - held.at) / 1000;
      const { row } = held;
      row.push = Math.max(-1400, Math.min(1400, dx / dt));
      row.x = wrap(row.x + dx, row.w);
      row.track.style.transform = `translate3d(${-row.x.toFixed(2)}px, 0, 0)`;
      held = { ...held, from: e.clientX, at: e.timeStamp, moved: true };
    };
    let dragged = false;
    const up = (e: PointerEvent) => {
      if (!held || e.pointerId !== held.id) return;
      dragged = held.moved;
      if (e.timeStamp - held.at > 90) held.row.push = 0;
      held = null;
      setTimeout(() => (dragged = false));
    };
    const click = (e: MouseEvent) => dragged && e.preventDefault();
    /* Tab brings the name you are on to just past the gate, where it is lit. */
    const focus = (e: FocusEvent) => {
      const t = e.target as HTMLElement, row = rowOf(t);
      if (!row || !t.matches(":focus-visible")) return;
      const li = t.closest("li")!;
      row.x = wrap(li.offsetLeft - row.el.clientWidth * 0.12, row.w);
      row.push = 0;
      row.track.style.transform = `translate3d(${-row.x.toFixed(2)}px, 0, 0)`;
    };
    root.addEventListener("pointerdown", down);
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerup", up);
    root.addEventListener("pointercancel", up);
    root.addEventListener("click", click, true);
    root.addEventListener("focusin", focus);

    const seen = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      y = scrollY;
      if (on) next(WRITE, run);
    });
    seen.observe(root);
    return () => {
      on = false;
      drop(WRITE, run);
      seen.disconnect();
      size.disconnect();
      root.removeEventListener("pointerdown", down);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerup", up);
      root.removeEventListener("pointercancel", up);
      root.removeEventListener("click", click, true);
      root.removeEventListener("focusin", focus);
    };
  }, []);

  const customers = (copy: boolean) =>
    COMPANIES.filter((c) => !us || !c.localTo).map((c) => (
      <li key={c.name}>
        <a href={c.href} target="_blank" rel="noopener noreferrer" draggable={false} tabIndex={copy ? -1 : undefined}>
          {c.logo && (
            // eslint-disable-next-line @next/next/no-img-element -- small one-colour files
            <img src={`/website/trust/${c.logo.file}`} alt={c.beside ? "" : c.name} width={c.logo.w} height={c.logo.h} draggable={false} />
          )}
          {(!c.logo || c.beside) && c.name}
        </a>
      </li>
    ));
  const examples = () =>
    EXAMPLES.map((v, i) => (
      <li key={v.name}>
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          {v.mark}
        </svg>
        <span style={v.look}>{us ? US_NAME[i] : v.name}</span>
      </li>
    ));

  return (
    <section aria-labelledby="v2-trust" className="cf-v2-trust">
      <Container>
        <div ref={box} className="cf-v2-trust-in">
          <div data-reveal className="cf-v2-trust-say">
            <h2 id="v2-trust">They run on Counterfoil.</h2>
            <button type="button" className="cf-v2-trust-stop" aria-label={paused ? "Play the moving names" : "Pause the moving names"} onClick={() => setPaused(!paused)}>
              {paused ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />}
            </button>
          </div>
          <Rail>{customers}</Rail>
          <div data-reveal style={delay(80)} className="cf-v2-trust-say">
            <p id="v2-trust-eg">Example venues</p>
            <a href="#start" className="cf-v2-trust-you">
              <Plus size={16} aria-hidden /> Add yours
            </a>
          </div>
          <Rail small label="v2-trust-eg">
            {examples}
          </Rail>
          <span aria-hidden className="cf-v2-trust-gate">
            <span ref={gate} />
          </span>
        </div>
      </Container>
    </section>
  );
}

/** One row, twice over so it never runs out. The second copy is only for the eye. */
function Rail({ children, small, label = "v2-trust" }: { children: (copy: boolean) => ReactNode; small?: boolean; label?: string }) {
  return (
    <div className="cf-v2-rail" data-small={small || undefined}>
      <div>
        <ul aria-labelledby={label}>{children(false)}</ul>
        <ul aria-hidden>{children(true)}</ul>
      </div>
    </div>
  );
}
