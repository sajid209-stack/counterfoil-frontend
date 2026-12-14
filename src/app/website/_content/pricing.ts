import { PLANS, taka } from "../_sections/PricingData";

/* Pricing page content. Every figure is the Bangladesh price list in
   _sections/PricingData.ts or the entitlement table in the sales deck
   (src/app/deck/_slides/Sales.tsx, "What each plan includes"). */

export type Cell = string | boolean;
export const COLUMNS = ["Lite", "Starter", "Growth", "Advanced", "Events"] as const;
export const COLUMN_PRICE = [...PLANS.map((p) => (p.monthly === 0 ? "Free" : `${taka(p.monthly)} a month`)), "6% of ticket revenue"];

export type Group = { title: string; rows: { label: string; cells: [Cell, Cell, Cell, Cell, Cell] }[] };

export const GROUPS: Group[] = [
  {
    title: "People and places",
    rows: [
      { label: "Team seats", cells: ["1", "3", "10", "25", "Unlimited"] },
      { label: "Locations", cells: ["1", "1", "2", "3", "Unlimited"] },
    ],
  },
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
      { label: "Agents and kitchen display", cells: [false, `Add ${taka(990)}`, true, true, false] },
      { label: "Memberships, retail, food and drink", cells: [false, true, true, true, "Retail only"] },
    ],
  },
  {
    title: "Developers and support",
    rows: [
      { label: "API", cells: [false, "Store", "Full", "Full", "Full"] },
      { label: "Support", cells: ["Chat", "Chat", "Priority chat", "Phone", "Phone"] },
    ],
  },
];

export const INCLUDED = [
  { title: "The admin app and the till", body: "Counterfoil OS for the office and Counterfoil Go for the counter and the gate come with every plan." },
  { title: "One live capacity", body: "A place sold at one counter, or online, is gone everywhere else. Two counters cannot sell the same seat." },
  { title: "Bangla and English", body: "The till speaks both, on every screen." },
  { title: "Local payments", body: "bKash, Bangla QR, SSLCOMMERZ, Stripe for cards abroad, a card terminal and cash. Prices, VAT and change are worked in taka." },
  { title: "No feature held back", body: "What changes from plan to plan is how many people, places and messages it carries." },
  { title: "No cut of your tickets", body: "A monthly plan costs the same whether you sell ten tickets or ten thousand. Only the Events plan charges a share." },
];

export const FAQ: { q: string; a: string }[] = [
  {
    q: "What does each plan cost?",
    a: `Lite is free. Starter is ${taka(2990)} a month, Growth ${taka(9990)} and Advanced ${taka(14990)}. The Events plan is 6% of ticket revenue with nothing monthly.`,
  },
  {
    q: "Is there a free plan?",
    a: "Yes. Lite is free, month to month: one seat and one location, with 500 SMS a month and chat support. Add the rest when you are ready.",
  },
  {
    q: "What does paying yearly save?",
    a: `Two months. Starter is ${taka(29900)} a year, Growth ${taka(99900)} and Advanced ${taka(149900)}.`,
  },
  {
    q: "Does Counterfoil take a cut of my tickets?",
    a: "Not on the monthly plans: they cost the same whether you sell ten tickets or ten thousand. The Events plan is the exception, at 6% of ticket revenue with nothing monthly.",
  },
  {
    q: "What happens when I use up the SMS, email or waiver allowance?",
    a: `Past the allowance they are charged per unit, and the rate falls as the plan grows: SMS from ৳0.75 down to ৳0.60 a message, waivers from ৳1.50 down to ৳1.00. Lite can add SMS for ${taka(490)} a month.`,
  },
  {
    q: "Which payments can my guests use?",
    a: "bKash, Bangla QR, SSLCOMMERZ, Stripe for cards abroad, a card terminal and cash.",
  },
  {
    q: "Can I see it on my own venue first?",
    a: "Yes. Book a demo and we will walk through it on the way you actually sell.",
  },
];
