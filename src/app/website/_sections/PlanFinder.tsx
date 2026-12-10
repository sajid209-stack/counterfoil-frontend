"use client";

import { useEffect, useRef, useState } from "react";
import { Pill } from "../_components/quiet";
import { useReducedMotion } from "../_components/motion";
import { Panel } from "../_components/quiet";
import { EVENTS_LINES, PLANS, taka } from "./PricingData";
import "../_styles/plan.css";

/* Limits as printed on the plan lines in PricingData.ts (not parsed, copied):
   Lite     "1 seat · 1 location", "500 SMS a month"
   Starter  "3 seats · 1 location", "1,000 SMS, emails and form replies"
   Growth   "10 seats · 2 locations", "3,000 SMS, emails and form replies"
   Advanced "25 seats · 3 locations", "5,000 SMS, emails and form replies"
   If those lines change, change this map. Dev check below warns on a missing plan. */
const LIMITS: Record<string, { seats: number; locations: number; messages: number }> = {
  Lite: { seats: 1, locations: 1, messages: 500 },
  Starter: { seats: 3, locations: 1, messages: 1000 },
  Growth: { seats: 10, locations: 2, messages: 3000 },
  Advanced: { seats: 25, locations: 3, messages: 5000 },
};
if (process.env.NODE_ENV !== "production") {
  for (const p of PLANS) if (!LIMITS[p.name]) console.warn(`PlanFinder: no limits for plan "${p.name}"`);
}

type Need = { seats: number; locations: number; messages: number };
const fits = (name: string, n: Need) => {
  const l = LIMITS[name];
  return !!l && n.seats <= l.seats && n.locations <= l.locations && n.messages <= l.messages;
};

function decided(idx: number, n: Need): string {
  if (idx <= 0) return "Everything you chose fits in Lite, so it is the smallest plan that works.";
  const prev = LIMITS[PLANS[idx - 1].name];
  const parts: string[] = [];
  if (n.seats > prev.seats) parts.push("Seats");
  if (n.locations > prev.locations) parts.push("Locations");
  if (n.messages > prev.messages) parts.push("Messages");
  const who = parts.length > 1 ? parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1].toLowerCase() : parts[0];
  const cur = LIMITS[PLANS[idx].name];
  const detail = parts
    .map((p) => (p === "Seats" ? `${cur.seats} seats` : p === "Locations" ? `${cur.locations} ${cur.locations === 1 ? "location" : "locations"}` : `${cur.messages.toLocaleString("en-US")} messages`))
    .join(", ");
  return `${who} decided it. ${PLANS[idx - 1].name} stops short of that; ${PLANS[idx].name} includes ${detail}.`;
}

/** Rolls a number to its new value; writes to the DOM, not React state. */
function Roll({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) {
      shown.current = value;
      el.textContent = taka(value);
      return;
    }
    const from = shown.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 520);
      const e = 1 - Math.pow(1 - k, 3);
      shown.current = from + (value - from) * e;
      el.textContent = taka(shown.current);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reduce]);
  return (
    <span ref={ref} className={className}>
      {taka(value)}
    </span>
  );
}

function Slider({
  id,
  label,
  hint,
  min,
  max,
  step,
  value,
  onChange,
  text,
  ends,
}: {
  id: string;
  label: string;
  hint: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
  text: string;
  ends: [string, string];
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="cf-pf-head">
        <label htmlFor={id} className="cf-pf-label">
          {label}
        </label>
        <output htmlFor={id} className="cf-pf-value">
          {text}
        </output>
      </div>
      <p className="cf-pf-hint">{hint}</p>
      <input
        id={id}
        type="range"
        className="cf-pf-range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={text}
        style={{ ["--pf" as string]: `${pct}%` }}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <div className="cf-pf-ticks" aria-hidden>
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </div>
    </div>
  );
}

export function PlanFinder() {
  const [seats, setSeats] = useState(1);
  const [locations, setLocations] = useState(1);
  const [messages, setMessages] = useState(0);
  const need: Need = { seats, locations, messages };
  const idx = PLANS.findIndex((p) => fits(p.name, need));
  const plan = idx >= 0 ? PLANS[idx] : null;
  const fmt = (n: number) => n.toLocaleString("en-US");

  return (
    <div className="mt-4" data-testid="plan-finder">
      <Panel cols={1}>
        <div className="cf-q-cell">
          <div className="cf-pf">
            <div className="cf-pf-controls">
              <div>
                <h3 className="text-[15px] font-[510] text-[var(--cf-fg)]">Which plan fits?</h3>
                <p className="mt-1 text-[14px] text-[var(--cf-body)]">Move the sliders to your venue. We pick the smallest plan that holds it.</p>
              </div>
              <Slider id="pf-seats" label="Seats" hint="People who sign in to the till" min={1} max={25} step={1} value={seats} onChange={setSeats} text={`${seats} ${seats === 1 ? "seat" : "seats"}`} ends={["1", "25"]} />
              <Slider id="pf-loc" label="Locations" hint="Sites you run" min={1} max={3} step={1} value={locations} onChange={setLocations} text={`${locations} ${locations === 1 ? "location" : "locations"}`} ends={["1", "3"]} />
              <Slider id="pf-msg" label="Messages a month" hint="SMS, emails and form replies" min={0} max={5000} step={100} value={messages} onChange={setMessages} text={`${fmt(messages)} a month`} ends={["0", "5,000"]} />
            </div>
            <div className="cf-pf-result" aria-live="polite">
              {plan ? (
                <div key={plan.name} className="cf-pf-swap">
                  <p className="cf-pf-eyebrow">Your plan</p>
                  <p className="cf-pf-name" data-testid="pf-plan">
                    {plan.name}
                  </p>
                  <p className="cf-pf-price">
                    <Roll value={plan.monthly} className="cf-pf-num" />
                    <span className="cf-pf-unit">{plan.monthly === 0 ? "Free, month to month" : "per month"}</span>
                  </p>
                  <p className="cf-pf-year">{plan.yearly === 0 ? "Free" : `${taka(plan.yearly)} a year`}</p>
                  <p className="cf-pf-why">{decided(idx, need)}</p>
                  <div className="cf-pf-actions">
                    <Pill href="/sign-up" size="sm" variant="primary">
                      {plan.monthly === 0 ? "Start free" : "Get started"}
                    </Pill>
                  </div>
                </div>
              ) : (
                <div key="events" className="cf-pf-swap">
                  <p className="cf-pf-eyebrow">Your plan</p>
                  <p className="cf-pf-name">Events</p>
                  <p className="cf-pf-why">{EVENTS_LINES.join(". ")}. Talk to us.</p>
                </div>
              )}
              <p className="cf-pf-note">Need more than 25 seats, 3 locations or 5,000 messages? {EVENTS_LINES[0]}, {EVENTS_LINES[1].toLowerCase()}. Talk to us.</p>
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
}
