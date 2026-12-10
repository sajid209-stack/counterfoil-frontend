"use client";

import "../_styles/flow.css";
import { useEffect, useRef, useState } from "react";
import { Banknote, CalendarPlus, CreditCard, ScanLine, Ticket, CircleCheck, type LucideIcon } from "lucide-react";
import { Button, ChoiceCard, SegmentedControl, StatusPill, TicketCard } from "@/components/ui";
import { MD, useMediaQuery } from "@/lib/useMedia";
import { cn } from "@/lib/cn";
import { Container } from "../_components/ui";
import { Frag, Pointer, useLoop } from "../_components/frag";
import { useReducedMotion } from "../_components/motion";

/* Book → Pay → Ticket → Check in → Close the day.
   Five nodes joined by lines; a light pulse travels to the next node, which
   lights up and opens a live fragment (the app's own components) on a shared
   stage. Autoplay while on screen; a click picks a step and stops autoplay.
   Below md it is a plain vertical list with every fragment in its finished
   state. Data is the demo's own. */

type Step = { id: string; label: string; Icon: LucideIcon };
const STEPS: Step[] = [
  { id: "book", label: "Book", Icon: CalendarPlus },
  { id: "pay", label: "Pay", Icon: CreditCard },
  { id: "ticket", label: "Ticket", Icon: Ticket },
  { id: "checkin", label: "Check in", Icon: ScanLine },
  { id: "close", label: "Close the day", Icon: Banknote },
];

/** Phases of one fragment's little story: timeouts after it becomes active.
 *  `still` (mobile list, reduced motion) pins the finished state. */
function useStory(active: boolean, still: boolean, times: readonly number[]) {
  const last = times.length;
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    if (still || !active) return;
    const ids = [window.setTimeout(() => setPhase(0), 0), ...times.map((t, i) => window.setTimeout(() => setPhase(i + 1), t))];
    return () => ids.forEach((id) => window.clearTimeout(id));
    // `times` is a module constant per fragment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, still]);
  return still ? last : phase;
}

/* ── 1. Book ─────────────────────────────────────────────────────────────── */
const OFFERS = [
  { name: "Badminton Court", meta: "2:00 – 4:00 PM · 2 hrs", price: "৳1,400" },
  { name: "Bowling Lane", meta: "2:00 – 4:15 PM · 2 hr 15 min · 4 open", price: "৳2,250" },
  { name: "Heritage Walking Tour", meta: "2:00 – 3:30 PM · 15 left", price: "৳1,200" },
  { name: "Planetarium Show", meta: "2:00 – 2:45 PM · 40 left", price: "৳600" },
];

function BookFragment({ active, still }: { active: boolean; still: boolean }) {
  const phase = useStory(active, still, [600, 1700]);
  return (
    <Frag label="The booking panel: Badminton Court is chosen for Sunday 13 December, 2:00 to 4:00 PM, 1,400 taka" className="fl-frag fl-frag-book">
      <div inert className="relative flex flex-col gap-2 p-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 px-1 pb-1">
          <p className="text-sm font-semibold text-fg">Choose what to book</p>
          <p className="text-xs text-muted">Sun 13 Dec · 2:00 – 4:15 PM</p>
        </div>
        {OFFERS.map((o, i) => (
          <ChoiceCard key={o.name} selected={i === 0 && phase >= 2} className="flex w-full items-center justify-between gap-3 py-2.5 pl-3.5 pr-10">
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-fg">{o.name}</span>
              <span className="block text-xs text-muted">{o.meta}</span>
            </span>
            <span className="shrink-0 text-sm font-semibold text-fg">{o.price}</span>
          </ChoiceCard>
        ))}
        {!still && <Pointer x={phase === 0 ? 88 : 56} y={phase === 0 ? 92 : 28} press={phase === 2} />}
      </div>
    </Frag>
  );
}

/* ── 2. Pay ──────────────────────────────────────────────────────────────── */
function PayFragment({ active, still }: { active: boolean; still: boolean }) {
  const phase = useStory(active, still, [600, 1700]);
  const method = phase >= 2 ? "bkash" : "cash";
  return (
    <Frag label="Payment: subtotal 1,000 taka, VAT 150 taka, total 1,150 taka, paid by bKash" className="fl-frag fl-frag-pay">
      <div inert className="relative flex flex-col gap-3 p-4">
        <div className="rounded-card border border-line bg-card px-4 py-3">
          <div className="flex justify-between py-1 text-sm text-muted">
            <span>Subtotal</span>
            <span className="text-fg">৳1,000.00</span>
          </div>
          <div className="flex justify-between py-1 text-sm text-muted">
            <span>VAT (15%)</span>
            <span className="text-fg">৳150.00</span>
          </div>
          <div className="mt-1 flex justify-between border-t border-line pt-2 text-base font-semibold text-fg">
            <span>Total</span>
            <span>৳1,150.00</span>
          </div>
        </div>
        <SegmentedControl
          fullWidth
          aria-label="Payment method"
          value={method}
          onChange={() => {}}
          options={[
            { value: "cash", label: "Cash" },
            { value: "card", label: "Card" },
            { value: "bkash", label: "bKash" },
            { value: "qr", label: "QR" },
          ]}
        />
        <Button fullWidth size="lg">
          Take ৳1,150
        </Button>
        {!still && <Pointer x={phase === 0 ? 90 : 60} y={phase === 0 ? 96 : 63} press={phase === 2} />}
      </div>
    </Frag>
  );
}

/* ── 3. Ticket ───────────────────────────────────────────────────────────── */
function TicketFragment({ active, still }: { active: boolean; still: boolean }) {
  const phase = useStory(active, still, [150]);
  return (
    <Frag bare label="The ticket: General Admission, Adult, 1 of 2, code CF-2026-867839-01" className="fl-frag fl-frag-ticket">
      <div inert className={cn("fl-ticket", phase >= 1 && "fl-ticket-in")}>
        <div className="fl-ticket-scale">
          <TicketCard
            data={{
              business: "Lalbagh Heritage Attractions",
              productName: "General Admission",
              tierName: "Adult",
              fields: [
                { label: "Date", value: "Wed 9 Dec" },
                { label: "Where", value: "Ahsan Manzil Museum" },
              ],
              indexLabel: "1 of 2",
              code: "CF-2026-867839-01",
              gateHint: "Present at the gate · scan to check in",
              referenceLabel: "Reservation reference",
            }}
          />
        </div>
      </div>
    </Frag>
  );
}

/* ── 4. Check in ─────────────────────────────────────────────────────────── */
function CheckinFragment({ active, still }: { active: boolean; still: boolean }) {
  const phase = useStory(active, still, [700]);
  return (
    <Frag label="Gate result at Fort Main Gate: Let in, General Admission Adult, 1 of 2 checked in" className="fl-frag fl-frag-checkin">
      <div inert className="flex flex-col items-center px-8 py-9 text-center">
        <span className={cn("fl-pop flex h-14 w-14 items-center justify-center rounded-full bg-success-wash text-success", phase >= 1 && "fl-pop-in")}>
          <CircleCheck size={30} strokeWidth={1.75} />
        </span>
        <p className={cn("fl-pop mt-4 text-5xl font-semibold leading-none tracking-tight text-success", phase >= 1 && "fl-pop-in")}>Let in</p>
        <p className="mt-4 text-base font-medium text-fg">General Admission · Adult</p>
        <p className="mt-1 text-sm text-muted">1 of 2 checked in · Fort Main Gate</p>
      </div>
    </Frag>
  );
}

/* ── 5. Close the day ────────────────────────────────────────────────────── */
const CASHUP = [
  { label: "Float", value: "৳10,000.00" },
  { label: "Cash taken", value: "৳4,600.00" },
  { label: "Expected in drawer", value: "৳14,600.00" },
  { label: "Counted", value: "৳14,600.00" },
];
function CloseFragment({ active, still }: { active: boolean; still: boolean }) {
  const phase = useStory(active, still, [500, 1000, 1500]);
  return (
    <Frag label="Cash-up for Museum Group Desk, Farhana Yasmin: float 10,000 taka, cash taken 4,600 taka, expected and counted 14,600 taka, balanced" className="fl-frag fl-frag-close">
      <div inert className="p-4">
        <div className="px-1 pb-3">
          <p className="text-sm font-semibold text-fg">Museum Group Desk · Farhana Yasmin</p>
        </div>
        <div className="rounded-card border border-line bg-card px-4 py-2">
          {CASHUP.map((r, i) => (
            <div key={r.label} className={cn("fl-row flex items-center justify-between gap-3 py-2 text-sm", i > 0 && "border-t border-line", phase >= (i < 2 ? 0 : i - 1) && "fl-row-in")}>
              <span className={cn("text-muted", i === 2 && "font-medium text-fg")}>{r.label}</span>
              <span className="flex items-center gap-2 font-medium text-fg">
                {r.value}
                {i === 3 && (
                  <span className={cn("fl-pop", phase >= 3 && "fl-pop-in")}>
                    <StatusPill tone="success">Balanced</StatusPill>
                  </span>
                )}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Frag>
  );
}

const FRAGMENTS = [BookFragment, PayFragment, TicketFragment, CheckinFragment, CloseFragment];

export function Flow() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const wide = useMediaQuery(MD, true);
  const auto = useLoop(ref, STEPS.length, 3200, { rest: 0 });
  const [picked, setPicked] = useState<number | null>(null);
  const active = picked ?? auto;
  const still = reduce || !wide;

  return (
    <section id="flow" aria-label="From booking to the gate" className="relative scroll-mt-20 py-24 md:py-36">
      <Container>
        <h2 data-reveal className="cf-h2 max-w-[760px]">
          From booking to the gate.
          <span className="cf-tail"> Every sale takes the same five steps, whoever makes it.</span>
        </h2>

        {wide ? (
          <div ref={ref} data-reveal style={{ ["--cf-delay" as string]: "120ms" }} className="mt-16">
            <ol className="fl-row-nodes">
              {STEPS.map((s, i) => (
                <li key={s.id} className="fl-cell">
                  <span className="fl-nodewrap">
                    <Node step={s} on={active === i} arrive={i > 0} onPick={() => setPicked(i)} />
                    <span aria-hidden className="fl-drop" data-on={active === i || undefined} />
                  </span>
                  {i < STEPS.length - 1 && (
                    <span aria-hidden className="fl-conn" data-done={active > i || undefined}>
                      {active === i + 1 && !reduce && <span key={`${active}-${picked}`} className="fl-pulse" />}
                      <span className="fl-head" />
                    </span>
                  )}
                </li>
              ))}
            </ol>
            <div className="fl-stage">
              {FRAGMENTS.map((F, i) => (
                <div key={STEPS[i].id} className="fl-panel" data-on={active === i || undefined} aria-hidden={active !== i}>
                  <F active={active === i} still={reduce} />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <ol ref={ref as React.RefObject<HTMLOListElement | null>} className="fl-list mt-12">
            {STEPS.map((s, i) => {
              const F = FRAGMENTS[i];
              return (
                <li key={s.id} className="fl-item">
                  <Node step={s} on arrive={false} onPick={() => {}} static />
                  <div className="fl-item-frag">
                    <F active still={still} />
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </Container>
    </section>
  );
}

function Node({ step, on, arrive, onPick, static: isStatic = false }: { step: Step; on: boolean; arrive: boolean; onPick: () => void; static?: boolean }) {
  const { Icon, label } = step;
  const inner = (
    <>
      <Icon size={16} strokeWidth={1.75} aria-hidden />
      {label}
    </>
  );
  if (isStatic) {
    return (
      <span className="fl-node" data-on="">
        {inner}
      </span>
    );
  }
  return (
    <button type="button" className="fl-node" data-on={on || undefined} data-arrive={(on && arrive) || undefined} aria-pressed={on} onClick={onPick}>
      {inner}
    </button>
  );
}
