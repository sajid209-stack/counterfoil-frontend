import type { Market } from "../_market/market";
import { local } from "../_market/words";
import type { ShotSpec } from "../_components/page";

/* Compare pages. Every fact about another company comes from that company's own
   website, read 15 December 2026 and linked under each page (SOURCES_READ). The
   Bangladesh-payments line is the one difference that holds against all six: none
   of their sites lists bKash, Nagad or Bangla QR.
   Owner rule (2026-12-15): say nothing about Counterfoil's own fees; on price,
   Counterfoil is "reasonable, in taka". Claims about Counterfoil are checked against
   this app. Left out: waivers and messaging (upcoming), offline mode (not built). */

export const SOURCES_READ = "15 December 2026";

export type Competitor = {
  slug: string;
  name: string;
  /** One line, in their own terms. */
  desc: string;
  builtFor: string;
  /** How they charge, as their own pages state it. */
  pricing: string;
  inPerson: string;
  /** Where they are genuinely strong. Fair to them, so sales can be trusted. */
  strong: { title: string; body: string }[];
  sources: { label: string; href: string }[];
};

export const COMPETITORS: Competitor[] = [
  {
    slug: "fareharbor",
    name: "FareHarbor",
    desc: "Online booking and business management for tours, activities, rentals and attractions.",
    builtFor: "Tours, activities, rentals and attractions.",
    pricing: "A booking fee on each booking, paid by the guest unless FareHarbor agrees otherwise with the operator.",
    inPerson: "Dock, a point-of-sale app with kiosk and staff modes.",
    strong: [
      { title: "Scale", body: "More than 20,000 companies, by its own count." },
      { title: "Walk-ups", body: "Dock sells at a kiosk or with staff." },
    ],
    sources: [
      { label: "fareharbor.com", href: "https://fareharbor.com" },
      { label: "FareHarbor Dock", href: "https://fareharbor.com/dock/" },
    ],
  },
  {
    slug: "rocketrez",
    name: "RocketRez",
    desc: "A revenue platform for attractions: tickets, food, retail, memberships and guest marketing.",
    builtFor: "Large attractions in the US and Canada: waterparks, theme parks, zoos, aquariums and boat tours.",
    pricing: "Quoted per venue: a fixed fee, or per ticket, or a share of sales.",
    inPerson: "Its own point of sale, and QR entry at gates and rides.",
    strong: [
      { title: "Large attractions", body: "Gates, rides, food and memberships in one product." },
      { title: "At the gate", body: "QR entry with ride-level rules." },
    ],
    sources: [
      { label: "rocketrez.com", href: "https://www.rocketrez.com" },
      { label: "RocketRez pricing", href: "https://www.rocketrez.com/pricing" },
    ],
  },
  {
    slug: "tripworks",
    name: "TripWorks",
    desc: "A booking platform for tour and activity operators, with schedules, capacity, waivers and check-in.",
    builtFor: "Tour and activity operators.",
    pricing: "A booking fee added to the guest's total, set per sales channel.",
    inPerson: "QR codes, kiosks, mobile apps and mobile check-in.",
    strong: [
      { title: "Made for tours", body: "Built around tour and activity operators." },
      { title: "Check-in and waivers", body: "Managed alongside the booking." },
    ],
    sources: [{ label: "tripworks.com", href: "https://tripworks.com" }],
  },
  {
    slug: "bookeo",
    name: "Bookeo",
    desc: "Booking software for appointments, classes and courses, and tours and activities, sold as a monthly subscription.",
    builtFor: "Appointments, classes, courses, tours and activities.",
    pricing: "A monthly subscription. Its own page says it charges no commissions and no fees on bookings.",
    inPerson: "Records in-store and phone bookings, with a point-of-sale payment system.",
    strong: [
      { title: "No fees on bookings", body: "A flat monthly subscription, by its own page." },
      { title: "Three product lines", body: "Appointments, classes and tours, each with its own setup." },
    ],
    sources: [
      { label: "bookeo.com", href: "https://www.bookeo.com" },
      { label: "Bookeo for tours", href: "https://www.bookeo.com/tours/" },
    ],
  },
  {
    slug: "resova",
    name: "Resova",
    desc: "Activity booking software for escape rooms, tours, museums and family entertainment centres.",
    builtFor: "Activity venues such as escape rooms, museums and family entertainment centres.",
    pricing: "Published plans from free upwards. The free plan carries a fee per booking, and the venue decides who pays it.",
    inPerson: "Point of sale on its Plus and Enterprise plans.",
    strong: [
      { title: "Published plans", body: "Including a free plan to start with." },
      { title: "Activity venues", body: "Escape rooms, axe throwing and family entertainment." },
    ],
    sources: [{ label: "Resova pricing", href: "https://resova.com/pricing/" }],
  },
  {
    slug: "xola",
    name: "Xola",
    desc: "A booking and marketing system for tours and attractions, with point of sale, ticketing and gated entry.",
    builtFor: "Tours and attractions.",
    pricing: "No subscription. A partner fee is charged to the guest on every purchase.",
    inPerson: "Point of sale, ticketing and gated entry for walk-ups.",
    strong: [
      { title: "Walk-ups", body: "Point of sale, ticketing and gated entry in one product." },
      { title: "No subscription", body: "The cost travels with each purchase." },
    ],
    sources: [
      { label: "xola.com", href: "https://www.xola.com" },
      { label: "Xola pricing", href: "https://www.xola.com/pricing" },
    ],
  },
];

/** Counterfoil's column in the side-by-side table. Price stays general by owner rule. */
export const COUNTERFOIL_ROW = {
  builtFor: "Venues of every kind: heritage sites, courts, classes, tours, events, cinemas and spas.",
  pricing: "Reasonable plans in taka, sized to your venue.",
  inPerson: "Counterfoil Go: a till, a gate scanner and check-in on a phone or tablet.",
  bdPayments: "bKash, Bangla QR, cards and cash, in taka.",
};

/** What their own website lists for Bangladesh. Checked for all six on SOURCES_READ. */
export const THEIR_BD_PAYMENTS = "None listed on its website.";

export const COMPARE_ROWS = [
  { key: "builtFor", label: "Built for" },
  { key: "pricing", label: "How it charges" },
  { key: "inPerson", label: "In person" },
  { key: "bdPayments", label: "Bangladesh payments" },
] as const;

export type Reason = {
  title: string;
  body: (c: Competitor) => string;
  ours: string;
  points: { title: string; body?: string }[];
  shot: ShotSpec;
};

const BD: Reason[] = [
  {
    title: "Made for how Bangladesh pays.",
    body: (c) => `${c.name}'s own website does not list bKash, Nagad or Bangla QR.`,
    ours: "Counterfoil takes bKash, Bangla QR, cards and cash in taka, on your own storefront and at the counter, with a VAT receipt for every sale.",
    points: [
      { title: "Priced in taka", body: "Reasonable plans, sized to your venue." },
      { title: "Bangla and English", body: "Every screen of the till, in both." },
    ],
    shot: { kind: "browser", name: "web-storefront-dark", alt: "A venue's own storefront for Lalbagh Fort with Book tickets, instant confirmation, tickets by SMS and pay with bKash, card or Bangla QR." },
  },
  {
    title: "Every kind of booking, one catalog.",
    body: (c) => `${c.name} is built for ${c.builtFor.charAt(0).toLowerCase()}${c.builtFor.slice(1)}`,
    ours: "Counterfoil sells timed entry, sessions, fields and courts, lanes by the minute, therapists, tours with guides and seat maps from one catalog, with one live count of what is left.",
    points: [
      { title: "Catalog, orders and customers", body: "In one app, with one login." },
      { title: "Memberships and points", body: "Plans, renewals and member prices at the till." },
    ],
    shot: { kind: "browser", name: "os-catalog", alt: "Counterfoil OS with Dashboard, Calendar, Orders, Customers, Memberships, Sequences, Catalog, Analytics and Finances in the sidebar, and the catalog list." },
  },
  {
    title: "Built for the counter and the gate.",
    body: (c) => `${c.name} in person: ${c.inPerson}`,
    ours: "Counterfoil Go runs on the phone or tablet you already have: sell at the counter, scan at the gate and check guests in by name, from the same live capacity as the storefront.",
    points: [
      { title: "A till for the counter", body: "Tickets, sessions and add-ons from one screen." },
      { title: "A scanner for the gate", body: "Let in or refused, readable at a glance." },
      { title: "Check-in by name", body: "Search by name, booking code or phone." },
    ],
    shot: { kind: "phone", name: "go-scan", alt: "Counterfoil Go scan result reading Let in, General Admission Adult, ticket for 9 Dec." },
  },
];

/** In the United States the first reason is who holds the money, said of Counterfoil alone. */
const MONEY: Reason = {
  title: "The money goes to your bank.",
  body: () => "",
  ours: "Card payments run on Stripe in an account that belongs to you. You are the merchant of record, and sales settle directly to your bank.",
  points: [
    { title: "Priced in dollars", body: "Reasonable plans, sized to your venue." },
    { title: "Sales tax by line", body: "On every sale, at the register and online." },
  ],
  shot: { kind: "browser", name: "web-storefront-dark", alt: "A venue's own storefront" },
};
export const REASONS: Record<Market, Reason[]> = { bd: BD, us: [MONEY, ...local("us", BD.slice(1))] };

export const MOVING = [
  { title: "Talk to us", body: "A 30-minute walkthrough on your real venue, so we can see how you sell today." },
  { title: "We set up your catalogue and schedule", body: "Your tickets, tiers, sessions, resources and prices, built with you." },
  { title: "Train the counter", body: "Staff learn the till and the scanner on the devices they already carry." },
  { title: "Go live", body: "Open the storefront and start selling from one live capacity." },
];
