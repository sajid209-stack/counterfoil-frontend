import type { Market } from "../_market/market";

/* The two price lists. Bangladesh: the sales deck (src/app/deck/_slides/Sales.tsx).
   United States: counterfoil.app/pricing, read 27 December 2026. */

export type Plan = {
  name: string;
  who: string;
  monthly: number;
  /** Bangladesh bills this once a year; in the United States it is the monthly price when a year is paid at once. */
  yearly: number;
  /** How many people can sell at once, and at how many places. */
  seats: number;
  locations: number;
  lines: string[];
};

const ANY = Infinity;

export const PLANS: Record<Market, Plan[]> = {
  bd: [
    { name: "Lite", who: "One counter, getting started", monthly: 0, yearly: 0, seats: 1, locations: 1, lines: ["1 seat · 1 location", "500 SMS a month", "Chat support"] },
    { name: "Starter", who: "A venue with a few staff", monthly: 2990, yearly: 29900, seats: 3, locations: 1, lines: ["3 seats · 1 location", "1,000 SMS, emails and form replies", "250 waivers a month", "Memberships, retail, food & drink"] },
    { name: "Growth", who: "Several counters, or two sites", monthly: 9990, yearly: 99900, seats: 10, locations: 2, lines: ["10 seats · 2 locations", "3,000 SMS, emails and form replies", "1,000 waivers a month", "Agents and kitchen display", "Full API, priority chat"] },
    { name: "Advanced", who: "Groups and busy operations", monthly: 14990, yearly: 149900, seats: 25, locations: 3, lines: ["25 seats · 3 locations", "5,000 SMS, emails and form replies", "2,000 waivers a month", "Agents and kitchen display", "Full API, phone support"] },
  ],
  us: [
    { name: "Starter", who: "A small business with a few staff", monthly: 39, yearly: 33, seats: 3, locations: 1, lines: ["3 staff accounts · 1 location", "Unlimited bookings and members", "Cards online 3.9% + 30¢", "Chat and email, 24/7"] },
    { name: "Growth", who: "A growing business, or up to three sites", monthly: 109, yearly: 91, seats: 10, locations: 3, lines: ["10 staff accounts · 3 locations", "Cards online 3.5% + 30¢", "Kitchen display", "Checkout API", "Chat and email, 24/7"] },
    { name: "Advanced", who: "Operations at scale", monthly: 399, yearly: 333, seats: 20, locations: 10, lines: ["20 staff accounts · 10 locations", "Cards online 3.2% + 30¢", "Text messages included", "Full API", "Priority support, 24/7"] },
    { name: "Enterprise", who: "Large groups and attractions", monthly: 1499, yearly: 1249, seats: ANY, locations: ANY, lines: ["Unlimited staff and locations", "Cards online 2.9% + 30¢", "Unlimited forms", "Full API", "Priority phone support"] },
  ],
};

/** How each country's list is worded where the two differ. */
export const TERMS = {
  bd: {
    per: { monthly: "per month", yearly: "per year" },
    places: [{ id: 1, label: "1", text: "1 location" }, { id: 2, label: "2", text: "2 locations" }, { id: 3, label: "3", text: "3 locations" }, { id: 4, label: "4+", text: "4 or more locations" }],
    more: "More",
    strip: { name: "Events", who: "For event organisers", figure: "6%", what: "of ticket revenue, nothing monthly", lines: ["Unlimited seats and locations", "Pay as you go on every meter", "Full API"] },
    note: "SMS, email, form replies and waivers come with an allowance in every plan; past it they are charged per unit, and the rate falls as the plan grows.",
  },
  us: {
    per: { monthly: "per month", yearly: "per month, billed yearly" },
    places: [{ id: 1, label: "1", text: "1 location" }, { id: 3, label: "2–3", text: "2 or 3 locations" }, { id: 10, label: "4–10", text: "4 to 10 locations" }, { id: 11, label: "11+", text: "11 or more locations" }],
    more: "Enterprise",
    strip: { name: "To start", who: "On every plan", figure: "$1", what: "a month for your first three months", lines: ["30 days free first", "Flat plans", "No per-booking surcharge"] },
    note: "Card processing is charged on what you sell by card, and the rate falls as the plan grows. Every rate is on the pricing page.",
  },
} as const;

/** What a card sale costs in the United States: a share of the sale and a fixed 30¢. */
export const CARD_RATES: { plan: string; online: number; counter: number }[] = [
  { plan: "Starter", online: 3.9, counter: 4.5 },
  { plan: "Growth", online: 3.5, counter: 3.9 },
  { plan: "Advanced", online: 3.2, counter: 4.7 },
  { plan: "Enterprise", online: 2.9, counter: 3.5 },
];
export const CARD_FIXED = 0.3;
