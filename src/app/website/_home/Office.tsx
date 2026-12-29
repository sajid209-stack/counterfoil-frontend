"use client";

import "../_styles/frag.css";
import { useCallback, useEffect, useReducer, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CalendarClock, CalendarPlus, Check, Plus, ReceiptText, RotateCcw, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { useMarket, useMoney, useSay } from "../_market/client";
import { RATE } from "../_market/market";
import { useInView } from "../_components/motion";
import { Dots } from "../_components/Dots";
import { Section, delay } from "../_components/ui";
import { Head } from "./Head";
import { reduced } from "./useScrollRaf";

/* Counterfoil OS in short: five parts of the real dashboard on one demo day, Sunday 13 December 2026 at 1:24 PM. They share
   one state, so a booking made in the first shows up in the rest. */

const OPEN = 10, CLOSE = 18, NOW = 13.4;
const HOURS = Array.from({ length: CLOSE - OPEN }, (_, i) => OPEN + i);
const ROWS = [
  { name: "Lane 1", item: "Bowling Lane", price: 1000 },
  { name: "Lane 2", item: "Bowling Lane", price: 1000 },
  { name: "Court 1", item: "Badminton Court", price: 800 },
  { name: "Field", item: "Futsal", price: 1500 },
] as const;

type Via = "Viator" | "Klook";
type Block = { id: number; row: number; at: number; len: number; who: string; tone: "booked" | "arrived"; via?: Via; fresh?: true };
type Order = { ref: number; who: string; what: string; from: string; via?: Via; total: number; status: "Paid" | "Part paid" | "Refunded" | "Written off"; fresh?: true };
type Line = { id: number; icon: keyof typeof ICONS; title: string; by?: string; note: string; ago?: string; fresh?: true };
type Ask = { ref: number; kind: "refund" | "writeoff"; amount: number; who: string; what: string; why: string; staff: string };
type Card = "today" | "asks" | "sales" | "orders" | "activity";
type State = {
  next: number; blocks: Block[]; orders: Order[]; lines: Line[]; asks: Ask[];
  taken: number; guests: number; arrived: number;
  /** How many times each part has been told something: a new number plays its edge of light once. */
  told: Record<Card, number>;
  said: string;
};

const ICONS = { book: CalendarPlus, in: UserCheck, refund: RotateCcw, writeoff: ReceiptText, move: CalendarClock };
const EARLIER = [3200, 5400, 4100, 5940]; // sold from 10 AM, by the hour
const LAST_WEEK = [2600, 4200, 5100, 4700, 6100, 6900, 5200, 3900];

const taka = (n: number) => `৳${Math.round(n).toLocaleString("en-US")}`;
const hour = (h: number) => `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;

const START: State = {
  next: 1146,
  blocks: [
    { id: 1, row: 0, at: 10, len: 1, who: "Imran H.", tone: "arrived" },
    { id: 2, row: 0, at: 12.5, len: 1.5, who: "Tanvir R.", tone: "arrived" },
    { id: 3, row: 0, at: 16, len: 1, who: "Sadia A.", tone: "booked", via: "Klook" },
    { id: 4, row: 1, at: 11, len: 1.5, who: "Nusrat J.", tone: "arrived" },
    { id: 5, row: 1, at: 15, len: 1, who: "Rafi A.", tone: "booked" },
    { id: 6, row: 2, at: 10.5, len: 1.5, who: "Ayesha S.", tone: "arrived" },
    { id: 7, row: 2, at: 13, len: 1, who: "Imtiaz K.", tone: "booked" },
    { id: 8, row: 2, at: 17, len: 1, who: "Nabila A.", tone: "booked", via: "Viator" },
    { id: 9, row: 3, at: 11, len: 2, who: "Dhanmondi XI", tone: "arrived" },
    { id: 10, row: 3, at: 14, len: 2, who: "Maliha C.", tone: "booked" },
  ],
  orders: [
    { ref: 1145, who: "Maliha Chowdhury", what: "Futsal", from: "Online", total: 3000, status: "Paid" },
    { ref: 1144, who: "Sadia Afrin", what: "Bowling Lane", from: "Klook", via: "Klook", total: 1000, status: "Paid" },
    { ref: 1143, who: "Kamrul Hasan", what: "Badminton Court", from: "Online", total: 1600, status: "Paid" },
    { ref: 1142, who: "Walk-in", what: "Futsal", from: "Counter", total: 1500, status: "Part paid" },
  ],
  lines: [
    { id: 1, icon: "refund", title: "Refund asked", note: "CF-2026-001143 · Kamrul Hasan", ago: "3 min" },
    { id: 2, icon: "in", title: "Guests arrived", note: "Tanvir Rahman · Lane 1", ago: "9 min" },
    { id: 3, icon: "writeoff", title: "Write-off asked", note: "CF-2026-001142 · Walk-in", ago: "14 min" },
    { id: 4, icon: "move", by: "Nadia Islam", title: "Booking moved", note: "Rafi Ahmed · Lane 2, 3 PM", ago: "26 min" },
  ],
  asks: [
    { ref: 1143, kind: "refund", amount: 1600, who: "Kamrul Hasan", what: "Badminton Court", why: "Two of us are ill. Can we get our money back?", staff: "Shila Akter" },
    { ref: 1142, kind: "writeoff", amount: 500, who: "Walk-in", what: "Futsal", why: "Left before paying the rest. No phone number.", staff: "Jamal Hossain" },
  ],
  taken: EARLIER.reduce((a, b) => a + b, 0),
  guests: 34,
  arrived: 7,
  told: { today: 0, asks: 0, sales: 0, orders: 0, activity: 0 },
  said: "",
};

type Action =
  | { do: "sell"; row: number; at: number; who: string; full: string; people: number; from: string; via?: Via; mine?: true }
  | { do: "arrive"; id: number; note: string; people: number }
  | { do: "answer"; yes: boolean };

const free = (s: State, row: number, at: number) => at >= NOW && !s.blocks.some((b) => b.row === row && at < b.at + b.len && at + 1 > b.at);
const tell = (s: State, ...cards: Card[]) => ({ ...s.told, ...Object.fromEntries(cards.map((c) => [c, s.told[c] + 1])) });

function step(s: State, a: Action): State {
  if (a.do === "sell") {
    // Somebody may have taken that time already: the next free one on any row will do.
    let { row, at } = a;
    if (!free(s, row, at)) {
      const spot = ROWS.flatMap((_, r) => HOURS.map((h) => [r, h] as const)).find(([r, h]) => free(s, r, h));
      if (!spot) return s;
      [row, at] = spot;
    }
    const { item, name, price } = ROWS[row];
    return {
      ...s,
      next: s.next + 1,
      blocks: [...s.blocks, { id: s.next, row, at, len: 1, who: a.who, tone: "booked", via: a.via, fresh: true }],
      orders: [{ ref: s.next, who: a.full, what: item, from: a.from, via: a.via, total: price, status: "Paid" as const, fresh: true as const }, ...s.orders],
      lines: [{ id: s.next, icon: "book" as const, by: a.mine ? "You" : undefined, title: a.mine ? "Booking added" : `Booked ${a.via ? `on ${a.via}` : "online"}`, note: `${a.full} · ${name}, ${hour(at)}`, fresh: true as const }, ...s.lines].slice(0, 5),
      taken: s.taken + price,
      guests: s.guests + a.people,
      told: tell(s, "today", "sales", "orders", "activity"),
      said: a.mine ? `Booked ${name} at ${hour(at)} for ${taka(price)}. Sales, orders and activity are up to date.` : "",
    };
  }
  if (a.do === "arrive") {
    return {
      ...s,
      next: s.next + 1,
      blocks: s.blocks.map((b) => (b.id === a.id ? { ...b, tone: "arrived" } : b)),
      lines: [{ id: s.next, icon: "in" as const, title: "Guests arrived", note: a.note, fresh: true as const }, ...s.lines].slice(0, 5),
      arrived: s.arrived + a.people,
      told: tell(s, "today", "activity"),
      said: "",
    };
  }
  const [ask, ...asks] = s.asks;
  if (!ask) return s;
  const what = ask.kind === "refund" ? "Refund" : "Write-off";
  // An order that changed goes back to the top, where the change can be seen.
  const order = s.orders.find((o) => o.ref === ask.ref);
  return {
    ...s,
    next: s.next + 1,
    asks,
    orders: a.yes && order ? [{ ...order, status: ask.kind === "refund" ? "Refunded" : "Written off", fresh: true }, ...s.orders.filter((o) => o !== order)] : s.orders,
    lines: [{ id: s.next, icon: ask.kind, by: "You", title: `${what} ${a.yes ? "approved" : "declined"}`, note: `CF-2026-00${ask.ref} · ${ask.who}`, fresh: true as const }, ...s.lines].slice(0, 5),
    told: a.yes ? tell(s, "asks", "orders", "activity") : tell(s, "asks", "activity"),
    said: `${what} ${a.yes ? "approved" : "declined"}.`,
  };
}

/** What happens while you watch. It stops at the end, and waits while the pointer is on the parts. */
const DAY: Action[] = [
  { do: "sell", row: 1, at: 16, who: "Omar H.", full: "Omar Haque", people: 4, from: "Viator", via: "Viator" },
  { do: "arrive", id: 7, note: "Imtiaz Karim · Court 1", people: 2 },
  { do: "sell", row: 2, at: 15, who: "Rafiqul I.", full: "Rafiqul Islam", people: 2, from: "Online" },
  { do: "sell", row: 0, at: 17, who: "Babul K.", full: "Babul Karim", people: 5, from: "Online" },
  { do: "arrive", id: 10, note: "Maliha Chowdhury · Field", people: 10 },
  { do: "sell", row: 3, at: 16, who: "Kazi N.", full: "Kazi Nabil", people: 10, from: "Klook", via: "Klook" },
];

/** A number that rolls from what it was to what it is. */
function Roll({ value, format = String }: { value: number; format?: (n: number) => string }) {
  const el = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const [first] = useState(() => format(value));
  useEffect(() => {
    const from = shown.current, write = (v: number) => {
      shown.current = v;
      if (el.current) el.current.textContent = format(Math.round(v));
    };
    if (from === value) return;
    if (reduced()) return write(value);
    let frame = 0;
    const t0 = performance.now();
    const run = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 900));
      write(from + (value - from) * (1 - (1 - k) ** 4));
      if (k < 1) frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [value, format]);
  return <span ref={el}>{first}</span>;
}

function Part({ name, label, told, wait = 0, children }: { name: Card; label: string; told: number; wait?: number; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} data-reveal style={{ ...delay(wait), "--w": `${wait}ms` } as CSSProperties} className={`cf-v2-os-part cf-v2-os-${name}`}>
      {children}
      {told > 0 && <i key={told} aria-hidden className="cf-v2-os-told" />}
    </div>
  );
}

function Market({ via }: { via: Via }) {
  return <i aria-hidden className="cf-v2-os-via">{via[0]}</i>;
}

const PILL: Record<Order["status"], string> = { Paid: "bg-success-wash text-success", "Part paid": "bg-warning-wash text-warning", Refunded: "bg-danger-wash text-danger", "Written off": "bg-subtle text-fg-secondary ring-1 ring-inset ring-line" };

export function Office() {
  const [s, act] = useReducer(step, START);
  const say = useSay();
  const us = useMarket() === "us";
  const cash = useMoney();
  const taka = useCallback((n: number) => cash(Math.round(us ? n / RATE : n)), [cash, us]);
  const parts = useRef<HTMLDivElement>(null);
  const seen = useInView(parts, { once: false, threshold: 0.35 });
  const over = useRef(false);
  const turn = useRef(0);
  const day = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState<number | null>(null);

  useEffect(() => {
    if (!seen || reduced()) return;
    const tick = setInterval(() => {
      if (over.current || document.hidden) return;
      const next = DAY[turn.current++];
      if (next) act(next);
      else clearInterval(tick);
    }, 3400);
    return () => clearInterval(tick);
  }, [seen]);

  // On a phone the day is wider than the screen: open it on now, not on the morning.
  useEffect(() => {
    const el = day.current;
    if (el) el.scrollLeft = (el.scrollWidth - 60) * (2.45 / HOURS.length);
  }, []);

  const book = (row: number, at: number) => act({ do: "sell", row, at, who: "Walk-in", full: "Walk-in", people: 2, from: "Counter", mine: true });
  const spot = HOURS.flatMap((h) => ROWS.map((_, r) => [r, h] as const)).find(([r, h]) => free(s, r, h));
  const ask = s.asks[0];

  const now = Math.floor(NOW) - OPEN;
  const base = EARLIER.reduce((a, b) => a + b, 0);
  const sold = LAST_WEEK.map((_, i) => (EARLIER[i] ?? 0) + (i === now ? s.taken - base : 0));
  const before = LAST_WEEK.slice(0, now + 1).reduce((a, b) => a + b, 0);
  const top = Math.max(...sold, ...LAST_WEEK) * 1.06;

  return (
    <Section id="office">
      <Head title="Book once. The whole office knows." lead="Counterfoil OS keeps bookings, money, orders and approvals together, live. Tap any free time and watch it land." />
      <div
        ref={parts}
        className="dark cf-frag cf-v2-os"
        onPointerEnter={(e) => void (over.current = e.pointerType === "mouse")}
        onPointerLeave={() => void (over.current = false)}
      >
        <Part name="today" label="Today's bookings" told={s.told.today}>
          <header>
            <h3>Today</h3>
            <p>
              <b>
                <Roll value={s.arrived} />
              </b>{" "}
              of <Roll value={s.guests} /> <span>guests</span> in
            </p>
            <ul aria-label="Key">
              <li data-tone="booked">Booked</li>
              <li data-tone="arrived">Arrived</li>
              <li data-tone="market">Marketplace</li>
            </ul>
            <Button size="sm" disabled={!spot} onClick={() => spot && book(...spot)}>
              <Plus size={16} aria-hidden /> New booking
            </Button>
          </header>
          <div ref={day} className="cf-v2-os-day" tabIndex={0} role="group" aria-label="Times from 10 AM to 6 PM">
            <div className="cf-v2-os-hours" aria-hidden>
              {HOURS.map((h) => (
                <span key={h}>{hour(h)}</span>
              ))}
            </div>
            {ROWS.map((r, row) => (
              <div key={r.name} className="cf-v2-os-row">
                <span>{r.name}</span>
                <div>
                  {HOURS.filter((h) => free(s, row, h)).map((h) => (
                    <button key={h} type="button" aria-label={`Book ${r.name} at ${hour(h)}, ${taka(r.price)}`} style={{ "--at": h - OPEN, "--len": 1 } as CSSProperties} onClick={() => book(row, h)}>
                      <Plus size={14} aria-hidden />
                      <span>{taka(r.price)}</span>
                    </button>
                  ))}
                  {s.blocks.filter((b) => b.row === row).map((b) => (
                    <p key={b.id} data-tone={b.tone === "arrived" ? "arrived" : b.via ? "market" : "booked"} data-fresh={b.fresh} style={{ "--at": b.at - OPEN, "--len": b.len } as CSSProperties}>
                      {b.tone === "arrived" ? <Check size={13} strokeWidth={2.4} aria-label="Arrived" /> : b.via && <Market via={b.via} />}
                      <span>
                        {say(b.who).split(" ")[0]}
                        <small> {say(b.who).split(" ")[1]}</small>
                      </span>
                    </p>
                  ))}
                </div>
              </div>
            ))}
            <i aria-hidden className="cf-v2-os-now" style={{ "--at": NOW - OPEN } as CSSProperties} />
          </div>
        </Part>

        <div className="cf-v2-os-more">
        <Part name="asks" label="Waiting for a manager" told={s.told.asks} wait={90}>
          <header>
            <h3>Waiting for you</h3>
            {s.asks.length > 0 && <em>{s.asks.length}</em>}
          </header>
          {ask ? (
            <div key={ask.ref} className="cf-v2-os-ask">
              <p className="cf-v2-os-ask-n">
                {taka(ask.amount)} <small>{ask.kind === "refund" ? "refund" : "write-off"}</small>
              </p>
              <p>
                {say(`${ask.who} · ${ask.what}`)}
              </p>
              <blockquote>“{ask.why}”</blockquote>
              <p>Asked by {say(ask.staff)}</p>
              <div>
                <Button variant="secondary" onClick={() => act({ do: "answer", yes: false })}>
                  Decline
                </Button>
                <Button onClick={() => act({ do: "answer", yes: true })}>{ask.kind === "refund" ? "Refund" : "Write off"} {taka(ask.amount)}</Button>
              </div>
            </div>
          ) : (
            <div className="cf-v2-os-ask cf-v2-os-clear">
              <Check size={22} aria-hidden />
              <p>All answered</p>
              <p>Each answer is on the record, with who gave it.</p>
            </div>
          )}
        </Part>

        <Part name="sales" label="Sales today" told={s.told.sales} wait={140}>
          <header>
            <h3>Sales today</h3>
            <p className="cf-v2-os-key">{bar === null ? <><i aria-hidden /> Last Sunday</> : `${hour(OPEN + bar)} · ${bar <= now ? `${taka(sold[bar])}, was ${taka(LAST_WEEK[bar])}` : `${taka(LAST_WEEK[bar])} last Sunday`}`}</p>
          </header>
          <p className="cf-v2-os-sum">
            <Roll value={s.taken} format={taka} />
            <small>
              <b>+{Math.round((s.taken / before - 1) * 100)}%</b> on last Sunday by now
            </small>
          </p>
          <div className="cf-v2-os-bars" role="img" aria-label={`Sales by the hour, ${taka(s.taken)} so far. Last Sunday by now: ${taka(before)}.`} onPointerLeave={() => setBar(null)}>
            {sold.map((v, i) => (
              <span key={i} data-on={bar === i ? "" : undefined} data-now={i === now ? "" : undefined} onPointerEnter={() => setBar(i)} onPointerDown={() => setBar(i)}>
                <i style={{ transform: `scaleY(${v / top})` }} />
                <b style={{ bottom: `${(LAST_WEEK[i] / top) * 100}%` }} />
              </span>
            ))}
          </div>
          <div className="cf-v2-os-axis" aria-hidden>
            {HOURS.map((h) => (
              <span key={h}>{h % 12 || 12}</span>
            ))}
          </div>
        </Part>

        <Part name="orders" label="Latest orders" told={s.told.orders} wait={210}>
          <header>
            <h3>Latest orders</h3>
          </header>
          <ul className="cf-v2-os-list">
            {s.orders.map((o) => (
              <li key={`${o.ref}${o.status}`} data-fresh={o.fresh}>
                <div>
                  <p>
                    <b>{say(o.who)}</b>
                    <small>
                      {o.via && <Market via={o.via} />}
                      <span>
                        {o.from} · {say(o.what)}
                      </span>
                    </small>
                  </p>
                  <span className={cn("cf-v2-os-pill", PILL[o.status])}>
                    {o.status}
                  </span>
                  <b>{taka(o.total)}</b>
                </div>
              </li>
            ))}
          </ul>
        </Part>

        <Part name="activity" label="Activity" told={s.told.activity} wait={280}>
          <header>
            <h3>Activity</h3>
            <p className="cf-v2-os-live">Live</p>
          </header>
          <ul className="cf-v2-os-list">
            {s.lines.map((l, i) => {
              const Icon = ICONS[l.icon];
              return (
                <li key={l.id} data-fresh={l.fresh}>
                  <div>
                    <i aria-hidden className="cf-v2-os-ico">
                      <Icon size={15} strokeWidth={1.7} />
                    </i>
                    <p>
                      <span>
                        {l.by && <b>{say(l.by)} · </b>}
                        {l.title}
                      </span>
                      <small>{say(l.note)}</small>
                    </p>
                    <small>{l.ago || i > 1 ? `${l.ago ?? "1 min"} ago` : "Just now"}</small>
                  </div>
                </li>
              );
            })}
          </ul>
        </Part>
        </div>
        <Dots n={3} />
        <p role="status" className="sr-only">
          {say(s.said)}
        </p>
      </div>
    </Section>
  );
}
