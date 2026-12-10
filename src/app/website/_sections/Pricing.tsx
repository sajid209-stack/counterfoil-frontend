"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { Panel, Pill, Section } from "../_components/quiet";
import { PlanFinder } from "./PlanFinder";
import { EVENTS_LINES, PLANS, taka } from "./PricingData";

type Period = "monthly" | "yearly";
const PERIODS: { id: Period; label: string }[] = [
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
];

function PeriodToggle({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const idx = PERIODS.findIndex((p) => p.id === value);
  const move = (to: number) => {
    const n = (to + PERIODS.length) % PERIODS.length;
    onChange(PERIODS[n].id);
    refs.current[n]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") move(idx + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") move(idx - 1);
    else return;
    e.preventDefault();
  };
  return (
    <div role="radiogroup" aria-label="Billing period" onKeyDown={onKey} className="inline-flex rounded-full bg-white/5 p-1">
      {PERIODS.map((p, i) => (
        <button
          key={p.id}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={value === p.id}
          tabIndex={value === p.id ? 0 : -1}
          onClick={() => onChange(p.id)}
          className={cn(
            "h-11 min-w-[92px] rounded-full px-4 text-[14px] font-medium transition-colors duration-200 md:h-8",
            value === p.id ? "bg-white/10 text-[var(--cf-fg)]" : "text-[var(--cf-body)] hover:text-[var(--cf-fg)]",
          )}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}

function Checks({ lines, className }: { lines: string[]; className?: string }) {
  return (
    <ul className={cn("flex flex-col gap-3 text-[14px] leading-[1.45] text-[var(--cf-body)]", className)}>
      {lines.map((l) => (
        <li key={l} className="flex items-start gap-2.5">
          <Check aria-hidden size={14} strokeWidth={2} className="mt-[3px] shrink-0 text-[var(--cf-faint)]" />
          {l}
        </li>
      ))}
    </ul>
  );
}

export function Pricing() {
  const [period, setPeriod] = useState<Period>("monthly");
  return (
    <Section id="pricing" title="Simple pricing." tail="No cut of your tickets. Start free, upgrade when the venue grows." head={<PeriodToggle value={period} onChange={setPeriod} />}>
      <Panel cols={4}>
        {PLANS.map((p) => {
          const price = period === "monthly" ? p.monthly : p.yearly;
          return (
            <div key={p.name} className="cf-q-cell flex flex-col p-6 md:p-8">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[15px] font-[510] text-[var(--cf-fg)]">{p.name}</h3>
                {p.featured && <span className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[12px] font-[510] text-[var(--cf-2)]">Recommended</span>}
              </div>
              <p className="mt-1 min-h-[42px] text-[14px] leading-[1.5] text-[var(--cf-body)]">{p.who}</p>
              <p className="mt-6 text-[32px] font-[590] leading-none tracking-[-0.02em] text-[var(--cf-fg)]">{taka(price)}</p>
              <p className="mt-2 text-[13px] text-[var(--cf-body)]">{p.monthly === 0 ? "Free, month to month" : period === "monthly" ? "per month" : "per year"}</p>
              <div className="mt-6">
                <Pill href="/sign-up" size="sm" variant={p.featured ? "primary" : "quiet"}>
                  {p.monthly === 0 ? "Start free" : "Get started"}
                </Pill>
              </div>
              <Checks lines={p.lines} className="mt-8" />
            </div>
          );
        })}
      </Panel>

      <Panel cols={1} className="mt-4">
        <div className="cf-q-cell">
         <div className="flex flex-col gap-6 p-6 md:p-8 lg:flex-row lg:items-center lg:gap-14">
          <div className="shrink-0">
            <h3 className="text-[15px] font-[510] text-[var(--cf-fg)]">Events</h3>
            <p className="mt-1 text-[14px] text-[var(--cf-body)]">For event organisers</p>
          </div>
          <p className="flex items-baseline gap-3">
            <span className="text-[32px] font-[590] leading-none tracking-[-0.02em] text-[var(--cf-fg)]">6%</span>
            <span className="text-[13px] text-[var(--cf-body)]">of ticket revenue, nothing monthly</span>
          </p>
          <Checks lines={EVENTS_LINES} className="sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-2 lg:ml-auto" />
         </div>
        </div>
      </Panel>

      <PlanFinder />

      <p className="mt-6 max-w-[760px] text-[13px] leading-[1.6] text-[var(--cf-body)] md:px-8">
        SMS, email, form replies and waivers come with an allowance in every plan; past it they are charged per unit, and the rate falls as the plan grows.
      </p>
    </Section>
  );
}
