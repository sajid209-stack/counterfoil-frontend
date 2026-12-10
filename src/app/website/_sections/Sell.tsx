"use client";

import "../_styles/sell.css";
import { useRef } from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ResourceTimeline, type TimelineSpan } from "@/components/ui/ResourceTimeline";
import { Cell, Panel, Section } from "../_components/quiet";
import { Frag, useLoop } from "../_components/frag";

/* Lanes and courts (timeline drag), every way to pay (the till itself is Try).
   Every fragment is the app's own component in the app's dark theme and runs only
   while on screen; reduced motion shows the finished state. */

/* 2 · Lanes and courts ─────────────────────────────────────────────────── */

const OPEN = 10 * 60;
const CLOSE = 17 * 60;
const m = (h: number, min = 0) => h * 60 + min;
const ROWS: { name: string; spans: TimelineSpan[] }[] = [
  { name: "Court 1", spans: [{ start: m(10), end: m(11, 30), label: "Tanvir R." }, { start: m(12), end: m(13, 30), label: "Sadia A." }] },
  { name: "Court 2", spans: [{ start: m(10, 30), end: m(12, 30), label: "Maliha C." }, { start: m(14, 30), end: m(16, 30), label: "Tanvir R." }] },
  { name: "Bowling Lane", spans: [{ start: m(11), end: m(13), label: "Imtiaz K." }, { start: m(14), end: m(16), label: "Sadia A." }] },
];
const SEL_ENDS = [null, m(14, 30), m(15), m(15, 30), m(16), m(16), m(16)] as const;

export function CalendarFragment() {
  const ref = useRef<HTMLDivElement>(null);
  const i = useLoop(ref, 7, [700, 350, 350, 350, 350, 2600, 600]);
  const end = SEL_ENDS[i];
  return (
    <div ref={ref} className="cf-sl-pad">
      <Frag label="The calendar: dragging across a free span on Badminton Court 1 selects 2:00 to 4:00 PM" fade="bottom" className="cf-sl-fill">
        <div className="flex flex-col gap-3 p-4">
          {ROWS.map((r, k) => (
            <div key={r.name}>
              <div className="mb-1.5 flex h-6 items-center justify-between gap-2">
                <p className="whitespace-nowrap text-sm font-medium text-fg">{r.name}</p>
                {k === 0 && <p className={cn("cf-sl-fade whitespace-nowrap rounded-full border border-line bg-subtle px-2.5 py-0.5 text-xs text-fg", i >= 5 && "cf-on")}>New booking · 2:00 – 4:00 PM</p>}
              </div>
              <ResourceTimeline spans={r.spans} openMin={OPEN} closeMin={CLOSE} sel={k === 0 && end ? { start: m(14), end } : null} />
            </div>
          ))}
        </div>
      </Frag>
    </div>
  );
}

/* 3 · Every way to pay ─────────────────────────────────────────────────── */

const METHODS = [
  { value: "cash", label: "Cash", hint: "Tendered ৳1,200.00 · change ৳50.00" },
  { value: "card", label: "Card", hint: "Card terminal ready" },
  { value: "bkash", label: "bKash", hint: "Waiting for the transaction ID" },
  { value: "qr", label: "QR", hint: "Bangla QR shown to the guest" },
];

export function PaymentsFragment() {
  const ref = useRef<HTMLDivElement>(null);
  const i = useLoop(ref, 5, [1300, 1300, 1300, 1300, 1700]);
  const method = METHODS[Math.min(i, 3)];
  return (
    <div ref={ref} className="cf-sl-pad">
      <Frag label="Taking payment: cash, card, bKash and Bangla QR, then Take ৳1,150" fade="bottom" className="cf-sl-fill mx-auto max-w-[480px]">
        <div inert className="flex flex-col gap-3 p-5">
          <div>
            <p className="text-sm font-medium text-fg">Order CF-2026-001074</p>
            <p className="text-sm text-muted">Tanvir Rahman</p>
          </div>
          <SegmentedControl aria-label="Payment method" fullWidth options={METHODS.map(({ value, label }) => ({ value, label }))} value={method.value} onChange={() => {}} />
          <p className="min-h-5 text-sm text-muted">{method.hint}</p>
          <div className="flex items-baseline justify-between border-t border-line pt-4">
            <span className="text-base text-muted">Total</span>
            <span className="text-2xl font-semibold text-fg">৳1,150.00</span>
          </div>
          <Button fullWidth size="md" className={cn(i === 4 && "cf-sl-pulse")} tabIndex={-1}>
            Take ৳1,150
          </Button>
        </div>
      </Frag>
    </div>
  );
}

/* Section ──────────────────────────────────────────────────────────────── */

export function Sell() {
  return (
    <Section id="sell" title="Sell at every counter." tail="Lanes, courts and every way to pay, on any phone or tablet.">
      <Panel cols={2}>
        <Cell title="Lanes and courts." body="Drag across a free span to book it; the price follows the hour." href="/calendar">
          <CalendarFragment />
        </Cell>
        <Cell title="Every way to pay." body="Cash with change due, card, bKash and Bangla QR, settled before the sale lands." href="/pos">
          <PaymentsFragment />
        </Cell>
      </Panel>
    </Section>
  );
}
