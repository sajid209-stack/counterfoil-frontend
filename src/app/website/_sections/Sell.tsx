"use client";

import "../_styles/sell.css";
import { useEffect, useRef, useState } from "react";
import { Banknote, Check, ChevronLeft, CreditCard, Minus, Plus, QrCode, Smartphone } from "lucide-react";
import { cn } from "@/lib/cn";
import { Qr } from "@/components/ui";
import { Button } from "@/components/ui/Button";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ResourceTimeline, type TimelineSpan } from "@/components/ui/ResourceTimeline";
import { Cell, Panel, Section } from "../_components/quiet";
import { Frag, Pointer, useLoop } from "../_components/frag";

/* The till (live sale), lanes and courts (timeline drag), every way to pay.
   Every fragment is the app's own component in the app's dark theme and runs only
   while on screen; reduced motion shows the finished state. */

/* 1 · The till ─────────────────────────────────────────────────────────── */

/* The demo's own numbers (General Admission at Fort Main Gate). */
const SALE = "CF-2026-867839";
const VAT = 0.15;
const TIERS = [
  { id: "adult", name: "Adult", note: "", price: 500 },
  { id: "child", name: "Child", note: "Ages 5–12", price: 300 },
  { id: "senior", name: "Senior", note: "", price: 400 },
  { id: "family", name: "Family", note: "For 4 people · 2 adults + 2 children", price: 1400 },
] as const;

const money = (n: number) => `৳${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const money0 = (n: number) => `৳${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

type Target = "rest" | "adult" | "child" | "charge" | "bkash";
type Frame = { ms: number; at: Target; press?: boolean; adult: number; child: number; pay?: boolean; bkash?: boolean; done?: boolean };

/* One tap at a time. A frame either glides the pointer (press off) or presses
   (press on, and the result lands). Every total is derived from the quantities,
   so the arithmetic cannot drift. */
const FRAMES: Frame[] = [
  { ms: 1300, at: "rest", adult: 0, child: 0 },
  { ms: 750, at: "adult", adult: 0, child: 0 },
  { ms: 420, at: "adult", press: true, adult: 1, child: 0 },
  { ms: 650, at: "adult", adult: 1, child: 0 },
  { ms: 420, at: "adult", press: true, adult: 2, child: 0 },
  { ms: 750, at: "child", adult: 2, child: 0 },
  { ms: 420, at: "child", press: true, adult: 2, child: 1 },
  { ms: 900, at: "charge", adult: 2, child: 1 },
  { ms: 520, at: "charge", press: true, adult: 2, child: 1, pay: true },
  { ms: 800, at: "bkash", adult: 2, child: 1, pay: true },
  { ms: 650, at: "bkash", press: true, adult: 2, child: 1, pay: true, bkash: true },
  { ms: 4800, at: "rest", adult: 2, child: 1, pay: true, bkash: true, done: true },
];

/* Pointer tips, as % of the 368 × 628 screen (measured from the rendered till). */
const PTR: Record<Target, [number, number]> = {
  rest: [78, 96],
  adult: [86.6, 18.1],
  child: [86.6, 28.9],
  charge: [67, 91.4],
  bkash: [61.1, 70.8],
};

function Roll({ value, className }: { value: number | string; className?: string }) {
  return (
    <span key={value} className={cn("cf-sl-roll inline-block", className)}>
      {value}
    </span>
  );
}

function TillFragment() {
  const frameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const i = useLoop(frameRef, FRAMES.length, FRAMES.map((f) => f.ms));
  const f = FRAMES[i];

  /* Fit the 368 × 628 screen to the stage: whole, never shrunk past what the cell allows. */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, (el.clientWidth - 40) / 368, (el.clientHeight - 24) / 628));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const qty: Record<string, number> = { adult: f.adult, child: f.child, senior: 0, family: 0 };
  const sub = f.adult * 500 + f.child * 300;
  const vat = Math.round(sub * VAT);
  const total = sub + vat;
  const tickets = f.adult + f.child;
  const lead = [f.adult > 0 && `${f.adult} ${f.adult === 1 ? "Adult" : "Adults"}`, f.child > 0 && `${f.child} ${f.child === 1 ? "Child" : "Children"}`].filter(Boolean).join(" · ");
  const [px, py] = PTR[f.at];
  const pressing = (t: Target) => !!f.press && f.at === t;

  return (
    <div ref={stageRef} className="absolute inset-0">
      <div ref={frameRef} className="cf-sl-till" style={{ transform: `translateX(-50%) scale(${scale})` }}>
        <Frag bare label="Counterfoil Go till selling General Admission tickets: two adults and a child, paid by bKash, then three tickets issued" className="h-full w-full">
          <div className="cf-sl-screen">
            {/* the sell sheet */}
            <div className={cn("cf-sl-layer", f.done && "cf-sl-away")}>
              <div className="flex h-[58px] shrink-0 items-center gap-2 px-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-subtle text-fg">
                  <ChevronLeft size={18} strokeWidth={2} />
                </span>
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="truncate text-md font-semibold">General Admission</div>
                  <div className="truncate text-sm text-muted">Any day · no time to pick</div>
                </div>
                <span className="rounded-full bg-subtle px-3 py-1.5 text-sm font-medium text-muted">Fort Main Gate</span>
              </div>

              <div className="px-4 pb-2 pt-1 text-md font-semibold">Choose tickets</div>
              <div className="flex flex-col gap-[6px] px-4">
                {TIERS.map((t) => {
                  const q = qty[t.id];
                  const press = pressing(t.id === "adult" ? "adult" : "child");
                  return (
                    <div key={t.id} className="card-surface flex h-[62px] items-center justify-between gap-3 px-3">
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-base font-semibold leading-snug">{t.name}</div>
                        {t.note && <div className="truncate text-xs leading-tight text-muted">{t.note}</div>}
                        <div className="text-sm font-semibold tabular-nums text-fg">{money0(t.price)}</div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5">
                        <span className={cn("flex h-9 w-9 items-center justify-center rounded-full bg-subtle", q === 0 && "text-faint")}>
                          <Minus size={15} strokeWidth={2} />
                        </span>
                        <span className="min-w-4 text-center text-base font-semibold tabular-nums">
                          <Roll value={q} />
                        </span>
                        <span className={cn("cf-sl-btn flex h-9 w-9 items-center justify-center rounded-full bg-inverse text-inverse-fg", press && "cf-sl-pressed")}>
                          <Plus size={15} strokeWidth={2} />
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="px-4 pb-2 pt-4 text-md font-semibold">Extras</div>
              <div className="px-4">
                <div className="card-surface flex h-[52px] items-center justify-between gap-3 px-3">
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="truncate text-base font-semibold">Souvenir tote bag</div>
                    <div className="text-sm text-muted">
                      <span className="font-semibold tabular-nums text-fg">৳450</span> · 7 left
                    </div>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-subtle text-fg">
                    <Plus size={15} strokeWidth={2} />
                  </span>
                </div>
              </div>

              {/* the footer: what is being added and what it costs */}
              <div className="cf-sl-foot">
                <div className="flex items-baseline justify-between gap-3 text-base">
                  <span className="min-w-0 flex-1 truncate">{lead || <span className="text-muted">Choose tickets</span>}</span>
                  <span className="shrink-0 font-bold tabular-nums">
                    <Roll value={money(sub)} />
                  </span>
                </div>
                <div className={cn("mb-2 flex justify-between text-sm text-muted transition-opacity duration-300", sub === 0 && "opacity-0")}>
                  <span>VAT 15% · {money(vat)}</span>
                  <span className="tabular-nums">Total {money(total)}</span>
                </div>
                <div className="flex gap-2">
                  <span className={cn("flex h-12 flex-1 items-center justify-center rounded-full text-base font-semibold", sub > 0 ? "bg-subtle text-fg ring-1 ring-inset ring-line" : "bg-subtle text-faint")}>Add</span>
                  <span
                    className={cn(
                      "cf-sl-btn flex h-12 flex-[1.7] items-center justify-center rounded-full text-base font-semibold tabular-nums",
                      sub > 0 ? "bg-ember-solid text-on-solid" : "bg-subtle text-faint",
                      pressing("charge") && "cf-sl-pressed",
                    )}
                  >
                    {sub > 0 ? <>Charge&nbsp;<Roll value={money0(total)} /></> : "Charge"}
                  </span>
                </div>
              </div>

              {/* payment strip */}
              <div className={cn("cf-sl-pay", f.pay && !f.done && "cf-sl-pay-in")}>
                <div className="mb-2.5 flex items-baseline justify-between">
                  <span className="text-md font-semibold">Pay {money(total)}</span>
                  <span className="text-sm text-muted">How is the guest paying?</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { k: "cash", label: "Cash", Icon: Banknote },
                    { k: "card", label: "Card", Icon: CreditCard },
                    { k: "bkash", label: "bKash", Icon: Smartphone },
                    { k: "qr", label: "QR", Icon: QrCode },
                  ].map(({ k, label, Icon }) => {
                    const on = k === "bkash" && f.bkash;
                    return (
                      <span
                        key={k}
                        className={cn("cf-sl-btn flex h-14 flex-col items-center justify-center gap-1 rounded-inner text-sm font-medium", on ? "bg-ember-solid text-on-solid" : "bg-subtle text-fg", k === "bkash" && pressing("bkash") && "cf-sl-pressed")}
                      >
                        <Icon size={18} strokeWidth={1.8} />
                        {label}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* sale complete */}
            <div className={cn("cf-sl-layer cf-sl-done", f.done && "cf-sl-done-in")}>
              <div className="flex flex-col items-center px-4 pb-4 pt-7 text-center">
                <span className="cf-sl-check flex h-12 w-12 items-center justify-center rounded-full text-success" style={{ background: "color-mix(in srgb, var(--color-success) 16%, transparent)" }}>
                  <Check size={24} strokeWidth={2.4} />
                </span>
                <div className="mt-3 text-lg font-semibold">Sale complete</div>
                <div className="mt-0.5 text-sm text-muted">{tickets} tickets ready</div>
                <div className="mt-0.5 text-sm text-muted">
                  Paid by bKash <span className="font-semibold tabular-nums text-fg">{money(total)}</span>
                </div>
              </div>
              <div className="flex flex-col gap-[6px] px-4">
                {[
                  ["Adult", "01"],
                  ["Adult", "02"],
                  ["Child", "03"],
                ].map(([tier, n], k) => (
                  <div key={n} className="card-surface cf-sl-ticket flex h-[72px] items-center gap-3 px-3" style={{ transitionDelay: `${120 + k * 110}ms` }}>
                    <span className="shrink-0 overflow-hidden rounded-md bg-white p-[3px]">
                      <Qr value={`${SALE}-${n}`} size={48} />
                    </span>
                    <div className="min-w-0 flex-1 leading-snug">
                      <div className="truncate text-base font-semibold">General Admission · {tier}</div>
                      <div className="truncate text-sm tabular-nums text-muted">
                        {SALE}-{n}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mx-4 mt-3 flex justify-between text-sm text-muted">
                <span>
                  {money(sub)} + VAT 15% {money(vat)}
                </span>
                <span className="font-semibold tabular-nums text-fg">{money(total)}</span>
              </div>
              <div className="cf-sl-foot">
                <span className="flex h-12 items-center justify-center rounded-full bg-subtle text-base font-semibold ring-1 ring-inset ring-line">New sale</span>
              </div>
            </div>

            <div className={cn("transition-opacity duration-300", f.done && "opacity-0")}>
              <Pointer x={px} y={py} press={!!f.press} />
            </div>
          </div>
        </Frag>
      </div>
    </div>
  );
}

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

function CalendarFragment() {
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

function PaymentsFragment() {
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
    <Section id="sell" title="Sell at every counter." tail="Tickets, sessions, lanes and seats from one till, on any phone or tablet.">
      <Panel cols={3}>
        <Cell stage="tall" stageClassName="cf-sl-stage" className="cf-sl-tillcell" title="The till." body="Pick tickets, take payment and print in three taps." href="/pos">
          <TillFragment />
        </Cell>
        <Cell span={2} stage="short" title="Lanes and courts." body="Drag across a free span to book it; the price follows the hour." href="/calendar">
          <CalendarFragment />
        </Cell>
        <Cell span={2} stage="short" title="Every way to pay." body="Cash with change due, card, bKash and Bangla QR, settled before the sale lands." href="/pos">
          <PaymentsFragment />
        </Cell>
      </Panel>
    </Section>
  );
}
