"use client";

import "../_styles/frag.css";
import "../_styles/os.css";
import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { CircleCheck, Mail, MessageSquare, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ResourceTimeline, type TimelineSpan } from "@/components/ui/ResourceTimeline";
import { StatusPill } from "@/components/ui/StatusPill";
import { AreaChart, type ChartPoint } from "@/components/ui/charts";
import { Container, Section, delay } from "../_components/ui";
import { CountUp } from "../_components/motion";

/* v16 Counterfoil OS: one control room, no tabs. A single 12-column grid of the
   app's own components (the v15 cards, demo data only), every cell filled.
   Playable: drag across a calendar row to pick a time, book it, hover the chart. */

/* ── data (demo, as in v15) ──────────────────────────────────────────────── */

const m = (h: number, min = 0) => h * 60 + min;
const OPEN = m(10);
const CLOSE = m(17);
const STEP = 15;

const ROWS: { name: string; meta: string; rate: number; spans: TimelineSpan[] }[] = [
  { name: "Badminton Court 1", meta: "Court 1", rate: 700, spans: [{ start: m(10), end: m(11, 30), label: "Tanvir R." }, { start: m(12), end: m(13, 30), label: "Sadia A." }] },
  { name: "Badminton Court 2", meta: "Court 2", rate: 700, spans: [{ start: m(10, 30), end: m(12, 30), label: "Maliha C." }, { start: m(14, 30), end: m(16, 30), label: "Tanvir R." }] },
  { name: "Bowling Lane", meta: "Lane 2", rate: 1000, spans: [{ start: m(11), end: m(13), label: "Imtiaz K." }, { start: m(14), end: m(16), label: "Sadia A." }] },
];

const ORDERS: { code: string; who: string; total: string; status: string }[] = [
  { code: "CF-2026-001074", who: "Tanvir Rahman", total: "৳1,150.00", status: "paid" },
  { code: "CF-2026-001073", who: "Sadia A.", total: "৳2,250.00", status: "partial" },
  { code: "CF-2026-001059", who: "Maliha C.", total: "৳1,400.00", status: "paid" },
  { code: "CF-2026-001058", who: "Imtiaz K.", total: "৳500.00", status: "pending" },
];

function salesPoints(): ChartPoint[] {
  const base = [14, 12, 15, 13, 16, 24, 27, 15, 13, 17, 14, 18, 26, 30, 16, 15, 18, 16, 19, 27, 29, 17, 14, 19, 17, 21, 28, 24, 18, 21];
  return base.map((v, k) => {
    const d = new Date(2026, 10, 11 + k);
    return { label: `${d.getDate()}`, title: `${d.getDate()} ${d.getMonth() === 10 ? "Nov" : "Dec"}`, value: v * 1000 };
  });
}
const POINTS = salesPoints();
const taka = (v: number) => `৳${Math.round(v).toLocaleString("en-US")}`;
const takaAxis = (v: number) => `৳${v / 1000}k`;
const takaCents = (v: number) => `৳${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const clock = (min: number) => {
  const h = Math.floor(min / 60);
  const mm = min % 60;
  return `${h % 12 || 12}:${String(mm).padStart(2, "0")}`;
};
const range = (a: number, b: number) => `${clock(a)} ${a < 720 ? "AM" : "PM"} – ${clock(b)} ${b < 720 ? "AM" : "PM"}`;

const GLANCE = [
  { label: "Shifts open now", value: "1", sub: "Nadia Islam" },
  { label: "Unsold, next 2 days", value: "৳270.4k", sub: "12 time slots under 30% full" },
  { label: "Hours nobody booked", value: "16", sub: "today" },
] as const;

/* ── shell ───────────────────────────────────────────────────────────────── */

function Card({ label, d, className, children }: { label: string; d: number; className?: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} data-reveal style={delay(d)} className={cn("dark cf-frag cf-os-card", className)}>
      {children}
    </div>
  );
}

function Title({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <p className="cf-os-t">
      <span>{children}</span>
      {aside && <span>{aside}</span>}
    </p>
  );
}

/* ── row 1: tiles ────────────────────────────────────────────────────────── */

function Tile({ label, d, value, format, of, wide }: { label: string; d: number; value: number; format?: (n: number) => string; of?: string; wide?: boolean }) {
  return (
    <Card label={label} d={d} className={cn(wide ? "col-span-2 md:col-span-1" : "col-span-1", "lg:col-span-3")}>
      <Title>{label}</Title>
      <p className="text-[28px] font-semibold leading-none tracking-tight text-fg">
        <CountUp value={value} format={format} />
        {of && <span className="text-[16px] font-medium text-muted"> {of}</span>}
      </p>
    </Card>
  );
}

/* ── row 2: calendar with drag-to-book ───────────────────────────────────── */

type Sel = { row: number; start: number; end: number };
const hits = (spans: TimelineSpan[], a: number, b: number) => spans.some((s) => a < s.end && b > s.start);

function CalendarCard({ d }: { d: number }) {
  const [rows, setRows] = useState(ROWS.map((r) => r.spans));
  const [sel, setSel] = useState<Sel | null>({ row: 0, start: m(14), end: m(16) });
  const [mode, setMode] = useState("book");
  const [done, setDone] = useState<string | null>(null);
  const drag = useRef<{ row: number; a: number } | null>(null);

  const at = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const k = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    return OPEN + Math.round((k * (CLOSE - OPEN)) / STEP) * STEP;
  };
  const down = (row: number) => (e: PointerEvent<HTMLDivElement>) => {
    const t = Math.min(at(e), CLOSE - STEP);
    if (hits(rows[row], t, t + STEP)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { row, a: t };
    setDone(null);
    setSel({ row, start: t, end: t + STEP });
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const g = drag.current;
    if (!g) return;
    const t = at(e);
    let start = Math.min(g.a, t);
    let end = Math.max(g.a + STEP, t);
    if (t < g.a) end = g.a + STEP;
    start = Math.max(OPEN, start);
    end = Math.min(CLOSE, end);
    if (!hits(rows[g.row], start, end)) setSel({ row: g.row, start, end });
  };
  const up = () => {
    drag.current = null;
  };

  const pick = (row: number) => {
    if (!sel || row === sel.row || hits(rows[row], sel.start, sel.end)) return;
    setSel({ ...sel, row });
  };
  const price = (row: number) => (sel ? takaCents(Math.round((ROWS[row].rate * (sel.end - sel.start)) / 60)) : "");
  const book = () => {
    if (!sel) return;
    const r = ROWS[sel.row];
    setRows((all) => all.map((s, i) => (i === sel.row ? [...s, { start: sel.start, end: sel.end, label: mode === "book" ? "You" : "Hold" }] : s)));
    setDone(`${r.name.replace(/ \d$/, "")} · ${range(sel.start, sel.end)}`);
    setSel(null);
  };

  return (
    <Card label="The calendar day view: drag across a row to choose a time, then book it" d={d} className="col-span-2 lg:col-span-7">
      <Title aside="Sun 13 Dec">Calendar · drag across a row to book</Title>
      <div className="cf-os-scroll -mx-5 px-5">
        <div className="flex min-w-[560px] flex-col gap-3.5">
          {ROWS.map((r, i) => (
            <div key={r.name}>
              <p className="mb-1.5 text-[13px] font-medium text-fg">{r.name}</p>
              <div className="cf-os-track" onPointerDown={down(i)} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
                <ResourceTimeline spans={rows[i]} openMin={OPEN} closeMin={CLOSE} sel={sel && sel.row === i ? sel : null} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-1 flex-col border-t border-line pt-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[17px] font-semibold tracking-tight text-fg">{sel ? range(sel.start, sel.end) : "Choose a time"}</p>
          <div className="w-[160px]">
            <SegmentedControl size="sm" fullWidth aria-label="Book or hold" value={mode} onChange={setMode} options={[{ value: "book", label: "Book" }, { value: "hold", label: "Hold" }]} />
          </div>
        </div>
        <ul className="mt-3.5 grid gap-2 sm:grid-cols-3">
          {ROWS.map((r, i) => {
            const on = !!sel && sel.row === i;
            return (
              <li key={r.name}>
                <button
                  type="button"
                  aria-pressed={on}
                  disabled={!!sel && !on && hits(rows[i], sel.start, sel.end)}
                  onClick={() => pick(i)}
                  className={cn("w-full rounded-[12px] border px-3 py-2.5 text-left transition-colors duration-300 disabled:opacity-40", on ? "border-ember bg-ember/10" : "border-line bg-surface")}
                >
                  <span className="block truncate text-[13px] font-medium text-fg">{r.name.replace(/ \d$/, "")}</span>
                  <span className="block truncate text-[12px] text-muted">{r.meta}</span>
                  <span className="mt-1 block text-[13px] font-medium text-fg">{sel ? price(i) : "—"}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-auto pt-4">
          {done ? (
            <div key={done} className="cf-os-pop flex items-center gap-3 rounded-[12px] bg-success-wash px-3.5 py-2.5">
              <CircleCheck size={18} strokeWidth={1.75} className="shrink-0 text-success" />
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-fg">{mode === "book" ? "Booking confirmed" : "Held"}</p>
                <p className="truncate text-[13px] text-muted">{done}</p>
              </div>
            </div>
          ) : (
            <Button fullWidth size="md" disabled={!sel} onClick={book}>
              {sel ? `${mode === "book" ? "Book" : "Hold"} ${price(sel.row)}` : "Drag across a row to choose a time"}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

function ChartCard({ d }: { d: number }) {
  return (
    <Card label="Sales over the last 30 days as an area chart, ৳148,433.91 in total" d={d} className="col-span-2 lg:col-span-5">
      <Title aside="Hover the chart">Sales, last 30 days</Title>
      <p className="mb-4 text-[28px] font-semibold leading-none tracking-tight text-fg">
        <CountUp value={148433.91} format={takaCents} />
      </p>
      <div className="min-h-[260px] flex-1">
        <AreaChart points={POINTS} fmt={taka} fmtAxis={takaAxis} height={400} valueLabel="Sales" legend={false} grid="solid" />
      </div>
    </Card>
  );
}

/* ── row 3 ───────────────────────────────────────────────────────────────── */

function GlanceCard({ d }: { d: number }) {
  return (
    <Card label="At a glance: 1 shift open (Nadia Islam), ৳270.4k unsold over the next 2 days, 16 hours nobody booked today" d={d}>
      <Title>At a glance</Title>
      <div className="grid grid-cols-3 gap-4">
        {GLANCE.map((g) => (
          <div key={g.label} className="min-w-0">
            <p className="text-[12px] leading-snug text-muted">{g.label}</p>
            <p className="mt-1.5 text-[22px] font-semibold tracking-tight text-fg">{g.value}</p>
            <p className="mt-1 text-[12px] leading-snug text-muted">{g.sub}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

function CustomerCard({ d }: { d: number }) {
  return (
    <Card label="Customer record: Sabbir Alam, 8 orders, ৳43,211.25 spent, customer since June 2026" d={d}>
      <Title>Customer</Title>
      <div className="flex items-center gap-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-full border border-line text-[18px] font-semibold text-fg">SA</span>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-[20px] font-semibold tracking-tight text-fg">Sabbir Alam</p>
            <StatusPill tone="info">New</StatusPill>
          </div>
          <p className="mt-0.5 text-[13px] text-muted">Customer since Jun 2026 · Last booked 3 days ago</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" tabIndex={-1}>
          <Phone size={14} /> Call
        </Button>
        <Button size="sm" variant="secondary" tabIndex={-1}>
          <MessageSquare size={14} /> SMS
        </Button>
        <Button size="sm" variant="secondary" tabIndex={-1}>
          <Mail size={14} /> Email
        </Button>
      </div>
      <dl className="mt-auto flex flex-wrap justify-between gap-x-4 gap-y-3 border-t border-line pt-4">
        <div>
          <dt className="text-[13px] text-muted">Total spent</dt>
          <dd className="mt-0.5 whitespace-nowrap text-[16px] font-semibold text-fg">৳43,211.25</dd>
        </div>
        <div>
          <dt className="text-[13px] text-muted">Orders</dt>
          <dd className="mt-0.5 whitespace-nowrap text-[16px] font-semibold text-fg">8</dd>
        </div>
        <div>
          <dt className="text-[13px] text-muted">Phone</dt>
          <dd className="mt-0.5 whitespace-nowrap text-[16px] font-semibold text-fg">01818-223344</dd>
        </div>
      </dl>
    </Card>
  );
}

function OrderListCard({ d }: { d: number }) {
  return (
    <Card label="The orders list: four orders with their status" d={d}>
      <Title aside="Today">Orders</Title>
      <ul className="flex flex-col divide-y divide-line">
        {ORDERS.map((o) => (
          <li key={o.code} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] font-medium text-fg">{o.code}</span>
              <span className="block truncate text-[13px] text-muted">{o.who}</span>
            </span>
            <span className="shrink-0 text-right">
              <span className="block text-[14px] font-medium text-fg">{o.total}</span>
              <span className="mt-1 block">
                <StatusPill status={o.status} />
              </span>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function SinceCard({ d }: { d: number }) {
  return (
    <Card label="Agreed to messages: SMS and email never asked" d={d}>
      <Title>Agreed to messages</Title>
      <p className="text-[13px] text-muted">SMS · Never asked</p>
      <p className="mt-1 text-[13px] text-muted">Email · Never asked</p>
    </Card>
  );
}

function OpenCard({ d }: { d: number }) {
  return (
    <Card label="5 open from 2:00 PM to 4:15 PM on Sun 13 Dec" d={d}>
      <Title>Sun 13 Dec</Title>
      <p className="text-[14px] font-medium text-fg">5 open</p>
      <p className="mt-1 text-[13px] text-muted">2:00 PM – 4:15 PM</p>
    </Card>
  );
}

function RefundCard({ d }: { d: number }) {
  const [state, setState] = useState<"open" | "approved" | "declined">("open");
  return (
    <Card label="A refund of ৳500 on order CF-2026-001074 waiting for manager approval" d={d}>
      <Title>{state === "open" ? "Waiting on a manager" : state === "approved" ? "Approved" : "Declined"}</Title>
      <p className="text-[13px] text-muted">CF-2026-001074</p>
      <p className="mt-0.5 text-[22px] font-semibold tracking-tight text-fg">Refund ৳500.00</p>
      <p className="mt-1 text-[13px] text-muted">Needs a manager&apos;s approval before it goes back.</p>
      <div className="mt-auto flex gap-2 pt-4">
        <Button size="sm" disabled={state !== "open"} onClick={() => setState("approved")}>
          Approve
        </Button>
        <Button size="sm" variant="secondary" disabled={state !== "open"} onClick={() => setState("declined")}>
          Decline
        </Button>
      </div>
    </Card>
  );
}

function PaidCard({ d }: { d: number }) {
  return (
    <Card label="Paid by bKash, ৳1,150.00" d={d}>
      <Title>Payment</Title>
      <div className="flex items-center gap-3">
        <StatusPill status="paid" />
        <p className="text-[14px] font-medium text-fg">Paid by bKash</p>
        <p className="ml-auto text-[14px] font-medium text-fg">৳1,150.00</p>
      </div>
    </Card>
  );
}

/* ── section ─────────────────────────────────────────────────────────────── */

export function Office() {
  return (
    <Section id="office" tone="raise" bare>
      <Container>
        <div className="grid gap-x-8 gap-y-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p data-reveal className="cf-eyebrow mb-5">
              Counterfoil OS
            </p>
            <h2 data-reveal style={delay(70)} className="cf-h2">
              See the whole day from one place.
            </h2>
          </div>
          <p data-reveal style={delay(140)} className="cf-lead lg:col-span-5 lg:pb-1">
            Bookings, money, people and stock, live, for every venue you run.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-3 md:mt-16 lg:grid-cols-12">
          <Tile label="Sales, last 30 days" d={0} value={148433.91} format={takaCents} wide />
          <Tile label="Places sold" d={60} value={34} of="/ 735" />
          <Tile label="Arrived" d={120} value={7} of="of 34" />
          <Tile label="Waiting on a manager" d={180} value={4} of="2 refunds · 2 write-offs" wide />

          <CalendarCard d={240} />
          <ChartCard d={300} />

          <div className="cf-os-stack col-span-2 md:col-span-1 lg:col-span-5">
            <GlanceCard d={360} />
            <CustomerCard d={400} />
          </div>
          <div className="cf-os-stack col-span-2 md:col-span-1 lg:col-span-4">
            <OrderListCard d={420} />
            <PaidCard d={460} />
          </div>
          <div className="cf-os-stack col-span-2 lg:col-span-3">
            <RefundCard d={480} />
            <SinceCard d={520} />
            <OpenCard d={560} />
          </div>
        </div>
      </Container>
    </Section>
  );
}

export type { CSSProperties };
