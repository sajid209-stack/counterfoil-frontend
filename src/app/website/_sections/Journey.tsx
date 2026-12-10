"use client";

import "../_styles/journey.css";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Title, Wrap } from "../_components/quiet";
import { useReducedMotion, useScrollProgress } from "../_components/motion";
import { CalendarFragment, PaymentsFragment } from "./Sell";
import { TicketFragment, CheckinFragment } from "./Gate";
import { SalesFragment } from "./Day";

/* v14 · The Journey: "One ticket, five stops." Spec: docs/website-v14.md §3.4.

   A pinned stage on paper. One scroll number, `--p` (0 → 1), moves a ticket
   along a perforated track; the integer station derived from it is the only
   React state, set when it changes (never per frame). The device window shows
   the active station's real fragment and crossfades with a short blur. Below
   1024px, or under reduced motion, nothing is pinned: the five stations stack. */

type Station = { id: string; name: string; route: string; body: string; Frag: () => ReactNode };

const STATIONS: Station[] = [
  { id: "book", name: "Book", route: "Calendar", body: "Courts, lanes and sessions: drag across a free span and the price follows the hour.", Frag: CalendarFragment },
  { id: "pay", name: "Pay", route: "Pay", body: "Cash with change due, card, bKash or Bangla QR, settled before the sale lands.", Frag: PaymentsFragment },
  { id: "ticket", name: "Ticket", route: "Ticket", body: "A QR ticket for every guest, printed or sent.", Frag: TicketFragment },
  { id: "gate", name: "Gate", route: "Scan", body: "Scan to let them in. A second scan is refused, with the reason.", Frag: CheckinFragment },
  { id: "close", name: "Close the day", route: "Dashboard", body: "Takings, refunds and the drawer, counted and closed.", Frag: SalesFragment },
];
const N = STATIONS.length;

/* The ticket rests on a station at p = START + SPAN · k/4 and is on the track's
   ends before and after; the station is the nearest one. */
const START = 0.1;
const SPAN = 0.8;
const pOf = (k: number) => START + (SPAN * k) / (N - 1);
const stepOf = (p: number) => Math.round(Math.min(1, Math.max(0, (p - START) / SPAN)) * (N - 1));

const NARROW = "(max-width: 1023px)";
function subscribeNarrow(cb: () => void) {
  const mq = window.matchMedia(NARROW);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const useNarrow = () =>
  useSyncExternalStore(
    subscribeNarrow,
    () => window.matchMedia(NARROW).matches,
    () => false,
  );

/** The slim window bar: the app's route name, nothing else. */
function Bar({ route }: { route: string }) {
  return (
    <div aria-hidden className="cf-j-bar">
      <span key={route} className="cf-j-route">
        {route}
      </span>
    </div>
  );
}

/** The ticket token and the ember it leaves behind. */
function Track({ active, onPick }: { active: number; onPick: (k: number) => void }) {
  return (
    <div className="cf-j-track">
      <div aria-hidden className="cf-j-rail" />
      <div aria-hidden className="cf-j-ember" />
      <ol className="cf-j-ticks">
        {STATIONS.map((s, k) => (
          <li key={s.id} className="cf-j-tick" data-state={k < active ? "past" : k === active ? "now" : "next"} style={{ ["--k" as string]: k / (N - 1) }}>
            <button type="button" tabIndex={-1} aria-hidden onClick={() => onPick(k)}>
              <i />
              <span>{s.name}</span>
            </button>
          </li>
        ))}
      </ol>
      <span aria-hidden className="cf-j-bead">
        <span />
      </span>
    </div>
  );
}

export function Journey() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const narrow = useNarrow();
  const stacked = reduce || narrow;

  const [{ active, prev }, setSt] = useState<{ active: number; prev: number | null }>({ active: 0, prev: null });
  const last = useRef(0);
  const onProgress = useCallback((p: number) => {
    const s = stepOf(p);
    if (s === last.current) return;
    last.current = s;
    setSt((st) => (st.active === s ? st : { active: s, prev: st.active }));
  }, []);
  useScrollProgress(ref, 1, onProgress);

  /* the leaving panel stays mounted just long enough to fade out */
  useEffect(() => {
    if (prev === null) return;
    const t = window.setTimeout(() => setSt((st) => (st.prev === prev ? { ...st, prev: null } : st)), 420);
    return () => window.clearTimeout(t);
  }, [prev, active]);

  /* a station's button rides the scroll to where the ticket rests on it */
  const go = (k: number) => {
    const el = ref.current;
    if (!el) return;
    if (stacked) {
      document.getElementById(`cf-j-${STATIONS[k].id}`)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      return;
    }
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + span * pOf(k) + 1, behavior: reduce ? "auto" : "smooth" });
  };

  const heading = <Title title="One ticket, five stops." tail="From the counter to the close of day, on one record." className="cf-j-title" />;

  return (
    <section ref={ref} id="journey" aria-label="One ticket, five stops" className="cf-j" data-mode={stacked ? "stack" : "pin"} data-step={active}>
      {stacked ? (
        <Wrap className="cf-j-stack">
          {heading}
          <ol className="cf-j-list">
            {STATIONS.map((s) => (
              <li key={s.id} id={`cf-j-${s.id}`} className="cf-j-st">
                <h3>{s.name}</h3>
                <p>{s.body}</p>
                <div className="cf-j-win">
                  <Bar route={s.route} />
                  <div className="cf-j-view">
                    <s.Frag />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </Wrap>
      ) : (
        <div className="cf-j-pin">
          <Wrap className="cf-j-wrap">
            <div className="cf-j-main">
              <div className="cf-j-left">
                {heading}
                <ol className="cf-j-nav" aria-label="Stations">
                  {STATIONS.map((s, k) => (
                    <li key={s.id}>
                      <button type="button" className="cf-j-btn" aria-current={k === active ? "step" : undefined} data-on={k === active || undefined} onClick={() => go(k)}>
                        <span className="cf-j-name">{s.name}</span>
                        <span className="cf-j-body">
                          <span>{s.body}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="cf-j-win" role="group" aria-label="The app at this station">
                <Bar route={STATIONS[active].route} />
                <p className="sr-only" aria-live="polite">
                  {STATIONS[active].name}: {STATIONS[active].route}
                </p>
                <div className="cf-j-view">
                  {STATIONS.map((s, k) =>
                    k === active || k === prev ? (
                      <div key={s.id} className={cn("cf-j-panel", k === active ? "cf-j-in" : "cf-j-out")}>
                        <s.Frag />
                      </div>
                    ) : null,
                  )}
                </div>
              </div>
            </div>
            <Track active={active} onPick={go} />
          </Wrap>
        </div>
      )}
    </section>
  );
}
