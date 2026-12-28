/* American words for pages written for Bangladesh. `say` looks for the whole sentence first (SENTENCES), then swaps names,
   sports, spellings and money inside it. A new line on the site that names a wallet, a price, a person or a place in
   Bangladesh needs nothing here if a rule below covers it; `npm run check:market` fails on the ones that slip through. */
import type { Market } from "./market";
import { RATE, money } from "./market";

/** Sentences that need more than a swapped word. */
const SENTENCES: Record<string, string> = {
  // home
  "Free to start. No cut of your tickets on a monthly plan.": "Free for 30 days. Flat plans, no per-booking surcharge.",
  "Cash, bKash, Bangla QR or card, in full or in part. It works out the change.": "Cash, card or Cash App Pay, in full or in part. It works out the change.",
  "Cash, cards, bKash and Bangla QR, part payments tracked.": "Cards through Stripe, cash and Cash App Pay, part payments tracked.",
  "Cards through Stripe, a card terminal, cash, and the local wallets where you operate, such as bKash and Bangla QR in Bangladesh. Prices, tax and change are worked in your currency.":
    "Cards, Apple Pay and Google Pay online, and cards, Cash App Pay and cash at the counter. Payments run on Stripe, in your own Stripe account, so sales settle to your bank.",
  "Not on the monthly plans: they cost the same whether you sell ten tickets or ten thousand. The Events plan is the exception, at 6% of ticket revenue with nothing monthly.":
    "No. Plans are flat and there is no per-booking surcharge. You pay card processing on what you sell by card, and the rate is on the pricing page.",
  "10:00": "10:00 AM",
  "14:00": "2:00 PM",
  "English and Bangla today, on every screen of the till.": "English, on every screen of the register and the office.",
  "Start with Lite, which is free: one seat and one location. Add the rest when you are ready.": "Start free for 30 days. After that it is $1 a month for your first three months, then the price of the plan you picked.",
  // online sales
  "Every venue gets a public storefront in its own name and colours. Guests pick a date, pay with bKash, a card or Bangla QR, and get a ticket with a QR code.":
    "Every venue gets a public storefront in its own name and colors. Guests pick a date, pay by card, Apple Pay or Google Pay, and get a ticket with a QR code.",
  "With bKash, a card or Bangla QR. Cash is for the counter.": "By card, Apple Pay or Google Pay. Cash is for the counter.",
  "bKash, card or Bangla QR.": "Card, Apple Pay or Google Pay.",
  "bKash, card or Bangla QR at checkout.": "Card, Apple Pay or Google Pay at checkout.",
  // payments
  "Take payment the way guests pay.": "Take every payment. Keep your own Stripe account.",
  "Cash, bKash, Nagad, Rocket, Bangla QR and cards at the counter and online, all recorded on one order. Part payments stay on the books until the balance is taken.":
    "Cards, Apple Pay and Google Pay online; cards, Cash App Pay and cash at the counter. Every sale lands on one order, and card money settles straight to your bank.",
  "Take cash, bKash, Nagad, Rocket, Bangla QR and cards on one order, with part payments, refunds and VAT receipts in your name.":
    "Card payments that run on Stripe in your own account, with cash, part payments, refunds and sales tax on one order.",
  "bKash, Nagad, Rocket, Bangla QR, cards and cash": "Cards, Apple Pay, Google Pay, Cash App Pay and cash",
  "Cash, bKash, Nagad, Rocket, Bangla QR and cards. Online checkout offers bKash, card and Bangla QR.":
    "Cards, Cash App Pay and cash at the counter. Online checkout offers card, Apple Pay and Google Pay.",
  "Receipts and VAT in your name.": "Receipts and sales tax in your name.",
  "A tax invoice with your logo, address and BIN, line by line, with discounts and VAT shown. Print it or send it.":
    "A receipt with your logo and address, line by line, with discounts and sales tax shown. Print it or send it.",
  "Your logo, address and BIN": "Your logo, address and tax ID",
  "80 mm roll, 58 mm roll or A4": "Wide roll, narrow roll or a full page",
  "VAT per line": "Sales tax per line",
  "Every line has a tax class that you set, for example standard, reduced or exempt, and receipts show the VAT.":
    "You set the rate for where you trade, and mark what is reduced or exempt. Every line carries its own tax, and receipts show it. Filing stays with you or your accountant.",
  "Local ways to pay": "Ways to pay",
  // solutions
  "Your event page takes bKash, cards and Bangla QR, confirms instantly and texts the ticket.": "Your event page takes cards, Apple Pay and Google Pay, confirms instantly and texts the ticket.",
  "Events plan": "Total price up front",
  "6% of ticket revenue with nothing monthly, for organisers who prefer it.": "What a guest sees on your page is what the ticket costs, with sales tax shown before they pay.",
  "Unlimited seats": "Every tier counted",
  "The Events plan has unlimited seats and locations.": "Each tier has its own count, and all of them draw on one capacity.",
  // compare
  "Reasonable plans in taka, sized to your venue.": "Flat monthly plans in dollars, sized to your venue.",
  "Made for how Bangladesh pays.": "The money goes to your bank.",
  "Counterfoil takes bKash, Bangla QR, cards and cash in taka, on your own storefront and at the counter, with a VAT receipt for every sale.":
    "Counterfoil runs card payments on Stripe, in an account that belongs to you. You are the merchant of record, and sales settle directly to your bank.",
  "Priced in taka": "Flat monthly plans",
  "Reasonable plans, sized to your venue.": "Flat monthly plans, sized to your venue.",
  "Bangla and English": "Tax worked out by line",
  "Every screen of the till, in both.": "Set your rate once; every receipt shows it.",
  "bKash, Bangla QR, cards and cash, in taka.": "Cards through your own Stripe account, Cash App Pay and cash.",
  "Bangladesh payments": "Payments",
  // pages
  "The venues Counterfoil runs: heritage sites, turfs, classes, tours, events, cinemas, play zones, spas and workshops.":
    "The venues Counterfoil runs: historic sites, sports fields, classes, tours, events, theaters, family fun centers, spas and workshops.",
  "Heritage sites and museums": "Historic sites and museums",
  "Turfs and courts": "Fields and courts",
  "Bowling and play zones": "Bowling and family fun",
  "Cinemas and planetariums": "Movie theaters and planetariums",
  "Timed entry that holds up on a holiday.": "Timed entry that holds up on a holiday weekend.",
  "Tills are tablets paired to a counter, sign in with a PIN, and lock themselves when idle.": "Registers are tablets paired to a counter, sign in with a PIN, and lock themselves when idle.",
};

/** Names and phrases, longest first. */
const NAMES: [string, string][] = [
  // said twice, these stay as they are
  ["flag football", "flag football"], ["Flag football", "Flag football"],
  // people
  ["Karim", "Kevin"], ["Nadia", "Natalie"], ["Sadia", "Sarah"],
  ["Rahim Uddin", "Ryan Mitchell"], ["Nusrat Jahan", "Olivia Bennett"], ["Nabila Anjum", "Naomi Foster"], ["Imran Hossain", "Daniel Cohen"], ["Nadia Islam", "Natalie Brooks"], ["Jamal Hossain", "Jamal Harris"], ["Shila Akter", "Sheila Adams"],
  ["Ayesha Siddika", "Emily Parker"], ["Kamrul Hasan", "Carlos Rivera"], ["Rafiqul Islam", "Robert Ortiz"], ["Tanvir Rahman", "Trevor Banks"],
  ["Maliha Chowdhury", "Molly Chen"], ["Imtiaz Karim", "Isaac Klein"], ["Sadia Afrin", "Sarah Flynn"], ["Rafi Ahmed", "Rafael Alvarez"],
  ["Omar Haque", "Owen Hart"], ["Babul Karim", "Ben Keller"], ["Kazi Nabil", "Nick Kemp"],
  ["Imran H.", "Daniel C."], ["Tanvir R.", "Trevor B."], ["Sadia A.", "Sarah F."], ["Nusrat J.", "Olivia B."], ["Rafi A.", "Rafael A."],
  ["Ayesha S.", "Emily P."], ["Imtiaz K.", "Isaac K."], ["Nabila A.", "Naomi F."], ["Maliha C.", "Molly C."], ["Omar H.", "Owen H."],
  ["Rafiqul I.", "Robert O."], ["Babul K.", "Ben K."], ["Kazi N.", "Nick K."], ["Dhanmondi XI", "Chelsea XI"], ["Dhanmondi FC", "Astoria United"],
  // places and what they sell
  ["Port City Turf Arena", "Palisades Sports Fields"], ["Nogor Baul: The Return", "Harbor Lights: The Return"], ["Threads of the Delta", "Threads of the Valley"], ["Old City by boat", "Harbor by boat"], ["pitches", "fields"],
  ["Lalbagh Heritage Attractions", "Hudson Heritage Attractions"], ["Lalbagh Fort", "Fort Hudson"],
  ["A three-day Sundarbans trip departing Khulna Launch Ghat", "A three-day harbor trip departing Long Wharf"],
  ["Turf, football and futsal", "Turf, soccer and flag football"], ["turf cup", "soccer cup"], ["Courts and turf", "Courts and fields"],
  ["Futsal", "Soccer"], ["futsal", "soccer"], ["Football", "Soccer"], ["football", "soccer"], ["Cricket", "Flag football"], ["cricket", "flag football"],
  ["Badminton", "Pickleball"], ["badminton", "pickleball"], ["Turf", "Field"], ["turf", "field"],
  ["Shoe hire", "Shoe rental"], ["shoe hire", "shoe rental"], ["Stalls", "Orchestra"], ["stalls", "orchestra"], ["Bibs", "Pinnies"],
  ["at the jetty", "at the dock"], ["jetty", "dock"],
  ["Weaving and craft workshops", "Pottery and craft workshops"], ["Premium oils", "Hot stones"], ["premium oils", "hot stones"],
  ["Cinemas", "Movie theaters"], ["cinemas", "movie theaters"], ["Cinema", "Movie theater"], ["Heritage sites", "Historic sites"], ["heritage sites", "historic sites"],
  // paying
  ["pays by bKash, card or Bangla QR", "takes cards, Apple Pay and Google Pay"], ["in cash, bKash or Bangla QR", "in cash, by card or with Cash App Pay"],
  ["bKash, Bangla QR, cards and cash", "Cards, Cash App Pay and cash"],
  ["standard VAT", "standard sales tax"], ["VAT", "sales tax"],
  ["Tax invoice", "Receipt"], ["tax invoice", "receipt"], ["in taka", "in dollars"],
  ["tickets by SMS and email", "tickets by text and email"], ["Tickets by SMS and email", "Tickets by text and email"], ["tickets by SMS", "tickets by text"], ["Tickets by SMS", "Tickets by text"], ["by SMS", "by text"], ["SMS and email", "Text messages and email"], ["bib set", "pinnie set"], ["greys", "grays"],
  // American for the same thing
  ["Tills", "Registers"], ["tills", "registers"], ["Till", "Register"], ["till", "register"], ["queue", "line"], ["Queue", "Line"],
  ["a basket", "a cart"], ["basket", "cart"],
  ["Colours", "Colors"], ["colours", "colors"], ["Colour", "Color"], ["colour", "color"], ["Recolour", "Recolor"], ["coloured", "colored"],
  ["catalogues", "catalogs"], ["catalogue", "catalog"], ["Catalogue", "Catalog"], ["Enrolment", "Enrollment"], ["enrolment", "enrollment"],
  ["organisers", "organizers"], ["organiser", "organizer"], ["per cent", "percent"], ["Play zones", "Family fun centers"], ["play zones", "family fun centers"], ["Help centre", "Help center"], ["centres", "centers"], ["centre", "center"], ["Centre", "Center"],
  ["Cancelled", "Canceled"], ["cancelled", "canceled"], ["grey", "gray"], ["Grey", "Gray"], ["programme", "program"], ["17:00", "5:00 PM"],
];
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const TABLE = new Map(NAMES);
const PARTS = new RegExp(`(?<![A-Za-z])(?:${[...TABLE.keys()].sort((a, b) => b.length - a.length).map(esc).join("|")})(?![A-Za-z])`, "g");
const PRICE = /৳(\d[\d,]*(?<!,)(?:\.\d+)?)|(\d[\d,]*) taka/g;
const DATE = /\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g;

function american(text: string) {
  // Addresses, file paths and ids are not words.
  if (/^(\/|#|https?:|[a-z]+-[a-z0-9-]+$)/.test(text)) return text;
  return (
    SENTENCES[text] ??
    text
      .replace(PARTS, (m, at: number) => {
        const to = TABLE.get(m) ?? m;
        // VAT is always in capitals, so its place in the sentence decides.
        return m === "VAT" && (at === 0 || /[.:] $/.test(text.slice(0, at))) ? "Sales tax" : to;
      })
      .replace(PRICE, (_, a, b) => money.us(Number((a ?? b).replace(/,/g, "")) / RATE))
      .replace(DATE, "$2 $1")
  );
}

/** Fields that name something for the program, not for the reader. */
const KEYS = new Set(["icon", "id", "slug", "cover", "art", "solution", "source", "apply"]);

export const say = (market: Market, text: string) => (market === "us" ? american(text) : text);

/** Content of any shape with its strings said in this country's words. Icons and elements pass through untouched, and a
 *  function's answer is said too. */
export function local<T>(market: Market, value: T): T {
  if (market === "bd") return value;
  if (typeof value === "string") return american(value) as T;
  if (typeof value === "function") return ((...a: unknown[]) => local(market, (value as (...x: unknown[]) => unknown)(...a))) as T;
  if (Array.isArray(value)) return value.map((v) => local(market, v)) as T;
  if (!value || typeof value !== "object" || "$$typeof" in value) return value;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, KEYS.has(k) ? v : local(market, v)])) as T;
}
