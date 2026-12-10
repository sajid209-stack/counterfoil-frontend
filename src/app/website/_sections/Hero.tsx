"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef } from "react";
import { Clock } from "lucide-react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { TicketCard } from "@/components/ui/TicketCard";
import { Container, LinkButton, Arrow, delay } from "../_components/ui";
import { still } from "../_components/media";
import { Magnetic } from "../_components/motion";
import { Frag, useLoop } from "../_components/frag";

const HEADLINE = "Run the places that sell time.";

/* v11 hero: an exploded stack of the product, built from the product.
   Base plane: the real calendar recording. Above it: the live booking panel
   (app components, app dark theme). On top: the real paper ticket. At load
   the stack hangs apart in isometric space; scrolling folds it flat until the
   panel lands where it really lives — over the calendar's right edge — and the
   ticket, its job done, lifts away. --cf-f is the fold: 1 apart, 0 flat. */

const ROWS = [
  { name: "Badminton Court", meta: "2:00 PM – 4:00 PM · 2 hrs", price: "৳1,400" },
  { name: "Bowling Lane", meta: "2:00 PM – 4:15 PM · 2 hr 15 min · 4 open", price: "৳2,250" },
  { name: "Cricket", meta: "2:00 PM – 4:00 PM · 2 hrs · Outdoor Field", price: "৳3,000" },
  { name: "Heritage Walking Tour", meta: "2:00 PM – 3:30 PM · 1.5 hrs · 15 left", price: "৳1,200" },
  { name: "Planetarium Show", meta: "2:00 PM – 2:45 PM · 45 min · 40 left", price: "৳600" },
] as const;

function BookingPanel() {
  const ref = useRef<HTMLDivElement>(null);
  // 0 nothing chosen → 1 Badminton Court → 2 Planetarium Show; rest on 1.
  const step = useLoop(ref, 3, [1800, 2600, 2200], { rest: 1 });
  const chosen = step === 1 ? 0 : step === 2 ? 4 : -1;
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
      <p className="mt-3 text-[12px] text-muted">5 open 2:00 PM – 4:15 PM</p>
      <ul className="mt-2 flex flex-col gap-2">
        {ROWS.map((r, i) => (
          <li
            key={r.name}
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
          Charge {chosen === 0 ? "৳1,400.00" : chosen === 4 ? "৳600.00" : "৳0.00"}
        </span>
      </div>
    </div>
  );
}

function useFold() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const f = still ? 0 : 1 - Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.85)));
      el.style.setProperty("--cf-f", f.toFixed(4));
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

export function Hero() {
  const words = HEADLINE.split(" ");
  const fold = useFold();
  return (
    <section aria-label="Counterfoil" className="relative -mt-[72px] overflow-hidden pb-12 pt-[128px] md:pb-20 md:pt-[160px]">
      <div aria-hidden className="cf-aurora" />

      <Container className="relative">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[760px]">
            <h1 aria-label={HEADLINE} className="cf-words cf-display cf-hero-title">
              {words.map((w, i) => (
                <Fragment key={i}>
                  <span aria-hidden className="cf-word">
                    <span style={delay(100 + i * 55)} className={i >= 4 ? "cf-shine" : undefined}>
                      {w}
                    </span>
                  </span>
                  {i < words.length - 1 ? " " : ""}
                </Fragment>
              ))}
            </h1>
            <p data-reveal style={delay(460)} className="cf-lead mt-6 max-w-[600px]">
              Tickets, sessions, courts and tours, sold at the counter and online, scanned at the gate and closed by night.{" "}
              <span className="text-[var(--cf-faint)]">One system for the office and the till.</span>
            </p>
            <div data-reveal style={delay(540)} className="mt-8 flex flex-wrap items-center gap-3">
              <Magnetic>
                <LinkButton href="/sign-up">Start free</LinkButton>
              </Magnetic>
              <Magnetic>
                <LinkButton href="/" variant="ghost" arrow>
                  See the live demo
                </LinkButton>
              </Magnetic>
            </div>
          </div>
          <div data-reveal style={delay(620)} className="lg:pb-2">
            <Link
              href="/website#features"
              className="cf-link inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--cf-raise)] py-1 pl-1.5 pr-4 text-[14px] text-[var(--cf-body)] shadow-[inset_0_0_0_1px_var(--cf-line-strong)] transition-colors hover:text-[var(--cf-fg)]"
            >
              <span className="rounded-full bg-[var(--cf-accent)] px-2 py-0.5 text-[12px] font-semibold leading-none text-[#0a0a09]">New</span>
              Write-offs and on-the-spot refunds
              <Arrow />
            </Link>
          </div>
        </div>
      </Container>

      {/* The stack. Decorative as a whole; each layer names what it shows. */}
      <div ref={fold} className="cf-stack-wrap" style={{ ["--cf-f" as string]: 1 }}>
        <div data-reveal style={delay(700)} className="cf-stack-reveal">
          <div className="cf-stack">
            <div className="cf-layer cf-layer-base">
              <Frag label="The Counterfoil calendar: a week of bookings across courts, lanes and tours" className="h-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={still("os-calendar")} alt="" width={2880} height={1800} decoding="async" fetchPriority="high" className="h-full w-full object-cover object-left-top" />
              </Frag>
            </div>
            <div className="cf-layer cf-layer-panel">
              <Frag label="The new booking panel: choose what to book for Sunday 13 December, 2:00 to 4:15 PM" className="h-full">
                <BookingPanel />
              </Frag>
            </div>
            <div className="cf-layer cf-layer-ticket">
              <Frag bare label="A Counterfoil ticket for General Admission, Adult, with its QR code" className="cf-ticket-wrap">
                <TicketCard
                  data={{
                    business: "Lalbagh Heritage Attractions",
                    productName: "General Admission",
                    tierName: "Adult",
                    fields: [
                      { label: "Date", value: "Wed 9 Dec" },
                      { label: "Where", value: "Ahsan Manzil Museum" },
                    ],
                    indexLabel: "1 of 2",
                    code: "CF-2026-867839-01",
                    gateHint: "Present at the gate · scan to check in",
                    referenceLabel: "Reservation reference",
                  }}
                />
              </Frag>
            </div>
            <div aria-hidden className="cf-layer-shadow" />
          </div>
        </div>
      </div>
    </section>
  );
}
