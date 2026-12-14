import type { ShotSpec } from "./shot";

/* Compare pages. The three reasons are Counterfoil's own published positioning
   (counterfoil.app/compare/*, rendered 2026-12-13). We add no claims about the
   other company beyond that text. Where a reason says something about Counterfoil
   itself, it is checked against this app. Left out: "offline-resilient flows"
   (offline mode is not built; PROJECT_LOG.md). */

export const COMPETITORS = [
  { slug: "fareharbor", name: "FareHarbor" },
  { slug: "rocketrez", name: "RocketRez" },
  { slug: "tripworks", name: "TripWorks" },
  { slug: "bookeo", name: "Bookeo" },
  { slug: "resova", name: "Resova" },
  { slug: "xola", name: "Xola" },
] as const;

export type Reason = { title: string; body: (name: string) => string; ours: string; points: { title: string; body?: string }[]; shot: ShotSpec; cta?: { label: string; href: string } };

export const REASONS: Reason[] = [
  {
    title: "Lower processing rates, no booking fee.",
    body: (n) => `${n} layers a per-booking fee on top of card processing, as Counterfoil's own comparison puts it. The more you sell, the more you keep.`,
    ours: "On Counterfoil's monthly plans the price is the same whether you sell ten tickets or ten thousand. Only the Events plan takes a share, 6% of ticket revenue with nothing monthly.",
    points: [
      { title: "Flat monthly plans in taka", body: "Lite is free; paid plans start at ৳2,990 a month." },
      { title: "Your own booking page", body: "Guests pay by bKash, card or Bangla QR." },
    ],
    shot: { kind: "browser", name: "web-storefront", alt: "A venue's own booking page for Lalbagh Fort with Book tickets, instant confirmation, tickets by SMS and pay with bKash, card or Bangla QR." },
    cta: { label: "See pricing", href: "/website/pricing" },
  },
  {
    title: "One platform, not five.",
    body: (n) => `${n} sells you bookings; you still need a POS, a waiver tool, an email tool, and a loyalty tool. Counterfoil does all of it in one login.`,
    ours: "Bookings, the counter till, memberships and customer records live in one admin app, one login and one record of what each guest has bought.",
    points: [
      { title: "Catalog, orders and customers", body: "In one app." },
      { title: "Memberships and points", body: "Plans, renewals and member prices at the till." },
      { title: "Waivers and messages", body: "Counted in every plan's allowance." },
    ],
    shot: { kind: "browser", name: "os-catalog", alt: "Counterfoil OS with Dashboard, Calendar, Orders, Customers, Memberships, Sequences, Catalog, Analytics and Finances in the sidebar, and the catalog list." },
  },
  {
    title: "Built for in-person.",
    body: () => "POS, scanners and mobile check-in, designed around the gate and the counter, not just the dashboard.",
    ours: "Counterfoil Go runs on a phone or tablet at the counter and the gate: sell, scan a ticket and check guests in.",
    points: [
      { title: "A till for the counter", body: "Tickets, sessions and add-ons from one screen." },
      { title: "A scanner for the gate", body: "Let in or refused, readable at a glance." },
      { title: "Check-in by name", body: "Search by name, booking code or phone." },
    ],
    shot: { kind: "phone", name: "go-scan", alt: "Counterfoil Go scan result reading Let in, General Admission Adult, ticket for 9 Dec." },
  },
];

export const MOVING = [
  { title: "Talk to us", body: "A 30-minute walkthrough on your real venue, so we can see how you sell today." },
  { title: "We set up your catalogue and schedule", body: "Your tickets, tiers, sessions, resources and prices, built with you." },
  { title: "Train the counter", body: "Staff learn the till and the scanner on the devices they already carry." },
  { title: "Go live", body: "Open the booking page and start selling from one live capacity." },
];
