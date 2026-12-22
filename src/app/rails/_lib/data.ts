/**
 * Counterfoil Rails: the marketplace panel's demo data.
 *
 * Rails is the API a marketplace (here Turfly) uses to sell Counterfoil venues
 * on its own site. The marketplace takes the buyer's money; Counterfoil keeps
 * the slots, the orders, the tickets and the books, and works out what the
 * marketplace owes each venue. This file is the panel's whole world, shaped on
 * the real service (continuum/rails) so the screens could be wired to
 * /rails/v2/panel/* later without changing what they show.
 *
 * Rules the screens rely on:
 *  - Money is integer poisha (minor units). ৳1,500 is 150000.
 *  - Commission is worked out on the price without VAT, and is SNAPSHOT on the
 *    order when it is placed: a later rate change never rewrites a past sale.
 *  - "Owed" is what the marketplace collected for a venue less the payouts that
 *    venue CONFIRMED. A reported payout is pending until then. Commission is not
 *    off it yet: monthly statements settle that, and they are not switched on in
 *    production.
 *  - Credit used = owed + what is reserved for unpaid orders, both before commission.
 *  - The clock is fixed (RAILS_NOW) so every screen, server and browser, agrees.
 *
 * Deterministic: a seeded generator, no Math.random, no Date.now.
 */

export type Minor = number;

/** The panel's "now": the last call in the real panel's log, 22 Dec 2026 16:35 Dhaka. */
export const RAILS_NOW = Date.parse("2026-12-22T16:40:00+06:00");
const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const iso = (t: number) => new Date(t).toISOString();

/* ------------------------------------------------------------------ marketplace */

export interface Marketplace {
  id: string;
  name: string;
  handle: string;
  status: "active" | "paused";
  /** The marketplace's own default commission, in basis points (1000 = 10%). */
  defaultCommissionBps: number;
  /** The most it may owe venues plus reserve for unpaid orders, before commission. */
  creditLimit: Minor;
  registeredAt: string;
  apiBase: { staging: string; production: string };
  /** Built but not switched on in production (config on 22 Dec 2026). */
  statementsOn: boolean;
  reconcilerOn: boolean;
}

export const MARKETPLACE: Marketplace = {
  id: "mkt_turfly",
  name: "Turfly",
  handle: "turfly",
  status: "active",
  defaultCommissionBps: 0,
  creditLimit: 10_000_000,
  registeredAt: "2026-11-02T11:20:00+06:00",
  apiBase: { staging: "https://continuum.counterfoil.app", production: "https://api.counterfoil.app" },
  statementsOn: false,
  reconcilerOn: false,
};

/* ------------------------------------------------------------------ venues */

export type CatalogStatus = "listed" | "paused";

export interface Catalog {
  id: string;
  name: string;
  /** Usual price of one slot, poisha. */
  price: Minor;
  durationMinutes: number;
  status: CatalogStatus;
  /** Slots the operator keeps off marketplaces this week. */
  slotsKeptBack: number;
}

export interface VenueLocation {
  id: string;
  name: string;
  area: string;
  catalogs: Catalog[];
}

export interface PayoutAccount {
  provider: "bkash" | "nagad" | "bank";
  /** As shown: masked. */
  number: string;
  holder: string;
  setAt: string;
}

/** A venue operator (the panel's "tenant") that registered with this marketplace. */
export interface Venue {
  id: string;
  name: string;
  /** The person who runs it on the Counterfoil side. */
  operator: string;
  status: "live" | "paused";
  registeredAt: string;
  /** The operator's own rule: the least a buyer must pay up front, as a fraction. Null = full price only. */
  depositShare: number | null;
  locations: VenueLocation[];
  payoutAccount: PayoutAccount | null;
  /** Shown on the venue page; matches the Branding preview. */
  tagline: string;
}

export const VENUES: Venue[] = [
  {
    id: "ven_goalhouse",
    name: "Goal House",
    operator: "Shahriar Kabir",
    status: "live",
    registeredAt: "2026-11-05T15:00:00+06:00",
    depositShare: null,
    tagline: "Two floodlit 7-a-side pitches under one roof.",
    payoutAccount: null,
    locations: [
      {
        id: "loc_gh_mirpur",
        name: "Goal House Mirpur",
        area: "Mirpur 10",
        catalogs: [
          { id: "cat_gh_7s", name: "Football · 7-a-side", price: 420_000, durationMinutes: 90, status: "listed", slotsKeptBack: 4 },
          { id: "cat_gh_5s", name: "Futsal · 5-a-side", price: 250_000, durationMinutes: 60, status: "listed", slotsKeptBack: 0 },
        ],
      },
    ],
  },
  {
    id: "ven_dsa",
    name: "Dhanmondi Sports Arena",
    operator: "Farzana Rahman",
    status: "live",
    registeredAt: "2026-11-08T10:30:00+06:00",
    depositShare: null,
    tagline: "Rooftop turf and cricket nets by the lake.",
    payoutAccount: { provider: "bkash", number: "01•••••4821", holder: "Dhanmondi Sports Arena Ltd", setAt: "2026-11-09T12:00:00+06:00" },
    locations: [
      {
        id: "loc_dsa_main",
        name: "Dhanmondi Sports Arena",
        area: "Dhanmondi 27",
        catalogs: [
          { id: "cat_dsa_turf", name: "Rooftop turf · 6-a-side", price: 300_000, durationMinutes: 60, status: "listed", slotsKeptBack: 2 },
          { id: "cat_dsa_nets", name: "Cricket nets", price: 150_000, durationMinutes: 60, status: "listed", slotsKeptBack: 0 },
        ],
      },
    ],
  },
  {
    id: "ven_kickoff",
    name: "Kick Off Arena",
    operator: "Tanvir Hasan",
    status: "live",
    registeredAt: "2026-11-14T18:10:00+06:00",
    depositShare: 0.3,
    tagline: "Three pitches, open until 2 am.",
    payoutAccount: { provider: "bkash", number: "01•••••0937", holder: "Tanvir Hasan", setAt: "2026-11-15T09:40:00+06:00" },
    locations: [
      {
        id: "loc_ko_uttara",
        name: "Kick Off Uttara",
        area: "Uttara Sector 7",
        catalogs: [
          { id: "cat_ko_7s", name: "Football · 7-a-side", price: 400_000, durationMinutes: 90, status: "listed", slotsKeptBack: 0 },
          { id: "cat_ko_late", name: "Late-night turf", price: 300_000, durationMinutes: 60, status: "listed", slotsKeptBack: 0 },
        ],
      },
      {
        id: "loc_ko_bashundhara",
        name: "Kick Off Bashundhara",
        area: "Bashundhara R/A",
        catalogs: [{ id: "cat_ko_b7", name: "Football · 7-a-side", price: 380_000, durationMinutes: 90, status: "paused", slotsKeptBack: 0 }],
      },
    ],
  },
  {
    id: "ven_rooftop",
    name: "Gulshan Rooftop Turf",
    operator: "Nusrat Jahan",
    status: "paused",
    registeredAt: "2026-12-01T13:00:00+06:00",
    depositShare: null,
    tagline: "A five-a-side pitch eleven floors up.",
    payoutAccount: { provider: "nagad", number: "01•••••7710", holder: "Nusrat Jahan", setAt: "2026-12-02T10:00:00+06:00" },
    locations: [
      {
        id: "loc_gr_gulshan",
        name: "Gulshan Rooftop Turf",
        area: "Gulshan 2",
        catalogs: [{ id: "cat_gr_5s", name: "Futsal · 5-a-side", price: 250_000, durationMinutes: 60, status: "paused", slotsKeptBack: 0 }],
      },
    ],
  },
];

export const venueById = (id: string) => VENUES.find((v) => v.id === id);
export const locationById = (id: string) => VENUES.flatMap((v) => v.locations).find((l) => l.id === id);
export const catalogById = (id: string) => VENUES.flatMap((v) => v.locations.flatMap((l) => l.catalogs)).find((c) => c.id === id);

/* ------------------------------------------------------------------ commission */

export type CommissionScope =
  | { kind: "default" }
  | { kind: "venue"; venueId: string }
  | { kind: "location"; venueId: string; locationId: string }
  | { kind: "catalog"; venueId: string; locationId: string; catalogId: string };

export interface CommissionRule {
  id: string;
  scope: CommissionScope;
  bps: number;
  reason: string;
  setBy: string;
  setAt: string;
  /** Set when the rule was replaced or cleared. A current rule has none. */
  endedAt?: string;
}

/** Most specific wins: catalog, then location, then venue, then the default. */
export const COMMISSION_RULES: CommissionRule[] = [
  { id: "cr_default_0", scope: { kind: "default" }, bps: 0, reason: "Set at registration", setBy: "Counterfoil team", setAt: "2026-11-02T11:20:00+06:00" },
  { id: "cr_gh_5", scope: { kind: "venue", venueId: "ven_goalhouse" }, bps: 500, reason: "Pilot step 4: goalhouse 5%", setBy: "Nahid Islam", setAt: "2026-11-20T10:00:00+06:00", endedAt: "2026-12-12T09:30:00+06:00" },
  { id: "cr_gh_10", scope: { kind: "venue", venueId: "ven_goalhouse" }, bps: 1000, reason: "Pilot step 5: goalhouse 10% (set by Nahid for Shahriar)", setBy: "Nahid Islam", setAt: "2026-12-12T09:30:00+06:00" },
  { id: "cr_dsa_8", scope: { kind: "venue", venueId: "ven_dsa" }, bps: 800, reason: "Signed agreement, 8%", setBy: "Nahid Islam", setAt: "2026-11-09T12:30:00+06:00" },
  { id: "cr_dsa_nets_5", scope: { kind: "catalog", venueId: "ven_dsa", locationId: "loc_dsa_main", catalogId: "cat_dsa_nets" }, bps: 500, reason: "Cricket nets launch rate", setBy: "Rafiq Ahmed", setAt: "2026-12-05T16:00:00+06:00" },
  { id: "cr_ko_12", scope: { kind: "location", venueId: "ven_kickoff", locationId: "loc_ko_uttara" }, bps: 1200, reason: "Uttara late-night demand", setBy: "Nahid Islam", setAt: "2026-11-15T10:00:00+06:00" },
  { id: "cr_ko_10", scope: { kind: "venue", venueId: "ven_kickoff" }, bps: 1000, reason: "Standard venue rate", setBy: "Nahid Islam", setAt: "2026-11-15T10:00:00+06:00" },
  { id: "cr_gr_10", scope: { kind: "venue", venueId: "ven_rooftop" }, bps: 1000, reason: "Standard venue rate", setBy: "Rafiq Ahmed", setAt: "2026-12-02T10:30:00+06:00" },
];

export const currentRules = () => COMMISSION_RULES.filter((r) => !r.endedAt);

/** Which rate applies to a sale of this catalog, and which rule said so. */
export function resolveCommission(venueId: string, locationId?: string, catalogId?: string, rules = currentRules()): CommissionRule {
  const pick = (f: (r: CommissionRule) => boolean) => rules.find(f);
  return (
    (catalogId && pick((r) => r.scope.kind === "catalog" && r.scope.catalogId === catalogId)) ||
    (locationId && pick((r) => r.scope.kind === "location" && r.scope.locationId === locationId)) ||
    pick((r) => r.scope.kind === "venue" && r.scope.venueId === venueId) ||
    pick((r) => r.scope.kind === "default")!
  );
}

export const scopeLabel = (s: CommissionScope): string => {
  if (s.kind === "default") return "Everyone (default)";
  const v = venueById(s.venueId)?.name ?? "Venue";
  if (s.kind === "venue") return `${v} (venue)`;
  if (s.kind === "location") return `${locationById(s.locationId)?.name ?? v} (location)`;
  return `${catalogById(s.catalogId)?.name ?? "Catalog"} at ${v} (catalog)`;
};

export const commissionOn = (price: Minor, bps: number): Minor => Math.round((price * bps) / 10_000);

/* ------------------------------------------------------------------ orders */

export type OrderStatus =
  | "placing"
  | "awaiting_payment"
  | "partially_paid"
  | "fulfilled"
  | "failed"
  | "expired"
  | "payment_stranded"
  | "refunded";

/** The words a person sees for each state, and what it means. */
export const ORDER_STATUS: Record<OrderStatus, { label: string; means: string; tone: "success" | "warning" | "danger" | "neutral" | "info" }> = {
  placing: { label: "Placing", means: "Being created. Credit is already reserved.", tone: "info" },
  awaiting_payment: { label: "Awaiting payment", means: "Slot held until the pay-by time.", tone: "warning" },
  partially_paid: { label: "Deposit paid", means: "Deposit taken, tickets issued, balance left.", tone: "info" },
  fulfilled: { label: "Paid", means: "Paid in full, tickets issued.", tone: "success" },
  failed: { label: "Failed", means: "Refused, cancelled, slot lost, or the payment failed. Nothing is owed.", tone: "neutral" },
  expired: { label: "Expired", means: "Not paid by the pay-by time. The slot went back on sale.", tone: "neutral" },
  payment_stranded: { label: "Payment stuck", means: "Paid, but tickets could not be issued yet.", tone: "danger" },
  refunded: { label: "Refunded", means: "The buyer got the money back. Tickets stopped working.", tone: "neutral" },
};

export interface RailsPayment {
  id: string;
  at: string;
  amount: Minor;
  gateway: "bkash" | "nagad" | "card";
  reference: string;
}

export interface OrderEvent {
  at: string;
  /** What happened, in a few words: "Order placed", "Payment recorded", "Tickets sent". */
  text: string;
  /** The webhook sent for it, if any. */
  webhook?: WebhookEventName;
}

export interface RailsOrder {
  id: string;
  number: string;
  placedAt: string;
  venueId: string;
  locationId: string;
  catalogId: string;
  slot: { date: string; start: string; durationMinutes: number };
  buyer: { name: string; phone: string };
  status: OrderStatus;
  total: Minor;
  /** Snapshot at placing; never moves afterwards. */
  commissionBps: number;
  commission: Minor;
  netToVenue: Minor;
  /** The smallest first payment the venue accepts. */
  minSettle: Minor;
  paid: Minor;
  refunded: Minor;
  payBy: string;
  payments: RailsPayment[];
  tickets: { code: string; state: "issued" | "used" | "void" }[];
  events: OrderEvent[];
  /** Set on a stuck payment. ACKNOWLEDGEMENT_STUCK means Rails is still retrying: do not refund. */
  strandReason?: "ACKNOWLEDGEMENT_STUCK" | "ORDER_EXPIRED";
  failReason?: string;
}

/* A small seeded generator, so the seed is the same on every load. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = ["Rahim", "Sakib", "Arif", "Tamim", "Imran", "Nafis", "Fahim", "Rakib", "Sabbir", "Mehedi", "Ayon", "Zubair", "Tasnim", "Nadia", "Raihan", "Shuvo", "Anik", "Jubayer"];
const LAST = ["Uddin", "Hossain", "Ahmed", "Rahman", "Islam", "Chowdhury", "Karim", "Haque", "Alam", "Sarker", "Biswas", "Mahmud"];

const pad = (n: number, w = 2) => String(n).padStart(w, "0");
/** TX-<yy><day of year>-<sequence in hex>, the real panel's numbering. */
function orderNumber(t: number, seq: number) {
  const d = new Date(t + 6 * HOUR);
  const start = Date.UTC(d.getUTCFullYear(), 0, 0);
  const doy = Math.floor((d.getTime() - start) / DAY);
  return `TX-${String(d.getUTCFullYear()).slice(2)}${pad(doy, 3)}-${seq.toString(16).toUpperCase().padStart(5, "0")}`;
}
const dhakaDate = (t: number) => new Date(t + 6 * HOUR).toISOString().slice(0, 10);

function buildOrders(): RailsOrder[] {
  const rand = mulberry32(2612);
  const pick = <T,>(a: readonly T[]) => a[Math.floor(rand() * a.length)];
  const listed = VENUES.filter((v) => v.status === "live").flatMap((v) =>
    v.locations.flatMap((l) => l.catalogs.filter((c) => c.status === "listed").map((c) => ({ v, l, c }))),
  );
  const out: RailsOrder[] = [];
  const perDay = new Map<string, number>();
  const COUNT = 64;
  for (let i = 0; i < COUNT; i++) {
    /* Spread over the last 21 days, newest last; the final few are minutes old. */
    const back = i >= COUNT - 4 ? (COUNT - i) * 17 * MIN : (COUNT - i) * 7.6 * HOUR + rand() * 3 * HOUR;
    const t = RAILS_NOW - back;
    const { v, l, c } = pick(listed);
    const dayKey = dhakaDate(t);
    const seq = (perDay.get(dayKey) ?? 0) + 1;
    perDay.set(dayKey, seq);

    /* Commission is the rule that was current when the order was placed. */
    const rulesThen = COMMISSION_RULES.filter((r) => Date.parse(r.setAt) <= t && (!r.endedAt || Date.parse(r.endedAt) > t));
    const rule = resolveCommission(v.id, l.id, c.id, rulesThen);
    const total = c.price;
    const commission = commissionOn(total, rule.bps);
    const minSettle = v.depositShare ? Math.max(Math.round(total * v.depositShare), commission) : total;

    const slotDay = t + (1 + Math.floor(rand() * 5)) * DAY;
    const hour = 16 + Math.floor(rand() * 7);
    const name = `${pick(FIRST)} ${pick(LAST)}`;
    const phone = `+880 17•• •••${Math.floor(100 + rand() * 899)}`;

    /* What became of it. Recent orders are still open; older ones settled. */
    const recent = back < 40 * MIN;
    let status: OrderStatus;
    const r = rand();
    if (recent) status = i === COUNT - 1 ? "placing" : "awaiting_payment";
    else if (i === 41) status = "payment_stranded";
    else if (i === 23 || i === 50) status = "refunded";
    else if (v.depositShare && r < 0.35) status = "partially_paid";
    else if (r < 0.7) status = "fulfilled";
    else if (r < 0.84) status = "expired";
    else status = "failed";

    const gateway = rand() < 0.78 ? "bkash" : rand() < 0.5 ? "nagad" : "card";
    const ref = `${gateway === "bkash" ? "TRX" : gateway === "nagad" ? "NGD" : "CRD"}${Math.floor(rand() * 36 ** 6).toString(36).toUpperCase().padStart(6, "0")}${pad(i)}`;
    const payAt = t + (3 + rand() * 6) * MIN;
    const payments: RailsPayment[] = [];
    let paid = 0;
    let refunded = 0;
    const events: OrderEvent[] = [{ at: iso(t), text: "Order placed, slot held, credit reserved" }];
    let tickets: RailsOrder["tickets"] = [];
    const ticketCode = `CF-${pad(i, 4)}-${(c.id.length * 97 + i * 31).toString(36).toUpperCase()}`;
    let strandReason: RailsOrder["strandReason"];
    let failReason: string | undefined;

    if (status === "fulfilled" || status === "refunded" || status === "partially_paid" || status === "payment_stranded") {
      const amount = status === "partially_paid" ? minSettle : total;
      payments.push({ id: `pay_${i}`, at: iso(payAt), amount, gateway, reference: ref });
      paid = amount;
      events.push({ at: iso(payAt), text: `Payment recorded: ${gateway === "bkash" ? "bKash" : gateway === "nagad" ? "Nagad" : "card"} ${ref}` });
    }
    if (status === "fulfilled" || status === "refunded" || status === "partially_paid") {
      const used = slotDay < RAILS_NOW;
      tickets = [{ code: ticketCode, state: status === "refunded" ? "void" : used ? "used" : "issued" }];
      events.push({ at: iso(payAt + 4000), text: "Tickets issued and sent to the buyer's phone", webhook: "order.fulfilled" });
    }
    if (status === "refunded") {
      refunded = paid;
      events.push({ at: iso(payAt + 2 * HOUR), text: "Refund reported. Tickets stopped working, the debt dropped.", webhook: "order.refunded" });
    }
    if (status === "payment_stranded") {
      strandReason = "ACKNOWLEDGEMENT_STUCK";
      events.push({ at: iso(payAt + 2000), text: "Tickets could not be issued yet. Rails is retrying.", webhook: "order.payment_stranded" });
    }
    if (status === "expired") events.push({ at: iso(t + 15 * MIN), text: "Not paid in time. The slot is back on sale.", webhook: "order.expired" });
    if (status === "failed") {
      failReason = rand() < 0.5 ? "The buyer's payment failed" : "The slot was taken before payment";
      events.push({ at: iso(t + 6 * MIN), text: failReason, webhook: "order.failed" });
    }

    out.push({
      id: `ord_${pad(i, 3)}`,
      number: orderNumber(t, seq),
      placedAt: iso(t),
      venueId: v.id,
      locationId: l.id,
      catalogId: c.id,
      slot: { date: dhakaDate(slotDay), start: `${pad(hour)}:00`, durationMinutes: c.durationMinutes },
      buyer: { name, phone },
      status,
      total,
      commissionBps: rule.bps,
      commission,
      netToVenue: total - commission,
      minSettle,
      paid,
      refunded,
      payBy: iso(t + 15 * MIN),
      payments,
      tickets,
      events,
      strandReason,
      failReason,
    });
  }
  return out.reverse();
}

/** Newest first. */
export const ORDERS: RailsOrder[] = buildOrders();
export const orderById = (id: string) => ORDERS.find((o) => o.id === id);

/** Collected and still held for the venue: paid, less anything refunded. */
export const collectedOn = (o: RailsOrder): Minor => o.paid - o.refunded;
/** Reserved against credit while unpaid. */
export const reservedOn = (o: RailsOrder): Minor => (o.status === "placing" || o.status === "awaiting_payment" ? o.total : 0);
/** A sale that counts: money came in and stayed. */
export const isPaidSale = (o: RailsOrder) => o.status === "fulfilled" || o.status === "partially_paid";

/* ------------------------------------------------------------------ buyers */

export interface Buyer {
  key: string;
  name: string;
  phone: string;
  orders: number;
  paidOrders: number;
  spent: Minor;
  firstAt: string;
  lastAt: string;
  venues: string[];
}

/** The marketplace keeps the full record; the panel shows a name and a masked phone. */
export function buyers(): Buyer[] {
  const map = new Map<string, Buyer>();
  for (const o of ORDERS) {
    const key = o.buyer.name;
    const b = map.get(key) ?? { key, name: o.buyer.name, phone: o.buyer.phone, orders: 0, paidOrders: 0, spent: 0, firstAt: o.placedAt, lastAt: o.placedAt, venues: [] };
    b.orders += 1;
    if (isPaidSale(o)) b.paidOrders += 1;
    b.spent += collectedOn(o);
    if (o.placedAt < b.firstAt) b.firstAt = o.placedAt;
    if (o.placedAt > b.lastAt) b.lastAt = o.placedAt;
    if (!b.venues.includes(o.venueId)) b.venues.push(o.venueId);
    map.set(key, b);
  }
  return [...map.values()].sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}

/* ------------------------------------------------------------------ settlement */

export type PayoutStatus = "pending" | "confirmed" | "disputed";

export interface Payout {
  id: string;
  venueId: string;
  amount: Minor;
  paidOn: string;
  reference: string;
  note?: string;
  /** The saved payout number it went to, masked; null when paid somewhere else. */
  toNumber: string | null;
  status: PayoutStatus;
  reportedAt: string;
  reportedBy: string;
  resolvedAt?: string;
  disputeReason?: string;
}

export const PAYOUTS: Payout[] = [
  { id: "po_1", venueId: "ven_dsa", amount: 1_200_000, paidOn: "2026-12-08", reference: "BKASH-TRX-9F3K2L", toNumber: "01•••••4821", status: "confirmed", reportedAt: "2026-12-08T13:10:00+06:00", reportedBy: "Rafiq Ahmed", resolvedAt: "2026-12-08T17:42:00+06:00" },
  { id: "po_2", venueId: "ven_kickoff", amount: 900_000, paidOn: "2026-12-10", reference: "BKASH-TRX-7HQ2MZ", toNumber: "01•••••0937", status: "confirmed", reportedAt: "2026-12-10T12:00:00+06:00", reportedBy: "Rafiq Ahmed", resolvedAt: "2026-12-10T20:15:00+06:00" },
  { id: "po_3", venueId: "ven_kickoff", amount: 650_000, paidOn: "2026-12-17", reference: "BKASH-TRX-2LD8XW", toNumber: "01•••••0937", status: "disputed", reportedAt: "2026-12-17T11:30:00+06:00", reportedBy: "Rafiq Ahmed", resolvedAt: "2026-12-18T09:05:00+06:00", disputeReason: "Received ৳5,000, not ৳6,500. Please check the second transfer." },
  { id: "po_4", venueId: "ven_dsa", amount: 750_000, paidOn: "2026-12-20", reference: "BKASH-TRX-5PN4CE", toNumber: "01•••••4821", status: "pending", reportedAt: "2026-12-20T15:20:00+06:00", reportedBy: "Rafiq Ahmed" },
  { id: "po_5", venueId: "ven_goalhouse", amount: 500_000, paidOn: "2026-12-14", reference: "CASH-GH-1412", note: "Paid at the venue", toNumber: null, status: "confirmed", reportedAt: "2026-12-14T19:00:00+06:00", reportedBy: "Nahid Islam", resolvedAt: "2026-12-15T10:00:00+06:00" },
  { id: "po_6", venueId: "ven_goalhouse", amount: 2_500_000, paidOn: "2026-12-19", reference: "CASH-GH-1912", note: "Paid at the venue", toNumber: null, status: "confirmed", reportedAt: "2026-12-19T18:30:00+06:00", reportedBy: "Nahid Islam", resolvedAt: "2026-12-19T21:10:00+06:00" },
  { id: "po_7", venueId: "ven_kickoff", amount: 1_000_000, paidOn: "2026-12-20", reference: "BKASH-TRX-8WE1RT", toNumber: "01•••••0937", status: "confirmed", reportedAt: "2026-12-20T11:45:00+06:00", reportedBy: "Rafiq Ahmed", resolvedAt: "2026-12-20T14:02:00+06:00" },
];

export interface VenueBalance {
  venueId: string;
  /** Collected for this venue, less refunds. */
  collected: Minor;
  /** Commission on what was collected. Comes off on the monthly statement. */
  commission: Minor;
  confirmedPayouts: Minor;
  pendingPayouts: Minor;
  /** Collected less confirmed payouts. Commission is not off it yet. */
  owed: Minor;
  /** Reserved for orders not paid yet. */
  held: Minor;
}

export function balanceOf(venueId: string): VenueBalance {
  let collected = 0;
  let commission = 0;
  let held = 0;
  for (const o of ORDERS) {
    if (o.venueId !== venueId) continue;
    const c = collectedOn(o);
    collected += c;
    if (c > 0) commission += commissionOn(c, o.commissionBps);
    held += reservedOn(o);
  }
  const confirmedPayouts = PAYOUTS.filter((p) => p.venueId === venueId && p.status === "confirmed").reduce((s, p) => s + p.amount, 0);
  const pendingPayouts = PAYOUTS.filter((p) => p.venueId === venueId && p.status === "pending").reduce((s, p) => s + p.amount, 0);
  return { venueId, collected, commission, confirmedPayouts, pendingPayouts, owed: collected - confirmedPayouts, held };
}

export const balances = () => VENUES.map((v) => balanceOf(v.id));

export function creditUsed() {
  const all = balances();
  const owed = all.reduce((s, b) => s + Math.max(0, b.owed), 0);
  const held = all.reduce((s, b) => s + b.held, 0);
  return { owed, held, used: owed + held, limit: MARKETPLACE.creditLimit, left: MARKETPLACE.creditLimit - owed - held };
}

/* ------------------------------------------------------------------ developers */

export type Scope = "availability:read" | "holds:write" | "orders:write" | "orders:read" | "settlement:read" | "settlement:write";

export const SCOPES: { id: Scope; text: string }[] = [
  { id: "availability:read", text: "Read operators, venues, catalogs, slots and prices, and search them." },
  { id: "holds:write", text: "Open carts and hold places in them." },
  { id: "orders:write", text: "Place orders from carts, record what was paid, and save buyers' favourites." },
  { id: "orders:read", text: "Read orders, their receipts and tickets, and buyers' favourites." },
  { id: "settlement:read", text: "Read what you owe and what has been settled." },
  { id: "settlement:write", text: "Report payouts you made to venues. Each one counts once the venue confirms it." },
];

export interface Credential {
  id: string;
  name: string;
  scopes: Scope[];
  createdAt: string;
  createdBy: string;
  lastUsedAt?: string;
  /** End of this day it stops working. */
  expiresOn?: string;
  allowedIps: string[];
  status: "active" | "revoked";
  revokedAt?: string;
  environment: "production" | "staging";
}

export const CREDENTIALS: Credential[] = [
  { id: "cf_90133425aee4a7d6321181f5", name: "Booking server", scopes: ["availability:read", "holds:write", "orders:write", "orders:read", "settlement:read"], createdAt: "2026-12-12T10:05:00+06:00", createdBy: "Turfly", lastUsedAt: "2026-12-22T16:35:14+06:00", allowedIps: ["13.228.71.0/24"], status: "active", environment: "production" },
  { id: "cf_4be10c77d2a9e5f0813c6b2e", name: "Test server", scopes: ["availability:read", "holds:write", "orders:write", "orders:read", "settlement:read", "settlement:write"], createdAt: "2026-11-03T09:00:00+06:00", createdBy: "Turfly", lastUsedAt: "2026-12-21T22:10:00+06:00", expiresOn: "2026-12-31", allowedIps: [], status: "active", environment: "staging" },
  { id: "cf_7a2f9d01c3b84e66f05a1d9c", name: "First test server", scopes: ["availability:read", "orders:read"], createdAt: "2026-11-02T12:00:00+06:00", createdBy: "Turfly", lastUsedAt: "2026-11-30T18:44:00+06:00", allowedIps: [], status: "revoked", revokedAt: "2026-12-12T10:20:00+06:00", environment: "staging" },
];

export type WebhookEventName =
  | "order.fulfilled"
  | "order.failed"
  | "order.expired"
  | "order.payment_stranded"
  | "order.refunded"
  | "statement.issued"
  | "venue.branding_updated";

export const WEBHOOK_EVENTS: { id: WebhookEventName; doThis: string }[] = [
  { id: "order.fulfilled", doThis: "Show the booking as confirmed" },
  { id: "order.failed", doThis: "Refund the buyer if they paid" },
  { id: "order.expired", doThis: "Close the order. The slot is back on sale." },
  { id: "order.payment_stranded", doThis: "Check the reason. Refund, unless it is ACKNOWLEDGEMENT_STUCK." },
  { id: "order.refunded", doThis: "Make sure the buyer got the money back" },
  { id: "statement.issued", doThis: "Read the new statement" },
  { id: "venue.branding_updated", doThis: "Reload the venue's page content" },
];

export interface WebhookEndpoint {
  id: string;
  url: string;
  events: WebhookEventName[];
  status: "enabled" | "disabled";
  createdAt: string;
  /** The last four characters of the signing secret. */
  secretTail: string;
}

export const ENDPOINTS: WebhookEndpoint[] = [
  { id: "we_prod", url: "https://api.turfly.app/hooks/counterfoil", events: WEBHOOK_EVENTS.map((e) => e.id), status: "enabled", createdAt: "2026-12-12T10:30:00+06:00", secretTail: "9c4e" },
  { id: "we_stage", url: "https://staging-api.turfly.app/hooks/counterfoil", events: ["order.fulfilled", "order.failed", "order.expired"], status: "disabled", createdAt: "2026-11-03T09:30:00+06:00", secretTail: "1a07" },
];

export interface WebhookDelivery {
  id: string;
  /** Counterfoil-Event-Id: remember it and skip repeats. */
  eventId: string;
  event: WebhookEventName;
  endpointId: string;
  at: string;
  orderId?: string;
  status: "delivered" | "retrying" | "failed";
  attempts: number;
  /** The marketplace server's answer to the last attempt. */
  responseCode: number | null;
  ms: number | null;
  nextAttemptAt?: string;
}

function buildDeliveries(): WebhookDelivery[] {
  const out: WebhookDelivery[] = [];
  let n = 0;
  for (const o of ORDERS) {
    for (const e of o.events) {
      if (!e.webhook) continue;
      n += 1;
      const at = Date.parse(e.at);
      /* Two deliveries struggled: the marketplace's server was down for a while on 19 Dec. */
      const bad = n === 9 || n === 10;
      const failed = n === 31;
      out.push({
        id: `wd_${pad(n, 3)}`,
        eventId: `evt_${Math.floor(at / 1000).toString(36)}${pad(n, 3)}`,
        event: e.webhook,
        endpointId: "we_prod",
        at: e.at,
        orderId: o.id,
        status: failed ? "failed" : bad ? "retrying" : "delivered",
        attempts: failed ? 9 : bad ? 3 : 1,
        responseCode: failed ? 500 : bad ? 503 : 200,
        ms: failed || bad ? 10_000 : 90 + ((n * 37) % 260),
        nextAttemptAt: bad ? iso(at + 3 * HOUR) : undefined,
      });
    }
  }
  return out;
}

/** Newest first. Delivered webhooks are kept for 30 days. */
export const DELIVERIES: WebhookDelivery[] = buildDeliveries();

export interface ApiCall {
  requestId: string;
  at: string;
  method: "GET" | "POST" | "DELETE";
  /** With placeholders, as the panel keeps it: bodies and query strings are not kept. */
  path: string;
  status: number;
  ms: number;
  credentialId: string;
  errorCode?: string;
}

/* One buyer's path through the API, as the real log shows it. */
const FLOW: { method: ApiCall["method"]; path: string; ms: [number, number] }[] = [
  { method: "POST", path: "/rails/v2/auth/token", ms: [60, 140] },
  { method: "GET", path: "/rails/v2/venues/{venue_id}", ms: [70, 110] },
  { method: "GET", path: "/rails/v2/venues/{venue_id}/branding", ms: [60, 100] },
  { method: "GET", path: "/rails/v2/catalogs", ms: [130, 190] },
  { method: "GET", path: "/rails/v2/catalogs/{catalog_id}", ms: [110, 150] },
  { method: "GET", path: "/rails/v2/catalogs/{catalog_id}/slots", ms: [300, 420] },
  { method: "POST", path: "/rails/v2/quotes", ms: [420, 560] },
  { method: "GET", path: "/rails/v2/next-slots", ms: [260, 440] },
  { method: "POST", path: "/rails/v2/carts", ms: [180, 260] },
  { method: "POST", path: "/rails/v2/carts/{cart_id}/lines", ms: [240, 380] },
  { method: "POST", path: "/rails/v2/orders", ms: [520, 760] },
  { method: "POST", path: "/rails/v2/orders/{order_id}/payments", ms: [610, 900] },
  { method: "GET", path: "/rails/v2/orders/{order_id}", ms: [90, 140] },
];

function uuid(r: () => number) {
  const h = () => Math.floor(r() * 16).toString(16);
  const s = (k: number) => Array.from({ length: k }, h).join("");
  return `${s(8)}-${s(4)}-4${s(3)}-${"89ab"[Math.floor(r() * 4)]}${s(3)}-${s(12)}`;
}

function buildCalls(): ApiCall[] {
  const rand = mulberry32(355);
  const out: ApiCall[] = [];
  let t = RAILS_NOW - 5 * MIN;
  for (let session = 0; session < 22; session++) {
    const cred = session % 5 === 3 ? CREDENTIALS[1].id : CREDENTIALS[0].id;
    const steps = session % 3 === 0 ? FLOW.length : 3 + Math.floor(rand() * 6);
    for (let s = steps - 1; s >= 0; s--) {
      const f = FLOW[s];
      let status = f.method === "POST" && f.path.endsWith("/orders") ? 201 : f.method === "POST" && f.path.endsWith("/carts") ? 201 : 200;
      let errorCode: string | undefined;
      const r = rand();
      if (f.path.endsWith("/lines") && r < 0.25) [status, errorCode] = [409, "CAPACITY_UNAVAILABLE"];
      else if (f.path.endsWith("/payments") && r < 0.15) [status, errorCode] = [422, "BELOW_MIN_SETTLE"];
      else if (f.path.endsWith("/token") && r < 0.08) [status, errorCode] = [401, "PARTNER_CREDENTIALS_INVALID"];
      else if (s > 0 && r > 0.975) [status, errorCode] = [401, "TOKEN_INVALID"];
      const [lo, hi] = f.ms;
      out.push({
        requestId: uuid(rand),
        at: iso(t),
        method: f.method,
        path: f.path,
        status,
        ms: Math.round(lo + rand() * (hi - lo)),
        credentialId: cred,
        errorCode,
      });
      t -= (1 + rand() * 9) * 1000;
    }
    t -= (6 + rand() * 50) * MIN;
  }
  return out;
}

/** Newest first. Kept for 14 days; bodies and query strings are not kept. */
export const API_CALLS: ApiCall[] = buildCalls();

/** What the errors mean and what to do, from the integration guide. */
export const ERROR_CODES: Record<string, string> = {
  PARTNER_CREDENTIALS_INVALID: "Wrong or revoked credential.",
  TOKEN_INVALID: "Token expired. Get a new one and retry.",
  NOT_FOUND: "Not listed with this marketplace.",
  CAPACITY_UNAVAILABLE: "The slot is gone. Pick another time.",
  CART_VENUE_MISMATCH: "That catalog is at another venue.",
  CART_HOLD_LIMIT_REACHED: "The 15 minutes are up. Start a new cart.",
  CREDIT_LIMIT_EXCEEDED: "Pay the venues, or ask Counterfoil to raise the limit.",
  DOWNSTREAM_UNAVAILABLE: "Outcome unknown. Retry with the same Idempotency-Key.",
  BELOW_MIN_SETTLE: "First payment too small.",
  PAYMENT_OUT_OF_RANGE: "More than is left to pay.",
  INVENTORY_GONE: "Slot lost. Refund the buyer.",
  ALREADY_PAID: "Nothing left to pay. Refund this payment.",
  SCOPE_DENIED: "The credential needs another scope.",
  CONFLICT: "That reference was already used with other details.",
};

/** Limits and timings, as the service runs them. */
export const LIMITS: { what: string; value: string }[] = [
  { what: "Slot hold in a cart", value: "5 minutes, renewed on each cart change, up to 15 minutes in total" },
  { what: "Access token", value: "15 minutes. There is no refresh token: ask for a new one." },
  { what: "Requests per credential", value: "600 a minute, 20,000 an hour, 200,000 a day" },
  { what: "Credit limit until one is set", value: "৳1 lakh in production" },
  { what: "A payment that keeps failing to apply", value: "Tried 12 times, then marked stuck. It is still retried after that." },
  { what: "Webhook retries", value: "9 attempts over about two days. Your server has 10 seconds to answer." },
  { what: "Kept in this panel", value: "API calls for 14 days, delivered webhooks for 30 days" },
];

/* ------------------------------------------------------------------ venue pages */

export type FieldKind = "text" | "long_text" | "image" | "gallery" | "link" | "list";

export const FIELD_KINDS: { id: FieldKind; label: string; help: string }[] = [
  { id: "text", label: "Text", help: "A line of text, up to 200 characters." },
  { id: "long_text", label: "Formatted text", help: "Paragraphs with bold text and lists." },
  { id: "image", label: "Image", help: "One picture, such as a cover or a logo." },
  { id: "gallery", label: "Gallery", help: "Up to twelve pictures, in order." },
  { id: "link", label: "Link", help: "A web address, such as a map or a video." },
  { id: "list", label: "List", help: "Short items, such as facilities." },
];

export interface BrandField {
  id: string;
  label: string;
  kind: FieldKind;
  help: string;
  /** Archived fields keep their content but are not on the page. */
  archived: boolean;
  /** How many venues have filled it in. */
  filled: number;
}

export const BRAND_FIELDS: BrandField[] = [
  { id: "bf_name", label: "Name", kind: "text", help: "How the venue is named on this marketplace", archived: false, filled: 4 },
  { id: "bf_cover", label: "Cover image", kind: "image", help: "Wide, at least 1600 pixels across", archived: false, filled: 3 },
  { id: "bf_logo", label: "Logo", kind: "image", help: "Square, on a plain background", archived: false, filled: 3 },
  { id: "bf_gallery", label: "Gallery", kind: "gallery", help: "The pitch, the changing rooms, the parking", archived: false, filled: 2 },
  { id: "bf_about", label: "About", kind: "long_text", help: "What makes the venue worth the trip", archived: false, filled: 3 },
  { id: "bf_facilities", label: "Facilities", kind: "list", help: "Floodlights, showers, parking…", archived: false, filled: 2 },
  { id: "bf_map", label: "Map link", kind: "link", help: "A Google Maps link to the entrance", archived: false, filled: 4 },
  { id: "bf_offer", label: "Opening offer", kind: "text", help: "Retired after the launch week", archived: true, filled: 1 },
];

/* ------------------------------------------------------------------ settings */

export interface ContactNumber {
  id: string;
  /** Null = the marketplace's own line. */
  venueId: string | null;
  country: string;
  number: string;
  label: string;
}

export const CONTACTS: ContactNumber[] = [
  { id: "cn_1", venueId: null, country: "+880", number: "1711-204580", label: "Support line" },
  { id: "cn_2", venueId: "ven_dsa", country: "+880", number: "1819-332104", label: "Front desk" },
  { id: "cn_3", venueId: "ven_kickoff", country: "+880", number: "1915-778012", label: "Night manager" },
];

export type Role = "owner" | "manager" | "finance" | "developer";

export const ROLES: { id: Role; label: string; can: string }[] = [
  { id: "owner", label: "Owner", can: "Everything, including the team." },
  { id: "manager", label: "Manager", can: "Sees the marketplace and sets commission." },
  { id: "finance", label: "Finance", can: "Sees what is owed and reports payouts." },
  { id: "developer", label: "Developer", can: "Manages API credentials and webhooks, reads the call log." },
];

export interface Member {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: "active" | "invited";
  lastActiveAt?: string;
  invitedAt?: string;
}

export const TEAM: Member[] = [
  { id: "tm_1", name: "Turfly", email: "owner@turfly.app", role: "owner", status: "active", lastActiveAt: "2026-12-22T16:31:00+06:00" },
  { id: "tm_2", name: "Nahid Islam", email: "nahid@turfly.app", role: "manager", status: "active", lastActiveAt: "2026-12-22T12:05:00+06:00" },
  { id: "tm_3", name: "Rafiq Ahmed", email: "rafiq@turfly.app", role: "finance", status: "active", lastActiveAt: "2026-12-20T15:22:00+06:00" },
  { id: "tm_4", name: "Sadia Noor", email: "sadia@turfly.app", role: "developer", status: "invited", invitedAt: "2026-12-21T10:00:00+06:00" },
];
