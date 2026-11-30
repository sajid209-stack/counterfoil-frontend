"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, Clock3, Info, Minus, Plus, Search, Store, Ticket, TriangleAlert, UserRound, Wallet, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { AffixInput, Button, Checkbox, DateField, MarketBadge, Notice, SegmentedControl, Select, controlClass, controlShellClass } from "@/components/ui";
import { useApiQuery } from "@/lib/useApi";
import { useEnumLabels } from "@/lib/labels";
import { formatClock, formatClockMin, formatClockRange, formatMoney, formatPriceShort } from "@/lib/format";
import {
  canTakeNonCash,
  checkout,
  listingsFor,
  peekConnections,
  type MarketplaceId,
  getPayNowSettings,
  freeGuides,
  peekBookings,
  listCustomerRows,
  matchOrCreateCustomer,
  placeHold,
  tillMethods,
  type Hold,
  type HoldKind,
  type Operator,
  type Order,
  type Product,
  type Resource,
  type Staff,
  type TillMethod,
} from "@/lib/api";
import {
  activeTiersOf,
  flexDurations,
  flexStartBlocked,
  freeProvidersAt,
  providerMinutes,
  resolveDraft,
  type Draft,
} from "@/lib/sale/selection";
import { itemSeats, itemSlotISO, priceSale, salePayNowLines, type SaleItem } from "@/lib/sale/saleMath";
import { payNowChoices } from "@/lib/payNow";
import { amountText, checkCustomAmount } from "@/app/(go)/pos/CheckoutParts";
import { currencySymbol } from "@/lib/region";
import { marketplaceById, split } from "@/lib/marketplaces";
import { DEMO_STAFF_ID } from "@/lib/session";
import { slotISO, toMinutes, toTime } from "@/lib/schedule";
import {
  anytimeOptions,
  openHours,
  optionsInRange,
  openSlotsFor,
  optionsInHour,
  sessionLaneId,
  type OpenOption,
  type OpenSlot,
} from "./openSlots";
import type { Ghost } from "./model";

/**
 * When a hold with a self-release date gives its places back.
 *
 * The REAL clock, deliberately, not the demo one: `holdView` resolves expiry
 * against `Date.now()`, so a date anchored to DEMO_TODAY would read as already
 * expired the moment it was placed and the hold would release itself on sight.
 * At module scope because the compiler rules out impure calls in render.
 */
const expiryIn = (days: number) => new Date(Date.now() + days * 86400000).toISOString();

/** What opened the panel: a day, maybe an hour, maybe a specific slot. */
export interface BookingRequest {
  date: string;
  hour: number | null;
  /** A slot clicked on the day grid — the lane it was on, its start and how
   *  long one of its slots runs. */
  lane?: { laneId: string; time: string; span?: number; resourceId?: string; productId?: string };
  /** A length dragged across on the grid, when it was more than one slot. */
  minutes?: number;
  /** Where the drag actually started, to the quarter hour. The grid snaps to
   *  15 minutes, which is finer than anything here is sold in — so this is
   *  what the DRAFT is drawn at, and the panel goes on offering the starts
   *  that can really be sold. `hour` stays what it always was, because that
   *  is the hour whose options are listed. */
  startMinutes?: number;
  /** Where to float from. Null opens it at the head of the page. */
  anchor: DOMRect | null;
}

type Pay = "later" | "minimum" | "custom" | "full";
type Guest = { id: string | null; name: string; phone: string | null };

/** What a panel closed by a click elsewhere hands to the next one. */
export interface Carry {
  guest: Guest | null;
  query: string;
  phone: string;
  pay: Pay;
  /** What was typed in the other-amount field. */
  custom?: string;
}

type T = (key: string, values?: Record<string, string | number>) => string;

const PANEL_W = 420;

/**
 * New booking, from an empty slot.
 *
 * Google Calendar's quick-create is the model, and the parts of it that
 * matter were copied rather than paraphrased: a block appears on the grid
 * where you clicked and follows every change made here; the panel stands
 * beside that block, not over it; the title is the thing being made, muted
 * until there is one; the when is one line you can change in place; and every
 * other question sits in a row behind an icon, so the eye runs down one edge.
 *
 * What a booking system adds is that the panel does not ask what the thing
 * IS — it already knows what can be sold at that time, so it offers exactly
 * that, priced, and nothing that cannot be sold. Then it asks only what the
 * chosen booking needs: how many for a session or a day ticket, how long for a
 * lane or a field, who for an appointment. Then who is coming and how they
 * are paying — a reservation with no name is the one nobody can chase, so
 * paying later needs a name.
 *
 * Priced by the same engine the tills use (`lib/sale`), and booked through the
 * same `checkout`, so the order, its tickets and the capacity it holds are the
 * real thing rather than a calendar-only record.
 */
export function BookingPanel({
  request,
  ...rest
}: {
  request: BookingRequest | null;
  products: Product[];
  resources: Resource[];
  staff: Staff[];
  operator: Operator | undefined;
  today: string;
  nowMin: number;
  openHour: number;
  closeHour: number;
  compact: boolean;
  carry: Carry | null;
  onDraft: (ghost: Ghost | null) => void;
  /** Closed without booking. A click elsewhere passes what was typed, so the
   *  next panel can start from it; Close and Escape pass null — a deliberate
   *  "never mind" is not something to bring back. */
  onClose: (carry: Carry | null) => void;
  onBooked: (order: Order, guestName: string | null) => void;
  /** A hold was placed from here. The page reloads and offers the way back. */
  onHeld: (hold: Hold) => void;
  t: T;
}) {
  if (!request) return null;
  // Keyed on what was clicked, so a second click on the grid starts clean
  // rather than inheriting the last slot's choices.
  const key = `${request.date}|${request.hour}|${request.lane?.laneId}|${request.lane?.time}|${request.minutes}`;
  return <Panel key={key} request={request} {...rest} />;
}

function Panel({
  request,
  products,
  resources,
  staff,
  operator,
  today,
  nowMin,
  openHour,
  closeHour,
  compact,
  carry,
  onDraft,
  onClose,
  onBooked,
  onHeld,
  t,
}: {
  request: BookingRequest;
  products: Product[];
  resources: Resource[];
  staff: Staff[];
  operator: Operator | undefined;
  today: string;
  nowMin: number;
  openHour: number;
  closeHour: number;
  compact: boolean;
  carry: Carry | null;
  onDraft: (ghost: Ghost | null) => void;
  onClose: (carry: Carry | null) => void;
  onBooked: (order: Order, guestName: string | null) => void;
  onHeld: (hold: Hold) => void;
  t: T;
}) {
  const enumL = useEnumLabels();
  /* The hold vocabulary is shared with the till — what moved was the page,
     not the mechanism — so it keeps its own namespace. */
  const th = useTranslations("holds");
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  const guestRef = useRef<HTMLInputElement>(null);

  /* ── booking, or holding ──────────────────────────────────────────────
     Two things you can do with an open slot, and they ask nearly the same
     questions: what, when, where, how many. A hold differs in what it wants
     at the end — a name to explain it rather than a guest to bill — so it is
     a mode of this panel rather than a screen of its own. Declared here,
     above the draft, because the draft drawn on the grid has to say which
     one it is. */
  const [mode, setMode] = useState<"book" | "hold">("book");
  const locale = useLocale();

  /* ── marketplaces ─────────────────────────────────────────────────────
     A connection that is connected, or connected with something to look at,
     can still take a booking or be stopped. Read once: the panel is keyed on
     the click, so it is rebuilt for every new booking. */
  const mkts = useMemo(
    () =>
      peekConnections()
        .filter((c) => c.status === "connected" || c.status === "attention")
        .map((c) => ({ id: c.marketplaceId, connectionId: c.id, bps: c.commissionBps, name: marketplaceById(c.marketplaceId).name })),
    [],
  );
  /** Book mode: which marketplace the booking came through. Null is direct. */
  const [via, setVia] = useState<MarketplaceId | null>(null);
  const [refText, setRefText] = useState("");
  const refRef = useRef<HTMLInputElement>(null);
  /** Hold mode: keep the places off everywhere, or off marketplaces only. */
  const [holdScope, setHoldScope] = useState<"all" | "marketplaces">("all");
  /** Null means every connected marketplace, the default. */
  const [holdPick, setHoldPick] = useState<MarketplaceId[] | null>(null);
  const holdMarkets = (holdPick ?? mkts.map((m) => m.id)).filter((id) => mkts.some((m) => m.id === id));
  const stopSell = mode === "hold" && holdScope === "marketplaces";
  const viaConn = mode === "book" && via ? (mkts.find((m) => m.id === via) ?? null) : null;

  const [date, setDate] = useState(request.date);
  const [hour, setHour] = useState<number | null>(request.hour);
  /* The lane and the length the grid said only hold while the panel still
     points where the grid did. Move the hour and "Outdoor Field at 14:00"
     no longer describes anything. */
  const atRequest = date === request.date && hour === request.hour;
  const reqLane = atRequest ? request.lane : undefined;
  const wantMinutes = atRequest ? request.minutes : undefined;
  /* A drag across the grid is a question about the whole span it covers —
     "anything from 2:00 to 4:15?" — not about the hour it began in. The list
     then offers what fits that span, each row at the length it fits. */
  const rangeFrom = wantMinutes && request.startMinutes != null ? request.startMinutes : null;
  const rangeTo = rangeFrom != null && wantMinutes ? rangeFrom + wantMinutes : null;

  // ── what is open ─────────────────────────────────────────────────────────
  const slots = useMemo(() => openSlotsFor(products, date, today, nowMin), [products, date, today, nowMin]);
  const hours = useMemo(
    () => openHours(products, slots, date, today, nowMin, openHour, closeHour),
    [products, slots, date, today, nowMin, openHour, closeHour],
  );
  const timed = useMemo(
    () =>
      hour == null
        ? []
        : rangeFrom != null && rangeTo != null
          ? optionsInRange(products, slots, date, rangeFrom, rangeTo, today, nowMin)
          : optionsInHour(products, slots, date, hour, today, nowMin),
    [products, slots, date, hour, today, nowMin, rangeFrom, rangeTo],
  );
  const anytime = useMemo(() => anytimeOptions(products, date, today), [products, date, today]);
  /* With no hour chosen — a click on a day in the month, or "Any time" — the
     question is "what can they do that day, and when?". One row per booking
     with its start times as chips answers it in one look; opening on the
     first hour anything was free (06:00 for the courts) answered a question
     nobody asked. */
  const dayRows = useMemo(() => {
    if (hour != null) return [];
    const rows = new Map<string, { product: Product; from: number; starts: { hour: number; option: OpenOption }[] }>();
    for (const h of hours) {
      for (const o of optionsInHour(products, slots, date, h.hour, today, nowMin)) {
        const row = rows.get(o.product.id) ?? { product: o.product, from: o.price, starts: [] };
        row.from = Math.min(row.from, o.price);
        if (!row.starts.some((x) => x.option.time === o.time)) row.starts.push({ hour: h.hour, option: o });
        rows.set(o.product.id, row);
      }
    }
    return [...rows.values()].sort((a, b) => a.product.name.localeCompare(b.product.name));
  }, [hour, hours, products, slots, date, today, nowMin]);
  const [allStarts, setAllStarts] = useState<string[]>([]);

  /* Clicked on a field: what can go ON that field leads, and everything else
     open at that hour waits behind one line. Somebody who clicked Outdoor
     Field at two o'clock meant Outdoor Field. */
  const fitsLane = (o: OpenOption) => {
    if (!reqLane) return true;
    return reqLane.resourceId
      ? o.resourceId === reqLane.resourceId || !!o.lanes?.some((x) => x.resourceId === reqLane.resourceId)
      : o.product.id === reqLane.productId;
  };
  const here = reqLane ? timed.filter(fitsLane) : timed;
  const elsewhere = reqLane && here.length > 0 ? timed.filter((o) => !fitsLane(o)) : [];
  const leading = here.length > 0 ? here : timed;
  const all = [...timed, ...anytime];

  /* A slot clicked on the day grid has already said which field, and often
     which booking. Where one option fits, it is chosen; where two bookings
     share the field (Cricket and Futsal), both are offered and neither is
     guessed. */
  const [presetKey] = useState<string | null>(() => {
    const lane = request.lane;
    if (!lane) return timed.length === 1 ? timed[0].key : null;
    const fits = timed.filter(
      (o) =>
        o.time === lane.time &&
        (lane.resourceId
          ? o.resourceId === lane.resourceId || !!o.lanes?.some((l) => l.resourceId === lane.resourceId)
          : o.product.id === lane.productId),
    );
    return fits.length === 1 ? fits[0].key : null;
  });
  const [chosenKey, setChosenKey] = useState<string | null>(presetKey);
  const chosen = all.find((o) => o.key === chosenKey) ?? null;
  /** The option list, open. It folds to the one chosen once there is one: a
   *  list of seven options stays on screen only while it is the question. */
  const [listOpen, setListOpen] = useState(presetKey == null);
  const [anytimeOpen, setAnytimeOpen] = useState(false);
  const [elsewhereOpen, setElsewhereOpen] = useState(false);

  // ── the chosen booking's own questions ───────────────────────────────────
  /** Which field or lane was picked in the panel. The one clicked on the day
   *  grid if that is how the panel opened; otherwise none, and the cheapest
   *  lane free for the whole booking is used. */
  const [laneId, setLaneId] = useState<string | null>(request.lane?.resourceId ?? null);

  /* A field's hours that follow the chosen one, free on the same field for the
     same booking — what "2 hrs" can actually take. Two hours of the outdoor
     field is two slots, and the engine books each as its own line. */
  const runOf = (o: OpenOption | null, resourceId: string | undefined): OpenSlot[] => {
    if (!o || o.kind !== "slot" || !resourceId || !o.time) return [];
    const mine = slots
      .filter((s) => s.laneId === resourceId && s.options.some((x) => x.product.id === o.product.id))
      .sort((a, b) => a.minutes - b.minutes);
    const start = mine.findIndex((s) => s.time === o.time);
    if (start < 0) return [];
    const out = [mine[start]];
    for (let i = start + 1; i < mine.length && out.length < 6; i++) {
      const prev = out[out.length - 1];
      if (mine[i].minutes !== prev.minutes + prev.span) break;
      out.push(mine[i]);
    }
    return out;
  };
  const slotSpan = (o: OpenOption) => o.product.schedule?.sessionMinutes || 60;
  /** The places this booking could go at its time. */
  const placesOf = (o: OpenOption): string[] =>
    o.lanes ? o.lanes.map((l) => l.resourceId) : o.resourceId ? [o.resourceId] : [];
  /**
   * Whether one lane can take this booking for this long.
   *
   * The list of lanes is drawn from what is free for the SHORTEST length a
   * booking sells, so "Lane 1" was on offer for three hours of bowling when a
   * game on Lane 1 started an hour in — a double booking the panel would
   * have taken. Every lane is now asked about the whole span, by the same
   * rule the till uses (`flexStartBlocked`: taken, past, or running past
   * close); a field, about its run of free hours.
   */
  const fits = (o: OpenOption, resourceId: string | undefined, m: number): boolean => {
    if (!o.time) return true;
    if (o.kind === "flexible") return flexStartBlocked(o.product, date, o.time, m, resourceId, nowMin) === null;
    if (o.kind === "slot") return !!resourceId && runOf(o, resourceId).length * slotSpan(o) >= m;
    return true;
  };
  /** Every length the booking sells here, before asking what is free. */
  const lengthsOf = (o: OpenOption | null): number[] => {
    if (!o) return [];
    if (o.kind === "flexible") return flexDurations(o.product);
    if (o.kind === "slot") {
      const longest = Math.max(0, ...placesOf(o).map((r) => runOf(o, r).length));
      return Array.from({ length: longest }, (_, i) => (i + 1) * slotSpan(o));
    }
    return [];
  };
  /** A length is on offer when somewhere can take it — any lane, for "any". */
  const lengthFits = (o: OpenOption, m: number) => {
    const places = placesOf(o);
    return places.length ? places.some((r) => fits(o, r, m)) : fits(o, undefined, m);
  };
  /** The length a drag asked for, or the longest that fits below it. */
  const lengthFor = (o: OpenOption | null): number | null => {
    const list = o ? lengthsOf(o).filter((m) => lengthFits(o, m)) : [];
    if (!list.length) return null;
    if (!wantMinutes) return list[0];
    // The room left in the span after THIS option starts: a lane that can only
    // start at 2:30 in a 2:00 – 4:15 drag has 1 hr 45 min, not 2 hr 15 min.
    const room = rangeTo != null && o?.time ? rangeTo - toMinutes(o.time) : wantMinutes;
    const fit = list.filter((m) => m <= room);
    return fit.length ? fit[fit.length - 1] : list[0];
  };
  const [length, setLength] = useState<number | null>(() => lengthFor(all.find((x) => x.key === presetKey) ?? null));
  const lengths = lengthsOf(chosen);
  const okLengths = chosen ? lengths.filter((m) => lengthFits(chosen, m)) : [];
  // A length nothing can take any more (another lane was picked) falls back.
  const len = length != null && okLengths.includes(length) ? length : (okLengths[0] ?? null);
  /* Nine lengths in quarter hours is a keypad, not a choice. Draw the whole
     and half hours — what people actually ask for — and always the one in
     force, so a dragged 2 hr 15 min is on screen as the thing chosen. */
  const lengthChips = (() => {
    if (lengths.length <= 6) return lengths;
    const round = lengths.filter((m) => m % 30 === 0).slice(0, 6);
    return len != null && !round.includes(len) ? [...round, len].sort((a, b) => a - b) : round;
  })();

  /** What the booking costs on one lane for one length — priced by the same
   *  engine that will charge it, and asked of every lane before one is
   *  chosen, so "cheapest" means cheapest for THIS booking. Ranking by the
   *  one-hour list price put Lane 1 first for a three-hour game that costs
   *  ৳400 more there than on Lane 4. */
  const priceFor = (o: OpenOption, rid: string, m: number | null): number => {
    if (!o.time) return o.price;
    const d: Draft =
      o.kind === "slot"
        ? {
            productId: o.product.id,
            date,
            qty: {},
            slots: runOf(o, rid)
              .slice(0, Math.max(1, Math.round((m ?? slotSpan(o)) / slotSpan(o))))
              .map((x) => ({ date, time: x.time, resourceId: rid })),
          }
        : { productId: o.product.id, date, qty: {}, slotTime: o.time, resourceId: rid, durationMinutes: m ?? flexDurations(o.product)[0] };
    return resolveDraft(o.product, d, "p", { resources, team: staff }).amount;
  };

  /* The lane actually used: the one picked if it can take the whole booking,
     otherwise the cheapest that can. A lane that cannot is drawn as busy,
     never silently booked. */
  const laneFree = (id: string) => !!chosen && (len == null || fits(chosen, id, len));
  const lane = chosen?.lanes
    ? (chosen.lanes.find((l) => l.resourceId === laneId && laneFree(l.resourceId)) ??
      [...chosen.lanes]
        .filter((l) => laneFree(l.resourceId))
        .sort(
          (a, b) =>
            priceFor(chosen, a.resourceId, len) - priceFor(chosen, b.resourceId, len) ||
            a.laneName.localeCompare(b.laneName, undefined, { numeric: true }),
        )[0] ??
      null)
    : null;
  const resourceIdOf = (o: OpenOption) => o.resourceId ?? lane?.resourceId;
  /** Nowhere can take the booking as asked: say so, and do not book it. */
  const noRoom = !!chosen && lengths.length > 0 && okLengths.length === 0;

  /* One of the first ticket is the commonest sale, and a panel that opens on
     zero makes every booking two clicks longer than it needs to be. */
  const [qty, setQty] = useState<Record<string, number>>(() => {
    const o = all.find((x) => x.key === presetKey);
    const first = o ? activeTiersOf(o.product)[0] : undefined;
    return first ? { [first.id]: 1 } : {};
  });
  const [party, setParty] = useState<number | null>(null);
  const [providerId, setProviderId] = useState<string>("");

  const choose = (o: OpenOption) => {
    setChosenKey(o.key);
    setListOpen(false);
    const first = activeTiersOf(o.product)[0];
    setQty(first ? { [first.id]: 1 } : {});
    setParty(null);
    setProviderId("");
    setLaneId(null);
    setLength(lengthFor(o));
  };

  const draft: Draft | null = (() => {
    if (!chosen) return null;
    const base: Draft = { productId: chosen.product.id, date, qty };
    switch (chosen.kind) {
      case "slot": {
        const where = resourceIdOf(chosen)!;
        const run = runOf(chosen, where);
        const n = Math.max(1, Math.round((len ?? slotSpan(chosen)) / slotSpan(chosen)));
        const times = run.length ? run.slice(0, n).map((s) => s.time) : [chosen.time!];
        return { ...base, slots: times.map((time) => ({ date, time, resourceId: where })) };
      }
      case "session":
        return { ...base, slotTime: chosen.time, guideId: freeGuides(chosen.product, date, chosen.time!)[0] };
      case "flexible":
        return {
          ...base,
          slotTime: chosen.time,
          resourceId: resourceIdOf(chosen),
          durationMinutes: len ?? flexDurations(chosen.product)[0],
        };
      case "provider":
        return { ...base, slotTime: chosen.time, providerId: providerId || undefined };
      default:
        return { ...base, validityId: chosen.product.validityOptions?.[0]?.id };
    }
  })();

  const resolved = chosen && draft ? resolveDraft(chosen.product, draft, "cal", { resources, team: staff }) : null;

  /** Why a lane cannot take the booking: when it is next taken, or that the
   *  booking would run past closing. "Busy" alone left the desk to guess. */
  const whyBusy = (rid: string): string => {
    if (!chosen?.time || len == null) return t("book.busy");
    const start = toMinutes(chosen.time);
    if (chosen.kind === "flexible" && flexStartBlocked(chosen.product, date, chosen.time, len, rid, nowMin) === "closes") {
      return t("book.pastClose");
    }
    const buffer = chosen.product.bufferMinutes ?? 0;
    const next = peekBookings()
      .filter((b) => b.status === "confirmed" && b.resourceId === rid && b.slotStart.slice(0, 10) === date)
      .map((b) => toMinutes(b.slotStart.slice(11, 16)))
      .filter((m) => m + buffer > start && m < start + len + buffer)
      .sort((a, b) => a - b)[0];
    return next != null ? t("book.busyFrom", { time: formatClockMin(Math.max(start, next)) }) : t("book.busy");
  };

  /* A field or a lane is priced per booking, so its size is a head count
     rather than a ticket count — the till's "Group of 2". Bounded by the
     booking's own policy. */
  const partyMin = chosen?.product.policies?.partyMin ?? 1;
  const partyMax = chosen?.product.policies?.partyMax ?? 30;
  const items: SaleItem[] =
    !chosen || (chosen.kind !== "slot" && chosen.kind !== "flexible")
      ? (resolved?.items ?? [])
      : (resolved?.items ?? []).map((i) => ({ ...i, partySize: party ?? partyMin }));

  const totals = priceSale(items, { products, operator });
  /* What may be paid now is the booking's own rule (Settings, Payment
     choices), read by the same `payNowChoices` the tills use: Full always,
     Minimum and an any-amount field where the rule offers them. */
  const payNowQ = useApiQuery(() => getPayNowSettings(), []);
  const choices = payNowChoices(salePayNowLines(items, products, payNowQ.data, totals.total));

  // ── the block on the grid ────────────────────────────────────────────────
  /* What the grid draws for this booking, recomputed from the same choices
     that price it — so the block and the total can never disagree about which
     lane, or for how long. */
  const rawGhost: Ghost | null = (() => {
    if (chosen) {
      if (chosen.kind === "anytime" || !chosen.time) {
        return { date, start: 0, end: 0, allDay: true, title: chosen.product.name };
      }
      const start = toMinutes(chosen.time);
      const first = items[0];
      switch (chosen.kind) {
        case "slot":
        case "flexible": {
          const where = first?.resourceId ?? resourceIdOf(chosen);
          const end = start + (len ?? (chosen.kind === "slot" ? slotSpan(chosen) : flexDurations(chosen.product)[0]));
          return {
            date,
            start,
            end,
            laneId: where,
            title: chosen.product.name,
            sub: first?.resourceLabel ?? (where ? (lane?.laneName ?? chosen.laneName ?? null) : null),
          };
        }
        case "session":
          return {
            date,
            start,
            end: start + (chosen.product.schedule?.sessionMinutes || chosen.product.schedule?.slotMinutes || 60),
            laneId: sessionLaneId(chosen.product.id),
            title: chosen.product.name,
          };
        default:
          return {
            date,
            start,
            end: start + providerMinutes(chosen.product),
            laneId: first?.resourceId ?? (providerId || undefined),
            title: chosen.product.name,
            sub: first?.providerLabel ?? null,
          };
      }
    }
    if (hour == null) return null;
    const start = reqLane ? toMinutes(reqLane.time) : hour * 60;
    return {
      date,
      start,
      end: start + (wantMinutes ?? reqLane?.span ?? 60),
      laneId: reqLane?.laneId,
      title: null,
    };
  })();
  /* Marked as a hold before it leaves the panel, so the block on the grid is
     hatched the moment the mode changes rather than at the moment it lands. */
  const ghost: Ghost | null =
    rawGhost && mode === "hold"
      ? stopSell
        ? { ...rawGhost, hold: true, offMarket: holdMarkets, sub: rawGhost.title, title: rawGhost.title ? t("offMarketplaces") : null }
        : { ...rawGhost, hold: true }
      : rawGhost && viaConn
        ? { ...rawGhost, market: viaConn.id }
        : rawGhost;
  const ghostKey = ghost ? JSON.stringify(ghost) : "";

  /* A booking of this product with no lane is using one — the availability
     engine does not count it, so the lanes offered may be one too many. The
     panel cannot fix the engine; it can stop the desk from trusting a count
     that is wrong. */
  const unassigned = (() => {
    if (!chosen?.time || (chosen.kind !== "slot" && chosen.kind !== "flexible") || !ghost || ghost.allDay) return [];
    return peekBookings().filter((b) => {
      if (b.status !== "confirmed" || b.productId !== chosen.product.id || b.resourceId || b.slotStart.slice(0, 10) !== date) return false;
      const m = toMinutes(b.slotStart.slice(11, 16));
      const end = b.slotEnd ? toMinutes(b.slotEnd.slice(11, 16)) : m + 60;
      return m < ghost.end && end > ghost.start;
    });
  })();

  useEffect(() => {
    onDraft(ghost);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed on the value, not the object
  }, [ghostKey]);

  // ── who, and how they pay ────────────────────────────────────────────────
  const [guest, setGuest] = useState<Guest | null>(carry?.guest ?? null);
  const [query, setQuery] = useState(carry?.query ?? "");
  const [phone, setPhone] = useState(carry?.phone ?? "");
  const [payPick, setPay] = useState<Pay>(carry?.pay ?? "full");
  const [customText, setCustomText] = useState(carry?.custom ?? "");
  const payOptions: Pay[] = ["full", ...(choices.minimum != null ? (["minimum"] as const) : []), ...(choices.customMin != null ? (["custom"] as const) : []), "later"];
  // A choice carried over to a booking that does not offer it is paid in full.
  // A marketplace booking is paid to the marketplace in full: nothing to collect.
  const pay: Pay = viaConn ? "full" : payOptions.includes(payPick) ? payPick : "full";
  const customCheck = checkCustomAmount(customText, choices.customMin ?? totals.total, totals.total);
  const tpay = useTranslations("pos");
  const methods = useMemo<TillMethod[]>(() => tillMethods(canTakeNonCash()), []);
  const [method, setMethod] = useState<TillMethod>(methods[0] ?? "cash");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Book was pressed with something missing: say what, where it is. */
  const [tried, setTried] = useState(false);

  const [heldFor, setHeldFor] = useState("");
  const [holdQty, setHoldQty] = useState(1);
  /** Everything left on the session, rather than a number of places. */
  const [holdAll, setHoldAll] = useState(false);
  /** Days until it releases itself. Empty holds until someone releases it. */
  const [holdDays, setHoldDays] = useState("");
  const heldForRef = useRef<HTMLInputElement>(null);

  /* A hold's kind is DERIVED from what was chosen, never asked. An operator
     who has clicked 18:00 on Lane 3 has already said it is a resource hold;
     making them pick "Resource" from a list of four is asking a question the
     click answered. */
  const holdResourceId = ghost?.laneId && !ghost.laneId.startsWith("session:") ? ghost.laneId : null;
  const holdKind: HoldKind = holdResourceId ? "resource" : holdAll ? "session" : "capacity";
  /** Places a session has left — the ceiling on a capacity hold. */
  const holdMax = chosen?.remaining ?? chosen?.capacity ?? 99;
  const holdQtyNow = Math.min(Math.max(1, holdQty), Math.max(1, holdMax));

  const guestName = guest?.name ?? query.trim();
  const payNow = pay === "later" ? 0 : pay === "minimum" ? (choices.minimum ?? totals.total) : pay === "custom" ? (customCheck.amount ?? totals.total) : totals.total;
  const customPending = pay === "custom" && customCheck.amount == null;
  const customRange = { min: formatMoney(choices.customMin ?? totals.total, operator?.currency), max: formatMoney(totals.total, operator?.currency) };

  const missing: "what" | "tickets" | "more" | "room" | "name" | "ref" | null = !chosen
    ? "what"
    : noRoom || (chosen.lanes && !lane)
      ? "room"
      : resolved?.missing === "tickets"
      ? "tickets"
      : resolved?.missing
        ? "more"
        : viaConn && !refText.trim()
          ? "ref"
          : viaConn && !guestName
            ? "name"
            : pay === "later" && !guestName
              ? "name"
              : null;
  const needRef = tried && !!viaConn && !refText.trim();

  /* What the marketplace keeps and what reaches the operator, in money. */
  const viaSplit = viaConn ? split(totals.total, viaConn.bps) : null;
  const viaListing = viaConn && chosen ? (listingsFor(viaConn.connectionId).find((l) => l.productId === chosen.product.id) ?? null) : null;
  const names = (ids: MarketplaceId[]) => new Intl.ListFormat(locale, { type: "conjunction" }).format(ids.map((id) => marketplaceById(id).name));

  const carryNow = (): Carry | null =>
    guest || query.trim() || phone.trim() || pay !== "full" ? { guest, query, phone, pay, custom: customText } : null;

  const book = async () => {
    if (busy) return;
    /* The button is never disabled. A greyed button that will not say why is
       the commonest dead end in a form; this one says what is missing, next
       to the thing that is missing, and puts the cursor there. */
    if (missing || !chosen) {
      setTried(true);
      if (missing === "name") guestRef.current?.focus();
      else if (missing === "ref") refRef.current?.focus();
      else if (missing === "what") {
        setListOpen(true);
        requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>('[role="radio"]')?.focus());
      } else detailsRef.current?.querySelector<HTMLElement>("button:not(:disabled), select")?.focus();
      return;
    }
    if (customPending) {
      setTried(true);
      return;
    }
    setBusy(true);
    setError(null);
    let customerId = guest?.id ?? null;
    let name: string | null = guest?.name ?? null;
    if (!guest && guestName) {
      const made = await matchOrCreateCustomer({ name: guestName, phone: phone.trim() || null });
      if (made.ok) {
        customerId = made.data.id;
        name = made.data.name;
      } else {
        name = guestName;
      }
    }
    const res = await checkout({
      channel: viaConn ? "online" : "counter",
      locationId: chosen.product.locationIds[0] ?? "loc_fort",
      counterId: null,
      staffId: DEMO_STAFF_ID,
      customerName: name,
      customerId,
      lines: totals.lines,
      orderDiscount: totals.orderDiscount,
      bookings: items
        .filter((e) => e.slotDate)
        .map((e) => ({
          productId: e.productId,
          resourceId: e.resourceId ?? null,
          slotStart: itemSlotISO(e)!,
          slotEnd: e.slotEnd,
          partySize: itemSeats(e, products),
        })),
      taxPct: operator?.taxRatePct ?? 0,
      method: viaConn ? "voucher" : method,
      amountTendered: payNow,
      payNow,
      ...(viaConn && viaSplit
        ? {
            paymentReference: refText.trim(),
            source: {
              marketplaceId: viaConn.id,
              marketplaceName: viaConn.name,
              reference: refText.trim(),
              commissionBps: viaConn.bps,
              commissionAmount: viaSplit.commission,
            },
          }
        : {}),
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error.message);
      return;
    }
    onBooked(res.data.order, name);
  };

  /* Holding, as the other thing you can do with an open slot. It goes through
     the same `placeHold` the register used to, so a hold placed here is the
     same record the till and the availability engine already read. */
  const hold = async () => {
    if (busy) return;
    if (!chosen) {
      setTried(true);
      setListOpen(true);
      requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>('[role="radio"]')?.focus());
      return;
    }
    if (!heldFor.trim()) {
      setTried(true);
      heldForRef.current?.focus();
      return;
    }
    if (stopSell && holdMarkets.length === 0) {
      setTried(true);
      return;
    }
    setBusy(true);
    setError(null);
    const allDay = !ghost || ghost.allDay;
    const days = parseInt(holdDays, 10);
    const res = await placeHold({
      productId: chosen.product.id,
      productName: chosen.product.name,
      locationId: chosen.product.locationIds[0] ?? null,
      kind: holdKind,
      date,
      slotStart: allDay ? null : slotISO(date, toTime(ghost!.start)),
      slotEnd: allDay ? null : slotISO(date, toTime(ghost!.end)),
      quantity: holdKind === "capacity" ? holdQtyNow : 1,
      resourceId: holdResourceId,
      resourceName: holdResourceId ? (resources.find((r) => r.id === holdResourceId)?.name ?? null) : null,
      heldFor: heldFor.trim(),
      placedBy: staff.find((x) => x.id === DEMO_STAFF_ID)?.name ?? "Counter",
      expiresAt: Number.isFinite(days) && days > 0 ? expiryIn(days) : null,
      scope: stopSell ? "marketplaces" : "all",
      marketplaceIds: stopSell ? holdMarkets : null,
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error.message);
      return;
    }
    onHeld(res.data);
  };

  const submit = () => void (mode === "hold" ? hold() : book());

  // ── placement ────────────────────────────────────────────────────────────
  /* Beside the draft, the way Google's quick-create stands beside the block it
     is making: to the right if there is room, otherwise to the left, never
     over it, and clamped inside the window. A phone gets a sheet from the
     bottom edge, the shape a thumb can reach. */
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  /* Re-placed whenever the panel changes size — a guest search that grows it
     by 150px must not push its own footer below the window. */
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    const el = panel.current;
    if (!el || compact) return;
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [compact]);
  useLayoutEffect(() => {
    if (compact) return;
    const el = panel.current;
    const h = el?.offsetHeight ?? 560;
    const vh = window.innerHeight;
    /* Placed once, then left alone. Choosing a booking folds the list and the
       panel shrinks by 200px; re-centring it on every change of height made
       it jump down the screen under the pointer that had just clicked. It
       moves only when it would otherwise run off the bottom. */
    setPos((cur) => {
      if (cur) {
        const top = cur.top + h > vh - 16 ? Math.max(16, vh - h - 16) : cur.top;
        return top === cur.top ? cur : { left: cur.left, top };
      }
      const a = request.anchor;
      const vw = window.innerWidth;
      let left: number;
      let top: number;
      if (a) {
        left = a.right + 12 + PANEL_W <= vw - 16 ? a.right + 12 : a.left - 12 - PANEL_W;
        top = a.top - 24;
      } else {
        left = vw - PANEL_W - 32;
        top = 96;
      }
      left = Math.min(Math.max(16, left), vw - PANEL_W - 16);
      top = Math.min(Math.max(16, top), Math.max(16, vh - h - 16));
      return { left, top };
    });
  }, [request.anchor, compact, height]);

  /* Focus goes to the next decision. With the booking already chosen by the
     click, that is the guest's name — Google puts the cursor in the title for
     the same reason. Otherwise it is the first thing that can be booked. A
     phone gets the heading instead: focusing a field there throws a keyboard
     over the sheet before anyone has read it. */
  const placed = compact || pos != null;
  useEffect(() => {
    if (!placed) return;
    if (!compact && chosen && !guest) guestRef.current?.focus({ preventScroll: true });
    else if (!compact && !chosen) listRef.current?.querySelector<HTMLElement>('[role="radio"]')?.focus({ preventScroll: true });
    else heading.current?.focus({ preventScroll: true });
    // Once, when the panel first lands.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placed]);

  /* Escape and Close are "never mind". A click elsewhere is usually "not
     that one, this one" — so what was typed goes with it to the next panel. */
  const latestCarry = useRef<() => Carry | null>(() => null);
  useEffect(() => {
    latestCarry.current = carryNow;
  });
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // A date picker open inside the panel takes its own Escape.
      const inner = (e.target as HTMLElement | null)?.closest?.('[role="dialog"]');
      if (inner && inner !== panel.current) return;
      onClose(null);
    };
    const down = (e: PointerEvent) => {
      const el = panel.current;
      if (!el || el.contains(e.target as Node)) return;
      // A date picker renders its own floating panel; clicks inside it are ours.
      if ((e.target as HTMLElement).closest?.("[data-date-picker]")) return;
      onClose(latestCarry.current());
    };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", down);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", down);
    };
  }, [onClose]);

  const cur = operator?.currency;
  const modKey = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";
  const whenText = ghost && !ghost.allDay ? formatClockRange(ghost.start, ghost.end) : null;
  const where = ghost?.sub ?? null;
  /* "1.5 hrs" rather than "1 hr 30 min": five lengths in the short form fit
     one row of the panel, in the long form they wrapped to two. Quarter
     hours keep the long form — "2.25 hrs" is arithmetic, not a length. */
  const lengthText = (m: number) =>
    m % 30 === 0 && m >= 60
      ? t("book.hours", { count: m / 60 })
      : m > 60
        ? t("book.hoursMinutes", { h: Math.floor(m / 60), m: m % 60 })
        : t("book.minutes", { count: m });
  /** A field over a dragged span is priced for the hours it runs, on the
   *  cheapest field that can take them — "2 hrs" beside a one-hour price
   *  quoted half the booking. Lanes already carry their span's price. */
  const listPrice = (o: OpenOption): number | undefined => {
    if (rangeTo == null || o.kind !== "slot") return undefined;
    const m = lengthFor(o);
    if (!m) return undefined;
    const places = placesOf(o).filter((r) => fits(o, r, m));
    return places.length ? Math.min(...places.map((r) => priceFor(o, r, m))) : undefined;
  };
  /** The shortest a booking runs for its from-price. */
  const durationOf = (o: OpenOption): number | null => {
    // Over a dragged span, a lane or a field is offered for as much of it as
    // it can take — the row says that length, not the shortest it sells.
    if (rangeTo != null && (o.kind === "slot" || o.kind === "flexible")) return lengthFor(o) ?? o.minutes ?? null;
    if (o.minutes) return o.minutes;
    if (o.kind === "slot") return slotSpan(o);
    if (o.kind === "flexible") return flexDurations(o.product)[0] ?? null;
    if (o.kind === "session") return o.product.schedule?.sessionMinutes || o.product.schedule?.slotMinutes || null;
    if (o.kind === "provider") return providerMinutes(o.product);
    return null;
  };

  return (
    <>
      {/* A sheet over a phone needs the page behind it to recede; a floating
          panel on a desktop does not, because the grid it came from is the
          context it is being read against. */}
      {compact && <div aria-hidden onClick={() => onClose(carryNow())} className="go-sheet-scrim fixed inset-0 z-40 bg-inverse/30" />}
      <div
        ref={panel}
        role="dialog"
        aria-labelledby={titleId}
        onKeyDown={(e) => {
          // Ctrl/⌘+Enter books from anywhere in the panel, as it saves in Google's.
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            submit();
          }
        }}
        className={cn(
          "fixed z-50 flex flex-col border border-line bg-sheet",
          // A bottom sheet is level 3, the popover beside the grid level 2.
          compact ? "go-sheet-panel inset-x-0 bottom-0 max-h-[90dvh] rounded-t-sheet shadow-lg" : "max-h-[calc(100dvh-32px)] rounded-sheet shadow-float",
        )}
        style={compact ? undefined : { width: PANEL_W, left: pos?.left ?? -9999, top: pos?.top ?? 0 }}
      >
        {compact && <span aria-hidden className="mx-auto mt-tight h-1 w-10 shrink-0 rounded-full bg-strong" />}

        {/* ── the title is the booking ────────────────────────────────── */}
        <div className="flex items-start gap-tight px-card pt-section">
          <div className="min-w-0 flex-1 min-[480px]:pl-8">
            <p className="text-xs font-medium text-muted">{mode === "hold" ? th("eyebrow") : t("book.title")}</p>
            <h2
              id={titleId}
              ref={heading}
              tabIndex={-1}
              className={cn(
                "mt-0.5 break-words text-xl font-semibold leading-tight tracking-title outline-none",
                !chosen && "text-muted",
              )}
            >
              {chosen ? chosen.product.name : mode === "hold" ? th("chooseWhat") : t("book.chooseWhat")}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onClose(null)}
            aria-label={t("book.close")}
            className="-mr-tight -mt-inline flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors duration-quick hover:bg-muted-wash hover:text-fg md:h-9 md:w-9"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>
        {/* ── book it, or hold it ────────────────────────────────────────
            The same slot answers two questions: sell it, or take it off sale
            for somebody. Holding used to be a page of its own, which meant
            leaving the day you were looking at to describe it again from a
            form. */}
        <div className="px-card pt-comfortable">
          <SegmentedControl
            aria-label={t("book.modeLabel")}
            size="sm"
            fullWidth
            value={mode}
            onChange={(m) => { setMode(m as "book" | "hold"); setTried(false); setError(null); }}
            options={[
              { value: "book", label: t("book.modeBook") },
              { value: "hold", label: t("book.modeHold") },
            ]}
          />
        </div>
        <div className="px-card pt-comfortable">
        {/* ── when: outside the scroll, so it stays in view and its date
            picker is never clipped by the body ─────────────────────────── */}
          <Row icon={<Clock3 size={18} strokeWidth={1.5} />}>
            <div className="-ml-tight flex flex-wrap items-center gap-x-0.5 gap-y-inline">
              <DateField
                value={date}
                onChange={(iso) => {
                  setDate(iso);
                  setChosenKey(null);
                  setListOpen(true);
                }}
                today={today}
                min={today}
                shape="inline"
                labels={{ previousMonth: t("book.prevMonth"), nextMonth: t("book.nextMonth"), today: t("book.today"), open: t("book.pickDate") }}
              />
              <label className="sr-only" htmlFor={`${titleId}-hour`}>
                {t("book.time")}
              </label>
              {/* The chosen hour's option reads as the booking's real span —
                  "16:15 – 17:15" for a show that starts at a quarter past —
                  so the control and the block on the grid say one thing. */}
              <Select
                bare
                id={`${titleId}-hour`}
                size="sm"
                value={hour === null ? "" : String(hour)}
                onChange={(v) => {
                  setHour(v === "" ? null : Number(v));
                  setChosenKey(null);
                  setListOpen(true);
                }}
                triggerClassName="rounded-control px-tight text-base font-medium tabular-nums text-fg hover:bg-muted-wash"
                options={[
                  { value: "", label: t("book.anyTime") },
                  ...hours.map((h) => ({
                    value: String(h.hour),
                    label: h.hour === hour && whenText ? whenText : formatClockMin(h.hour * 60),
                  })),
                ]}
              />
            </div>
            {(where || (chosen && len != null) || ghost?.allDay) && (
              <p className="mt-0.5 text-xs text-muted">
                {[ghost?.allDay ? t("book.allDayShort") : null, chosen && len != null ? lengthText(len) : null, where]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
          </Row>

        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-section overflow-y-auto px-card pb-section pt-section">
          {/* ── what ───────────────────────────────────────────────────
              In both modes: you cannot hold a slot without saying what is
              being held on it. What a sale asks and a hold does not — how
              many of each ticket, which guest, which therapist — is gated
              inside. */}
          <Row icon={<Ticket size={18} strokeWidth={1.5} />}>
            <section aria-labelledby={`${titleId}-what`}>
              {chosen && !listOpen ? (
                <div className="flex items-start gap-tight">
                  <div className="min-w-0 flex-1">
                    <h3 id={`${titleId}-what`} className="sr-only">{t("book.whatLabel")}</h3>
                    <OptionRow
                      option={chosen}
                      on
                      onChoose={() => setListOpen(true)}
                      cur={cur}
                      t={t}
                      atLane={reqLane?.resourceId}
                      lanePick={lane}
                      /* A lane for three hours is not the one-hour price the
                         list quoted; once chosen, the row says what THIS
                         booking costs before tax. Tickets stay per head. */
                      priceNow={(chosen.kind === "slot" || chosen.kind === "flexible") && resolved?.amount ? resolved.amount : undefined}
                      durationOf={() => (chosen.kind === "slot" || chosen.kind === "flexible" ? len : durationOf(chosen))}
                      lengthLabel={lengthText}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setListOpen(true)}
                    className="h-11 shrink-0 rounded-control px-tight text-sm font-medium text-brand-foreground transition-colors duration-quick hover:bg-muted-wash md:h-9"
                  >
                    {t("book.change")}
                  </button>
                </div>
              ) : (
                <div ref={listRef}>
                  <h3 id={`${titleId}-what`} className="mb-tight text-xs font-medium text-muted">
                    {hour == null
                      ? dayRows.length > 0
                        ? t("book.whatDay")
                        : t("book.allDay")
                      : reqLane?.resourceId && here.length > 0
                        ? t("book.whatOn", { lane: laneNameOf(reqLane.resourceId, here) ?? "" })
                        : rangeFrom != null && rangeTo != null
                          ? t("book.whatBetween", { count: timed.length, from: formatClockMin(rangeFrom), to: formatClockMin(rangeTo) })
                          : t("book.whatAt", { count: timed.length, time: formatClockMin(hour * 60) })}
                  </h3>
                  {tried && missing === "what" && <Hint>{t("book.needWhat")}</Hint>}

                  {hour != null && timed.length === 0 && (
                    /* Nothing at the hour asked for is not a dead end: offer the
                       nearest hours that do have something, the way a good
                       booking page offers the next available time rather than
                       a refusal. */
                    <div className="rounded-control border border-dashed border-line px-comfortable py-comfortable">
                      <p className="text-sm text-fg">
                        {rangeFrom != null && rangeTo != null
                          ? t("book.nothingBetween", { from: formatClockMin(rangeFrom), to: formatClockMin(rangeTo) })
                          : t("book.nothingAt", { time: formatClockMin(hour * 60) })}
                      </p>
                      {nearest(hours, hour).length > 0 && (
                        <div className="mt-tight flex flex-wrap gap-tight">
                          {nearest(hours, hour).map((h) => (
                            <button
                              key={h.hour}
                              type="button"
                              onClick={() => setHour(h.hour)}
                              className="flex h-11 items-center rounded-control border border-line px-comfortable text-sm font-medium tabular-nums transition-colors duration-quick hover:border-ember hover:text-brand-foreground md:h-9"
                            >
                              {formatClockMin(h.hour * 60, { short: true })}
                              <span className="ml-inline font-normal text-muted">· {t("book.openCount", { count: h.count })}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {hour == null && dayRows.length > 0 && (
                    <ul aria-label={t("book.whatLabel")} className="flex flex-col gap-inline">
                      {dayRows.map((r) => {
                        const open = allStarts.includes(r.product.id);
                        const shown = open ? r.starts : r.starts.slice(0, 4);
                        return (
                          <li key={r.product.id} className="rounded-control border border-line px-comfortable py-tight">
                            <div className="flex items-baseline gap-comfortable">
                              <span className="min-w-0 flex-1 break-words text-sm font-medium leading-snug">{r.product.name}</span>
                              <span className="shrink-0 text-sm font-medium tabular-nums">
                                {t("book.fromPrice", { amount: formatPriceShort(r.from, cur) })}
                              </span>
                            </div>
                            <div className="mt-tight flex flex-wrap gap-inline">
                              {shown.map((st) => (
                                <button
                                  key={st.option.key}
                                  type="button"
                                  aria-label={t("book.startAt", { what: r.product.name, time: formatClock(st.option.time) })}
                                  onClick={() => {
                                    setHour(st.hour);
                                    choose(st.option);
                                  }}
                                  className="flex h-11 items-center rounded-control border border-line px-tight text-xs font-medium tabular-nums transition-colors duration-quick hover:border-ember hover:bg-ember-wash hover:text-brand-foreground md:h-9"
                                >
                                  {formatClock(st.option.time, { short: true })}
                                </button>
                              ))}
                              {r.starts.length > 4 && !open && (
                                <button
                                  type="button"
                                  onClick={() => setAllStarts((x) => [...x, r.product.id])}
                                  className="flex h-11 items-center rounded-control px-tight text-xs font-medium text-muted transition-colors duration-quick hover:bg-muted-wash hover:text-fg md:h-9"
                                >
                                  {t("book.moreTimes", { count: r.starts.length - 4 })}
                                </button>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {leading.length > 0 && (
                    <OptionList options={leading} chosenKey={chosenKey} onChoose={choose} cur={cur} t={t} atLane={reqLane?.resourceId} durationOf={durationOf} priceOf={listPrice} lengthLabel={lengthText} />
                  )}
                  {elsewhere.length > 0 &&
                    (elsewhereOpen || elsewhere.some((o) => o.key === chosenKey) ? (
                      <div className="mt-section">
                        <h4 className="mb-tight text-xs font-medium text-muted">
                          {t("book.elsewhere", { time: formatClockMin((hour ?? 0) * 60) })}
                        </h4>
                        <OptionList options={elsewhere} chosenKey={chosenKey} onChoose={choose} cur={cur} t={t} durationOf={durationOf} priceOf={listPrice} lengthLabel={lengthText} />
                      </div>
                    ) : (
                      <MoreLine onClick={() => setElsewhereOpen(true)}>
                        {t("book.alsoElsewhere", { count: elsewhere.length, time: formatClockMin((hour ?? 0) * 60) })}
                      </MoreLine>
                    ))}

                  {/* Day tickets and passes are real answers, but they are not
                      what a click on 20:00 asked about — so where the hour has
                      its own answers they wait behind one line rather than
                      doubling the list. With nothing at the hour, or no hour
                      at all, they lead. */}
                  {anytime.length > 0 &&
                    (timed.length > 0 && !anytimeOpen && !anytime.some((o) => o.key === chosenKey) ? (
                      <MoreLine onClick={() => setAnytimeOpen(true)}>{t("book.alsoAllDay", { count: anytime.length })}</MoreLine>
                    ) : (
                      <div className={cn(timed.length > 0 || hour != null ? "mt-section" : "")}>
                        <h4 className="mb-tight text-xs font-medium text-muted">{t("book.allDay")}</h4>
                        <OptionList options={anytime} chosenKey={chosenKey} onChoose={choose} cur={cur} t={t} />
                      </div>
                    ))}
                </div>
              )}

              {/* The chosen booking's own questions, under it. */}
              {chosen && (
                <div ref={detailsRef} aria-label={t("book.details")} role="group" className="mt-comfortable flex flex-col gap-comfortable">
                  {chosen.lanes && (
                    <ChipGroup label={t("book.where")}>
                      {chosen.lanes.map((l) => {
                        const free = laneFree(l.resourceId);
                        /* What THIS booking costs on each lane — for three
                           hours, not the one-hour rate the list quoted — and
                           only where the lanes differ: four lanes at one price
                           say the price four times. */
                        const totals = chosen.lanes!.filter((x) => laneFree(x.resourceId)).map((x) => priceFor(chosen, x.resourceId, len));
                        const priced = new Set(totals).size > 1;
                        return (
                          <Chip
                            key={l.resourceId}
                            on={lane?.resourceId === l.resourceId}
                            disabled={!free}
                            onClick={() => setLaneId(l.resourceId)}
                            sub={!free ? whyBusy(l.resourceId) : priced ? formatPriceShort(priceFor(chosen, l.resourceId, len), cur) : undefined}
                          >
                            {l.laneName}
                          </Chip>
                        );
                      })}
                    </ChipGroup>
                  )}

                  {lengths.length > 1 && (
                    <ChipGroup label={t("book.howLong")}>
                      {lengthChips.map((m) => (
                        <Chip key={m} on={len === m} disabled={!okLengths.includes(m)} onClick={() => setLength(m)}>
                          {lengthText(m)}
                        </Chip>
                      ))}
                    </ChipGroup>
                  )}
                  {unassigned.length > 0 && (
                    <Hint tone="warning">
                      {t("book.unassignedNote", {
                        count: unassigned.length,
                        what: chosen.product.name,
                        noun: (resources.find((r) => placesOf(chosen).includes(r.id))?.nounSingular ?? t("book.lane")).toLowerCase(),
                        time: formatClock(unassigned[0].slotStart.slice(11, 16)),
                      })}
                    </Hint>
                  )}
                  {(missing === "room" || (chosen.kind === "flexible" && resolved?.missing === "resource")) && (
                    <Hint tone="warning">{t("book.noLaneForLength")}</Hint>
                  )}

                  {mode === "book" && (chosen.kind === "slot" || chosen.kind === "flexible") && (
                    <Stepper
                      label={t("book.guests")}
                      value={party ?? partyMin}
                      min={partyMin}
                      max={partyMax}
                      onChange={setParty}
                      t={t}
                    />
                  )}

                  {mode === "book" && chosen.kind === "provider" && (
                    <label className="block">
                      <span className="mb-tight block text-xs font-medium text-muted">{t("book.with")}</span>
                      <Select
                        value={providerId}
                        onChange={setProviderId}
                        aria-label={t("book.with")}
                        triggerClassName="text-sm md:h-9"
                        options={[
                          { value: "", label: t("book.firstAvailable") },
                          ...freeProvidersAt(chosen.product, date, chosen.time!).map((id) => ({
                            value: id,
                            label: staff.find((s) => s.id === id)?.name ?? id,
                          })),
                        ]}
                      />
                    </label>
                  )}

                  {mode === "book" && (chosen.kind === "session" || chosen.kind === "provider" || chosen.kind === "anytime") && (
                    <div className="flex flex-col gap-tight">
                      {activeTiersOf(chosen.product).map((tier) => (
                        <Stepper
                          key={tier.id}
                          label={tier.name}
                          hint={formatMoney(tier.price, cur)}
                          value={qty[tier.id] ?? 0}
                          min={0}
                          max={chosen.remaining ?? 50}
                          onChange={(n) => setQty((q) => ({ ...q, [tier.id]: n }))}
                          t={t}
                        />
                      ))}
                    </div>
                  )}
                  {mode === "book" && tried && (missing === "tickets" || missing === "more") && (
                    <Hint>{t(missing === "tickets" ? "book.needHowMany" : "book.needMore")}</Hint>
                  )}
                </div>
              )}
            </section>
          </Row>

          {/* ── who ─────────────────────────────────────────────────────
              A sale asks for a guest to bill. A hold asks for the reason it
              exists: in six weeks the name is the only thing that tells a
              block apart from a bug, which is why the API will not take a
              hold without one. */}
          {mode === "book" && mkts.length > 0 && (
            <Row icon={<Store size={18} strokeWidth={1.5} />}>
              <div className="flex flex-col gap-tight">
                <span id={`${titleId}-through`} className="text-xs font-medium text-muted">{t("book.through")}</span>
                <div role="radiogroup" aria-labelledby={`${titleId}-through`} className="flex flex-wrap gap-tight">
                  <SourceChip role="radio" on={!via} onClick={() => { setVia(null); setTried(false); }}>{t("book.direct")}</SourceChip>
                  {mkts.map((m) => (
                    <SourceChip key={m.id} role="radio" on={via === m.id} onClick={() => { setVia(m.id); setTried(false); }}>
                      <MarketBadge id={m.id} />
                      {m.name}
                    </SourceChip>
                  ))}
                </div>
                {viaConn && (
                  <>
                    <label className="mt-tight flex flex-col gap-inline">
                      <span className="text-xs font-medium text-muted">{t("book.theirRef", { name: viaConn.name })}</span>
                      <input
                        ref={refRef}
                        value={refText}
                        onChange={(e) => setRefText(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void book(); } }}
                        placeholder={REF_PLACEHOLDER[viaConn.id] ?? "REF-123456"}
                        autoComplete="off"
                        aria-invalid={needRef ? true : undefined}
                        className={cn(controlClass(needRef), "md:h-9")}
                      />
                      {needRef ? <Hint>{t("book.needRef", { name: viaConn.name })}</Hint> : null}
                    </label>
                    {chosen && items.length > 0 && viaSplit && (
                      <div className="flex flex-col gap-tight rounded-control bg-subtle p-comfortable text-sm" data-via-money>
                        <p className="flex items-baseline justify-between gap-tight">
                          <span className="min-w-0 text-muted">{t("book.priceOn", { name: viaConn.name })}</span>
                          <span className="shrink-0 whitespace-nowrap font-semibold">{formatMoney(viaSplit.price, cur)}</span>
                        </p>
                        {viaListing ? (
                          <p className="text-xs text-muted">{t("book.listingStatus", { status: viaListing.status, name: viaConn.name })}</p>
                        ) : (
                          <p className="flex items-start gap-inline text-xs text-muted">
                            <Info size={14} strokeWidth={1.5} aria-hidden className="mt-0.5 shrink-0" />
                            <span className="min-w-0">{t("book.notListed", { name: viaConn.name })}</span>
                          </p>
                        )}
                        <p className="border-t border-hairline pt-tight font-medium">
                          {t("book.split", {
                            name: viaConn.name,
                            commission: formatMoney(viaSplit.commission, cur),
                            percent: viaConn.bps / 100,
                            net: formatMoney(viaSplit.net, cur),
                          })}
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </Row>
          )}

          {mode === "book" ? (
          <Row icon={<UserRound size={18} strokeWidth={1.5} />}>
            <GuestField
              inputRef={guestRef}
              guest={guest}
              query={query}
              phone={phone}
              onQuery={setQuery}
              onPhone={setPhone}
              onPick={(g) => {
                setGuest(g);
                setQuery("");
              }}
              onClear={() => {
                setGuest(null);
                requestAnimationFrame(() => guestRef.current?.focus());
              }}
              onEnter={() => void book()}
              required={pay === "later" || !!viaConn}
              invalid={tried && (missing === "name" || (!!viaConn && !guestName))}
              viaName={viaConn?.name}
              t={t}
            />
          </Row>
          ) : (
            <>
              <Row icon={<UserRound size={18} strokeWidth={1.5} />}>
                <label className="flex flex-col gap-inline">
                  <span className="text-xs font-medium text-muted">{th("fieldHeldFor")}</span>
                  <input
                    ref={heldForRef}
                    value={heldFor}
                    onChange={(e) => setHeldFor(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } }}
                    placeholder={th("heldForPlaceholder")}
                    aria-invalid={tried && !heldFor.trim() ? true : undefined}
                    className={cn(controlClass(tried && !heldFor.trim()), "md:h-9")}
                  />
                  {tried && !heldFor.trim() ? <Hint>{th("needHeldFor")}</Hint> : <span className="text-xs text-muted">{th("heldForHelp")}</span>}
                </label>
              </Row>

              {/* How much of it — a number of places, or everything left.
                  Not offered on a resource: a lane is held whole or not at
                  all, and the click already said which lane. */}
              {!holdResourceId && (
                <Row icon={<Ticket size={18} strokeWidth={1.5} />}>
                  <div className="flex flex-col gap-tight">
                    {/* The stepper names itself; a second label beside it read "How many places How many places". */}
                    <div className="flex flex-wrap items-center gap-tight">
                      <Stepper
                        value={holdAll ? holdMax : holdQtyNow}
                        min={1}
                        max={holdMax}
                        onChange={(n) => { setHoldQty(n); setHoldAll(false); }}
                        label={th("fieldQuantity")}
                        t={t}
                      />
                      {chosen?.remaining != null && (
                        <span className="text-xs text-muted">{t("book.leftOf", { count: chosen.remaining })}</span>
                      )}
                    </div>
                    <Checkbox className="-ml-tight" checked={holdAll} onCheckedChange={setHoldAll} label={th("wholeSession")} />
                    <p className="text-xs text-muted">{th(holdAll ? "kindHelp_session" : "kindHelp_capacity")}</p>
                  </div>
                </Row>
              )}

              {/* When it gives the capacity back. Empty is the honest default:
                  most holds end when somebody decides they have. */}
              <Row icon={<Wallet size={18} strokeWidth={1.5} />}>
                <label className="flex flex-col gap-inline">
                  <span className="text-xs font-medium text-muted">{th("fieldExpiry")}</span>
                  <span className="flex items-center gap-tight">
                    <span className="w-20">
                      <input
                        value={holdDays}
                        inputMode="numeric"
                        onChange={(e) => setHoldDays(e.target.value.replace(/[^0-9]/g, ""))}
                        placeholder="—"
                        className={cn(controlClass(), "md:h-9")}
                      />
                    </span>
                    <span className="text-sm text-muted">{th("days")}</span>
                  </span>
                  {/* The resolved date, live: "14" is arithmetic somebody has
                      to do, and an empty field reading "—" looks like a value
                      rather than the default it is. */}
                  <span className="text-xs text-muted">
                    {(() => {
                      const n = parseInt(holdDays, 10);
                      return Number.isFinite(n) && n > 0
                        ? th("expiryOn", { date: new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" }).format(new Date(Date.parse(`${date}T12:00:00`) + n * 86400000)) })
                        : th("expiryHelp");
                    })()}
                  </span>
                </label>
              </Row>
              <Row icon={<Store size={18} strokeWidth={1.5} />}>
                <div className="flex flex-col gap-tight">
                  <span id={`${titleId}-keepoff`} className="text-xs font-medium text-muted">{th("keepOff")}</span>
                  <SegmentedControl
                    aria-labelledby={`${titleId}-keepoff`}
                    size="sm"
                    fullWidth
                    value={holdScope}
                    onChange={(v) => setHoldScope(v as "all" | "marketplaces")}
                    options={[
                      { value: "all", label: th("scopeAll") },
                      { value: "marketplaces", label: th("scopeMarkets"), disabled: mkts.length === 0 },
                    ]}
                  />
                  {mkts.length === 0 && (
                    <p className="text-xs text-muted">
                      {th("noMarkets")}{" "}
                      <Link href="/marketplaces" className="font-medium text-fg underline underline-offset-2">{th("noMarketsLink")}</Link>
                    </p>
                  )}
                  {stopSell && (
                    <div role="group" aria-label={th("keepOff")} className="flex flex-wrap gap-tight">
                      {mkts.map((m) => {
                        const on = holdMarkets.includes(m.id);
                        return (
                          <SourceChip
                            key={m.id}
                            role="checkbox"
                            on={on}
                            onClick={() => setHoldPick(on ? holdMarkets.filter((id) => id !== m.id) : [...holdMarkets, m.id])}
                          >
                            <MarketBadge id={m.id} />
                            {m.name}
                          </SourceChip>
                        );
                      })}
                    </div>
                  )}
                  {stopSell && tried && holdMarkets.length === 0 && <Hint>{th("needMarket")}</Hint>}
                  <p className="text-xs text-muted" data-keepoff-help>
                    {!stopSell
                      ? th("scopeAllHelp")
                      : holdMarkets.length === 0
                        ? th("scopeMarketsNone")
                        : !chosen
                          ? th("scopeMarketsGeneric")
                          : th(ghost && !ghost.allDay ? "scopeMarketsHelp" : "scopeMarketsHelpDay", {
                              count: holdMarkets.length,
                              names: names(holdMarkets),
                              product: chosen.product.name,
                              time: ghost && !ghost.allDay ? formatClockMin(ghost.start) : "",
                              day: new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, { weekday: "short", day: "numeric", month: "short" }).format(new Date(`${date}T12:00:00`)),
                            })}
                  </p>
                </div>
              </Row>
            </>
          )}

          {/* ── how they pay ──────────────────────────────────────────── */}
          {viaConn && (
            <Row icon={<Wallet size={18} strokeWidth={1.5} />}>
              <p className="pt-2 text-sm font-medium" data-via-paid>{t("book.paidTo", { name: viaConn.name })}</p>
            </Row>
          )}
          {mode === "book" && !viaConn && (
          <Row icon={<Wallet size={18} strokeWidth={1.5} />}>
            <section aria-labelledby={`${titleId}-pay`}>
              <h3 id={`${titleId}-pay`} className="sr-only">
                {t("book.payment")}
              </h3>
              {(() => {
                const label = (p: Pay) => t(p === "later" ? "book.payLater" : p === "minimum" ? "book.payMinimum" : p === "custom" ? "book.payCustom" : "book.payFull");
                const choose = (p: string) => {
                  if (p === "custom" && pay !== "custom") setCustomText(amountText(payNow));
                  setPay(p as Pay);
                };
                /* Two choices fit side by side; four long ones do not in a
                   420px panel, so a booking that offers part payment gets a
                   dropdown that also states each choice's amount. */
                return payOptions.length <= 2 ? (
                  <SegmentedControl
                    aria-labelledby={`${titleId}-pay`}
                    size="sm"
                    fullWidth
                    value={pay}
                    onChange={choose}
                    options={payOptions.map((p) => ({ value: p, label: label(p) }))}
                  />
                ) : (
                  <Select
                    aria-labelledby={`${titleId}-pay`}
                    value={pay}
                    onChange={choose}
                    options={payOptions.map((p) => ({
                      value: p,
                      label: label(p),
                      trail:
                        p === "full" ? formatMoney(totals.total, cur)
                        : p === "minimum" ? formatMoney(choices.minimum ?? totals.total, cur)
                        : p === "custom" ? tpay("pay.customSub")
                        : formatMoney(0, cur),
                    }))}
                  />
                );
              })()}
              {pay === "custom" && (
                <div className="mt-tight">
                  <label className="sr-only" htmlFor={`${titleId}-custom`}>
                    {tpay("pay.customLabel")}
                  </label>
                  <AffixInput
                    id={`${titleId}-custom`}
                    autoFocus
                    onFocus={(e) => e.currentTarget.select()}
                    inputMode="decimal"
                    autoComplete="off"
                    prefix={currencySymbol(cur)}
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    invalid={customPending && (tried || !!customText.trim())}
                    aria-describedby={`${titleId}-custom-help`}
                    inputClassName="tabular-nums"
                  />
                  <p
                    id={`${titleId}-custom-help`}
                    role={customPending && (tried || !!customText.trim()) ? "alert" : undefined}
                    className={cn("mt-inline text-xs", customPending && (tried || !!customText.trim()) ? "text-danger" : "text-muted")}
                  >
                    {customCheck.error === "low"
                      ? tpay("pay.customLow", customRange)
                      : customCheck.error === "high"
                        ? tpay("pay.customHigh", customRange)
                        : customCheck.error === "empty" && customText.trim()
                          ? tpay("pay.customNotAmount")
                          : tpay("pay.customRange", customRange)}
                  </p>
                </div>
              )}
              {pay !== "later" && methods.length > 1 && (
                <label className="mt-tight block">
                  <span className="sr-only">{t("book.method")}</span>
                  <Select
                    value={method}
                    onChange={(v) => setMethod(v as TillMethod)}
                    aria-label={t("book.method")}
                    triggerClassName="text-sm md:h-9"
                    options={methods.map((m) => ({ value: m, label: enumL.method(m) }))}
                  />
                </label>
              )}
              <p className="mt-tight text-xs text-muted">
                {pay === "later"
                  ? t("book.payLaterNote")
                  : pay === "minimum" || pay === "custom"
                    ? t("book.payPartNote", { amount: formatMoney(Math.max(0, totals.total - payNow), cur) })
                    : t("book.payFullNote")}
              </p>
            </section>
          </Row>
          )}

          {error && (
            <Notice tone="danger" size="sm">
              {error}
            </Notice>
          )}
        </div>

        {/* ── what it costs, and the one action ──────────────────────────── */}
        <div className="flex items-center gap-comfortable border-t border-hairline px-card py-comfortable">
          {/* Nothing chosen, nothing to total: a ৳0.00 there reads as a price. */}
          <div className="min-w-0 flex-1">
            {/* A hold has no price. What it has instead is a consequence, and
                the old register said it in plain words before you pressed —
                which is the one thing from that page worth keeping. */}
            {mode === "hold" ? (
              <p className="text-xs leading-snug text-muted">
                {chosen && stopSell && holdMarkets.length > 0
                  ? th("previewMarkets", {
                      product: holdKind === "resource" ? `${ghost?.sub ?? th("somethingChosen")}, ${chosen.product.name}` : chosen.product.name,
                      when: whenText ? `${whenText}` : th("allDay"),
                      names: names(holdMarkets),
                      heldFor: heldFor.trim() || th("someoneShort"),
                    })
                  : chosen
                  ? th(holdKind === "session" ? "preview_session" : holdKind === "resource" ? "preview_resource" : "preview_capacity", {
                      what: holdKind === "resource" ? (ghost?.sub ?? th("somethingChosen")) : String(holdQtyNow),
                      product: chosen.product.name,
                      when: whenText ? `${whenText}` : th("allDay"),
                      heldFor: heldFor.trim() || th("someoneShort"),
                    })
                  : th("chooseWhat")}
              </p>
            ) : chosen && items.length > 0 ? (
              <>
                <p className="text-lg font-semibold leading-tight tabular-nums">{formatMoney(totals.total, cur)}</p>
                {/* "৳600 + ৳90 VAT", not "incl. ৳90 VAT": the rows above quote
                    prices before tax, and a total that does not visibly add
                    up from them reads as an overcharge. */}
                <p className="text-xs leading-snug text-muted tabular-nums">
                  {[
                    totals.tax > 0
                      ? t("book.plusTax", { net: formatMoney(totals.total - totals.tax, cur), tax: formatMoney(totals.tax, cur) })
                      : null,
                    (pay === "minimum" || pay === "custom") && !customPending ? t("book.nowShort", { amount: formatMoney(payNow, cur) }) : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </>
            ) : compact ? null : (
              <p className="text-xs text-muted">{t("book.shortcutHint", { key: modKey })}</p>
            )}
          </div>
          {/* Quiet (secondary) until there is something to book. Still
              pressable — it then says what is missing and goes there — but an
              ember "Reserve" over an empty form promised an action it could not
              take. */}
          <Button
            variant={chosen ? "primary" : "secondary"}
            onClick={submit}
            aria-busy={busy}
            className={cn("shrink-0", busy && "cursor-progress opacity-80")}
          >
            {busy
              ? t("book.booking")
              : mode === "hold"
                ? th("placeHold")
                : viaConn
                  ? t("book.recordVia", { name: viaConn.name })
                  : pay === "later"
                  ? t("book.reserve")
                  : t("book.bookAndPay", { amount: formatMoney(payNow, cur) })}
          </Button>
        </div>
      </div>
    </>
  );
}

/** What a marketplace's own booking reference looks like, so the field shows
 *  the shape of the thing to copy in. Identifiers, never translated. */
const REF_PLACEHOLDER: Partial<Record<MarketplaceId, string>> = {
  viator: "VT-482913",
  getyourguide: "GYG-4K29X7QD",
  klook: "KL-7203184",
  tripadvisor: "TA-98314027",
  expedia: "EXP-5521809",
  airbnb: "HMA4Z8K2Q9",
};

/** A choice with a marketplace's badge in front: a radio when it picks one
 *  source, a checkbox when it picks several. */
function SourceChip({
  on,
  onClick,
  role,
  children,
}: {
  on: boolean;
  onClick: () => void;
  role: "radio" | "checkbox";
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={on}
      onClick={onClick}
      className={cn(
        "flex min-h-11 items-center gap-tight rounded-control border px-comfortable py-inline text-left text-sm font-medium transition-colors duration-quick md:min-h-9",
        on ? "border-ember bg-ember-wash text-brand-foreground ring-1 ring-inset ring-ember" : "border-line hover:border-strong",
      )}
    >
      {role === "checkbox" && (
        <span aria-hidden className={cn("flex h-4 w-4 shrink-0 items-center justify-center rounded-xs border", on ? "border-ember bg-ember-solid text-on-solid" : "border-strong")}>
          {on && <Check size={12} strokeWidth={3} />}
        </span>
      )}
      {children}
    </button>
  );
}

/** One line of the panel: an icon in the margin, the question beside it. */
function Row({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex gap-0 min-[480px]:gap-comfortable">
      <span aria-hidden className="hidden h-9 w-5 shrink-0 items-center justify-center text-muted min-[480px]:flex">
        {icon}
      </span>
      <div className="min-w-0 flex-1 pt-px">{children}</div>
    </div>
  );
}

/** What is missing, beside where it goes. */
function Hint({ children, tone = "danger" }: { children: React.ReactNode; tone?: "danger" | "warning" }) {
  return (
    <p role="alert" className={cn("mb-tight flex items-start gap-inline text-sm font-medium", tone === "danger" ? "text-danger" : "text-warning")}>
      {tone === "warning" && <TriangleAlert size={14} strokeWidth={1.5} aria-hidden className="mt-0.5 shrink-0" />}
      <span className="min-w-0">{children}</span>
    </p>
  );
}

function MoreLine({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-inline flex min-h-11 w-full items-center justify-between rounded-control px-tight text-left text-sm text-muted transition-colors duration-quick hover:bg-muted-wash hover:text-fg md:min-h-9"
    >
      <span>{children}</span>
      <Plus size={14} strokeWidth={1.5} aria-hidden />
    </button>
  );
}

function ChipGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-tight text-xs font-medium text-muted">{label}</p>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-tight">
        {children}
      </div>
    </div>
  );
}

function Chip({
  on,
  onClick,
  sub,
  disabled = false,
  children,
}: {
  on: boolean;
  onClick: () => void;
  sub?: string;
  /** Cannot take the booking as asked — shown, so the reason is visible, but
   *  not choosable. Hatched, the app's "you cannot have this". */
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex min-h-11 flex-col items-start justify-center rounded-control border px-comfortable py-inline text-left transition-colors duration-quick md:min-h-9",
        disabled
          ? "cursor-not-allowed border-dashed border-line bg-[repeating-linear-gradient(45deg,var(--color-muted-wash),var(--color-muted-wash)_3px,transparent_3px,transparent_7px)] text-muted"
          : on
            ? "border-ember bg-ember-wash ring-1 ring-inset ring-ember"
            : "border-line hover:border-strong",
      )}
    >
      <span className={cn("text-sm font-medium leading-tight", on && !disabled && "text-brand-foreground")}>{children}</span>
      {sub && <span className="text-xs leading-tight text-muted">{sub}</span>}
    </button>
  );
}

/** The things that can be booked, as one list you pick from. */
function OptionList({
  options,
  chosenKey,
  onChoose,
  cur,
  t,
  atLane,
  durationOf,
  priceOf,
  lengthLabel,
}: {
  /** The field that was clicked: an option that can go there says so. */
  atLane?: string;
  /** What the row costs for the length it shows, where that differs from its from-price. */
  priceOf?: (o: OpenOption) => number | undefined;
  options: OpenOption[];
  chosenKey: string | null;
  onChoose: (o: OpenOption) => void;
  cur: string | undefined;
  t: T;
  durationOf?: (o: OpenOption) => number | null;
  lengthLabel?: (m: number) => string;
}) {
  return (
    <div role="radiogroup" aria-label={t("book.whatLabel")} className="flex flex-col gap-inline">
      {options.map((o) => (
        <OptionRow
          key={o.key}
          option={o}
          on={o.key === chosenKey}
          onChoose={() => onChoose(o)}
          cur={cur}
          t={t}
          atLane={atLane}
          priceNow={priceOf?.(o)}
          durationOf={durationOf}
          lengthLabel={lengthLabel}
        />
      ))}
    </div>
  );
}

function OptionRow({
  option: o,
  on,
  onChoose,
  cur,
  t,
  atLane,
  lanePick,
  priceNow,
  durationOf,
  lengthLabel,
}: {
  option: OpenOption;
  on: boolean;
  onChoose: () => void;
  cur: string | undefined;
  t: T;
  atLane?: string;
  /** The lane picked in the panel, once the row stands for the choice made. */
  lanePick?: { laneName: string; price: number } | null;
  /** What the booking as configured costs, once it is the one chosen. */
  priceNow?: number;
  durationOf?: (o: OpenOption) => number | null;
  lengthLabel?: (m: number) => string;
}) {
  // A court whose only booking shares its name would read "Badminton
  // Court · Badminton Court"; the second says nothing.
  const clicked = atLane ? o.lanes?.find((l) => l.resourceId === atLane) : undefined;
  // Under "On Outdoor Field", "14:00 · Outdoor Field" says the field twice.
  const onClicked = !!atLane && (o.resourceId === atLane || !!clicked);
  const where = lanePick
    ? lanePick.laneName
    : onClicked
      ? null
      : o.lanes
        ? t("book.lanesFree", { count: o.lanes.length })
        : o.laneName && o.laneName !== o.product.name
          ? o.laneName
          : o.kind === "flexible" && !o.laneName
            ? t("book.anyFree", { noun: (o.noun ?? t("book.lane")).toLowerCase() })
            : null;
  const left = o.remaining != null ? t("book.left", { count: o.remaining }) : null;
  const price = priceNow ?? lanePick?.price ?? o.price;
  /* How long the price buys. "Bowling Lane ৳1,000" and "Planetarium ৳600"
     are not comparable until one says an hour and the other 45 minutes. */
  const minutes = durationOf?.(o);
  const offHour = !!o.time && !o.time.endsWith(":00");
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onChoose}
      className={cn(
        "flex min-h-11 w-full items-center gap-comfortable rounded-control border px-comfortable py-tight text-left transition-colors duration-quick",
        on ? "border-ember bg-ember-wash ring-1 ring-inset ring-ember" : "border-line hover:border-strong hover:bg-muted-wash",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
          on ? "border-ember-solid bg-ember-solid text-on-solid" : "border-strong",
        )}
      >
        {on && <Check size={10} strokeWidth={3} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block break-words text-sm font-medium leading-snug">{o.product.name}</span>
        <span className="block text-xs leading-snug text-muted">
          {/* A show at a quarter past, under an hour that was clicked on the
              hour, says so in colour as well as in digits. */}
          {/* The time it runs, start to end, so a row says exactly what the
              booking would take: "2:00 – 4:15 PM · 2 hr 15 min". */}
          {o.time && (
            <span className={cn("tabular-nums", offHour && "font-medium text-brand-foreground")}>
              {minutes ? `${formatClockMin(toMinutes(o.time))} – ${formatClockMin(toMinutes(o.time) + minutes)}` : formatClock(o.time)}
            </span>
          )}
          {[minutes ? lengthLabel?.(minutes) : null, where, left]
            .filter(Boolean)
            .map((x) => ` · ${x}`)
            .join("")}
        </span>
      </span>
      <span className="shrink-0 whitespace-nowrap text-sm font-medium tabular-nums">
        {!lanePick && priceNow == null && o.lanes && new Set(o.lanes.map((l) => l.price)).size > 1
          ? t("book.fromPrice", { amount: formatPriceShort(o.price, cur) })
          : formatPriceShort(price, cur)}
      </span>
    </button>
  );
}

function Stepper({
  label,
  hint,
  value,
  min,
  max,
  onChange,
  t,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  t: T;
}) {
  return (
    <div className="flex items-center gap-comfortable">
      <span className="min-w-0 flex-1">
        <span className="block break-words text-sm font-medium leading-snug">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
      <div className="flex shrink-0 items-center gap-inline">
        <button
          type="button"
          aria-label={t("book.less", { what: label })}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-fg transition-colors duration-quick hover:bg-muted-wash disabled:cursor-not-allowed disabled:opacity-35 md:h-9 md:w-9"
        >
          <Minus size={14} strokeWidth={2} />
        </button>
        <span aria-live="polite" className="w-7 text-center text-base font-semibold tabular-nums">
          {value}
        </span>
        <button
          type="button"
          aria-label={t("book.more", { what: label })}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-fg transition-colors duration-quick hover:bg-muted-wash disabled:cursor-not-allowed disabled:opacity-35 md:h-9 md:w-9"
        >
          <Plus size={14} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}

/**
 * Who is coming. A search first — attaching the record someone already has
 * keeps their history in one place, which is the whole point of having
 * customer records — then, if nobody matches, the name and number typed become
 * a new one.
 */
function GuestField({
  inputRef,
  guest,
  query,
  phone,
  onQuery,
  onPhone,
  onPick,
  onClear,
  onEnter,
  required,
  invalid,
  viaName,
  t,
}: {
  inputRef: React.RefObject<HTMLInputElement | null>;
  guest: Guest | null;
  query: string;
  phone: string;
  onQuery: (q: string) => void;
  onPhone: (p: string) => void;
  onPick: (g: Guest) => void;
  onClear: () => void;
  /** Enter with nothing to pick: book. */
  onEnter: () => void;
  required: boolean;
  invalid: boolean;
  /** Recording a marketplace booking: the field asks for the lead traveller. */
  viaName?: string;
  t: T;
}) {
  const id = useId();
  const listId = `${id}-list`;
  const phoneRef = useRef<HTMLInputElement>(null);
  const q = query.trim();
  const matchesQ = useApiQuery(
    () =>
      q.length >= 2
        ? listCustomerRows({ search: q, pageSize: 4, sort: "spent", order: "desc" })
        : Promise.resolve({ ok: true as const, data: { data: [], page: { page: 1, pageSize: 4, total: 0, totalPages: 1 } } }),
    [q],
  );
  const matches = matchesQ.data?.data ?? [];
  /* A combobox: the matches, and "add as new" as the last row of the same
     list. The new-customer form used to sit under the matches, so a match
     and an invitation to create a duplicate of it were on screen at once and
     nobody could say which one Enter would take. Now the highlighted row is
     what Enter takes, and the phone field appears once "new" is chosen — or
     at once, when nobody matches. */
  const [addingFor, setAddingFor] = useState<string | null>(phone ? q : null);
  const adding = q.length >= 2 && (addingFor === q || (!matchesQ.loading && matches.length === 0) || !!phone);
  const [activeFor, setActiveFor] = useState<{ q: string; i: number }>({ q: "", i: 0 });
  const active = activeFor.q === q ? activeFor.i : 0;
  const listOpen = q.length >= 2 && !adding && matches.length > 0;
  const rows = matches.length + 1;
  const addNew = () => {
    setAddingFor(q);
    requestAnimationFrame(() => phoneRef.current?.focus());
  };

  if (guest) {
    return (
      <section aria-labelledby={`${id}-h`}>
        <h3 id={`${id}-h`} className="sr-only">
          {t("book.guest")}
        </h3>
        <div className="flex min-h-9 items-center gap-comfortable">
          <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ember-wash text-xs font-semibold text-brand-foreground">
            {initials(guest.name)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block break-words text-base font-medium leading-tight">{guest.name}</span>
            {guest.phone && <span className="block text-xs text-muted normal-nums">{guest.phone}</span>}
          </span>
          <button
            type="button"
            onClick={onClear}
            aria-label={t("book.changeGuest")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors duration-quick hover:bg-muted-wash hover:text-fg md:h-9 md:w-9"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby={`${id}-h`}>
      <h3 id={`${id}-h`} className="sr-only">
        {viaName ? t("book.guestVia") : t(required ? "book.guestRequired" : "book.guest")}
      </h3>
      <div data-focus-host="" className={cn(controlShellClass(invalid), "items-center md:h-9")}>
        <Search size={15} strokeWidth={1.5} aria-hidden className="ml-comfortable shrink-0 text-muted" />
        <input
          ref={inputRef}
          value={query}
          role="combobox"
          aria-expanded={listOpen}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={listOpen ? `${listId}-${active}` : undefined}
          onChange={(e) => onQuery(e.target.value)}
          onKeyDown={(e) => {
            if (listOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
              e.preventDefault();
              const i = e.key === "ArrowDown" ? Math.min(rows - 1, active + 1) : Math.max(0, active - 1);
              setActiveFor({ q, i });
              return;
            }
            if (e.key !== "Enter" || e.metaKey || e.ctrlKey) return;
            e.preventDefault();
            if (listOpen) {
              if (active < matches.length) onPick({ id: matches[active].id, name: matches[active].name, phone: matches[active].phone });
              else addNew();
            } else onEnter();
          }}
          placeholder={viaName ? t("book.guestViaPlaceholder", { name: viaName }) : t(required ? "book.guestPlaceholderRequired" : "book.guestPlaceholder")}
          aria-labelledby={`${id}-h`}
          aria-invalid={invalid || undefined}
          className="h-full min-w-0 flex-1 bg-transparent pl-tight pr-comfortable text-base text-fg placeholder:text-muted"
        />
      </div>
      {invalid && <p role="alert" className="mt-inline text-sm font-medium text-danger">{t("book.needName")}</p>}
      {listOpen && (
        <ul id={listId} role="listbox" aria-label={t("book.matches")} className="mt-inline flex flex-col gap-0.5 rounded-control border border-line p-inline">
          {matches.map((c, i) => (
            <li
              key={c.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={active === i}
              onMouseEnter={() => setActiveFor({ q, i })}
              onClick={() => onPick({ id: c.id, name: c.name, phone: c.phone })}
              className={cn(
                "flex min-h-11 cursor-pointer items-center gap-comfortable rounded-inner px-tight py-inline",
                active === i && "bg-muted-wash",
              )}
            >
              <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ember-wash text-xs font-semibold text-brand-foreground">
                {initials(c.name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block break-words text-sm font-medium">{c.name}</span>
                <span className="block text-xs text-muted normal-nums">
                  {[c.phone, t("book.orders", { count: c.stats.orders })].filter(Boolean).join(" · ")}
                </span>
              </span>
            </li>
          ))}
          <li
            id={`${listId}-${matches.length}`}
            role="option"
            aria-selected={active === matches.length}
            onMouseEnter={() => setActiveFor({ q, i: matches.length })}
            onClick={addNew}
            className={cn(
              "flex min-h-11 cursor-pointer items-center gap-comfortable rounded-inner px-tight py-inline text-sm font-medium text-brand-foreground",
              active === matches.length && "bg-muted-wash",
            )}
          >
            <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-dashed border-ember-line">
              <Plus size={14} strokeWidth={2} />
            </span>
            <span className="min-w-0 flex-1 break-words">{t("book.addNew", { name: q })}</span>
          </li>
        </ul>
      )}
      {adding && (
        <div className="mt-tight">
          <p className="mb-inline text-xs text-muted">{t("book.newGuest", { name: q })}</p>
          <input
            ref={phoneRef}
            value={phone}
            onChange={(e) => onPhone(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.metaKey && !e.ctrlKey) {
                e.preventDefault();
                onEnter();
              }
            }}
            type="tel"
            inputMode="tel"
            placeholder={t("book.phonePlaceholder")}
            aria-label={t("book.phone")}
            className={cn(controlClass(), "md:h-9")}
          />
        </div>
      )}
    </section>
  );
}

/** "Sabbir Alam" → "SA". */
function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

/** The name of a field, from the options that can go on it. */
function laneNameOf(resourceId: string, options: OpenOption[]): string | null {
  for (const o of options) {
    if (o.resourceId === resourceId && o.laneName) return o.laneName;
    const l = o.lanes?.find((x) => x.resourceId === resourceId);
    if (l) return l.laneName;
  }
  return null;
}

/** The two open hours either side of the one asked for. */
function nearest(hours: { hour: number; count: number }[], hour: number) {
  return [...hours]
    .sort((a, b) => Math.abs(a.hour - hour) - Math.abs(b.hour - hour) || a.hour - b.hour)
    .slice(0, 3)
    .sort((a, b) => a.hour - b.hour);
}
