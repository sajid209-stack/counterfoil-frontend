"use client";

import "../../_styles/frag.css";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CircleCheck, Plus, X } from "lucide-react";
import { WeekGrid } from "@/app/(os)/calendar/_components/WeekGrid";
import { toneClass, isoDate, minutesOf, toneDotClass, type CalEvent, type EventTone, type Ghost } from "@/app/(os)/calendar/_components/model";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { formatClockMin, formatClockRange } from "@/lib/format";
import { useInView } from "../../_components/motion";
import { delay } from "../../_components/ui";
import { reduced } from "./useScrollRaf";

/* The app's own week calendar with demo bookings: Thursday 10 December 2026, 1:20 PM. */
const MONDAY = 7;
const day = (d: number, min = 0) => new Date(2026, 11, MONDAY + d, Math.floor(min / 60), min % 60);
const NOW = day(3, 13 * 60 + 20);
const TODAY = isoDate(NOW);
const OPEN = 10;
const CLOSE = 20;

const PRODUCTS = [
  { id: "badminton", name: "Badminton Court", hour: 800 },
  { id: "bowling", name: "Bowling Lane", hour: 1000 },
  { id: "futsal", name: "Futsal", hour: 1500 },
] as const;
type Product = (typeof PRODUCTS)[number];

const MARKET = {
  V: { id: "viator" as const, name: "Viator", commissionBps: 0, commissionAmount: 0 },
  K: { id: "klook" as const, name: "Klook", commissionBps: 0, commissionAmount: 0 },
};

let made = 0;
function event(d: number, from: number, hours: number, title: string, sub: string, tone: EventTone = "booked", via?: keyof typeof MARKET): CalEvent {
  const held = tone === "held" || tone === "locked";
  return {
    id: `v2-${made++}`,
    kind: held ? "hold" : "booking",
    title,
    subtitle: sub,
    start: day(d, from * 60),
    end: day(d, (from + hours) * 60),
    allDay: false,
    ownerId: `${title}-${d}`,
    productId: title,
    tone,
    locked: held,
    ...(via ? { source: MARKET[via], sourceLabel: `Booked on ${MARKET[via].name}` } : {}),
  };
}

const WEEK: CalEvent[] = [
  event(0, 11, 1, "Bowling Lane", "Imran Hossain · 1 person", "arrived"),
  event(0, 14, 0.75, "Planetarium Show", "Ayesha Siddika · 2 people", "arrived"),
  event(0, 16, 1.5, "Futsal", "Rafi Ahmed · 10 people", "arrived"),
  event(1, 10.5, 1.5, "Heritage Walking Tour", "Nusrat Jahan · 3 people", "arrived", "V"),
  event(1, 13, 1, "Badminton Court", "Kamrul Hasan · 2 people", "noshow"),
  event(1, 17, 2, "Cricket", "Dhanmondi XI · 14 people", "arrived"),
  event(2, 10, 1, "Yoga Session", "Farhana Akter · 1 person", "arrived"),
  event(2, 12, 1.5, "Deep Tissue Massage", "Sabbir Alam · 1 person", "arrived"),
  event(2, 15, 2, "School group", "30 places held", "held"),
  event(3, 11, 1, "Bowling Lane", "Tanvir Rahman · 4 people", "arrived", "V"),
  event(3, 14, 1, "Badminton Court", "Imtiaz Karim · 2 people", "booked", "V"),
  event(3, 15, 1, "Bowling Lane", "Sadia Afrin · 6 people", "booked", "K"),
  event(3, 16, 1, "Futsal", "Maliha Chowdhury · 10 people"),
  event(3, 18, 1.5, "Evening Film", "14 people"),
  event(4, 10, 2, "Maintenance", "Lane 2 on hold", "held"),
  event(4, 12.5, 1, "Grand Heritage Tour", "Rafi Ahmed · 3 people", "booked", "V"),
  event(4, 18, 1.5, "Evening Film", "22 people"),
  event(5, 11, 2, "Private event", "Sales stopped", "locked"),
  event(5, 14, 1.5, "Futsal", "Lalmatia FC · 10 people"),
  event(5, 16, 1, "Bowling Lane", "Nadia Islam · 5 people", "booked", "K"),
  event(5, 17.5, 1.5, "Planetarium Show", "18 people"),
  event(6, 10, 1.5, "Beginner Swim Course", "8 people"),
  event(6, 13, 1.5, "Heritage Walking Tour", "Arif Mahmud · 4 people", "booked", "V"),
  event(6, 16, 2, "Cricket", "Mirpur Mavericks · 14 people"),
];

const KEY: { name: string; cls: string }[] = [
  { name: "Booked", cls: "bg-ember" },
  { name: "Arrived", cls: "bg-success" },
  { name: "Marketplace", cls: "bg-market" },
  { name: "On hold", cls: "bg-warning" },
];
const TONE: Record<EventTone, string> = { booked: "Booked", arrived: "Arrived", noshow: "No-show", held: "On hold", locked: "Closed" };

const SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const col = (d: Date) => (d.getDay() + 6) % 7;
const dayText = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return `${SHORT[col(d)]} ${d.getDate()} Dec`;
};
const taka = (v: number) => `৳${Math.round(v).toLocaleString("en-US")}`;
const cost = (p: Product, d: Ghost) => (p.hour * (d.end - d.start)) / 60;

/** Where the draft of its own accord appears: Friday afternoon, 2 to 4. */
const FIRST: Ghost = { date: isoDate(day(4)), start: 14 * 60, end: 16 * 60, title: PRODUCTS[0].name };

export function WeekCalendar() {
  const card = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [events, setEvents] = useState(WEEK);
  const [draft, setDraft] = useState<Ghost | null>(null);
  const [ready, setReady] = useState(false);
  const [product, setProduct] = useState<Product>(PRODUCTS[0]);
  const [done, setDone] = useState<{ word: string; text: string } | null>(null);
  const [width, setWidth] = useState(1200);
  /** The week has filled in; from here a new block shows at once. */
  const [settled, setSettled] = useState(false);
  const touched = useRef(false);
  const seen = useInView(card, { once: true, margin: "0px", threshold: 0.45 });

  useLayoutEffect(() => {
    if (!card.current) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(card.current);
    return () => ro.disconnect();
  }, []);
  const compact = width < 760;

  useEffect(() => {
    if (!seen) return;
    const t = setTimeout(() => setSettled(true), 1450);
    return () => clearTimeout(t);
  }, [seen]);

  /* Shows how it is done once: a booking is dragged out on Friday, a quarter of an hour at a time. */
  useEffect(() => {
    if (!seen || touched.current || compact) return;
    let end = reduced() ? FIRST.end : FIRST.start + 15;
    let t = 0;
    const step = () => {
      if (touched.current) return;
      setDraft({ ...FIRST, end });
      if (end < FIRST.end) {
        end += 15;
        t = window.setTimeout(step, 110);
      } else t = window.setTimeout(() => !touched.current && setReady(true), 260);
    };
    t = window.setTimeout(step, reduced() ? 0 : 1500);
    return () => clearTimeout(t);
  }, [seen, compact]);

  /* The panel stands beside the draft, on the side with room. */
  useLayoutEffect(() => {
    const c = card.current, p = panel.current;
    const g = c?.querySelector<HTMLElement>("[data-ghost]");
    if (!c || !p) return;
    if (!g || compact) {
      p.removeAttribute("style");
      return;
    }
    const a = c.getBoundingClientRect(), b = g.getBoundingClientRect();
    const right = b.right - a.left + 12;
    const fits = right + p.offsetWidth + 12 < a.width;
    p.style.left = `${fits ? right : b.left - a.left - p.offsetWidth - 12}px`;
    p.style.top = `${Math.max(12, Math.min(b.top - a.top - 40, a.height - p.offsetHeight - 12))}px`;
    p.style.setProperty("--from", fits ? "-8px" : "8px");
  }, [draft, ready, compact, width]);

  const start = (d: Ghost) => {
    touched.current = true;
    setDone(null);
    setDraft({ ...d, title: product.name });
    setReady(true);
  };
  const close = () => {
    touched.current = true;
    setDraft(null);
    setReady(false);
  };
  const choose = (p: Product) => {
    touched.current = true;
    setProduct(p);
    setDraft((d) => d && { ...d, title: p.name });
  };
  const save = (hold: boolean) => {
    if (!draft) return;
    const d = new Date(`${draft.date}T00:00:00`);
    const from = draft.start / 60;
    setEvents((all) => [...all, event(col(d), from, (draft.end - draft.start) / 60, product.name, hold ? "On hold by you" : "Booked by you", hold ? "held" : "booked")]);
    setDone({ word: hold ? "Held" : "Booked", text: `${product.name}, ${dayText(draft.date)}, ${formatClockRange(draft.start, draft.end)}` });
    close();
  };

  const busy = useMemo(() => {
    const n = new Map<string, number>();
    for (const e of events) {
      for (let h = Math.floor(minutesOf(e.start) / 60); h * 60 < minutesOf(e.end); h++) {
        const k = `${isoDate(e.start)}|${h}`;
        n.set(k, (n.get(k) ?? 0) + 1);
      }
    }
    return n;
  }, [events]);

  const shown = ready && draft;

  return (
    <div ref={card} role="group" aria-label="The Counterfoil calendar for one week. Choose a time to make a booking." data-reveal data-live={seen ? "" : undefined} data-settled={settled ? "" : undefined} style={delay(120)} className="dark cf-frag cf-v2-cal">
      <div className="cf-v2-cal-bar">
        <p>7 – 13 Dec 2026</p>
        <ul aria-label="What the colours mean">
          {KEY.map((k) => (
            <li key={k.name}>
              <i aria-hidden className={k.cls} />
              {k.name}
            </li>
          ))}
        </ul>
        <span role="status" className="cf-v2-cal-done">
          {done && (
            <span key={done.text}>
              <CircleCheck aria-hidden size={16} strokeWidth={2} className="text-success" />
              <b>{done.word}</b> {done.text}
            </span>
          )}
        </span>
        <Button size="sm" onClick={() => start(FIRST)}>
          <Plus aria-hidden size={16} strokeWidth={2} />
          New booking
        </Button>
      </div>

      <WeekGrid
        weekStartDate={day(0)}
        events={events}
        now={NOW}
        openHour={OPEN}
        closeHour={CLOSE}
        allDayLabel="All day"
        emptyLabel="Nothing booked yet"
        roomy={width >= 1000}
        compact={compact}
        dayLabel={(d) => ({ weekday: SHORT[col(d)], day: String(d.getDate()), long: `${LONG[col(d)]} ${d.getDate()} December` })}
        blockClass={(e) => cn("cf-v2-ev", toneClass(e))}
        dotClass={toneDotClass}
        toneLabel={(t) => TONE[t]}
        openCount={(d, h) => Math.max(0, 3 - (busy.get(`${isoDate(d)}|${h}`) ?? 0))}
        isPastHour={(d, h) => isoDate(d) < TODAY || (isoDate(d) === TODAY && (h + 1) * 60 <= minutesOf(NOW))}
        bookLabel={(d, h, n) => ({ short: `${n} open`, full: `Book ${LONG[col(d)]} at ${formatClockMin(h * 60)}, ${n} open` })}
        chipText={{ heading: "Open times", label: (n) => `${n} open`, name: (h, n) => `Book ${formatClockMin(h * 60)}, ${n} open` }}
        noneLabel="Full"
        ghost={draft}
        ghostLabel="New booking"
        onCreate={(d, at0, _anchor, minutes) => {
          // The phone's list gives the hour; the grid gives minutes.
          const from = compact ? at0 * 60 : at0;
          const at = Math.min(from, CLOSE * 60 - 60);
          start({ date: isoDate(d), start: minutes && minutes < 60 ? at : from, end: Math.min(CLOSE * 60, from + Math.max(60, minutes ?? 60)), title: null });
        }}
        canMove={(e) => e.kind === "booking" && e.tone === "booked"}
        moveSnap={(_e, date, m) => (date === TODAY ? Math.max(m, 13 * 60 + 30) : m)}
        onMove={(e, date, from) => {
          touched.current = true;
          if (date < TODAY) return;
          const length = e.end.getTime() - e.start.getTime();
          const to = new Date(`${date}T00:00:00`);
          to.setMinutes(from);
          setEvents((all) => all.map((x) => (x.id === e.id ? { ...x, start: to, end: new Date(to.getTime() + length) } : x)));
          setDone({ word: "Moved", text: `${e.title} to ${dayText(date)}, ${formatClockMin(from)}` });
        }}
      />

      {shown && (
        <div ref={panel} role="group" aria-label="New booking" className="cf-v2-cal-new">
          <div className="cf-v2-cal-new-top">
            <p>New booking</p>
            <button type="button" aria-label="Close" onClick={close}>
              <X aria-hidden size={16} strokeWidth={1.75} />
            </button>
          </div>
          <p className="cf-v2-cal-when">
            {dayText(shown.date)} · {formatClockRange(shown.start, shown.end)}
          </p>
          <div role="radiogroup" aria-label="What to book" className="cf-v2-cal-what">
            {PRODUCTS.map((p) => (
              <button key={p.id} type="button" role="radio" aria-checked={p.id === product.id} onClick={() => choose(p)}>
                <span>{p.name}</span>
                <span>{taka(cost(p, shown))}</span>
              </button>
            ))}
          </div>
          <div className="cf-v2-cal-go">
            <Button size="md" variant="secondary" onClick={() => save(true)}>
              Hold
            </Button>
            <Button size="md" onClick={() => save(false)}>
              Book {taka(cost(product, shown))}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
