import type { Market } from "../_market/market";
import { CARD_RATES, PLANS } from "./plans";

/* The pricing page. Bangladesh: the entitlement table in the sales deck (src/app/deck/_slides/Sales.tsx).
   United States: counterfoil.app/pricing, read 27 December 2026. */

export type Cell = string | boolean;
export type Group = { title: string; rows: { label: string; cells: Cell[] }[] };
type Content = {
  title: string;
  lead: string;
  columns: { name: string; price: string }[];
  groups: Group[];
  note: string;
  included: { title: string; body: string }[];
  faq: { q: string; a: string }[];
};

const tk = (n: number) => `৳${n.toLocaleString("en-US")}`;
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const rate = (n: number) => `${n.toFixed(1)}% + 30¢`;

export const PRICING: Record<Market, Content> = {
  bd: {
    title: "Plans that stay the same as you sell more.",
    lead: "Four plans in taka, and one for events. Start free; every limit is in the table below.",
    columns: [...PLANS.bd.map((p) => ({ name: p.name, price: p.monthly ? `${tk(p.monthly)} a month` : "Free" })), { name: "Events", price: "6% of ticket revenue" }],
    groups: [
      { title: "People and places", rows: [{ label: "Team seats", cells: ["1", "3", "10", "25", "Unlimited"] }, { label: "Locations", cells: ["1", "1", "2", "3", "Unlimited"] }] },
      {
        title: "Messages, forms and waivers",
        rows: [
          { label: "Forms", cells: [false, "1", "10", "25", false] },
          { label: "SMS, email and form replies, a month", cells: ["500 SMS", "1,000", "3,000", "5,000", "Pay as you go"] },
          { label: "Waivers, a month", cells: [false, "250", "1,000", "2,000", "Pay as you go"] },
        ],
      },
      {
        title: "Selling more",
        rows: [
          { label: "Agents and kitchen display", cells: [false, `Add ${tk(990)}`, true, true, false] },
          { label: "Memberships, retail, food and drink", cells: [false, true, true, true, "Retail only"] },
        ],
      },
      { title: "Developers and support", rows: [{ label: "API", cells: [false, "Store", "Full", "Full", "Full"] }, { label: "Support", cells: ["Chat", "Chat", "Priority chat", "Phone", "Phone"] }] },
    ],
    note: "Past the allowance, SMS runs from ৳0.75 down to ৳0.60 a message and waivers from ৳1.50 down to ৳1.00, falling as the plan grows. Lite can add SMS for ৳490 a month.",
    included: [
      { title: "The office and the till", body: "Counterfoil OS for the office and Counterfoil Go for the counter and the gate come with every plan." },
      { title: "One live capacity", body: "A place sold at one counter, or online, is gone everywhere else." },
      { title: "Bangla and English", body: "The till speaks both, on every screen." },
      { title: "Local payments", body: "bKash, Bangla QR, SSLCOMMERZ, Stripe for cards abroad, a card terminal and cash." },
      { title: "The same product", body: "What changes from plan to plan is how many people, places and messages it carries." },
      { title: "No cut of your tickets", body: "A monthly plan costs the same at ten tickets or ten thousand. Only the Events plan charges a share." },
    ],
    faq: [
      { q: "Is there a free plan?", a: "Yes. Lite is free, month to month: one seat and one location, with 500 SMS a month and chat support. Add the rest when you are ready." },
      { q: "What does paying yearly save?", a: `Two months. Starter is ${tk(29900)} a year, Growth ${tk(99900)} and Advanced ${tk(149900)}.` },
      { q: "Does Counterfoil take a cut of my tickets?", a: "Not on the monthly plans: they cost the same whether you sell ten tickets or ten thousand. The Events plan is the exception, at 6% of ticket revenue with nothing monthly." },
      { q: "What happens when I use up the SMS, email or waiver allowance?", a: `Past the allowance they are charged per unit, and the rate falls as the plan grows: SMS from ৳0.75 down to ৳0.60 a message, waivers from ৳1.50 down to ৳1.00. Lite can add SMS for ${tk(490)} a month.` },
      { q: "Which payments can my guests use?", a: "bKash, Bangla QR, SSLCOMMERZ, Stripe for cards abroad, a card terminal and cash." },
      { q: "Can I see it on my own venue first?", a: "Yes. Book a demo and we will walk through it on the way you actually sell." },
    ],
  },
  us: {
    title: "Flat plans. No per-booking surcharge.",
    lead: "Four plans in dollars. Start free for 30 days, then pay $1 a month for your first three months.",
    columns: PLANS.us.map((p) => ({ name: p.name, price: `${usd(p.monthly)} a month` })),
    groups: [
      { title: "People and places", rows: [{ label: "Staff accounts", cells: ["3", "10", "20", "Unlimited"] }, { label: "Locations", cells: ["1", "3", "10", "Unlimited"] }, { label: "Bookings, tickets and members", cells: ["Unlimited", "Unlimited", "Unlimited", "Unlimited"] }] },
      {
        title: "Card processing",
        rows: [
          { label: "Online", cells: CARD_RATES.map((r) => rate(r.online)) },
          { label: "In person", cells: CARD_RATES.map((r) => rate(r.counter)) },
          { label: "With another payment provider", cells: ["2.0%", "1.0%", "0.6%", "0.2%"] },
        ],
      },
      {
        title: "Messages, forms and waivers",
        rows: [
          { label: "Text messages", cells: ["From $9 a month", "From $9 a month", "Included", "Included"] },
          { label: "Forms", cells: ["3", "10", "50", "Unlimited"] },
          { label: "Form replies, a month", cells: ["100", "500", "2,500", "10,000"] },
          { label: "Waivers", cells: [false, "From $9 a month", "250 included", "1,000 included"] },
        ],
      },
      {
        title: "Selling, developers and support",
        rows: [
          { label: "Kitchen display", cells: [false, true, true, true] },
          { label: "API", cells: [false, "Checkout", "Full", "Full"] },
          { label: "Chat and email support, 24/7", cells: [true, true, "Priority", "Priority"] },
          { label: "Priority phone support", cells: [false, false, false, true] },
        ],
      },
    ],
    note: "Past the allowance, a text message costs from $0.0160 down to $0.0120 and a form reply from $0.0100 down to $0.0070, falling as the plan grows.",
    included: [
      { title: "The office and the register", body: "Counterfoil OS for the office and Counterfoil Go for the counter and the gate come with every plan." },
      { title: "One live capacity", body: "A place sold at one register, or online, is gone everywhere else." },
      { title: "Your own Stripe account", body: "You are the merchant of record, and card sales settle directly to your bank." },
      { title: "Sales tax by line", body: "Set your rate once. Every line and every receipt shows its tax." },
      { title: "Unlimited bookings", body: "Sell as many tickets, bookings and memberships as you have room for." },
      { title: "No per-booking surcharge", body: "The plan costs the same at ten tickets or ten thousand. Card sales pay the processing rate above." },
    ],
    faq: [
      { q: "Is there a free trial?", a: "Yes, 30 days. After that every plan is $1 a month for the first three months, then its normal price." },
      { q: "What does paying yearly save?", a: `Starter comes down from ${usd(39)} to ${usd(33)} a month, Growth from ${usd(109)} to ${usd(91)}, Advanced from ${usd(399)} to ${usd(333)} and Enterprise from ${usd(1499)} to ${usd(1249)}, when you pay for the year at once.` },
      { q: "Does Counterfoil add a fee to each booking?", a: "No. There is no per-booking surcharge. You pay card processing on what you sell by card, at your plan's rate." },
      { q: "Who holds my money?", a: "You do. Payments run on Stripe in an account that belongs to you, so sales settle directly to your bank. Stripe sets the payout schedule for your account." },
      { q: "What happens if a guest disputes a charge?", a: "You are the merchant of record, so a dispute is between you, the guest and their bank, and it is taken from your Stripe balance while it is open. The order in Counterfoil shows what was bought, when it was paid and whether the ticket was scanned." },
      { q: "What price does a guest see?", a: "The full one. Federal rules require live-event tickets to show the total price, mandatory fees included, from the start. Counterfoil adds none of its own to the ticket, and sales tax is shown before the guest pays." },
      { q: "Which payments can my guests use?", a: "Cards, Apple Pay and Google Pay online. Cards, Cash App Pay and cash at the counter." },
      { q: "Can I see it on my own venue first?", a: "Yes. Book a demo and we will walk through it on the way you actually sell." },
    ],
  },
};
