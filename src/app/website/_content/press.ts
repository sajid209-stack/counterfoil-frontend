import type { Market } from "../_market/market";

/* The newsroom. The five announcements are the company's own, from counterfoil.app/press/news (read 28 December 2026): dates,
   figures and the quote are theirs, wording lightly trimmed. `bd`: news of the Bangladesh service only. */

export type Release = { slug: string; kind: string; date: string; iso: string; title: string; lead: string; body: string[]; list?: { title: string; items: string[] }; quote?: { text: string; who: string }; more?: { title: string; href: string }; art: "concert" | "gallery" | "orders" | "playzone" | "dashboard"; bd?: boolean; source: string };

const news = (s: string) => `https://counterfoil.app/press/news/${s}`;

export const RELEASES: Release[] = [
  {
    slug: "bkash-payments", kind: "Partnership", date: "June 6, 2025", iso: "2025-06-06", art: "orders", bd: true, source: news("bkash-integration"),
    title: "Counterfoil and bKash: payment built into every checkout",
    lead: "bKash is now part of every Counterfoil checkout, online and at the gate, beside cards.",
    body: ["Counterfoil is partnering with bKash to bring its payments to operators as part of the checkout they already use. Guests can pay with bKash on a venue's own page or at the counter, and the sale lands in the same reports as every card payment."],
    list: { title: "What it means for operators", items: ["One-tap bKash payment from any device", "Instant settlement, reported beside card payments", "Nothing extra to build: switch it on from the dashboard"] },
    more: { title: "How payments work", href: "/website/platform/sell/payments" },
  },
  {
    slug: "storyland", kind: "Customer", date: "June 2, 2025", iso: "2025-06-02", art: "playzone", source: news("storyland-activity-center"),
    title: "Storyland picks Counterfoil for its activity centres",
    lead: "Bookings, ticketing, the counter and memberships across every Storyland location now run on one system.",
    body: ["Storyland, a growing activity centre brand, has chosen Counterfoil to run bookings, ticketing, point of sale and member management across all of its locations.", "The team had been using four separate tools for online bookings, gate scanning, the gift shop and memberships. Counterfoil replaces all four, with stock and places shared across every way they sell."],
    quote: { text: "We needed a system that could keep up with how fast our centers are opening. Counterfoil gives our team one view of every guest, ticket, and dollar.", who: "Operations Lead, Storyland" },
    more: { title: "Counterfoil for play zones", href: "/website/solutions/play" },
  },
  {
    slug: "version-2", kind: "Product", date: "June 1, 2025", iso: "2025-06-01", art: "dashboard", source: news("version-2-release"),
    title: "Counterfoil Version 2",
    lead: "A rebuilt point of sale, memberships as part of the product, a new checkout and a calendar that knows about rooms and people.",
    body: ["Version 2 is the largest release in the company's history. It lays the ground for what comes next, and reached every customer over the following 30 days with nothing for them to do: data, integrations and settings moved by themselves."],
    list: { title: "What is new", items: ["Point of sale, rebuilt: three times faster than the first version", "Memberships with tiers and renewals", "A checkout made for phones first, 40% faster on average", "Calendar 2.0, which prevents clashes between bookings that share a resource"] },
    more: { title: "See the platform", href: "/website/platform" },
  },
  {
    slug: "50000-tickets", kind: "Milestone", date: "April 12, 2025", iso: "2025-04-12", art: "concert", source: news("50000-tickets-sold"),
    title: "50,000 tickets sold on Counterfoil",
    lead: "Operators using Counterfoil have together sold their 50,000th ticket.",
    body: ["The number of active operators has grown threefold from one quarter to the next, across seven kinds of venue, among them adventure parks, museums, escape rooms and tours.", "Thank you to every operator who chose us. The next 500,000 are right around the corner."],
    list: { title: "In numbers", items: ["More than 50,000 tickets sold", "Three times as many active operators, quarter over quarter", "Seven kinds of venue"] },
    more: { title: "The venues we work with", href: "/website/solutions" },
  },
  {
    slug: "art-pix-gallery", kind: "Customer", date: "November 27, 2024", iso: "2024-11-27", art: "gallery", source: news("art-pix-gallery"),
    title: "Counterfoil launches at a 3D art gallery",
    lead: "Art Pix Gallery runs its timed entry, member programme and gift shop on Counterfoil.",
    body: ["Art Pix Gallery, a 3D art destination, has opened its doors on Counterfoil. Entry, memberships and the gift shop now run on a single platform."],
    list: { title: "What changed", items: ["Timed-entry tickets with a live count of places", "Members sign up on their phone at the gate, with perks the same day", "A gift shop counter that shares its stock with the online checkout"] },
    more: { title: "Counterfoil for exhibitions", href: "/website/solutions/workshops" },
  },
];
export const releasesFor = (market: Market) => RELEASES.filter((r) => market === "bd" || !r.bd);

export const BOILER = [
  { label: "One line", text: "Counterfoil is the operating system for places that sell time, from the first ticket to the last guest out." },
  { label: "Short", text: "Counterfoil is the operating system for the experience economy. Museums, adventure parks, escape rooms, tours and other venues use it to sell tickets and bookings, run the counter and the gate, and see the day in one place. It started in 2024." },
  { label: "Full", text: "Counterfoil is the operating system for the experience economy: adventure parks, museums, escape rooms, tour operators, farms, and every other venue people leave their houses for. It replaces the patchwork of tools operators have pieced together over the last decade with one platform that runs the whole visit, from ticket sale to last guest out. Counterfoil started in 2024 and ships every week." },
];
