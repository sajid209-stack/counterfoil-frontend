/* ───────────────────────────────────────────────────────────────────────────
   Demo business: Wonderland Amusement Park, 100 Feet, Shatarkul, Dhaka — an
   amusement park with 22 rides, a water park, a games gallery and a weekend
   snowfall show.

   A prospect demo, built like Dream World Park (dreamworld.ts). Where the facts
   come from:
   · Entry ৳150, a ride ৳120, the water park ৳300, a coin ticket ৳100, the ride
     names and the hours: the park's listing on Shohoz (December 2026).
   · Family Package and Priority Pass: the park's Eid-ul-Adha 2025 offers on the
     same listing, set up again here as examples.
   · The show on Friday and Saturday at 5 PM: the park's Instagram, 2024. Its
     price (the entry price) and its 400 places are placeholders.
   · Every ticket for more than one thing is the plain sum of those prices.
   Photos are the park's own, from the listing and its Instagram, cropped and
   sharpened; the rides without a photo have drawn tiles.

   The venue keeps `loc_fort` and the counter `cnt_fort_main` on purpose, as
   doers.ts explains. Nothing outside `src/lib/api/client.ts` imports this.
   ────────────────────────────────────────────────────────────────────────── */
import type { Counter, IncludedUse, Location, PriceTier, Product, ProductPage, Storefront } from "@/lib/api/types";

const T = "2026-06-01T10:00:00+06:00";
const LOC = "loc_fort";
const tk = (n: number) => n * 100; // taka → minor units

const ENTRY = 150;
const RIDE = 120;
const WATER = 300;

export const WONDERLAND_LOGO = "/demo/wonderland/logo.png";

export const wonderlandOperator = {
  name: "Wonderland Amusement Park",
  currency: "BDT",
  taxRatePct: 0,
  reducedRatePct: 0,
  contactPhone: "01777777246",
  contactEmail: "wonderlandgroup1990@gmail.com",
  website: "instagram.com/wonderland.dhaka",
  receiptFooter: "Thank you for visiting Wonderland. Keep your QR code: it carries your entry and rides.",
};

export const wonderlandLocations: Location[] = [
  {
    id: LOC, name: "Wonderland, 100 Feet", addressLine1: "100 Feet Avenue, Shatarkul", city: "Dhaka", country: "Bangladesh", timezone: "Asia/Dhaka",
    openingHours: ([0, 1, 2, 3, 4, 5, 6] as const).map((dayOfWeek) => ({ dayOfWeek, intervals: [{ opensAt: "09:00", closesAt: "21:00" }] })),
    status: "active", createdAt: T, updatedAt: T,
  },
];

const counter = (id: string, name: string, sells: string[]): Counter => ({
  id, name, locationId: LOC, allowedProductIds: sells.map((p) => `prd_wl_${p}`),
  allowedPaymentMethods: ["cash", "bkash", "bangla_qr", "card_terminal"], status: "active", createdAt: T, updatedAt: T,
});

const POLICY = {
  salesWindowDays: 60, cutoffMinutes: 0, cancellation: "none" as const, cancelHours: 0, cancelFeePct: 0,
  reschedule: "none" as const, rescheduleHours: 0, reentry: "single" as const, partyMin: 1, partyMax: 20,
};

const uses = (entry: number, rides = 0, swim = 0): IncludedUse[] =>
  ([["entry", entry], ["rides", rides], ["swim", swim]] as const).filter(([, count]) => count > 0).map(([key, count]) => ({ key, count }));

const tier = (id: string, name: string, price: number, includes?: IncludedUse[], note?: string): PriceTier => ({
  id: `tier_wl_${id}`, name, price: tk(price), active: true,
  ...(includes ? { includes, admits: includes.find((i) => i.key === "entry")?.count ?? 1 } : {}),
  ...(note ? { note } : {}),
});

const PHOTOS = {
  castle: "The castle gate at Wonderland",
  "castle-gate": "The arch of the Wonderland castle gate",
  "mini-car": "A family on the Mini Super Car ride",
  "mini-car-close": "Children laughing on the Mini Super Car ride",
  pool: "The Wonderland water park pool with mushroom fountains",
  "pool-arches": "Rainbow water arches at the water park",
  "pool-splash": "Water jets beside the pool",
  "snow-show": "The crowd filming the snowfall show",
  "snow-night": "Snow falling under the lights at night",
  coaster: "Riders on a roller coaster under a blue sky",
  arcade: "Racing machines in the games gallery",
  "bumper-car": "Bumper cars",
} as const;
type Photo = keyof typeof PHOTOS;
const photo = (file: Photo) => `/demo/wonderland/${file}.jpg`;
const imgs = (id: string, ...files: Photo[]): Product["images"] => files.map((f, i) => ({ id: `img_wl_${id}_${i + 1}`, url: photo(f), alt: PHOTOS[f] }));

const product = (id: string, name: string, description: string, tiers: PriceTier[], more: Partial<Product> = {}): Product => ({
  id: `prd_wl_${id}`, name, description, images: [], bookingType: "BT-01", tiers,
  locationIds: [LOC], channels: ["counter", "online"], status: "active", archivedAt: null,
  schedule: null, maxPerOrder: 20, validityMode: "same_day", pricingBasis: "per_person", taxClass: "exempt",
  policies: POLICY, createdAt: T, updatedAt: T, ...more,
});

/** Every ride by name, so the sales reports show which ones people pay for. */
const RIDES: [name: string, image: string][] = [
  ["Mini Super Car", photo("mini-car-close")],
  ["Roller Coaster", photo("coaster")],
  ["Bumper Car", photo("bumper-car")],
  ...["Octopus", "Merry Carousel", "Paratrooper", "Family Coaster", "Jet Coaster", "Swan Chair", "Super Chair", "Paddle Boat", "Haunted House", "9D Cinema", "Adventure Train", "W-Train", "Road Train", "Baby Car", "Campaign Car", "Jungle Jumpers", "Bounce", "Soapy Football", "Lady Shooter"]
    .map((name): [string, string] => [name, `/demo/wonderland/rides/${name.toLowerCase().replace(/ /g, "-")}.svg`]),
];
const rides = RIDES.map(([name, url], i) =>
  product(`ride_${i + 1}`, name, "One ride. Sold at the counter inside the park.", [tier(`ride_${i + 1}`, "1 ride", RIDE, uses(0, 1))], {
    channels: ["counter"], images: [{ id: `img_wl_ride_${i + 1}`, url, alt: name }],
  }));

/* Each counter sells its own things, so 22 rides never bury the entry ticket. */
export const wonderlandCounters: Counter[] = [
  counter("cnt_fort_main", "Main gate", ["entry", "rides", "water", "snow", "family", "full", "priority"]),
  counter("cnt_wl_rides", "Ride counter", [...RIDES.map((_, i) => `ride_${i + 1}`), "games"]),
  counter("cnt_wl_water", "Water park gate", ["water", "full"]),
];

const snowPage: ProductPage = {
  look: "standard", styleSource: "custom", style: { hero: "cover", overlay: 45 },
  tagline: "Snowfall in the middle of Dhaka.",
  sections: ["hero", "highlights", "about", "gallery", "faq", "know", "venue", "tickets"],
  stats: [], info: [], lineup: [], sponsors: [], countdown: { mode: "off", hideAtZero: true },
  highlights: [
    { id: "h1", label: "Friday and Saturday", description: "One show each evening at 5 PM." },
    { id: "h2", label: "Park entry included", description: "Come early and enjoy the park before the snow." },
    { id: "h3", label: "One QR code", description: "Show it at the gate. There is no paper coupon to keep." },
  ],
  faq: [
    { id: "f1", q: "Do I need a separate entry ticket?", a: "No. This ticket lets you into the park as well." },
    { id: "f2", q: "Are rides included?", a: "No. Add ride coupons when you book, or buy them at the ride counter." },
  ],
};

export const wonderlandProducts: Product[] = [
  product("entry", "Park Entry", "Entry to Wonderland for one person. Rides and the water park are separate.", [
    tier("entry", "Entry", ENTRY, uses(1)),
  ], { images: imgs("entry", "castle", "castle-gate", "mini-car") }),
  product("rides", "Entry + Rides", "Your entry and your rides on one QR code. Use them on any ride, in any order.", [
    tier("r1", "Entry + 1 ride", ENTRY + RIDE, uses(1, 1)),
    tier("r3", "Entry + 3 rides", ENTRY + 3 * RIDE, uses(1, 3)),
    tier("r5", "Entry + 5 rides", ENTRY + 5 * RIDE, uses(1, 5)),
  ], { images: imgs("rides", "coaster", "mini-car", "bumper-car") }),
  product("water", "Water Park", "The pool, the mushroom fountains and the rainbow water arches.", [
    tier("w_entry", "Entry + water park", ENTRY + WATER, uses(1, 0, 1)),
    tier("w_only", "Water park only", WATER, uses(0, 0, 1), "For guests who already have an entry ticket"),
  ], { images: imgs("water", "pool-splash", "pool", "pool-arches") }),
  product("snow", "Snowfall Show", "Watch snow fall over Wonderland. The show runs every Friday and Saturday at 5 PM, and your ticket includes park entry.", [
    tier("snow", "Entry + snowfall show", ENTRY),
  ], {
    images: imgs("snow", "snow-show", "snow-night"), bookingType: "BT-03", validityMode: undefined,
    schedule: { slotMinutes: 60, sessionMinutes: 45, startTime: "17:00", endTime: "17:45", capacityPerSession: 400, dailyCapacity: null, openDays: [5, 6], guideIds: [], exceptions: [] },
    sessionNames: { "17:00": "Snowfall show" }, slug: "snowfall-show", page: snowPage,
  }),
  product("family", "Family Package", "Entry for five people, with any three rides free.", [
    tier("family", "5 entries + 3 rides", 500, uses(5, 3), "Worth ৳1,110 bought separately"),
  ], { images: imgs("family", "mini-car-close", "castle", "coaster") }),
  product("full", "Full Day", "The whole park in one ticket: entry, three rides and the water park.", [
    tier("full", "Entry + 3 rides + water park", ENTRY + 3 * RIDE + WATER, uses(1, 3, 1)),
  ], { images: imgs("full", "pool-arches", "mini-car", "castle") }),
  product("priority", "Priority Pass", "Skip the queue at the gate on busy days. Entry for one person.", [
    tier("priority", "Priority entry", 500, uses(1)),
  ], { images: imgs("priority", "castle-gate", "castle") }),
  product("games", "Games Gallery", "Coin tickets for the machines in the games gallery.", [
    tier("coin", "Coin ticket", 100, [{ key: "games", count: 1 }]),
  ], { images: imgs("games", "arcade") }),
  ...rides,
];

export const wonderlandStorefronts: Storefront[] = [
  {
    id: `sf_${LOC}`, locationId: LOC, slug: "wonderland", published: true,
    headline: "A whole day of wonder, one QR code.",
    intro: "Rides, a water park and a weekend snowfall show on 100 Feet Avenue. Book here, pay with bKash and walk straight in.",
    featured: ["family", "rides", "water", "snow", "full", "entry", "priority", "games"].map((id) => `prd_wl_${id}`),
    contactPhone: "01777777246", contactEmail: "wonderlandgroup1990@gmail.com",
    links: [{ id: "sfl_wl_ig", label: "Instagram", url: "https://www.instagram.com/wonderland.dhaka/" }],
    accent: "orange", heroImage: photo("castle"), logo: WONDERLAND_LOGO, createdAt: T, updatedAt: T,
    /* The castle's blue and orange, and the yellow of the logo's rainbow. */
    style: { primary: "#1558a6", secondary: "#ffc42e", background: "#fff9f1", surface: "#ffffff", text: "#1d2340", headingFont: "unbounded", bodyFont: "figtree", headingWeight: 700, typeScale: "standard", corners: "round", buttonStyle: "pill", cardStyle: "shadow", hero: "split" },
  },
];
