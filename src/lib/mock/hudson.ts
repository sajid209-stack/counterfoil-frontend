/* ───────────────────────────────────────────────────────────────────────────
   Hudson Heritage Attractions — the default demo, as a New York business.

   The US website shows a US venue on every screen, and it has to be the whole
   product: memberships, holds, marketplaces, stock, offers and a month of
   sales. Writing a second catalogue of that size by hand would mean keeping
   two in step, so this one is made from the first (lib/mock/data): the same
   records with every name, place, product and photograph swapped, and every
   price divided by 25, which lands on real US prices ($20 adult entry, $40 a
   bowling hour, $120 a massage). Sales are generated afresh with US tax, US
   customers and US ways to pay.

   A word added to the default demo that is local to Bangladesh needs a line in
   WORDS. Like data.ts, nothing outside `src/lib/api/client.ts` imports this.
   ────────────────────────────────────────────────────────────────────────── */
import { buildOrderLines, type LineInput } from "@/lib/orderMath";
import type { Order, TaxConfig } from "@/lib/api/types";

export const HUDSON_SLUG = "fort-hudson";
/** One dollar for every ৳25. */
const RATE = 25;
const TAX_PCT = 8.875;

const PEOPLE: [string, string][] = [
  // staff
  ["Rahim Uddin", "Ryan Mitchell"], ["Nadia Islam", "Natalie Brooks"], ["Karim Hossain", "Kevin Hayes"], ["Tania Akter", "Tara Collins"],
  ["Imran Chowdhury", "Ian Chambers"], ["Sabbir Ahmed", "Sam Avery"], ["Farhana Yasmin", "Fiona Yates"], ["Jamal Hossain", "Jamal Harris"],
  ["Ruma Begum", "Rachel Bennett"], ["Arif Rahman", "Aaron Reed"], ["Shila Akter", "Sheila Adams"], ["Mizanur Rahman", "Miles Reynolds"],
  ["Ayesha Siddiqua", "Ashley Simmons"],
  // customers, in the generator's order (see `roster`)
  ["Ayesha Siddika", "Emily Parker"], ["Tanvir Ahmed", "Marcus Hill"], ["Nusrat Jahan", "Olivia Bennett"], ["Rafiqul Islam", "Robert Ortiz"],
  ["Sadia Rahman", "Grace Kim"], ["Imran Hossain", "Daniel Cohen"], ["Farhana Haque", "Hannah Hughes"], ["Mahmudul Karim", "Michael Grant"],
  ["Shirin Akter", "Sophia Rossi"], ["Zahid Chowdhury", "David Sullivan"], ["Rumana Begum", "Rosa Martinez"], ["Sabbir Alam", "Jordan Ellis"],
  ["Nabila Anjum", "Naomi Foster"], ["Kamrul Hasan", "Carlos Rivera"], ["Tasnim Ferdous", "Chloe Nguyen"], ["Arif Mahmud", "Andre Wallace"],
  ["Sumaiya Islam", "Samantha Price"], ["Habibur Rahman", "Henry Walsh"], ["Farhana Hoque", "Hanna Hughes"],
  // elsewhere
  ["Rehana Chowdhury", "Laura Sullivan"], ["Tahmid Chowdhury", "Tom Sullivan"], ["Zara Chowdhury", "Zoe Sullivan"],
  ["Rahima ", "Claire "], ["Arnob ", "Leo "],
  ["Mohammad Abdur Rahman Chowdhury", "Christopher Alexander Montgomery"],
  ["Tanvir Rahman", "Trevor Banks"], ["Maliha Chowdhury", "Molly Chen"], ["Imtiaz Karim", "Isaac Klein"], ["Sadia Afrin", "Sarah Flynn"], ["Rafi Ahmed", "Rafael Alvarez"],
];

const WORDS: [string, string][] = [
  ...PEOPLE,
  // the business
  ["Lalbagh Heritage Attractions", "Hudson Heritage Attractions"], ["Lalbagh Fort's", "Fort Hudson's"], ["Lalbagh Fort", "Fort Hudson"], ["lalbagh-fort", HUDSON_SLUG],
  ["Lalbagh+Fort+Dhaka", "Hudson+River+New+York"], ["lalbagh-heritage", "hudson-heritage"], ["example.com/lalbagh", "example.com/hudson"], ["lalbagh.example", "hudsonheritage.example"],
  ["Ahsan Manzil Museum", "Riverside House Museum"], ["ahsan-manzil", "riverside-house"], ["ahsanmanzil@", "museum@"], ["Baldha Garden", "Orchard Garden"],
  ["Lalbagh Rd", "1 Battery Road"], ["Kumartoli", "18 River Street"], ["\"Wari\"", "\"40 Orchard Lane\""], ["\"Dhaka\"", "\"New York\""], ["\"Bangladesh\"", "\"United States\""],
  ["Asia/Dhaka", "America/New_York"],
  ["Four hundred years of Dhaka, open most days", "Two hundred years on the Hudson, open most days"],
  ["An unfinished Mughal fort in the middle of the old city: a garden, a hammam, a mosque and the tomb of Pari Bibi.", "A stone fort above the river: ramparts, a parade ground, a walled garden and the officers' barracks."],
  ["The Pink Palace, on the river", "The white house, on the river"],
  ["The Nawab of Dhaka's riverside residence, restored and open at weekends. Twenty-three rooms, a domed hall, and an evening film in the courtyard.", "A shipbuilder's riverside home, restored and open on weekends. Twenty-three rooms, a grand hall, and an evening film in the courtyard."],
  ["WELCOME10", "WELCOME10"], ["Sunbeams School — Class 6", "Lincoln Elementary — Grade 6"], ["City Tours Ltd", "Big Apple Tours"],
  ["averylongdomainname.com.bd", "averylongdomainname.com"], ["mohammad.abdur.rahman.chowdhury", "christopher.alexander.montgomery"], ["Moving out of Dhaka.", "Moving out of state."],
  // what it sells
  ["Grand Heritage Architectural Walking Tour of Old Dhaka with Rooftop Iftar Experience", "Grand Heritage Architectural Walking Tour of Lower Manhattan with Rooftop Dinner Experience"],
  ["Played on the outdoor field — which futsal shares, so booking one takes the other off sale.", "Played on the outdoor field — which soccer shares, so booking one takes the other off sale."],
  ["Futsal", "Soccer"], ["futsal", "soccer"], ["Cricket", "Flag Football"], ["cricket", "flag football"], ["Badminton", "Pickleball"], ["badminton", "pickleball"],
  ["Bib set", "Pinnie set"], ["Shoe hire", "Shoe rental"], ["programme", "program"], ["Stalls", "Orchestra"], ["Championship Court 1 — Centre (Covered)", "Championship Court 1 — Center (Covered)"],
  // events
  ["Nogor Baul: The Return", "Harbor Lights: The Return"], ["Nogor Baul", "Harbor Lights"], ["Army Stadium, Dhaka", "Riverfront Amphitheater, New York"], ["Army Stadium", "Riverfront Amphitheater"], ["Banani, Dhaka 1213", "Pier Road, New York, NY 10014"],
  ["Thirty years of Bangla rock", "Thirty years of American rock"], ["Arbovirus", "Static Bloom"], ["Shonar Bangla Circus", "Copper State Circus"], ["Meghdol", "Paper Kites Club"], ["Cryptic Fate", "Night Ferry"], ["Bay of Bengal", "Bay of Echoes"],
  ["First 20 metres", "First 60 feet"], ["washrooms", "restrooms"], ["washroom", "restroom"],
  ["Chattogram Turf Cup", "Palisades Turf Cup"], ["Chattogram Turf", "Palisades Turf"], ["Port City Turf Arena", "Palisades Turf Arena"], ["Agrabad, Chattogram", "Yonkers, New York"], ["\u09f3200,000", "$8,000"],
  ["Agrabad FC", "Yonkers FC"], ["Halishahar United", "Astoria United"], ["Patenga Rovers", "Bay Ridge Rovers"], ["CEPZ Athletic", "Harlem Athletic"], ["Khulshi Sporting", "Riverdale Sporting"], ["Bakalia Boys", "Red Hook Boys"], ["Chawkbazar XI", "Chelsea XI"], ["Pahartali Kings", "Hillside Kings"],
  ["Sylhet Tech Summit 2026", "Albany Tech Summit 2026"], ["Building for the next hundred million", "Building for the next hundred million"], ["Sylhet International Convention Centre", "Albany Convention Hall"], ["Airport Road, Sylhet 3100", "State Street, Albany, NY 12207"],
  ["Farhana Rahman", "Fiona Ramsey"], ["CTO, bKash", "CTO, Northline Pay"], ["Head of Platform, Pathao", "Head of Platform, Crosstown"], ["Dr. Nusrat Jahan", "Dr. Nora Jensen"], ["Bangladesh Bank — regulation track", "Payments policy — regulation track"], ["Founder, ShopUp", "Founder, Stockroom"],
  ["Sadia Islam", "Sienna Ingram"], ["Director of Engineering, Robi", "Director of Engineering, Relaycom"], ["Arif Hossain", "Adam Holt"], ["Partner, Anchorless Bangladesh", "Partner, Keel Ventures"],
  ["Sylhet Digital Forum", "Hudson Valley Digital Forum"], ["across Sylhet", "across the Hudson Valley"], ["\"bKash\"", "\"Northline Pay\""], ["\"Pathao\"", "\"Crosstown\""], ["Brac Bank", "Tidewater Bank"], ["Robi Axiata", "Relaycom"], ["\"ShopUp\"", "\"Stockroom\""], ["Sylhet Chamber of Commerce", "Capital Region Chamber"], ["SUST Computer Science", "Upstate Computer Science"], ["Kite Games", "Kite Games"],
  ["Threads of the Delta", "Threads of the Valley"], ["Bengal Gallery of Fine Arts", "Riverside Gallery of Art"], ["Bengal Arts Centre", "Riverside Arts Center"], ["Dhanmondi, Dhaka 1209", "West Street, New York, NY 10014"], ["Shireen Haque", "Sharon Hale"], ["Runa Islam", "Ruth Isaacs"], ["Kamrul Hasan Jr.", "Calvin Hart Jr."], ["Ayesha Sultana", "Alice Summers"], ["Bengal Foundation", "Riverside Foundation"],
  ["Sundarbans: Three Days on the Water", "Harbor to Cape: Three Days on the Water"], ["Khulna to Kotka and back, on a live-aboard", "Boston to Provincetown and back, on a live-aboard"], ["Departs Khulna Launch Ghat", "Departs Long Wharf"], ["Rupsha, Khulna", "Long Wharf, Boston, MA 02110"],
  ["Three days through the world's largest mangrove forest, sleeping on board.", "Three days down the coast to the Cape, sleeping on board."], ["Khulna launch ghat, 7:00 AM", "Long Wharf, Boston, 7:00 AM"], ["Khulna launch ghat", "Long Wharf"],
  ["Breakfast as we cast off down the Rupsha.", "Breakfast as we cast off across the harbor."], ["Harbaria", "Stellwagen Bank"], ["Boardwalk through the mangrove. First crocodile, if the tide is kind.", "Slow engines over the feeding grounds. First whales, if the sea is kind."],
  ["Kotka watchtower", "Race Point Light"], ["Up before the sun for the canopy from above.", "Up before the sun for the dunes from above."], ["Jamtola beach", "Provincetown Harbor"], ["An hour's walk through the forest to open sea.", "An hour's walk through the dunes to open sea."],
  ["Engines off. Dinner on deck, and the forest making its own noise.", "Engines off. Dinner on deck, and the harbor making its own noise."], ["Karamjal", "Plymouth"], ["Crocodile and spotted deer breeding centre.", "Ashore for the waterfront and the old town."],
  ["Open deck, mattress and mosquito net.", "Open deck, bunk and blankets."], ["Sleep under the net on deck", "Sleep under the stars on deck"], ["Forest permit and guides", "Harbor fees and guides"], ["Is there a permit?", "Are harbor fees extra?"], ["Included. We file it for you with your booking.", "No. They are in the price you see."], ["All meals and tea", "All meals and coffee"], ["berth, fan and window", "berth, heat and window"],
  ["DHAKA UNDERGROUND", "BROOKLYN UNDERGROUND"], ["Tejgaon industrial area, Dhaka", "Bushwick, Brooklyn"], ["Tejgaon", "Bushwick"], ["SUBCONTINENT", "SUBLEVEL"], ["RIA b2b TAAL", "RIA b2b TAYLOR"],
];

/** The photographs that show Bangladesh, and what takes their place. The rest are generic scenes and stay. */
const P = "/demo/hudson/";
const PHOTOS: Record<string, [file: string, alt: string]> = {
  "/demo/pages/admission-1.jpg": ["fort-1.jpg", "A stone fort with red roofs above a gravel path"],
  "/demo/pages/admission-2.jpg": ["fort-2.jpg", "Stone barracks with a red roof across a wide yard"],
  "/demo/pages/garden-1.jpg": ["garden-1.jpg", "A paved garden court between clipped hedges"],
  "/demo/pages/garden-2.jpg": ["courtyard.jpg", "Visitors crossing the lawn inside a stone fort"],
  "/demo/pages/gardentour-1.jpg": ["garden-2.jpg", "A gravel path running through a wooden gate into the trees"],
  "/demo/pages/reentry-1.jpg": ["arches.jpg", "A long run of brick arches inside a fort"],
  "/seed/tour.jpg": ["house.jpg", "A white clapboard house with green shutters and a flag in the fall"],
  "/seed/winter.jpg": ["gallery-1.jpg", "Visitors in a bright museum gallery with a skylight"],
  "/seed/cricket.jpg": ["field.jpg", "A wide green playing field edged with trees"],
  "/seed/bowling.jpg": ["bowling.jpg", "Polished bowling lanes under a painted ceiling"],
  "/demo/pages/textile-3.jpg": ["gallery-2.jpg", "A tall gallery with a glass roof"],
  "/demo/pages/textile-4.jpg": ["gallery-1.jpg", "Visitors in a bright museum gallery with a skylight"],
  "/demo/pages/sundarbans-1.jpg": ["harbor-1.jpg", "Harbor boats tied up below city towers"],
  "/demo/pages/sundarbans-2.jpg": ["harbor-2.jpg", "A schooner under sail in the harbor"],
  "/demo/pages/sundarbans-3.jpg": ["harbor-3.jpg", "Two sloops heeling in a light wind"],
  "/demo/pages/sundarbans-4.jpg": ["harbor-4.jpg", "A busy harbor with the city behind it"],
  "/demo/pages/sundarbans-5.jpg": ["harbor-5.jpg", "City towers at first light, mirrored in the harbor"],
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const TABLE = new Map(WORDS.map(([from, to]) => [from.replace(/"/g, ""), to.replace(/"/g, "")]));
/** Words written with quotes above are swapped only where they are the whole value: "Dhaka" the city, not the start of a name. */
const WHOLE = new Set(WORDS.filter(([from]) => from.startsWith("\"")).map(([from]) => from.replace(/"/g, "")));
const PARTS = new RegExp([...TABLE.keys()].filter((k) => !WHOLE.has(k)).sort((a, b) => b.length - a.length).map(esc).join("|"), "g");
/** Record ids and file paths are not words: "/seed/badminton.jpg" and "prd_cricket" stay as they are. */
const say = (s: string) => (/^(\/|[a-z]+_)\S*$/.test(s) ? s : WHOLE.has(s) ? (TABLE.get(s) ?? s) : s.replace(PARTS, (m) => TABLE.get(m) ?? m));

const MONEY = new Set(["price", "cost", "priceDelta", "basePrice", "extensionPrice", "amount", "maxDiscountAmount", "minSubtotal"]);
const MONEY_MAPS = new Set(["providerPremiums", "priceOverrides"]);
const usd = (n: number) => Math.round(n / RATE);

/** Any records of the default demo, in American. */
export function american<T>(value: T, key = ""): T {
  if (typeof value === "string") return say(value) as T;
  if (typeof value === "number") return (MONEY.has(key) ? usd(value) : value) as T;
  if (Array.isArray(value)) return value.map((v) => american(v)) as T;
  if (!value || typeof value !== "object") return value;
  const row = value as Record<string, unknown>;
  if (typeof row.url === "string" && PHOTOS[row.url]) return { ...row, url: P + PHOTOS[row.url][0], alt: PHOTOS[row.url][1] } as T;
  return Object.fromEntries(
    Object.entries(row).map(([k, v]) => {
      if (typeof v === "string" && PHOTOS[v]) return [k, P + PHOTOS[v][0]];
      if (MONEY_MAPS.has(k) && v && typeof v === "object") return [k, Object.fromEntries(Object.entries(v).map(([i, n]) => [i, usd(n as number)]))];
      return [k, american(v, k)];
    }),
  ) as T;
}

/** A sale written by hand in the default demo: its lines in dollars, added up again with US tax. */
export function americanOrder(o: Order): Order {
  const at = new Map(o.lines.map((l, i) => [l.id, i]));
  const inputs: LineInput[] = o.lines.map((l) => american({
    productId: l.productId, productName: l.productName === "Premium oils" ? "Souvenir guidebook" : l.productName, tierId: l.tierId, tierName: l.tierName, admits: l.admits, quantity: l.quantity,
    unitPrice: usd(l.unitPrice), lineDiscount: usd(l.lineDiscount), taxClass: l.taxClass, taxRate: TAX_PCT / 100,
    parentIndex: l.parentLineId ? at.get(l.parentLineId) : undefined, booking: l.booking,
  }));
  const { lines, totals } = buildOrderLines(inputs, usd(o.orderDiscount), o.reference);
  const [paid] = o.payments;
  return {
    ...american(o), lines, ...totals,
    source: o.source ? { ...o.source, commissionAmount: Math.round((totals.total * (o.source.commissionBps ?? 0)) / 10000) } : undefined,
    payments: [{ ...paid, amount: totals.total, ...(paid.tendered != null ? { tendered: totals.total } : {}) }],
  };
}

export const hudsonOperator = {
  name: "Hudson Heritage Attractions",
  currency: "USD",
  defaultTimezone: "America/New_York",
  taxRatePct: TAX_PCT,
  reducedRatePct: 0,
  contactPhone: "(212) 555-0100",
  contactEmail: "hello@hudsonheritage.example",
  website: "hudsonheritage.example",
  receiptFooter: "Thank you for visiting. Tickets are valid only on the date shown.",
  logo: "/demo/logos/hudson.svg",
};

export const hudsonTax: TaxConfig = { mode: "exclusive", rateBasisPoints: 888, taxName: "Sales tax", registrationNumber: "00-1234567", showOnReceipts: true };

/** Who buys, in the default roster's order, so the members and the near-misses land on the same records. */
export const hudsonRoster = (seeded: { name: string; phone: string | null; email: string | null }[]) =>
  seeded.map((c, i) => {
    const name = say(c.name);
    return {
      name,
      // The two near-misses the duplicate finder exists for keep their shape: one number typed two ways, one name held by two people.
      phone: c.phone ? (i === 18 ? "+12125550106" : `(212) 555-${String(100 + i).padStart(4, "0")}`) : null,
      email: c.email ? `${name.toLowerCase().replace(/[^a-z]+/g, ".")}${i === 19 ? "84" : ""}@gmail.com` : null,
    };
  });

/** A person's record away from the roster: their own e-mail and a US number. */
export const americanStaff = <T extends { name: string; email: string | null; phone: string | null }>(rows: T[]): T[] =>
  rows.map((s, i) => {
    const name = say(s.name);
    return { ...american(s), name, email: s.email ? `${name.split(" ")[0].toLowerCase()}@hudsonheritage.example` : null, phone: s.phone ? `(212) 555-${String(140 + i).padStart(4, "0")}` : null };
  });
