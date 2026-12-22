"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { LinkButton, Section, SectionHead, delay } from "../_components/ui";
import { RollingNumber, Spotlight } from "../_components/motion";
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
    <div role="radiogroup" aria-label="Billing period" onKeyDown={onKey} className="relative inline-grid grid-cols-2 rounded-full bg-[var(--cf-raise-2)] p-1 shadow-[inset_0_0_0_1px_var(--cf-line)]">
      <span aria-hidden className="cf-toggle-thumb" style={{ transform: `translateX(${idx * 100}%)` }} />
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
            "relative z-10 h-11 min-w-[104px] rounded-full px-5 text-[15px] font-medium transition-colors duration-300",
            value === p.id ? "text-[var(--cf-fg)]" : "text-[var(--cf-body)] hover:text-[var(--cf-fg)]",
          )}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}

/** `headless`: the plans without the section's own heading (the /website/pricing page has its own h1). */
export function Pricing({ headless = false }: { headless?: boolean } = {}) {
  const [period, setPeriod] = useState<Period>("monthly");
  return (
    <Section id="pricing" tone="raise" label={headless ? "Plans" : undefined} className={headless ? "!py-16 md:!py-24" : undefined}>
      {!headless && (
        <SectionHead
          eyebrow="Pricing"
          title="No cut of your tickets."
          shine="your tickets."
          lead="A marketplace takes a share of every ticket, for as long as you sell. A plan costs the same whether you sell ten tickets or ten thousand."
        />
      )}
      <div data-reveal style={delay(200)} className={cn("flex justify-center", !headless && "mt-9")}>
        <PeriodToggle value={period} onChange={setPeriod} />
      </div>

      <ul data-reveal style={delay(120)} className="mt-12 grid overflow-hidden rounded-2xl border border-[var(--cf-line)] bg-[var(--cf-bg)] md:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((p) => {
          const price = period === "monthly" ? p.monthly : p.yearly;
          return (
            <Spotlight
              as="li"
              key={p.name}
              className={cn(
                "flex min-w-0 flex-col border-b border-[var(--cf-line)] p-6 md:p-7 md:border-r md:even:border-r-0 lg:border-b-0 lg:even:border-r lg:last:border-r-0",
                p.featured && "cf-plan-featured",
              )}
            >
              {p.featured && <span aria-hidden className="cf-beam pointer-events-none absolute inset-0" />}
              <div className="flex items-center justify-between gap-2">
                <h3 className="cf-h3">{p.name}</h3>
                {p.featured && <span className="text-[13px] font-medium text-[var(--cf-accent-text)]">Recommended</span>}
              </div>
              <p className="cf-body mt-1 min-h-[48px] text-[14px]">{p.who}</p>
              <p className="mt-5 text-[40px] font-semibold leading-none tracking-[-0.03em] tabular-nums">
                <RollingNumber value={taka(price)} />
              </p>
              <p className="cf-caption mt-2">{p.monthly === 0 ? "Free, month to month" : period === "monthly" ? "per month" : "per year"}</p>
              <LinkButton href="/sign-up" variant={p.featured ? "primary" : "ghost"} className="mt-6 w-full">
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
            </Spotlight>
          );
        })}
      </ul>

      <div data-reveal className="mt-4 flex flex-col gap-5 rounded-2xl border border-[var(--cf-line)] p-6 md:p-8 lg:flex-row lg:items-center lg:gap-12">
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
