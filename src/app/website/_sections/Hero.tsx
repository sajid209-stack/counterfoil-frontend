"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import "../_styles/hero.css";
import { Clock } from "lucide-react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Frag, useLoop } from "../_components/frag";
import { ArrowGlyph, Pill, Wrap, stagger } from "../_components/quiet";

/* v14 hero: centred headline whose words rise out of masks, a cursor-lit dot grid,
   an ember perforation horizon, and the app frame standing up as the page scrolls
   (--hp, 0 to 1, written on the section; every transform is derived in hero.css).
   v12 notes follow.

   v12 hero. Linear's composition: a short left-aligned headline, two pills, a
   "New" link on the right, then the product in one flat window.

   The window is the real OS calendar (a capture, resting quiet) with the live
   booking panel sitting exactly where OS puts it — the one thing on screen in
   full colour, choosing a court and then a show. On load the window settles
   from a slight tilt; on scroll the panel lifts off the calendar towards the
   reader (--cf-h: 0 at the top, 1 one screen down). */

/* All ten rows, exactly as the OS capture lists them for Sun 13 Dec, 2:00 – 4:15 PM. */
const ROWS = [
  { name: "Badminton Court", meta: "2:00 PM – 4:00 PM · 2 hrs", price: "৳1,400" },
  { name: "Bowling Lane", meta: "2:00 PM – 4:15 PM · 2 hr 15 min · 4 open", price: "৳2,250" },
  { name: "Cricket", meta: "2:00 PM – 4:00 PM · 2 hrs · Outdoor Field", price: "৳3,000" },
  { name: "Deep Tissue Massage", meta: "2:00 PM – 3:00 PM · 1 hr", price: "৳3,000" },
  { name: "Futsal", meta: "2:00 PM – 4:00 PM · 2 hrs · 2 open", price: "৳3,000" },
  { name: "Heritage Walking Tour", meta: "2:00 PM – 3:30 PM · 1.5 hrs · 15 left", price: "৳1,200" },
  { name: "Planetarium Show", meta: "2:00 PM – 2:45 PM · 45 min · 40 left", price: "৳600" },
  { name: "Sculpture Garden Tour", meta: "2:00 PM – 3:30 PM · 1.5 hrs · 12 left", price: "৳900" },
  { name: "Planetarium Show", meta: "2:45 PM – 3:30 PM · 45 min · 40 left", price: "৳600" },
  { name: "Planetarium Show", meta: "3:30 PM – 4:15 PM · 45 min · 40 left", price: "৳600" },
] as const;

function BookingPanel() {
  const ref = useRef<HTMLDivElement>(null);
  // 0 nothing chosen → 1 Badminton Court → 2 Planetarium Show; rest on 1.
  const step = useLoop(ref, 3, [1800, 2600, 2200], { rest: 1 });
  const chosen = step === 1 ? 0 : step === 2 ? 6 : -1;
  return (
    <div ref={ref} className="flex h-full flex-col bg-card p-5">
      <p className="text-[13px] text-muted">New booking</p>
      <p className="mt-0.5 text-[19px] font-semibold tracking-tight text-fg">Choose what to book</p>
      <div className="mt-4">
        <SegmentedControl size="sm" fullWidth aria-label="Book or hold" value="book" onChange={() => {}} options={[{ value: "book", label: "Book" }, { value: "hold", label: "Hold" }]} />
      </div>
      <div className="mt-4 flex items-center gap-2 text-[14px] font-medium text-fg">
        <Clock className="size-4 text-muted" strokeWidth={1.5} />
        Sun 13 Dec <span className="ml-1">2:00 – 4:15 PM</span>
      </div>
      <p className="mt-3 text-[12px] text-muted">10 open 2:00 PM – 4:15 PM</p>
      <ul className="mt-2 flex min-h-0 flex-col gap-2 overflow-hidden">
        {ROWS.map((r, i) => (
          <li
            key={r.name + r.meta}
            className={`flex items-center gap-3 rounded-[12px] border px-3 py-2.5 transition-colors duration-500 ${i === chosen ? "border-ember bg-ember/10" : "border-line bg-surface"}`}
          >
            <span className={`grid size-4 shrink-0 place-items-center rounded-full border transition-colors duration-500 ${i === chosen ? "border-ember bg-ember" : "border-strong"}`}>
              {i === chosen && <span className="size-1.5 rounded-full bg-white" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-medium text-fg">{r.name}</span>
              <span className="block truncate text-[11.5px] text-muted">{r.meta}</span>
            </span>
            <span className="shrink-0 text-[13px] font-medium text-fg">{r.price}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex items-center justify-between border-t border-line pt-3">
        <span className="text-[11.5px] text-muted">Ctrl + Enter to book</span>
        <span className={`rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors duration-500 ${chosen >= 0 ? "bg-ember-solid text-on-solid" : "bg-muted-wash text-muted"}`}>
          Charge {chosen === 0 ? "৳1,400.00" : chosen === 6 ? "৳600.00" : "৳0.00"}
        </span>
      </div>
    </div>
  );
}

/** --hp on the section: 0 at the top of the page, 1 once ~70vh have scrolled by.
    Reduced motion: 1 (flat), no listener. CSS derives every transform from it. */
function useStandUp() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--hp", "1");
      return;
    }
    let frame = 0;
    const measure = () => {
      frame = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.7)));
      el.style.setProperty("--hp", p.toFixed(4));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return ref;
}

/** --hx / --hy on the ground: the spotlight follows a fine pointer (CSS adds the lag). */
function useSpotlight(section: RefObject<HTMLElement | null>, ground: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const host = section.current;
    const g = ground.current;
    if (!host || !g) return;
    const mq = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!mq.matches) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = host.getBoundingClientRect();
      g.style.setProperty("--hx", `${e.clientX - r.left}px`);
      g.style.setProperty("--hy", `${e.clientY - r.top}px`);
    };
    host.addEventListener("pointermove", move);
    return () => host.removeEventListener("pointermove", move);
  }, [section, ground]);
}

/** Scale the panel's 380px layout to the width the window gives it. */
function usePanelScale() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => el.style.setProperty("--cf-ps", Math.min(1, el.clientWidth / 380).toFixed(4)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return ref;
}

const HEADLINE = [["Run", "the", "places"], ["that", "sell", "time."]];

export function Hero() {
  const section = useStandUp();
  const ground = useRef<HTMLDivElement>(null);
  useSpotlight(section, ground);
  const panel = usePanelScale();
  let word = 0;
  return (
    <section ref={section} aria-label="Counterfoil" className="cf-h relative -mt-16 pt-[120px] md:pt-[116px]">
      <div ref={ground} className="cf-h-ground" aria-hidden>
        <div className="cf-h-glow" />
        <div className="cf-h-dots" />
      </div>
      <Wrap className="relative">
        <div className="flex flex-col items-center text-center">
          <Link href="/website#journey" className="cf-h-fade cf-q-new" style={stagger(40)}>
            <span className="cf-q-new-tag">New</span>
            Write-offs and on-the-spot refunds
            <ArrowGlyph size={12} />
          </Link>
          <h1 className="cf-q-h1 mt-7 max-w-[820px]">
            {HEADLINE.map((line, li) => (
              <span key={li} className="block">
                {line.map((w, wi) => (
                  <span key={w + wi}>
                    {wi > 0 && " "}
                    <span className="cf-h-w">
                      <span className="cf-h-wi" style={{ "--i": word++ } as CSSProperties}>
                        {w}
                      </span>
                    </span>
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <p className="cf-h-fade cf-q-lead mt-6 max-w-[520px]" style={stagger(420)}>
            Tickets, sessions, courts and tours — sold at the counter and online, scanned at the gate, closed by night.
          </p>
          <div className="cf-h-fade cf-h-cta mt-9 flex flex-wrap items-center justify-center gap-3" style={stagger(500)}>
            <Pill href="/sign-up">Start free</Pill>
            <Pill href="/" variant="quiet">
              See the live demo
            </Pill>
          </div>
        </div>

        {/* The stage: an ember perforation horizon behind the tipped-back app frame. */}
        <div className="cf-h-stage">
          <div className="cf-h-horizon" aria-hidden>
            <svg viewBox="0 0 1600 240" preserveAspectRatio="none" fill="none">
              <defs>
                <filter id="cf-h-blur" x="-5%" y="-60%" width="110%" height="220%">
                  <feGaussianBlur stdDeviation="7" />
                </filter>
              </defs>
              <path className="cf-h-arc-glow" d={ARC} pathLength={1000} filter="url(#cf-h-blur)" />
              <path className="cf-h-arc" d={ARC} pathLength={1000} />
              <path className="cf-h-bead-glow" d={ARC} pathLength={1000} filter="url(#cf-h-blur)" />
              <path className="cf-h-bead" d={ARC} pathLength={1000} />
            </svg>
          </div>
          <div className="cf-h-window">
            <div className="cf-h-window-base">
              <Frag bare label="The Counterfoil calendar: a week of bookings across courts, lanes and tours" className="h-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/website/dark/os-calendar.jpg" alt="" width={2880} height={1800} decoding="async" fetchPriority="high" className="h-full w-full object-cover object-left-top" />
              </Frag>
            </div>
            <div ref={panel} className="cf-h-panel">
              <Frag label="The new booking panel: choose what to book for Sunday 13 December, 2:00 to 4:15 PM" className="h-full">
                <BookingPanel />
              </Frag>
            </div>
          </div>
        </div>
      </Wrap>
    </section>
  );
}

const ARC = "M -40 232 C 380 40 1220 40 1640 232";
