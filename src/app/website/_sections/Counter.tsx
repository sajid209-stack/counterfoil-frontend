"use client";

import { useEffect, useRef, useState } from "react";
import { Banknote, Check, ChevronLeft, CreditCard, Minus, Plus, QrCode, Smartphone } from "lucide-react";
import "../_styles/counter.css";
import { cn } from "@/lib/cn";
import { Qr } from "@/components/ui";
import { Frag, Pointer, useLoop } from "../_components/frag";
import { PointerTilt } from "../_components/motion";
import { Heading, Section, delay } from "../_components/ui";

const FACTS = ["Sell in three taps", "Scan and admit at the gate", "Works on any phone or tablet", "Refunds and write-offs with a manager's say-so"];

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
    <span key={value} className={cn("cf-ct-roll inline-block", className)}>
      {value}
    </span>
  );
}

function Counter_() {
  const frameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const i = useLoop(frameRef, FRAMES.length, FRAMES.map((f) => f.ms));
  const f = FRAMES[i];

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / 380)));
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
    <div ref={stageRef} className="cf-ct-stage relative mx-auto w-full max-w-[380px]" style={{ height: 640 * scale }}>
      <div aria-hidden className="cf-ct-glow" />
      <div className="absolute left-0 top-0 origin-top-left" style={{ width: 380, height: 640, transform: `scale(${scale})` }}>
        <PointerTilt max={5} className="h-full w-full">
          <div ref={frameRef} className="cf-ct-device">
            <Frag bare label="Counterfoil Go till selling General Admission tickets: two adults and a child, paid by bKash, then three tickets issued" className="h-full w-full">
              <div className="cf-ct-screen">
                {/* the sell sheet */}
                <div className={cn("cf-ct-layer", f.done && "cf-ct-away")}>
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
                      const target = t.id === "adult" || t.id === "child";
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
                            <span data-pt={target ? t.id : undefined} className={cn("cf-ct-btn flex h-9 w-9 items-center justify-center rounded-full bg-inverse text-inverse-fg", press && "cf-ct-pressed")}>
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
                  <div className="cf-ct-foot">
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
                        data-pt="charge"
                        className={cn(
                          "cf-ct-btn flex h-12 flex-[1.7] items-center justify-center rounded-full text-base font-semibold tabular-nums",
                          sub > 0 ? "bg-ember-solid text-on-solid" : "bg-subtle text-faint",
                          pressing("charge") && "cf-ct-pressed",
                        )}
                      >
                        {sub > 0 ? <>Charge&nbsp;<Roll value={money0(total)} /></> : "Charge"}
                      </span>
                    </div>
                  </div>

                  {/* payment strip */}
                  <div className={cn("cf-ct-pay", f.pay && !f.done && "cf-ct-pay-in")}>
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
                            data-pt={k === "bkash" ? "bkash" : undefined}
                            className={cn("cf-ct-btn flex h-14 flex-col items-center justify-center gap-1 rounded-inner text-sm font-medium", on ? "bg-ember-solid text-on-solid" : "bg-subtle text-fg", k === "bkash" && pressing("bkash") && "cf-ct-pressed")}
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
                <div className={cn("cf-ct-layer cf-ct-done", f.done && "cf-ct-done-in")}>
                  <div className="flex flex-col items-center px-4 pb-4 pt-7 text-center">
                    <span className="cf-ct-check flex h-12 w-12 items-center justify-center rounded-full text-success" style={{ background: "color-mix(in srgb, var(--color-success) 16%, transparent)" }}>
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
                      <div key={n} className="card-surface cf-ct-ticket flex h-[72px] items-center gap-3 px-3" style={{ transitionDelay: `${120 + k * 110}ms` }}>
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
                  <div className="cf-ct-foot">
                    <span className="flex h-12 items-center justify-center rounded-full bg-subtle text-base font-semibold ring-1 ring-inset ring-line">New sale</span>
                  </div>
                </div>

                <div className={cn("transition-opacity duration-300", f.done && "opacity-0")}>
                  <Pointer x={px} y={py} press={!!f.press} />
                </div>
              </div>
            </Frag>
          </div>
        </PointerTilt>
      </div>
    </div>
  );
}

export function Counter() {
  return (
    <Section id="till" label="Counterfoil Go">
      <div className="grid items-center gap-14 lg:grid-cols-[1fr_minmax(380px,460px)] lg:gap-24">
        <div>
          <Heading
            eyebrow="Counterfoil Go"
            title={
              <>
                A till that knows your calendar.
                <span className="cf-tail"> Sessions, lanes, seats and passes sell from one screen.</span>
              </>
            }
            lead="Drag to book any length, hold a slot, take part payments, print or text the ticket. Watch a sale go through, from the first tap to the printed tickets."
          />
          <ul className="mt-10 max-w-[520px]">
            {FACTS.map((t, k) => (
              <li
                key={t}
                data-reveal
                style={delay(200 + k * 90)}
                className="cf-hairline-top flex items-center gap-4 py-4 text-[17px] text-[var(--cf-fg)] last:border-b last:border-[var(--cf-line)]"
              >
                <svg aria-hidden width="22" height="22" viewBox="0 0 22 22" fill="none" className="shrink-0">
                  <circle cx="11" cy="11" r="10" stroke="rgb(255 138 76 / 0.35)" />
                  <path className="cf-draw" pathLength={1} d="M6.5 11.3l3 3 6-6.6" stroke="var(--cf-accent-text)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={delay(420 + k * 90)} />
                </svg>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div data-reveal className="relative min-w-0">
          <Counter_ />
        </div>
      </div>
    </Section>
  );
}
