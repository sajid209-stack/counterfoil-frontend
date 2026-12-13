"use client";

import "../_styles/os.css";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { CircleCheck, Mail, MessageSquare, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ResourceTimeline, type TimelineSpan } from "@/components/ui/ResourceTimeline";
import { StatusPill } from "@/components/ui/StatusPill";
import { AreaChart, type ChartPoint } from "@/components/ui/charts";
import { Container, Heading, Section, delay } from "../_components/ui";
import { Frag } from "../_components/frag";
import { useInView, useReducedMotion } from "../_components/motion";

/* v15 Counterfoil OS: no frame, no sidebar, no panel. Each tab is a small
   constellation of the app's own components, each on a floating card at one
   of three depths (1 near and sharp, 3 far and soft). Data is the demo the
   product recordings show. */

const TABS = [
  { id: "calendar", label: "Calendar", caption: "Drag across the calendar to book any length. Capacity and prices follow." },
  { id: "orders", label: "Orders", caption: "Every order, with its status, its payment and any refund waiting on a manager." },
  { id: "analytics", label: "Analytics", caption: "Sales, attendance and the busiest hours for every venue." },
  { id: "customers", label: "Customers", caption: "Visits, spend and notes in one record per guest." },
] as const;
type TabId = (typeof TABS)[number]["id"];

/* ── data (demo) ─────────────────────────────────────────────────────────── */

const m = (h: number, min = 0) => h * 60 + min;
const ROWS: { name: string; spans: TimelineSpan[] }[] = [
  { name: "Badminton Court 1", spans: [{ start: m(10), end: m(11, 30), label: "Tanvir R." }, { start: m(12), end: m(13, 30), label: "Sadia A." }] },
  { name: "Badminton Court 2", spans: [{ start: m(10, 30), end: m(12, 30), label: "Maliha C." }, { start: m(14, 30), end: m(16, 30), label: "Tanvir R." }] },
  { name: "Bowling Lane", spans: [{ start: m(11), end: m(13), label: "Imtiaz K." }, { start: m(14), end: m(16), label: "Sadia A." }] },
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


/* ── cards ───────────────────────────────────────────────────────────────── */

function Title({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <p className="text-[15px] font-semibold text-fg">{children}</p>
      {aside}
    </div>
  );
}

function TimelineCard() {
  return (
    <Frag label="The calendar day view: Badminton Court 1 and 2 and a Bowling Lane with their bookings">
      <div className="flex flex-col gap-3.5 p-5">
        <Title aside={<span className="text-[13px] text-muted">Sun 13 Dec</span>}>Calendar</Title>
        {ROWS.map((r) => (
          <div key={r.name}>
            <p className="mb-1.5 text-[13px] font-medium text-fg">{r.name}</p>
            <ResourceTimeline spans={r.spans} openMin={m(10)} closeMin={m(17)} sel={r.name === "Badminton Court 1" ? { start: m(14), end: m(16) } : null} />
          </div>
        ))}
      </div>
    </Frag>
  );
}

function BookingCard({ onBook }: { onBook: () => void }) {
  const [mode, setMode] = useState("book");
  const [pick, setPick] = useState(0);
  const slots = [
    { name: "Badminton Court", meta: "Court 1 · 2:00 – 4:00 PM", price: "৳1,400.00" },
    { name: "Bowling Lane", meta: "Lane 2 · 2:00 – 4:15 PM", price: "৳2,250.00" },
  ];
  return (
    <div role="group" aria-label="New booking" className="dark cf-frag cf-frag-surface">
      <div className="p-5">
        <p className="text-[13px] text-muted">New booking</p>
        <p className="mt-0.5 text-[17px] font-semibold tracking-tight text-fg">Choose what to book</p>
        <div className="mt-3.5">
          <SegmentedControl size="sm" fullWidth aria-label="Book or hold" value={mode} onChange={setMode} options={[{ value: "book", label: "Book" }, { value: "hold", label: "Hold" }]} />
        </div>
        <ul className="mt-3.5 flex flex-col gap-2">
          {slots.map((s, i) => (
            <li key={s.name}>
              <button
                type="button"
                aria-pressed={pick === i}
                onClick={() => setPick(i)}
                className={cn("flex w-full items-center gap-3 rounded-[12px] border px-3 py-2.5 text-left transition-colors duration-300", pick === i ? "border-ember bg-ember/10" : "border-line bg-surface")}
              >
                <span className={cn("grid size-4 shrink-0 place-items-center rounded-full border", pick === i ? "border-ember bg-ember" : "border-strong")}>{pick === i && <span className="size-1.5 rounded-full bg-white" />}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium text-fg">{s.name}</span>
                  <span className="block truncate text-[12px] text-muted">{s.meta}</span>
                </span>
                <span className="shrink-0 text-[13px] font-medium text-fg">{s.price}</span>
              </button>
            </li>
          ))}
        </ul>
        <Button fullWidth size="md" className="mt-4" onClick={onBook}>
          {mode === "book" ? "Book" : "Hold"} {pick === 0 ? "৳1,400.00" : "৳2,250.00"}
        </Button>
      </div>
    </div>
  );
}

function ToastCard({ bump }: { bump: number }) {
  return (
    <Frag label="Booking confirmed: Badminton Court, Sun 13 Dec, 2:00 to 4:00 PM">
      <div key={bump} className="flex items-center gap-3 p-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-success-wash text-success">
          <CircleCheck size={18} strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <p className="text-[14px] font-semibold text-fg">Booking confirmed</p>
          <p className="truncate text-[13px] text-muted">Badminton Court · Sun 13 Dec · 2:00 – 4:00 PM</p>
        </div>
      </div>
    </Frag>
  );
}

function OrderListCard() {
  return (
    <Frag label="The orders list: four orders with their status">
      <div className="p-5">
        <Title aside={<span className="text-[13px] text-muted">Today</span>}>Orders</Title>
        <ul className="divide-y divide-line">
          {ORDERS.map((o) => (
            <li key={o.code} className="flex items-center gap-3 py-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-medium text-fg">{o.code}</span>
                <span className="block truncate text-[13px] text-muted">{o.who}</span>
              </span>
              <span className="shrink-0 text-[14px] font-medium text-fg">{o.total}</span>
              <span className="w-[84px] shrink-0 text-right">
                <StatusPill status={o.status} />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Frag>
  );
}

function RefundCard() {
  return (
    <Frag label="A refund of ৳500 on order CF-2026-001074 waiting for manager approval">
      <div className="p-5">
        <p className="text-[13px] text-muted">CF-2026-001074</p>
        <p className="mt-0.5 text-[22px] font-semibold tracking-tight text-fg">Refund ৳500.00</p>
        <p className="mt-1 text-[13px] text-muted">Needs a manager&apos;s approval before it goes back.</p>
        <div className="mt-4 flex gap-2">
          <Button size="sm" tabIndex={-1}>
            Approve
          </Button>
          <Button size="sm" variant="secondary" tabIndex={-1}>
            Decline
          </Button>
        </div>
      </div>
    </Frag>
  );
}

function BkashCard() {
  return (
    <Frag label="Paid by bKash">
      <div className="flex items-center gap-3 px-4 py-3.5">
        <StatusPill status="paid" />
        <p className="text-[14px] font-medium text-fg">Paid by bKash</p>
        <p className="ml-auto text-[14px] font-medium text-fg">৳1,150.00</p>
      </div>
    </Frag>
  );
}

function ChartCard() {
  return (
    <Frag label="Sales over the last 30 days as an area chart, ৳148,433.91 in total">
      <div className="p-5">
        <p className="text-[13px] text-muted">Sales, last 30 days</p>
        <p className="mb-3 mt-0.5 text-[28px] font-semibold tracking-tight text-fg">৳148,433.91</p>
        <AreaChart points={POINTS} fmt={taka} fmtAxis={takaAxis} height={190} valueLabel="Sales" legend={false} grid="solid" />
      </div>
    </Frag>
  );
}

function Tile({ label, value, of, unit }: { label: string; value: string; of?: string; unit?: string }) {
  return (
    <Frag label={`${label}: ${value} ${of ?? ""} ${unit ?? ""}`.trim()}>
      <div className="px-5 py-4">
        <p className="text-[13px] text-muted">{label}</p>
        <p className="mt-1 text-[28px] font-semibold leading-none tracking-tight text-fg">
          {value}
          {of && <span className="text-[16px] font-medium text-muted"> {of}</span>}
        </p>
      </div>
    </Frag>
  );
}

/* The dashboard's own "At a glance" band, as the os-hero recording shows it. */
const GLANCE = [
  { label: "Shifts open now", value: "1", sub: "Nadia Islam" },
  { label: "Unsold, next 2 days", value: "৳270.4k", sub: "12 time slots under 30% full" },
  { label: "Hours nobody booked", value: "16", sub: "today" },
] as const;

function BusyCard() {
  return (
    <Frag label="At a glance: 1 shift open (Nadia Islam), ৳270.4k unsold over the next 2 days, 16 hours nobody booked today">
      <div className="p-5">
        <Title>At a glance</Title>
        <div className="mt-4 grid grid-cols-3 gap-4">
          {GLANCE.map((g) => (
            <div key={g.label} className="min-w-0">
              <p className="truncate text-[12px] text-muted">{g.label}</p>
              <p className="mt-1.5 text-[22px] font-semibold tracking-tight text-fg">{g.value}</p>
              <p className="mt-1 text-[12px] leading-snug text-muted">{g.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </Frag>
  );
}

function CustomerCard() {
  return (
    <Frag label="Customer record: Sabbir Alam, 8 orders, ৳43,211.25 spent, customer since June 2026">
      <div className="p-5">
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
        <div className="mt-4 flex gap-2">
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
        <dl className="mt-5 flex flex-wrap justify-between gap-x-4 gap-y-3 border-t border-line pt-4">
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
      </div>
    </Frag>
  );
}

function ComeForCard() {
  const rows = [
    ["Badminton Court", "2 times · last 6 Dec"],
    ["Sculpture Garden", "2 times · last 24 Nov"],
    ["Deep Tissue Massage", "Once · last 6 Dec"],
  ];
  return (
    <Frag label="What this customer comes for: Badminton Court, Sculpture Garden and Deep Tissue Massage">
      <div className="p-5">
        <Title>What they come for</Title>
        <ol className="divide-y divide-line">
          {rows.map(([n, d], i) => (
            <li key={n} className="flex items-center gap-3 py-2.5">
              <span className="w-4 text-[13px] text-muted">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-fg">{n}</span>
              <span className="shrink-0 text-[13px] text-muted">{d}</span>
            </li>
          ))}
        </ol>
      </div>
    </Frag>
  );
}

function NoteCard() {
  return (
    <Frag label="Notes: a place to add a note only staff can see">
      <div className="p-5">
        <Title>Notes</Title>
        <div className="h-[64px] rounded-[10px] border border-line px-3 py-2 text-[14px] text-faint">Add a note</div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[13px] text-muted">Only staff see notes.</span>
          <Button size="sm" variant="secondary" tabIndex={-1}>
            Save note
          </Button>
        </div>
      </div>
    </Frag>
  );
}

function OpenCard() {
  return (
    <Frag label="5 open from 2:00 PM to 4:15 PM on Sun 13 Dec">
      <div className="p-4">
        <p className="text-[14px] font-semibold text-fg">Sun 13 Dec</p>
        <p className="mt-1 text-[13px] text-muted">5 open 2:00 PM – 4:15 PM</p>
      </div>
    </Frag>
  );
}

function SinceCard() {
  return (
    <Frag label="Agreed to messages: SMS and email never asked">
      <div className="p-4">
        <p className="text-[14px] font-semibold text-fg">Agreed to messages</p>
        <p className="mt-1 text-[13px] text-muted">SMS · Never asked</p>
        <p className="text-[13px] text-muted">Email · Never asked</p>
      </div>
    </Frag>
  );
}

/* ── constellations ──────────────────────────────────────────────────────── */

type Place = { x: number; y: number; w: number; d: 1 | 2 | 3; z: number; node: ReactNode; ox?: number; oy?: number; interactive?: boolean };

function layout(tab: TabId, onBook: () => void, bump: number): Place[] {
  switch (tab) {
    case "calendar":
      return [
        { x: 30, y: 150, w: 660, d: 1, z: 2, node: <TimelineCard />, ox: -80, oy: 20 },
        { x: 640, y: 20, w: 410, d: 1, z: 4, node: <BookingCard onBook={onBook} />, ox: 90, oy: -20, interactive: true },
        { x: 300, y: 460, w: 420, d: 1, z: 5, node: <ToastCard bump={bump} />, ox: 0, oy: 80 },
        { x: 880, y: 500, w: 280, d: 3, z: 1, node: <OpenCard />, ox: -90, oy: 60 },
      ];
    case "orders":
      return [
        { x: 40, y: 120, w: 640, d: 1, z: 2, node: <OrderListCard />, ox: -80, oy: 10 },
        { x: 650, y: 20, w: 420, d: 1, z: 4, node: <RefundCard />, ox: 90, oy: 10 },
        { x: 500, y: 448, w: 390, d: 1, z: 5, node: <BkashCard />, ox: 0, oy: 80 },
        { x: 860, y: 300, w: 280, d: 2, z: 3, node: <Tile label="Waiting on a manager" value="4" of="2 refunds · 2 write-offs" />, ox: -70, oy: 60 },
      ];
    case "analytics":
      return [
        { x: 30, y: 120, w: 700, d: 1, z: 2, node: <ChartCard />, ox: -80, oy: 10 },
        { x: 680, y: 40, w: 280, d: 2, z: 4, node: <Tile label="Places sold" value="34" of="/ 735" />, ox: 80, oy: -30 },
        { x: 880, y: 170, w: 280, d: 1, z: 5, node: <Tile label="Arrived" value="7" of="of 34" />, ox: 90, oy: 10 },
        { x: 560, y: 400, w: 560, d: 2, z: 3, node: <BusyCard />, ox: 60, oy: 70 },
      ];
    case "customers":
      return [
        { x: 50, y: 120, w: 600, d: 1, z: 3, node: <CustomerCard />, ox: -80, oy: 10 },
        { x: 600, y: 40, w: 390, d: 2, z: 4, node: <NoteCard />, ox: 90, oy: -30 },
        { x: 600, y: 372, w: 480, d: 1, z: 5, node: <ComeForCard />, ox: 90, oy: 40 },
        { x: 120, y: 440, w: 300, d: 3, z: 1, node: <SinceCard />, ox: -80, oy: 60 },
      ];
  }
}

const PAR = { 1: 16, 2: 9, 3: 4 } as const;
const SC = { 1: 1, 2: 0.97, 3: 0.92 } as const;

function Group({ tab, state, onBook, bump }: { tab: TabId; state: "in" | "out"; onBook: () => void; bump: number }) {
  const places = layout(tab, onBook, bump);
  return (
    <div className="cf-os-grp" aria-hidden={state === "out" || undefined}>
      {places.map((p, i) => {
        const style = {
          "--x": `${p.x}px`,
          "--y": `${p.y}px`,
          "--w": `${p.w}px`,
          "--z": p.z,
          "--par": PAR[p.d],
          "--sc": SC[p.d],
          "--i": i,
          "--ox": `${p.ox ?? 0}px`,
          "--oy": `${p.oy ?? -30}px`,
          "--dy": `${4 + ((i * 2) % 3)}px`,
          "--dur": `${6 + ((i * 5) % 4)}s`,
          "--dl": `-${(i * 2.3 + 0.7).toFixed(1)}s`,
        } as CSSProperties;
        return (
          <div key={i} className={cn("cf-os-pos", `cf-os-d${p.d}`)} style={style}>
            <div className={cn("cf-os-lift", state === "in" ? "cf-os-in" : "cf-os-out")}>
              <div className="cf-os-drift">
                <div className="cf-os-card">{p.node}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Office() {
  const [active, setActive] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [bump, setBump] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touched, setTouched] = useState(false);
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const glide = useRef<HTMLSpanElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const prev = useRef(0);
  const inView = useInView(wrap, { once: false, margin: "0px", threshold: 0.35 });

  const place = useCallback(() => {
    const t = tabs.current[active];
    const g = glide.current;
    if (!t || !g) return;
    g.style.transform = `translateX(${t.offsetLeft}px)`;
    g.style.width = `${t.offsetWidth}px`;
  }, [active]);
  useEffect(() => {
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [place]);

  // Scale the 1200-wide stage down to the column on tablets (written to a CSS variable, not state).
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => el.style.setProperty("--os-s", String(Math.min(1, el.clientWidth / 1200)));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The tab we just left scatters out, then unmounts.
  useEffect(() => {
    if (prev.current === active) return;
    const from = prev.current;
    prev.current = active;
    if (reduce) return;
    const a = window.setTimeout(() => setLeaving(from), 0);
    const b = window.setTimeout(() => setLeaving(null), 900);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [active, reduce]);

  const onMove = (e: React.PointerEvent) => {
    const s = stage.current;
    const b = box.current;
    if (!s || !b || reduce || e.pointerType !== "mouse") return;
    const r = b.getBoundingClientRect();
    s.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
    s.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
  };
  const onLeave = () => {
    stage.current?.style.setProperty("--mx", "0");
    stage.current?.style.setProperty("--my", "0");
    setPaused(false);
  };

  // Autoplay is driven by the active tab's fill: when its 6 s animation ends, the next tab takes over.
  const autoplay = !touched && !reduce;
  const running = autoplay && inView && !paused;
  const advance = () => setActive((a) => (a + 1) % TABS.length);

  const pick = (i: number, focus = false) => {
    setTouched(true);
    setActive(i);
    if (focus) tabs.current[i]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const n = TABS.length;
    if (e.key === "ArrowRight") pick((active + 1) % n, true);
    else if (e.key === "ArrowLeft") pick((active + n - 1) % n, true);
    else if (e.key === "Home") pick(0, true);
    else if (e.key === "End") pick(n - 1, true);
    else return;
    e.preventDefault();
  };

  const book = () => setBump((b) => b + 1);

  return (
    <Section id="office" tone="raise" bare>
      <Container>
        <Heading align="center" eyebrow="Counterfoil OS" title="See the whole day from one place." lead="Bookings, money, people and stock, live, for every venue you run." />
        <div data-reveal style={delay(200)} className="mt-12 flex justify-center">
          <div role="tablist" aria-label="Office views" onKeyDown={onKey} className="relative inline-flex max-w-full overflow-x-auto rounded-full bg-[var(--cf-raise-2)] p-1 shadow-[inset_0_0_0_1px_var(--cf-line)]">
            <span
              ref={glide}
              aria-hidden
              className="absolute bottom-1 left-0 top-1 rounded-full bg-[rgb(255_255_255/0.1)] shadow-[inset_0_0_0_1px_var(--cf-line-strong)] transition-[transform,width] duration-[450ms] ease-[var(--cf-ease)]"
            />
            {TABS.map((t, i) => (
              <button
                key={t.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                id={`office-tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={active === i}
                aria-controls="office-panel"
                tabIndex={active === i ? 0 : -1}
                onClick={() => pick(i)}
                className={cn("relative z-10 h-11 rounded-full px-2.5 text-[13px] font-medium transition-colors duration-200 min-[400px]:px-3.5 min-[400px]:text-[14px] sm:px-5 sm:text-[15px]", active === i ? "text-[var(--cf-fg)]" : "text-[var(--cf-body)] hover:text-[var(--cf-fg)]")}
              >
                {autoplay && active === i && (
                  <span aria-hidden className="cf-tab-fill" data-running={running || undefined} onAnimationEnd={(e) => e.animationName.includes("cf-tab-run") && advance()} />
                )}
                <span className="relative">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div
          ref={wrap}
          data-reveal
          style={delay(260)}
          className="mx-auto mt-10 max-w-[1200px] md:mt-12"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={onLeave}
          onPointerMove={onMove}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <div ref={box} className="cf-os-box">
            <div ref={stage} className="cf-os-stage">
              {leaving !== null && <Group key={`out-${TABS[leaving].id}`} tab={TABS[leaving].id} state="out" onBook={book} bump={bump} />}
              <div id="office-panel" role="tabpanel" aria-labelledby={`office-tab-${TABS[active].id}`} className="contents">
                <Group key={TABS[active].id} tab={TABS[active].id} state="in" onBook={book} bump={bump} />
              </div>
            </div>
          </div>
          <p aria-live="polite" className="cf-body mt-8 text-center md:mt-6">
            {TABS[active].caption}
          </p>
        </div>
      </Container>
    </Section>
  );
}
