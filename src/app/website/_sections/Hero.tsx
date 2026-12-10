"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Clock } from "lucide-react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Frag, useLoop } from "../_components/frag";
import { ArrowGlyph, Pill, Wrap, stagger } from "../_components/quiet";

/* v12 hero. Linear's composition: a short left-aligned headline, two pills, a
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

/** --cf-h on the element: 0 at the top of the page, 1 one screen down. Reduced motion: 0. */
function useLift() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      el.style.setProperty("--cf-h", Math.min(1, Math.max(0, window.scrollY / window.innerHeight)).toFixed(4));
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

export function Hero() {
  const lift = useLift();
  const panel = usePanelScale();
  return (
    <section aria-label="Counterfoil" className="relative -mt-16 pt-[152px] md:pt-[200px]">
      <Wrap>
        <div className="md:px-8">
          <h1 className="cf-q-h1 max-w-[720px]">
            <span className="cf-q-in block" style={stagger(80)}>
              Run the places
            </span>
            <span className="cf-q-in block" style={stagger(160)}>
              that sell time.
            </span>
          </h1>
          <p className="cf-q-in cf-q-lead mt-6 max-w-[520px]" style={stagger(260)}>
            Tickets, sessions, courts and tours — sold at the counter and online, scanned at the gate, closed by night.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-between gap-6">
            <div className="cf-q-in flex flex-wrap items-center gap-3" style={stagger(340)}>
              <Pill href="/sign-up">Start free</Pill>
              <Pill href="/" variant="quiet">
                See the live demo
              </Pill>
            </div>
            <Link href="/website#gate" className="cf-q-in cf-q-new" style={stagger(420)}>
              <span className="cf-q-new-tag">New</span>
              Write-offs and on-the-spot refunds
              <ArrowGlyph size={12} />
            </Link>
          </div>
        </div>

        {/* The window. Decorative as a whole; each layer names what it shows. */}
        <div ref={lift} className="cf-q-hero-stage">
          <div className="cf-q-window">
            <div className="cf-q-window-base">
              <Frag bare label="The Counterfoil calendar: a week of bookings across courts, lanes and tours" className="h-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/website/dark/os-calendar.jpg" alt="" width={2880} height={1800} decoding="async" fetchPriority="high" className="h-full w-full object-cover object-left-top" />
              </Frag>
            </div>
            <div ref={panel} className="cf-q-window-panel">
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
