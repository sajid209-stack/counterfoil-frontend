"use client";

import type { CSSProperties, ReactNode } from "react";
import { RollingNumber } from "../_components/motion";
import { useMarket, useSay } from "../_market/client";
import { RATE, money } from "../_market/market";

/* What the working examples on the Platform and Solutions pages share. Each one is a small, true model of one rule in the
   app, on made-up numbers. Prices are written in taka and shown in the visitor's money. Spec: docs/website-v21.md. */

/** A taka amount, in this country's money. */
export function usePrice() {
  const market = useMarket();
  return (taka: number) => money[market](market === "us" ? taka / RATE : taka);
}

/** An hour of the day, 14.5 as "2:30 PM". */
export const clock = (h: number) => `${Math.floor(h) % 12 || 12}:${h % 1 ? "30" : "00"} ${h % 24 >= 12 ? "PM" : "AM"}`;

export const vars = (v: Record<string, string | number>) => v as CSSProperties;

export function Try({ label, stage, children }: { label: string; stage: ReactNode; children: ReactNode }) {
  const say = useSay();
  return (
    <div data-reveal role="group" aria-label={say(label)} className="cf-try">
      <div className="cf-try-stage">{stage}</div>
      <div className="cf-try-side">{children}</div>
    </div>
  );
}

/** The one figure an example comes down to, and what it means. */
export function Out({ label, value, note, bad = false }: { label: string; value: string; note?: ReactNode; bad?: boolean }) {
  const say = useSay();
  return (
    <div className="cf-try-out" aria-live="polite" data-bad={bad || undefined}>
      <p>{say(label)}</p>
      <strong>
        {/^[^\sA-Za-z]+$/.test(value) ? <RollingNumber value={value} /> : value}
      </strong>
      {note && <div>{typeof note === "string" ? say(note) : note}</div>}
    </div>
  );
}

export function Choose<T extends string | number>({ label, options, value, onChange }: { label: string; options: { id: T; label: string; off?: string }[]; value: T; onChange: (v: T) => void }) {
  const say = useSay();
  return (
    <fieldset className="cf-try-set">
      <legend>{say(label)}</legend>
      <div className="cf-v2-kinds">
        {options.map((o) => (
          <button key={o.id} type="button" aria-pressed={value === o.id} disabled={!!o.off} onClick={() => onChange(o.id)}>
            {say(o.label)}
            {o.off && <small>{say(o.off)}</small>}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Slide({ label, value, min, max, step = 1, text, onChange }: { label: string; value: number; min: number; max: number; step?: number; text: string; onChange: (n: number) => void }) {
  const say = useSay();
  return (
    <label className="cf-try-slide">
      <span>
        {say(label)} <b>{text}</b>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={text} onChange={(e) => onChange(Number(e.target.value))} style={vars({ "--p": (value - min) / (max - min) })} />
    </label>
  );
}

export function Do({ children, onClick, ghost = false, disabled }: { children: string; onClick: () => void; ghost?: boolean; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`cf-btn ${ghost ? "cf-btn-ghost" : "cf-btn-primary"}`}>
      {useSay()(children)}
    </button>
  );
}
