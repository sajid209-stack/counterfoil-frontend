"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Section, delay } from "../_components/ui";
import { useLocal } from "../_market/client";

const HOME: { q: string; a: string }[] = [
  {
    q: "What is Counterfoil?",
    a: "A system for venues, tours and attractions that sell time: timed entry, tickets, bookings, seats and passes. The counter, the office and the scanner share one live record.",
  },
  {
    q: "Does it work at the counter and online?",
    a: "Yes. Staff sell and scan on a phone or tablet at the counter, and the office runs the calendar, orders and customers from a desktop. Online sales draw from the same capacity.",
  },
  {
    q: "Which payments does it take?",
    a: "Cards through Stripe, a card terminal, cash, and the local wallets where you operate, such as bKash and Bangla QR in Bangladesh. Prices, tax and change are worked in your currency.",
  },
  { q: "Which languages does it speak?", a: "English and Bangla today, on every screen of the till." },
  {
    q: "Does it take a cut of my tickets?",
    a: "Not on the monthly plans: they cost the same whether you sell ten tickets or ten thousand. The Events plan is the exception, at 6% of ticket revenue with nothing monthly.",
  },
  { q: "Can two counters sell the same seat?", a: "No. Every place has one live capacity, so a place sold at one counter is gone at every other." },
  { q: "How do I start?", a: "Start with Lite, which is free: one seat and one location. Add the rest when you are ready." },
];

/** Questions. The home page asks its own; an inner page brings `items`, already in this country's words. */
export function Faq({ items = HOME, title = "Questions, answered." }: { items?: { q: string; a: string }[]; title?: string } = {}) {
  const QA = useLocal(items);
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Section id="faq">
      <div className="cf-faq-grid grid gap-12 lg:grid-cols-[1fr_1.7fr] lg:gap-20">
        <div>
          <h2 data-reveal style={delay(70)} className="cf-h2">
            {title}
          </h2>
        </div>
        <div data-reveal style={delay(80)} className="border-b border-[var(--cf-line)]">
          {QA.map(({ q, a }, i) => {
            const isOpen = open === i;
            return (
              <div key={q} className="cf-hairline-top">
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex min-h-[60px] w-full items-center justify-between gap-6 py-3 text-left text-[17px] font-medium text-[var(--cf-fg)] transition-colors duration-200 hover:text-[var(--cf-body)]"
                  >
                    {q}
                    <span aria-hidden className={cn("relative h-4 w-4 shrink-0 transition-[transform,color] duration-500 ease-[var(--cf-ease)]", isOpen && "rotate-[135deg] text-[var(--cf-accent-text)]")}>
                      <span className="absolute left-0 top-1/2 h-px w-4 -translate-y-1/2 bg-current" />
                      <span className="absolute left-1/2 top-0 h-4 w-px -translate-x-1/2 bg-current" />
                    </span>
                  </button>
                </h3>
                <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} className={cn("grid transition-[grid-template-rows] duration-500 ease-[var(--cf-ease)]", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                  <div className="overflow-hidden">
                    <p className={cn("cf-body max-w-[640px] pb-6 transition-[opacity,transform] duration-500 ease-[var(--cf-ease)]", isOpen ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0")}>{a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
