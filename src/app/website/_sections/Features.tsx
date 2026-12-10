"use client";

import "../_styles/features.css";
import { useRef, type ReactNode } from "react";
import { Banknote, CircleX, RotateCcw, ArrowRightLeft } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ResourceTimeline, type TimelineSpan } from "@/components/ui/ResourceTimeline";
import { TicketCard } from "@/components/ui/TicketCard";
import { Qr } from "@/components/ui/Qr";
import { AreaChart, type ChartPoint } from "@/components/ui/charts";
import { ActivityList, type ActivityItem } from "@/components/ui/ActivityList";
import { Container } from "../_components/ui";
import { Frag, useLoop } from "../_components/frag";

/* v11 Features: a hairline grid of six live fragments. Each one is the app's
   own component in the app's dark theme, telling a tiny looping story that
   runs only while it is on screen (reduced motion shows the finished state). */

function Cell({ title, children, caption }: { title: string; children: ReactNode; caption: string }) {
  return (
    <div className="cf-fcell">
      <div className="cf-fstage">
        <div aria-hidden className="cf-fglow" />
        {children}
      </div>
      <p className="cf-fcap">
        <strong className="font-medium text-[var(--cf-fg)]">{title}.</strong> <span className="text-[var(--cf-body)]">{caption}</span>
      </p>
    </div>
  );
}

/* 1 · Calendar ─────────────────────────────────────────────────────────── */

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
    <div ref={ref} className="cf-fpad">
      <Frag label="The calendar: dragging across a free span on Badminton Court 1 selects 2:00 to 4:00 PM" fade="bottom" className="cf-fill">
        <div className="flex flex-col gap-3 p-4">
          {ROWS.map((r, k) => (
            <div key={r.name}>
              <div className="mb-1.5 flex h-6 items-center justify-between gap-2">
                <p className="whitespace-nowrap text-sm font-medium text-fg">{r.name}</p>
                {k === 0 && <p className={cn("cf-fade-in whitespace-nowrap rounded-full border border-line bg-subtle px-2.5 py-0.5 text-xs text-fg", i >= 5 && "cf-on")}>New booking · 2:00 – 4:00 PM</p>}
              </div>
              <ResourceTimeline spans={r.spans} openMin={OPEN} closeMin={CLOSE} sel={k === 0 && end ? { start: m(14), end } : null} />
            </div>
          ))}
        </div>
      </Frag>
    </div>
  );
}

/* 2 · Payments ─────────────────────────────────────────────────────────── */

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
    <div ref={ref} className="cf-fpad">
      <Frag label="Taking payment: cash, card, bKash and Bangla QR, then Take ৳1,150" fade="bottom" className="cf-fill">
        <div inert className="flex flex-col gap-3 p-4">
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
          <Button fullWidth size="md" className={cn(i === 4 && "cf-pulse")} tabIndex={-1}>
            Take ৳1,150
          </Button>
        </div>
      </Frag>
    </div>
  );
}

/* 3 · Tickets ──────────────────────────────────────────────────────────── */

const TICKET = {
  business: "Lalbagh Heritage Attractions",
  productName: "General Admission",
  tierName: "Adult",
  fields: [
    { label: "Date", value: "Wed 9 Dec" },
    { label: "Where", value: "Ahsan Manzil Museum" },
  ],
  code: "CF-2026-867839-01",
  gateHint: "Present at the gate · scan to check in",
  referenceLabel: "Reservation reference",
};

function TicketFragment() {
  const ref = useRef<HTMLDivElement>(null);
  const i = useLoop(ref, 4, [500, 1100, 2600, 700]);
  return (
    <div ref={ref} className="cf-fpad">
      <Frag label="A QR ticket for General Admission, Adult, ready to share" bare fade="bottom" className="cf-fill">
        <div className="cf-ticket-wrap" data-step={i}>
          <div className="cf-ticket">
            <TicketCard data={TICKET} className="mx-auto" />
          </div>
        </div>
      </Frag>
    </div>
  );
}

/* 4 · Check-in ─────────────────────────────────────────────────────────── */

function CheckinFragment() {
  const ref = useRef<HTMLDivElement>(null);
  // scan, let in, scan, refused
  const i = useLoop(ref, 4, [1300, 2200, 1300, 2400]);
  const scanning = i % 2 === 0;
  const ok = i === 1;
  return (
    <div ref={ref} className="cf-fpad">
      <Frag label="Scanning at the gate: a first ticket is let in, a used one is refused" fade="bottom" className="cf-fill">
        <div className="flex flex-col items-center gap-4 p-5">
          <div className="relative overflow-hidden rounded-md bg-white p-2">
            <Qr value={i < 2 ? "CF-2026-867839-01" : "CF-2026-867839-02"} size={92} />
            {scanning && <span key={i} className="cf-scanline" />}
          </div>
          <div
            className={cn(
              "w-full rounded-lg border px-4 py-3 transition-opacity duration-300",
              scanning ? "border-line bg-subtle opacity-40" : ok ? "border-success-line bg-success-wash" : "border-danger-line bg-danger-wash",
            )}
          >
            {scanning ? (
              <>
                <p className="text-2xl font-semibold text-muted">Scanning…</p>
                <p className="text-sm text-muted">Hold the ticket to the camera</p>
              </>
            ) : ok ? (
              <>
                <p className="text-2xl font-semibold text-success">Let in</p>
                <p className="text-sm text-fg">General Admission · Adult</p>
                <p className="text-sm text-muted">1 of 2 checked in</p>
              </>
            ) : (
              <>
                <p className="text-2xl font-semibold text-danger">Already used</p>
                <p className="text-sm text-fg">CF-2026-867839-02</p>
                <p className="text-sm text-muted">Checked in 10:42</p>
              </>
            )}
          </div>
        </div>
      </Frag>
    </div>
  );
}

/* 5 · Analytics ────────────────────────────────────────────────────────── */

const MONTHS = ["Nov", "Dec"];
function salesPoints(): ChartPoint[] {
  // 30 days ending Wed 9 Dec: weekday base, Friday/Saturday lifts, one big Saturday.
  const base = [14, 12, 15, 13, 16, 24, 27, 15, 13, 17, 14, 18, 26, 30, 16, 15, 18, 16, 19, 27, 29, 17, 14, 19, 17, 21, 28, 24, 18, 21];
  return base.map((v, k) => {
    const d = new Date(2026, 10, 11 + k);
    return { label: `${d.getDate()}`, title: `${d.getDate()} ${MONTHS[d.getMonth() - 10]}`, value: v * 1000 };
  });
}
const POINTS = salesPoints();
const taka = (v: number) => `৳${Math.round(v).toLocaleString("en-US")}`;
const takaAxis = (v: number) => `৳${v / 1000}k`;

function AnalyticsFragment() {
  const ref = useRef<HTMLDivElement>(null);
  const i = useLoop(ref, 2, [400], { loop: false });
  return (
    <div ref={ref} className="cf-fpad">
      <Frag label="Analytics: sales over time as an area chart" fade="bottom" className="cf-fill">
        <div className="p-4">
          <p className="mb-2 text-sm font-medium text-fg">Sales · last 30 days</p>
          <div className={cn("cf-draw", i >= 1 && "cf-on")}>
            <AreaChart points={POINTS} fmt={taka} fmtAxis={takaAxis} height={200} valueLabel="Sales" legend={false} grid="solid" />
          </div>
        </div>
      </Frag>
    </div>
  );
}

/* 6 · Activity ─────────────────────────────────────────────────────────── */

const ACTIVITY: ActivityItem[] = [
  { id: "a", icon: <RotateCcw size={16} className="shrink-0 text-muted" />, title: "Refund asked", detail: "CF-2026-001074 · Ahsan Manzil Museum", time: "6 hr ago" },
  { id: "b", icon: <CircleX size={16} className="shrink-0" />, tone: "danger", title: "Ticket refused", detail: "CF-2026-001023-02", time: "13 hr ago" },
  { id: "c", icon: <Banknote size={16} className="shrink-0 text-muted" />, title: "Farhana Yasmin", detail: "Shift opened · Museum Group Desk · ৳10,000.00 float", time: "15 hr ago" },
  { id: "d", icon: <ArrowRightLeft size={16} className="shrink-0 text-muted" />, title: "Booking moved", detail: "CF-2026-001059", time: "1 d ago" },
];

function ActivityFragment() {
  const ref = useRef<HTMLDivElement>(null);
  const i = useLoop(ref, 7, [500, 700, 700, 700, 700, 2600, 500]);
  const n = Math.min(Math.max(i, 0), 4);
  return (
    <div ref={ref} className="cf-fpad">
      <Frag label="Activity: refunds asked, tickets refused and shifts opened, as they happen" fade="bottom" className="cf-fill">
        <div className="cf-act p-4" data-n={i === 6 ? 0 : n}>
          <ActivityList items={ACTIVITY} />
        </div>
      </Frag>
    </div>
  );
}

/* Section ──────────────────────────────────────────────────────────────── */

export function Features() {
  return (
    <section id="features" aria-label="What it does" className="relative scroll-mt-20 py-24 md:py-36">
      <Container>
        <h2 data-reveal className="cf-h2 max-w-[760px]">
          Everything the front desk touches.
          <span className="cf-tail"> One system, from the first booking to the last cash-up.</span>
        </h2>
        <div data-reveal className="cf-fgrid mt-14 md:mt-20">
          <Cell title="Calendar" caption="Drag across any free span to book exactly what fits.">
            <CalendarFragment />
          </Cell>
          <Cell title="Payments" caption="Cash, card, bKash or Bangla QR, and part payments tracked to the taka.">
            <PaymentsFragment />
          </Cell>
          <Cell title="Tickets" caption="A QR ticket and a receipt with your logo, in one tap.">
            <TicketFragment />
          </Cell>
          <Cell title="Check-in" caption="Scan at the gate; groups, re-entry and no-shows handled on the spot.">
            <CheckinFragment />
          </Cell>
          <Cell title="Analytics" caption="Sales over time, by day, booking and channel.">
            <AnalyticsFragment />
          </Cell>
          <Cell title="Activity" caption="Refunds asked, tickets refused and shifts opened, as they happen.">
            <ActivityFragment />
          </Cell>
        </div>
      </Container>
    </section>
  );
}
