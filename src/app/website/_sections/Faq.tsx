"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Title, Wrap } from "../_components/quiet";

const QA: { q: string; a: string }[] = [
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
    a: "bKash, Bangla QR, SSLCOMMERZ, Stripe for cards abroad, a card terminal and cash. Prices, VAT and change are worked in taka.",
  },
  { q: "Is it in Bangla?", a: "Yes. The till speaks Bangla and English, on every screen." },
  {
    q: "Does it take a cut of my tickets?",
    a: "Not on the monthly plans: they cost the same whether you sell ten tickets or ten thousand. The Events plan is the exception, at 6% of ticket revenue with nothing monthly.",
  },
  { q: "Can two counters sell the same seat?", a: "No. Every place has one live capacity, so a place sold at one counter is gone at every other." },
  { q: "How do I start?", a: "Start with Lite, which is free: one seat and one location. Add the rest when you are ready." },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" aria-label="Questions" className="cf-q-section scroll-mt-20">
      <Wrap>
        <div className="grid gap-12 md:px-8 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <Title title="Questions." tail="Asked by venues before they switch." />
          <div data-reveal className="border-b border-[var(--cf-line)]">
            {QA.map(({ q, a }, i) => {
              const isOpen = open === i;
              return (
                <div key={q} className="border-t border-[var(--cf-line)]">
                  <h3>
                    <button
                      type="button"
                      id={`faq-q-${i}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-a-${i}`}
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="flex min-h-[60px] w-full items-center justify-between gap-6 py-3 text-left text-[16px] font-[510] text-[var(--cf-fg)] transition-colors duration-200 hover:text-[var(--cf-2)]"
                    >
                      {q}
                      <span aria-hidden className={cn("relative h-3.5 w-3.5 shrink-0 text-[var(--cf-body)] transition-transform duration-500 ease-[var(--cf-ease)]", isOpen && "rotate-45")}>
                        <span className="absolute left-0 top-1/2 h-px w-3.5 -translate-y-1/2 bg-current" />
                        <span className="absolute left-1/2 top-0 h-3.5 w-px -translate-x-1/2 bg-current" />
                      </span>
                    </button>
                  </h3>
                  <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} className={cn("grid transition-[grid-template-rows] duration-500 ease-[var(--cf-ease)]", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                    <div className="overflow-hidden">
                      <p className={cn("max-w-[600px] pb-6 text-[15px] leading-[1.65] text-[var(--cf-body)] transition-[opacity,transform] duration-500 ease-[var(--cf-ease)]", isOpen ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0")}>{a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Wrap>
    </section>
  );
}
