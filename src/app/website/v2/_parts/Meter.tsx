"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { Check } from "lucide-react";
import { LinkButton, Section, delay } from "../../_components/ui";
import { RollingNumber } from "../../_components/motion";
import { Head } from "./Head";
import { EVENTS_LINES, PLANS, taka } from "../../_sections/PricingData";

type Period = "monthly" | "yearly";
type Locations = 1 | 2 | 3 | 4;

const MIN = 1;
const MAX = 30;
const PERIODS: { id: Period; label: string }[] = [
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
];
const LOCATIONS: { id: Locations; label: string }[] = [
  { id: 1, label: "1" },
  { id: 2, label: "2" },
  { id: 3, label: "3" },
  { id: 4, label: "4+" },
];

/** "10 seats · 2 locations" -> limits, read from the real plan copy. */
function limitsOf(line: string) {
  const m = /(\d+)\s*seats?\s*·\s*(\d+)\s*locations?/i.exec(line);
  return { seats: m ? Number(m[1]) : 0, locations: m ? Number(m[2]) : 0 };
}
const LIMITS = PLANS.map((p) => limitsOf(p.lines[0]));
const pos = (v: number) => (v - MIN) / (MAX - MIN);
const clamp = (v: number) => Math.min(MAX, Math.max(MIN, Math.round(v)));

function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const idx = options.findIndex((o) => o.id === value);
  const move = (to: number) => {
    const n = (to + options.length) % options.length;
    onChange(options[n].id);
    refs.current[n]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") move(idx + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") move(idx - 1);
    else return;
    e.preventDefault();
  };
  return (
    <div role="radiogroup" aria-label={label} onKeyDown={onKey} className="cf-v2-meter-seg" style={{ "--n": options.length } as CSSProperties}>
      <span aria-hidden className="cf-v2-meter-seg-thumb" style={{ transform: `translateX(${idx * 100}%)` }} />
      {options.map((o, i) => (
        <button
          key={String(o.id)}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          tabIndex={value === o.id ? 0 : -1}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function PeopleSlider({ value, onChange, fit }: { value: number; onChange: (v: number) => void; fit: number }) {
  const rail = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const fromPointer = (clientX: number) => {
    const r = rail.current?.getBoundingClientRect();
    if (!r || r.width === 0) return;
    onChange(clamp(MIN + ((clientX - r.left) / r.width) * (MAX - MIN)));
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    thumb.current?.focus({ preventScroll: true });
    fromPointer(e.clientX);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging) fromPointer(e.clientX);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    setDragging(false);
  };
  const onKey = (e: KeyboardEvent) => {
    const step: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 };
    if (e.key in step) onChange(clamp(value + step[e.key]));
    else if (e.key === "Home") onChange(MIN);
    else if (e.key === "End") onChange(MAX);
    else return;
    e.preventDefault();
  };

  return (
    <div>
      <div className="flex items-end gap-4">
        <span className="cf-v2-meter-readout" aria-hidden>
          {value}
        </span>
        <span className="cf-body pb-2 text-[15px]">people selling at once</span>
      </div>
      <div
        className="cf-v2-meter-track mt-8"
        data-dragging={dragging || undefined}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <div aria-hidden className="cf-v2-meter-bar" />
        <div ref={rail} className="cf-v2-meter-rail" style={{ "--p": pos(value) } as CSSProperties}>
          <div aria-hidden className="cf-v2-meter-fill" />
          <div
            ref={thumb}
            role="slider"
            tabIndex={0}
            aria-label="People selling at once"
            aria-valuemin={MIN}
            aria-valuemax={MAX}
            aria-valuenow={value}
            aria-valuetext={`${value} ${value === 1 ? "person" : "people"}`}
            onKeyDown={onKey}
            className="cf-v2-meter-thumb"
          />
        </div>
      </div>
      <div aria-hidden className="cf-v2-meter-ticks">
        {PLANS.map((p, i) => (
          <span
            key={p.name}
            className="cf-v2-meter-tick"
            data-fit={fit === i || undefined}
            data-edge={i === 0 ? "start" : i === 1 ? "next" : undefined}
            style={{ "--t": pos(LIMITS[i].seats) } as CSSProperties}
          >
            {p.name}
          </span>
        ))}
        <span className="cf-v2-meter-more">More</span>
      </div>
    </div>
  );
}

export function Meter() {
  const [people, setPeople] = useState(8);
  const [locations, setLocations] = useState<Locations>(1);
  const [period, setPeriod] = useState<Period>("monthly");

  // The first plan whose seats AND locations both cover what was chosen.
  const fit = LIMITS.findIndex((l) => l.seats >= people && l.locations >= locations);
  const fitting = fit >= 0 ? PLANS[fit] : null;
  const peopleText = `${people} ${people === 1 ? "person" : "people"}`;
  const placesText = locations === 4 ? "4 or more locations" : `${locations} ${locations === 1 ? "location" : "locations"}`;
  const announce = fitting ? `${fitting.name} fits ${peopleText} at ${placesText}` : `No plan covers ${peopleText} at ${placesText}`;

  return (
    <Section id="pricing">
      <Head title="A plan the size of your venue." lead="Set how many people sell at once and how many places you run. We point at the smallest plan that covers it." />

      <div data-reveal style={delay(160)} className="cf-v2-meter-panel mt-12 p-6 md:p-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-16">
          <PeopleSlider value={people} onChange={setPeople} fit={fit} />
          <div className="cf-v2-meter-now" data-people={people}>
            <p className="cf-caption">Your plan</p>
            <p className="cf-h3 mt-1">{fitting ? fitting.name : "Larger than Advanced"}</p>
            <p className="mt-4 text-[44px] font-semibold leading-none tracking-[-0.035em] tabular-nums">{fitting ? <RollingNumber value={taka(period === "monthly" ? fitting.monthly : fitting.yearly)} /> : "Let’s talk"}</p>
            <p className="cf-caption mb-6 mt-2">{!fitting ? "We set up large groups together" : fitting.monthly === 0 ? "Free, month to month" : period === "monthly" ? "per month" : "per year"}</p>
            <LinkButton href={fitting ? "/sign-up" : "#demo"} className="w-full">
              {!fitting ? "Book a demo" : fitting.monthly === 0 ? "Start free" : `Get ${fitting.name}`}
            </LinkButton>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-8 border-t border-white/10 pt-8 md:flex-row md:flex-wrap md:items-end md:gap-x-14">
          <div>
            <p className="cf-caption mb-3">Locations</p>
            <Segmented label="Locations" options={LOCATIONS} value={locations} onChange={setLocations} />
          </div>
          <div>
            <p className="cf-caption mb-3">Billing</p>
            <Segmented label="Billing period" options={PERIODS} value={period} onChange={setPeriod} />
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      <ul data-reveal style={delay(120)} className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((p, i) => {
          const price = period === "monthly" ? p.monthly : p.yearly;
          const isFit = fit === i;
          return (
            <li key={p.name} className="cf-v2-meter-card" data-fit={isFit || undefined}>
              <div className="flex min-h-[20px] items-center justify-between gap-2">
                <h3 className="cf-h3">{p.name}</h3>
                {isFit && <span className="cf-v2-meter-fitlabel">Fits your venue</span>}
              </div>
              <p className="cf-body mt-1 min-h-[48px] text-[14px]">{p.who}</p>
              <p className="mt-5 text-[40px] font-semibold leading-none tracking-[-0.03em] tabular-nums">
                <RollingNumber value={taka(price)} />
              </p>
              <p className="cf-caption mt-2">{p.monthly === 0 ? "Free, month to month" : period === "monthly" ? "per month" : "per year"}</p>
              <LinkButton href="/sign-up" variant="ghost" className="mt-6 w-full">
                {p.monthly === 0 ? "Start free" : "Get started"}
              </LinkButton>
              <ul className="mt-6 flex flex-col gap-3 text-[14px] leading-[1.45] text-[var(--cf-body)]">
                {p.lines.map((l) => (
                  <li key={l} className="flex items-start gap-2.5">
                    <Check aria-hidden size={15} strokeWidth={2} className="mt-[2px] shrink-0 text-[var(--cf-accent-text)]" />
                    {l}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>

      <div data-reveal className="cf-v2-meter-glass mt-4 flex flex-col gap-5 p-6 md:p-8 lg:flex-row lg:items-center lg:gap-12">
        <div className="shrink-0">
          <h3 className="cf-h3">Events</h3>
          <p className="cf-body mt-1 text-[14px]">For event organisers</p>
        </div>
        <p className="flex items-baseline gap-3">
          <span className="text-[40px] font-semibold leading-none tracking-[-0.03em]">6%</span>
          <span className="text-[14px] text-[var(--cf-body)]">of ticket revenue, nothing monthly</span>
        </p>
        <ul className="flex flex-col gap-2 text-[14px] text-[var(--cf-body)] sm:flex-row sm:flex-wrap sm:gap-x-6 lg:ml-auto">
          {EVENTS_LINES.map((l) => (
            <li key={l} className="flex items-center gap-2.5">
              <Check aria-hidden size={15} strokeWidth={2} className="shrink-0 text-[var(--cf-accent-text)]" />
              {l}
            </li>
          ))}
        </ul>
      </div>

      <p className="cf-caption mt-5">SMS, email, form replies and waivers come with an allowance in every plan; past it they are charged per unit, and the rate falls as the plan grows.</p>
    </Section>
  );
}
