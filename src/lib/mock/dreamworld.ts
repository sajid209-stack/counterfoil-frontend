/* ───────────────────────────────────────────────────────────────────────────
   Demo business: Dream World Park, Jhauchor, Dhaka — an amusement park with
   rides, a water park and a set of offers that changes every month.

   A prospect demo, built like The Doers Club (doers.ts). The prices are the
   park's own: the December 2026 offer poster and the package poster on
   dreamworldpark.net, and the photos are from the same site, brightened and
   sharpened. October's offers are here archived, so the operator can
   see how last month's set is put away and a new one takes its place.

   What the demo is about: today a guest carries a paper slip with a tick box
   per ride. Here one QR carries the entries, rides and swims that were bought
   (`PriceTier.includes`) and the scanner counts them down.

   Prices include everything, as the park advertises them: no VAT is added.

   The venue keeps `loc_fort` and the counter `cnt_fort_main` on purpose, as
   doers.ts explains. Nothing outside `src/lib/api/client.ts` imports this.
   ────────────────────────────────────────────────────────────────────────── */
import type { Counter, Coupon, IncludedUse, Location, PriceTier, Product, Promotion, Storefront } from "@/lib/api/types";

const T = "2026-06-01T10:00:00+06:00";
const LOC = "loc_fort";
const tk = (n: number) => n * 100; // taka → minor units

export const dreamworldOperator = {
  name: "Dream World Park",
  currency: "BDT",
  taxRatePct: 0,
  reducedRatePct: 0,
  contactPhone: "01717421234",
  contactEmail: "dreamworldparkdhaka@gmail.com",
  website: "dreamworldpark.net",
  receiptFooter: "Thank you for visiting Dream World Park. Keep your QR code: it carries your rides.",
};

export const dreamworldLocations: Location[] = [
  {
    id: LOC, name: "Dream World Park", addressLine1: "381 Jhauchor, Hazaribagh Beribadh", city: "Dhaka", country: "Bangladesh", timezone: "Asia/Dhaka",
    openingHours: ([0, 1, 2, 3, 4, 5, 6] as const).map((dayOfWeek) => ({ dayOfWeek, intervals: [{ opensAt: "10:30", closesAt: "19:00" }] })),
    status: "active", createdAt: T, updatedAt: T,
  },
];

const counter = (id: string, name: string): Counter => ({
  id, name, locationId: LOC, allowedProductIds: "all",
  allowedPaymentMethods: ["cash", "bkash", "bangla_qr", "card_terminal"], status: "active", createdAt: T, updatedAt: T,
});
export const dreamworldCounters: Counter[] = [counter("cnt_fort_main", "Main gate"), counter("cnt_dw_water", "Water park gate")];

const POLICY = {
  salesWindowDays: 60, cutoffMinutes: 0, cancellation: "none" as const, cancelHours: 0, cancelFeePct: 0,
  reschedule: "none" as const, rescheduleHours: 0, reentry: "single" as const, partyMin: 1, partyMax: 20,
};

const uses = (entry: number, rides = 0, swim = 0, games = 0): IncludedUse[] =>
  ([["entry", entry], ["rides", rides], ["swim", swim], ["games", games]] as const)
    .filter(([, count]) => count > 0)
    .map(([key, count]) => ({ key, count }));

const tier = (id: string, name: string, price: number, includes: IncludedUse[], note?: string): PriceTier => ({
  id: `tier_dw_${id}`, name, price: tk(price), active: true, includes,
  admits: includes.find((i) => i.key === "entry")?.count ?? 1,
  ...(note ? { note } : {}),
});

const PHOTOS = {
  "flying-boat": "The Flying Boat ride under a blue sky",
  caterpillar: "The green Caterpillar train ride",
  "magic-cup": "The Magic Cup ride with painted tea cups",
  "fish-ride": "The Fish Ride",
  plane: "The plane ride",
  train: "The Ghost Train at the tunnel",
  "kids-zone": "The kids' ball pit and slide",
  aerial: "Dream World Park seen from above",
  "water-slide": "Water slides into the pool",
  "pool-1": "The swimming pool with its wave wall",
  "pool-2": "The swimming pool",
  "bumper-car": "Bumper cars",
  "ferris-wheel": "The Ferris Wheel lit up at dusk",
  "ferris-night": "The Ferris Wheel in purple lights at night",
  "swing-night": "The Swing Chair lit up at night",
  "merry-go-round": "The Merry Go Round at night",
  "swing-chair": "The Swing Chair ride",
} as const;
type Photo = keyof typeof PHOTOS;
const photo = (file: Photo) => `/demo/dreamworld/${file}.jpg`;
const imgs = (id: string, ...files: Photo[]): Product["images"] => files.map((f, i) => ({ id: `img_dw_${id}_${i + 1}`, url: photo(f), alt: PHOTOS[f] }));

const product = (id: string, name: string, description: string, tiers: PriceTier[], more: Partial<Product> = {}): Product => ({
  id: `prd_dw_${id}`, name, description, images: [], bookingType: "BT-01", tiers,
  locationIds: [LOC], channels: ["counter", "online"], status: "active", archivedAt: null,
  schedule: null, maxPerOrder: 20, validityMode: "same_day", pricingBasis: "per_person", taxClass: "exempt",
  policies: POLICY, createdAt: T, updatedAt: T, ...more,
});

export const DREAMWORLD_LOGO = "/demo/dreamworld/logo.png";
const LOCKER = [{ id: "add_dw_locker", name: "Locker", price: tk(50), perPerson: false }];

const RIDES = [
  "Ferris Wheel", "Bumper Car", "Ghost Train", "Duck Ride", "Caterpillar", "Flying Boat", "Swing Chair", "Scary House",
  "Magic Cup", "Doremon Plane", "Dragon Coaster", "Merry Go Round", "Helicopter", "Fish Ride",
];

const archived = { status: "archived" as const, archivedAt: "2026-11-01T00:00:00+06:00" };

export const dreamworldProducts: Product[] = [
  product("entry", "Park Entry", "Entry to the park. December offer: ৳50 for everyone, and two students come in for the price of one. Under 3s are free.", [
    tier("entry", "Entry", 50, uses(1)),
    tier("student", "Student pair (2 entries)", 50, uses(2), "Buy 1, get 1 free. Show a student ID at the gate."),
  ], { images: imgs("entry", "aerial", "ferris-wheel", "plane") }),
  product("rides", "Entry + Rides", "Entry with rides loaded on one QR code. Use them on any ride, in any order.", [
    tier("r1", "Entry + 1 Ride", 100, uses(1, 1)),
    tier("r4", "Entry + 4 Rides", 200, uses(1, 4)),
    tier("r6", "Entry + 6 Rides", 300, uses(1, 6)),
  ], { images: imgs("rides", "flying-boat", "bumper-car", "magic-cup", "train", "swing-chair") }),
  product("swim", "Entry + Swimming", "Entry and the water park. Lockers are ৳50, with a refundable ৳150 security deposit at the desk. Under 3s swim free.", [
    tier("sw_wk", "Sunday–Thursday & Saturday", 200, uses(1, 0, 1)),
    tier("sw_fri", "Friday & holidays", 250, uses(1, 0, 1)),
  ], { addOns: LOCKER, images: imgs("swim", "water-slide", "pool-1", "pool-2") }),
  product("full", "Entry + 6 Rides + Swimming", "The full day: entry, six rides and the water park.", [
    tier("full_a", "Adult", 600, uses(1, 6, 1)),
    tier("full_k", "Kid", 500, uses(1, 6, 1)),
  ], { addOns: LOCKER, images: imgs("full", "swing-night", "water-slide", "flying-boat", "ferris-night") }),
  product("family", "Family Combo", "One ticket for the whole family. December offer, until 31 December.", [
    tier("fam1", "Combo 1: 4 Entry + 4 Rides + 4 Swim", 1200, uses(4, 4, 4)),
    tier("fam2", "Combo 2: 3 Entry + 12 Rides + 3 Swim", 1200, uses(3, 12, 3)),
  ], { addOns: LOCKER, images: imgs("family", "caterpillar", "kids-zone", "pool-1", "merry-go-round") }),
  product("couple", "Couple Package", "For two people. December offer, until 31 December.", [
    tier("cp1", "Offer 1: 2 Entry + 12 Rides + 2 Swim", 1000, uses(2, 12, 2)),
    tier("cp2", "Offer 2: 2 Entry + 8 Rides + 2 Game Zone", 400, uses(2, 8, 0, 2), "The two Game Zone plays are free"),
  ], { addOns: LOCKER, images: imgs("couple", "ferris-wheel", "swing-night", "pool-2", "ferris-night") }),
  product("group", "Group Package", "For school, office and friends' groups. December offer, until 31 December.", [
    tier("g5", "5 Entry + 5 Rides", 250, uses(5, 5)),
    tier("g10", "10 Entry + 10 Rides", 500, uses(10, 10)),
    tier("g15", "15 Entry + 15 Swim", 3000, uses(15, 0, 15)),
  ], { images: imgs("group", "magic-cup", "aerial", "pool-1") }),
  product("single", "Single Ride", "One more ride, bought inside the park.", [
    ...RIDES.map((name, i) => tier(`ride_${i + 1}`, name, 50, [{ key: "rides" as const, count: 1 }])),
    tier("ride_kiddie", "Kiddie Ride", 40, [{ key: "rides" as const, count: 1 }]),
  ], { channels: ["counter"], images: imgs("single", "bumper-car", "fish-ride", "train") }),

  // October's set, put away when the month ended.
  product("oct_family", "Family Offer — October", "October 2026 offer.", [
    tier("oct_f1", "Family 1: 4 Entry + 16 Rides + 4 Swim", 1600, uses(4, 16, 4)),
    tier("oct_f2", "Family 2: 3 Entry + 12 Rides + 3 Swim", 1200, uses(3, 12, 3)),
  ], archived),
  product("oct_couple", "Couple Offer — October", "October 2026 offer.", [tier("oct_c", "2 Entry + 12 Rides + 2 Swim", 1000, uses(2, 12, 2))], archived),
  product("oct_group", "Group Swim — October", "October 2026 offer.", [
    tier("oct_g6", "6 Swim", 1000, [{ key: "swim", count: 6 }]),
    tier("oct_g15", "15 Entry + 15 Swim", 3000, uses(15, 0, 15)),
  ], archived),
];

/* "Buy 4 (Entry + 1 Ride), get 1 Entry free": the cheapest ticket of the five is
   the plain entry, so that is the one the code takes off. */
export const dreamworldPromotions: Promotion[] = [
  {
    id: "promo_dw_b4g1", locationId: null, name: "Buy 4 (Entry + 1 Ride), get 1 Entry free", kind: "buy_x_get_y", source: "coupon",
    buyXGetY: { buyQuantity: 4, getQuantity: 1, getDiscountBps: 10000 },
    eligibility: { channels: ["counter", "online"], minQuantity: 5 },
    stacking: { stackable: false, exclusive: true }, validFrom: "2026-12-01", validTo: "2026-12-31",
    status: "active", createdAt: T, updatedAt: T,
  },
];
export const dreamworldCoupons: Coupon[] = [
  { id: "cpn_dw_b4g1", promotionId: "promo_dw_b4g1", code: "DEC4", status: "active", createdAt: T, updatedAt: T },
];

export const dreamworldStorefronts: Storefront[] = [
  {
    id: `sf_${LOC}`, locationId: LOC, slug: "dreamworldpark", published: true,
    headline: "Rides, a water park and a day out near Dhanmondi.",
    intro: "Pick your package, pay with bKash and come in with one QR code. Your rides and swims are on it, so there is no paper slip to lose.",
    featured: ["prd_dw_family", "prd_dw_couple", "prd_dw_rides", "prd_dw_swim", "prd_dw_full", "prd_dw_group", "prd_dw_entry"],
    contactPhone: "01717421234", contactEmail: "dreamworldparkdhaka@gmail.com",
    links: [{ id: "sfl_dw_web", label: "Our website", url: "https://dreamworldpark.net/" }],
    accent: "rose", heroImage: photo("flying-boat"), logo: DREAMWORLD_LOGO, createdAt: T, updatedAt: T,
    /* The purple, pink and yellow of the park's own offer posters. */
    style: { primary: "#662d91", secondary: "#ffd400", background: "#fffaf0", surface: "#ffffff", text: "#24123a", headingFont: "unbounded", bodyFont: "figtree", headingWeight: 700, typeScale: "standard", corners: "round", buttonStyle: "pill", cardStyle: "shadow", hero: "split" },
  },
];
