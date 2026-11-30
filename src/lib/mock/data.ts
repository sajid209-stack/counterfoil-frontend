/* ───────────────────────────────────────────────────────────────────────────
   Realistic seed data for the mock API layer.

   IMPORTANT: nothing outside `src/lib/api/client.ts` may import this file.
   Components talk to `src/lib/api/*` only. Money is minor units (paisa) in BDT.
   ────────────────────────────────────────────────────────────────────────── */
import type {
  PayNowSettings,
  BookingRule,
  Counter,
  Customer,
  Device,
  Hold,
  InventoryItem,
  StockMovement,
  LoyaltyEntry,
  LoyaltyProgram,
  Membership,
  MembershipTier,
  Location,
  Coupon,
  LayoutSeat,
  ManualDiscountPolicy,
  Operator,
  PaymentAccount,
  PriceRule,
  Product,
  Promotion,
  Resource,
  Role,
  SeatLayout,
  Staff,
  TaxConfig,
  Storefront,
  MarketplaceConnection,
  MarketplaceListing,
} from "@/lib/api/types";
import { generateSales } from "./generate";
import { events } from "./events";
import { productRecordFromEvent } from "@/lib/api/eventModel";
import { demoDay as realDay, seedDay as demoDay } from "@/lib/schedule";
import { buildOrderLines } from "@/lib/orderMath";
import type { Order } from "@/lib/api/types";

const T = "2026-01-15T10:00:00+06:00"; // stable seed timestamp

export const operator: Operator = {
  id: "op_lalbagh",
  name: "Lalbagh Heritage Attractions",
  currency: "BDT",
  defaultTimezone: "Asia/Dhaka",
  taxRatePct: 15,
  reducedRatePct: 7.5,
  contactPhone: "+880 1711-000100",
  contactEmail: "hello@lalbagh.example",
  website: "lalbagh.example",
  receiptFooter: "Thank you for visiting. Tickets are valid only on the date shown.",
  logo: "/demo/logos/lalbagh.svg",
  createdAt: T,
  updatedAt: T,
};

// Money setup (M1): one live bKash merchant-of-record account + tax config.
export const paymentAccounts: PaymentAccount[] = [
  {
    id: "pacct_bkash",
    locationId: null,
    provider: "bkash",
    posture: "merchant_of_record",
    status: "active",
    chargesEnabled: true,
    payoutsEnabled: true,
    requirementsDue: [],
    country: "BD",
    defaultCurrency: "BDT",
    providerAccountRef: "bka_live_8842",
    createdAt: T,
    updatedAt: T,
  },
];

/** The common Bangladeshi shape: most bookings arrive by phone with a bKash
 *  transfer, so by default a booking for later can be paid in full, the
 *  minimum (a quarter), or any amount above it. */
export const payNowSettings: PayNowSettings = {
  default: { options: "all", minKind: "percent", minValue: 25 },
};

export const taxConfig: TaxConfig = {
  mode: "exclusive",
  rateBasisPoints: 1500, // 15% VAT
  taxName: "VAT",
  registrationNumber: "BIN-000123456-0201",
  showOnReceipts: true,
};

// Seat maps (M1): a cinema hall — 8 rows × 12, Stalls (A–F) + Balcony (G–H),
// a few seats pre-sold so the POS picker shows real unavailability.
function buildCinemaSeats(): LayoutSeat[] {
  const rows = 8, per = 12;
  const sold = new Set(["A5", "A6", "D7", "D8", "G1", "G2"]);
  const seats: LayoutSeat[] = [];
  let order = 0;
  for (let r = 0; r < rows; r++) {
    const label = String.fromCharCode(65 + r);
    const catId = r < 6 ? "cat_stalls" : "cat_balcony";
    for (let c = 0; c < per; c++) {
      const name = `${label}${c + 1}`;
      seats.push({
        id: `seat_${name}`, name, posX: c, posY: r, seatRow: label, seatNumber: c + 1,
        seatCategoryId: catId, isAvailable: !sold.has(name), capacity: 1,
        shape: "square", width: 1, height: 1, rotation: 0, assignOrder: order++,
      });
    }
  }
  return seats;
}

export const seatLayouts: SeatLayout[] = [
  {
    id: "layout_cinema",
    locationId: null,
    name: "Main Hall",
    rows: 8,
    seatsPerRow: 12,
    rowLabels: ["A", "B", "C", "D", "E", "F", "G", "H"],
    bufferAfterMinutes: 15,
    seatCount: 96,
    experience: "cinema",
    categories: [
      { uid: "cat_stalls", name: "Stalls", color: "#F94A00", price: 40000, pricingMode: "fixed", isGeneralAdmission: false },
      { uid: "cat_balcony", name: "Balcony", color: "#2563EB", price: 70000, pricingMode: "fixed", isGeneralAdmission: false },
    ],
    seats: buildCinemaSeats(),
    /* The hall's own screen. It used to be a banner the till printed above the
       grid — a guess about the shape of the room, and one the operator could
       neither move nor remove. It is part of the plan now, so what a cashier
       sees is what was drawn. */
    fixtures: [{ id: "fx_screen", kind: "screen", label: "SCREEN", posX: 0.5, posY: -1.6, width: 11, height: 0.75, rotation: 0 }],
    createdAt: T,
    updatedAt: T,
  },
];

// Promotions (M1): a coupon %-off, an automatic BXGY, and the cashier policy.
export const promotions: Promotion[] = [
  {
    id: "promo_welcome", locationId: null, name: "Welcome 10%", kind: "percentage_off", source: "coupon",
    percentBps: 1000, maxDiscountAmount: 50000,
    eligibility: { channels: ["counter", "online"], minSubtotal: 20000 },
    stacking: { stackable: true, exclusive: false },
    maxUsesTotal: 500, maxUsesPerCustomer: 1, status: "active", createdAt: T, updatedAt: T,
  },
  {
    id: "promo_bxgy", locationId: null, name: "Buy 3 tours, 4th half price", kind: "buy_x_get_y", source: "automatic",
    buyXGetY: { buyQuantity: 3, getQuantity: 1, getDiscountBps: 5000 },
    eligibility: { channels: ["counter", "online"] },
    stacking: { stackable: false, exclusive: true }, status: "active", createdAt: T, updatedAt: T,
  },
];

export const coupons: Coupon[] = [
  { id: "cpn_welcome", promotionId: "promo_welcome", code: "WELCOME10", status: "active", maxUsesTotal: 500, maxUsesPerCustomer: 1, createdAt: T, updatedAt: T },
];

export const manualDiscountPolicy: ManualDiscountPolicy = {
  locationId: null,
  maxPercentBps: 1000, // cashiers can give up to 10% ad-hoc
  requireReason: true,
};

export const locations: Location[] = [
  {
    id: "loc_fort",
    name: "Lalbagh Fort",
    addressLine1: "Lalbagh Rd",
    city: "Dhaka",
    country: "Bangladesh",
    timezone: "Asia/Dhaka",
    openingHours: [
      { dayOfWeek: 0, intervals: [{ opensAt: "10:00", closesAt: "18:00" }] },
      { dayOfWeek: 1, intervals: [] },
      { dayOfWeek: 2, intervals: [{ opensAt: "10:00", closesAt: "18:00" }] },
      { dayOfWeek: 3, intervals: [{ opensAt: "10:00", closesAt: "18:00" }] },
      { dayOfWeek: 4, intervals: [{ opensAt: "10:00", closesAt: "18:00" }] },
      { dayOfWeek: 5, intervals: [{ opensAt: "14:30", closesAt: "20:00" }] },
      { dayOfWeek: 6, intervals: [{ opensAt: "10:00", closesAt: "20:00" }] },
    ],
    status: "active",
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "loc_museum",
    name: "Ahsan Manzil Museum",
    addressLine1: "Kumartoli",
    city: "Dhaka",
    country: "Bangladesh",
    timezone: "Asia/Dhaka",
    openingHours: [
      { dayOfWeek: 6, intervals: [{ opensAt: "10:00", closesAt: "17:30" }] },
      { dayOfWeek: 0, intervals: [{ opensAt: "10:00", closesAt: "17:30" }] },
    ],
    status: "active",
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "loc_garden",
    name: "Baldha Garden",
    addressLine1: "Wari",
    city: "Dhaka",
    country: "Bangladesh",
    timezone: "Asia/Dhaka",
    openingHours: [],
    status: "inactive",
    createdAt: T,
    updatedAt: T,
  },
];

/* The bookings. Events join them below as BT-15 products (see `products`). */
const bookingProducts: Product[] = [
  {
    id: "prd_admission",
    name: "General Admission",
    description: "Same-day entry to the grounds. Come any time we're open.",
    images: [{ id: "img_admission_1", url: "/demo/pages/admission-1.jpg", alt: "The pink Tomb of Pari Bibi at Lalbagh Fort in Dhaka behind a hedge" }, { id: "img_admission_2", url: "/demo/pages/admission-2.jpg", alt: "A paved path and clipped hedges in the grounds of Lalbagh Fort, Dhaka" }],
    bookingType: "BT-01",
    tiers: [
      { id: "tier_adult", name: "Adult", price: 50000, admits: 1, note: "Entry to the grounds and the museum, any time we are open.", active: true },
      { id: "tier_child", name: "Child", price: 30000, maxPerOrder: 6, admits: 1, ageNote: "5–12", note: "Same entry, and under-fives come in free with an adult.", active: true },
      { id: "tier_senior", name: "Senior", price: 40000, admits: 1, note: "Same entry. Bring something with your date of birth on it.", active: true },
      { id: "tier_family", name: "Family", price: 140000, admits: 4, ageNote: "2 adults + 2 children", note: "Four people on one ticket — the cheapest way in for a family.", active: true },
    ],
    locationIds: ["loc_fort"],
    channels: ["counter", "online"],
    status: "active",
    archivedAt: null,
    schedule: null,
    maxPerOrder: 20,
    validityMode: "same_day",
    /* What the desk offers with a ticket — and every one of them is a
       counted thing in inventory, which is the point: the till can only sell
       what is on the shelf, and the sale moves the count. */
    addOns: [
      { id: "add_ga_tote", name: "Souvenir tote bag", price: 45000, perPerson: false, itemId: "inv_tote" },
      { id: "add_ga_water", name: "Bottled water", price: 3000, perPerson: true, itemId: "inv_water" },
    ],
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "prd_winter",
    name: "Winter Exhibition Pass",
    description: "Valid any day from 1 December to 28 February. Pick a date.",
    images: [{ id: "img_winter", url: "/seed/winter.jpg", alt: "Winter exhibition gallery" }],
    bookingType: "BT-02",
    tiers: [
      { id: "tier_w_adult", name: "Adult", price: 80000, active: true },
      { id: "tier_w_child", name: "Child", price: 50000, active: true },
    ],
    locationIds: ["loc_museum"],
    channels: ["counter", "online"],
    status: "active",
    archivedAt: null,
    schedule: null,
    maxPerOrder: 10,
    validityDays: 90,
    // Three lengths, priced apart: a season pass that costs the same as a week
    // is not a pass anyone would sell. The delta is charged per ticket as its
    // own line, so the receipt says what the extra bought.
    validityOptions: [
      { id: "val_7", label: "7 days", days: 7 },
      { id: "val_30", label: "30 days", days: 30, priceDelta: 20000 },
      { id: "val_season", label: "Season", days: null, priceDelta: 50000 },
    ],
    windowMode: "fixed",
    windowStart: "2026-12-01",
    windowEnd: "2027-02-28",
    /* The programme is the museum's own: printed for the exhibition, sold at
       the desk with the pass, and the seeded ledger has it already sold out —
       which is what the list has to say before anybody reprints it. */
    addOns: [{ id: "add_w_prog", name: "Exhibition programme", price: 15000, perPerson: false, itemId: "inv_programme" }],
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "prd_planetarium",
    name: "Planetarium Show",
    description: "A 45-minute show. Pick a start time.",
    images: [{ id: "img_planetarium", url: "/seed/planetarium.jpg", alt: "Planetarium dome show" }],
    bookingType: "BT-03",
    tiers: [
      { id: "tier_p_adult", name: "Adult", price: 60000, active: true },
      { id: "tier_p_child", name: "Child", price: 40000, active: true },
    ],
    locationIds: ["loc_museum"],
    channels: ["counter", "online"],
    status: "active",
    archivedAt: null,
    schedule: {
      slotMinutes: 45,
      sessionMinutes: 45,
      startTime: "11:00",
      endTime: "16:30",
      capacityPerSession: 40,
      dailyCapacity: null,
      openDays: [0, 2, 3, 4, 5, 6],
      guideIds: [],
      exceptions: [],
    },
    sessionNames: { "11:00": "Morning show", "16:15": "Twilight show" },
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "prd_garden",
    name: "Sculpture Garden",
    description: "Open daily. Capped so it never gets crowded.",
    images: [{ id: "img_garden_1", url: "/demo/pages/garden-1.jpg", alt: "A straight garden path between trimmed hedges and flower beds at Lalbagh Fort" }, { id: "img_garden_2", url: "/demo/pages/garden-2.jpg", alt: "An aerial view of the quartered, green Mughal garden at Lalbagh Fort" }],
    bookingType: "BT-06",
    tiers: [{ id: "tier_g_flat", name: "Entry", price: 35000, active: true }],
    locationIds: ["loc_fort"],
    channels: ["counter", "online"],
    status: "active",
    archivedAt: null,
    schedule: {
      slotMinutes: 30,
      sessionMinutes: 30,
      startTime: "10:00",
      endTime: "18:00",
      capacityPerSession: 0,
      dailyCapacity: 200,
      openDays: [0, 1, 2, 3, 4, 5, 6],
      guideIds: [],
      exceptions: [],
    },
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "prd_tour",
    name: "Heritage Walking Tour",
    description: "A guided walk. Pick a departure — a guide leads each one.",
    images: [{ id: "img_tour", url: "/seed/tour.jpg", alt: "Old city heritage street" }],
    bookingType: "BT-09",
    tiers: [
      { id: "tier_t_adult", name: "Adult", price: 120000, active: true },
      { id: "tier_t_child", name: "Child", price: 80000, active: true },
    ],
    locationIds: ["loc_fort", "loc_museum"],
    channels: ["counter", "online"],
    status: "active",
    archivedAt: null,
    minAge: 8,
    schedule: {
      slotMinutes: 240,
      sessionMinutes: 90,
      startTime: "10:00",
      endTime: "14:00",
      capacityPerSession: 15,
      dailyCapacity: null,
      openDays: [5, 6, 0],
      guideIds: ["stf_ayesha", "stf_rahim"],
      exceptions: [],
    },
    minPartyToRun: 4,
    meetingPoint: "Fort main gate",
    /* An audio guide is handed over and comes back — a returnable item, so
       its ledger has returns in it and its count is the one the desk has to
       trust at the end of the day. */
    addOns: [{ id: "add_tour_audio", name: "Audio guide", price: 20000, perPerson: true, itemId: "inv_audio" }],
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "prd_tour2",
    name: "Sculpture Garden Tour",
    description: "A guided garden walk — same guides as the heritage tour, so 10:00 AM can only run one of them.",
    images: [{ id: "img_gardentour_1", url: "/demo/pages/gardentour-1.jpg", alt: "Lalbagh Fort's garden with its historic brick buildings behind the trees" }],
    bookingType: "BT-09",
    tiers: [{ id: "tier_t2_all", name: "Ticket", price: 90000, active: true }],
    locationIds: ["loc_fort"],
    channels: ["counter", "online"],
    status: "active",
    archivedAt: null,
    schedule: {
      slotMinutes: 240, sessionMinutes: 90, startTime: "10:00", endTime: "14:00",
      capacityPerSession: 12, dailyCapacity: null, openDays: [5, 6, 0],
      guideIds: ["stf_ayesha", "stf_rahim"], exceptions: [],
    },
    minPartyToRun: 3,
    meetingPoint: "Garden gate",
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "prd_reentry",
    name: "All-Day Re-entry Pass",
    description: "Come and go all day — the gate re-admits while it's valid.",
    images: [{ id: "img_reentry_1", url: "/demo/pages/reentry-1.jpg", alt: "Visitors resting in the shade of a long arched arcade at Lalbagh Fort" }],
    bookingType: "BT-01",
    tiers: [{ id: "tier_re", name: "Day pass", price: 80000, active: true }],
    locationIds: ["loc_fort"],
    channels: ["counter", "online"],
    status: "active",
    archivedAt: null,
    schedule: null,
    validityMode: "same_day",
    policies: { salesWindowDays: 90, cutoffMinutes: 0, cancellation: "free_until", cancelHours: 24, cancelFeePct: 0, reschedule: "until", rescheduleHours: 24, reentry: "same_day", partyMin: 1, partyMax: 20 },
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "prd_futsal", name: "Futsal", description: "Book a field for an hour — outdoor or indoor.", images: [{ id: "img_turf_1", url: "/demo/pages/turf-1.jpg", alt: "A small football pitch lit by floodlights at dusk with players on the grass" }, { id: "img_turf_2", url: "/demo/pages/turf-2.jpg", alt: "Players chasing the ball on a small artificial-turf pitch at night" }], bookingType: "BT-04",
    tiers: [{ id: "tier_fb_slot", name: "Slot", price: 150000, active: true }],
    locationIds: ["loc_fort"], channels: ["counter", "online"], status: "active", archivedAt: null,
    schedule: { slotMinutes: 60, sessionMinutes: 60, startTime: "06:00", endTime: "23:00", capacityPerSession: 1, dailyCapacity: null, openDays: [0, 1, 2, 3, 4, 5, 6], dayOverrides: { 5: { startTime: "14:00", endTime: "23:00" } }, guideIds: [], exceptions: [] },
    resourceIds: ["res_field_1", "res_field_2"], resourceExclusive: true, bufferMinutes: 15,
    pricingRules: [{ id: "pr_fb_wknd", days: [5, 6], fromTime: "18:00", toTime: "23:00", price: 250000 }, { id: "pr_fb_eve", days: [], fromTime: "18:00", toTime: "23:00", price: 200000 }],
    addOns: [{ id: "add_fb_bibs", name: "Bib set", price: 20000, perPerson: false, itemId: "inv_bibs" }],
    createdAt: T, updatedAt: T,
  },
  {
    id: "prd_cricket", name: "Cricket", description: "Played on the outdoor field — which futsal shares, so booking one takes the other off sale.", images: [{ id: "img_cricket", url: "/seed/cricket.jpg", alt: "Cricket pitch" }], bookingType: "BT-04",
    tiers: [{ id: "tier_cr_slot", name: "Slot", price: 150000, active: true }],
    locationIds: ["loc_fort"], channels: ["counter", "online"], status: "active", archivedAt: null,
    schedule: { slotMinutes: 60, sessionMinutes: 60, startTime: "06:00", endTime: "23:00", capacityPerSession: 1, dailyCapacity: null, openDays: [0, 1, 2, 3, 4, 5, 6], dayOverrides: { 5: { startTime: "14:00", endTime: "23:00" } }, guideIds: [], exceptions: [] },
    resourceIds: ["res_field_1"], resourceExclusive: true, bufferMinutes: 15,
    pricingRules: [{ id: "pr_cr_wknd", days: [5, 6], fromTime: "18:00", toTime: "23:00", price: 250000 }, { id: "pr_cr_eve", days: [], fromTime: "18:00", toTime: "23:00", price: 200000 }],
    createdAt: T, updatedAt: T,
  },
  {
    // The turf's variable-duration booking: people take a court for as long as
    // they want in half-hour steps, and two hours is a deal rather than twice
    // the price of one.
    id: "prd_badminton", name: "Badminton Court", description: "Book the court by the half hour.", images: [{ id: "img_badminton_1", url: "/demo/pages/badminton-1.jpg", alt: "An empty indoor sports hall with a badminton court marked on a wooden floor" }], bookingType: "BT-05",
    tiers: [{ id: "tier_bd_hr", name: "Per hour", price: 80000, active: true }],
    locationIds: ["loc_fort"], channels: ["counter", "online"], status: "active", archivedAt: null,
    schedule: { slotMinutes: 30, sessionMinutes: 60, startTime: "06:00", endTime: "23:00", capacityPerSession: 1, dailyCapacity: null, openDays: [0, 1, 2, 3, 4, 5, 6], guideIds: [], exceptions: [] },
    resourceIds: ["res_badminton"], resourceExclusive: true, bufferMinutes: 0, flexibleDurations: [60, 90, 120, 150, 180], pricingBasis: "per_booking",
    durationConfig: {
      minMinutes: 60, maxMinutes: 180, incrementMinutes: 30,
      pricingModel: "base_extension", basePrice: 80000, extensionPrice: 40000,
      priceOverrides: { 120: 140000 },
      mustEndByClose: true, walkInRoundMinutes: 15, leadTimeMinutes: 0,
    },
    pricingRules: [{ id: "pr_bd_eve", days: [], fromTime: "18:00", toTime: "23:00", price: 100000 }],
    createdAt: T, updatedAt: T,
  },
  {
    id: "prd_bowling", name: "Bowling Lane", description: "Book a lane by the hour.", images: [{ id: "img_bowling", url: "/seed/bowling.jpg", alt: "Bowling lanes" }], bookingType: "BT-05",
    tiers: [{ id: "tier_bw_hr", name: "Per hour", price: 80000, active: true }],
    locationIds: ["loc_fort"], channels: ["counter", "online"], status: "active", archivedAt: null,
    schedule: { slotMinutes: 60, sessionMinutes: 60, startTime: "10:00", endTime: "22:00", capacityPerSession: 1, dailyCapacity: null, openDays: [0, 1, 2, 3, 4, 5, 6], guideIds: [], exceptions: [] },
    resourceIds: ["res_lane_1", "res_lane_2", "res_lane_3", "res_lane_4"], resourceExclusive: true, bufferMinutes: 0, flexibleDurations: [60, 90, 120, 150, 180], pricingBasis: "per_booking",
    // The shape a bowling alley actually sells: an hour is a round number,
    // you can extend in quarter-hours, and the two-hour price is a deal the
    // formula would never produce (2 hr would be 2,000 on the arithmetic).
    durationConfig: {
      minMinutes: 60, maxMinutes: 180, incrementMinutes: 15,
      pricingModel: "base_extension", basePrice: 100000, extensionPrice: 25000,
      priceOverrides: { 120: 175000 },
      mustEndByClose: true, walkInRoundMinutes: 15, leadTimeMinutes: 0,
    },
    pricingRules: [{ id: "pr_bw_eve", days: [], fromTime: "18:00", toTime: "23:00", price: 120000 }],
    addOns: [{ id: "add_bw_shoes", name: "Shoe hire", price: 10000, perPerson: true, itemId: "inv_shoes" }],
    createdAt: T, updatedAt: T,
  },
  {
    id: "prd_massage", name: "Deep Tissue Massage", description: "Book a therapist for 60 or 90 minutes.", images: [{ id: "img_massage_1", url: "/demo/pages/massage-1.jpg", alt: "A quiet massage room with a treatment table, towels and wooden window shutters" }, { id: "img_massage_2", url: "/demo/pages/massage-2.jpg", alt: "A spa treatment room with two bathrobes on the wall and a bench" }], bookingType: "BT-10",
    tiers: [{ id: "tier_ms_60", name: "60 min", price: 300000, active: true }, { id: "tier_ms_90", name: "90 min", price: 450000, active: true }],
    locationIds: ["loc_fort"], channels: ["counter", "online"], status: "active", archivedAt: null, schedule: null,
    providerIds: ["stf_nadia", "stf_karim"], providerNoun: "Therapist", providerPickable: true, flexibleDurations: [60, 90],
    providerPremiums: { stf_karim: 50000 },
    providerDurations: { stf_nadia: [60, 90], stf_karim: [60, 90] },
    addOns: [{ id: "add_ms_oils", name: "Premium oils", price: 30000, perPerson: false, itemId: "inv_oils" }],
    payNow: { options: "full_min", minKind: "percent", minValue: 50 }, policies: { salesWindowDays: 60, cutoffMinutes: 60, cancellation: "fee", cancelHours: 12, cancelFeePct: 50, reschedule: "until", rescheduleHours: 12, reentry: "single", partyMin: 1, partyMax: 2, waiver: true },
    createdAt: T, updatedAt: T,
  },
  {
    id: "prd_film", name: "Evening Film", description: "Pick your section.", images: [{ id: "img_film_1", url: "/demo/pages/film-1.jpg", alt: "Rows of red cinema seats facing the screen in an empty auditorium" }, { id: "img_film_2", url: "/demo/pages/film-2.jpg", alt: "Tiered reclining seats in a dark cinema auditorium with lit steps" }], bookingType: "BT-07",
    tiers: [{ id: "tier_flm", name: "Ticket", price: 40000, active: true }],
    sections: [{ id: "sec_stalls", name: "Stalls", capacity: 120, price: 40000 }, { id: "sec_balcony", name: "Balcony", capacity: 40, price: 70000 }],
    layoutId: "layout_cinema",
    locationIds: ["loc_museum"], channels: ["counter", "online"], status: "active", archivedAt: null,
    createdAt: T, updatedAt: T,
  },
  {
    id: "prd_bundle", name: "Day Pass Bundle", description: "Admission + Garden + Planetarium in one ticket.", images: [{ id: "img_admission_1", url: "/demo/pages/admission-1.jpg", alt: "The pink Tomb of Pari Bibi at Lalbagh Fort in Dhaka behind a hedge" }, { id: "img_garden_1", url: "/demo/pages/garden-1.jpg", alt: "A straight garden path between trimmed hedges and flower beds at Lalbagh Fort" }], bookingType: "BT-08",
    tiers: [{ id: "tier_bn", name: "Bundle", price: 100000, active: true }],
    bundleComponentIds: ["prd_admission", "prd_garden", "prd_planetarium"],
    locationIds: ["loc_fort"], channels: ["counter", "online"], status: "active", archivedAt: null,
    createdAt: T, updatedAt: T,
  },
  {
    id: "prd_yoga_pack", name: "10-Class Yoga Pack", description: "Ten credits to spend on yoga sessions.", images: [{ id: "img_yoga_2", url: "/demo/pages/yoga-2.jpg", alt: "A group practising yoga on mats under a thatched open-air shelter" }], bookingType: "BT-12",
    tiers: [{ id: "tier_yp", name: "Pack", price: 400000, active: true }],
    credits: { count: 10, expiryDays: 90, productIds: ["prd_yoga"] },
    creditsPerBooking: 1,
    locationIds: ["loc_fort"], channels: ["counter", "online"], status: "active", archivedAt: null,
    createdAt: T, updatedAt: T,
  },
  {
    id: "prd_swim", name: "Beginner Swim Course", description: "Eight sessions, one enrolment.", images: [{ id: "img_swim_1", url: "/demo/pages/swim-1.jpg", alt: "An empty eight-lane indoor swimming pool with lane ropes" }, { id: "img_swim_2", url: "/demo/pages/swim-2.jpg", alt: "Swimmers training in lanes of a bright blue pool" }], bookingType: "BT-13",
    tiers: [{ id: "tier_sw", name: "Course", price: 800000, active: true }],
    courseDates: ["2026-08-04", "2026-08-06", "2026-08-11", "2026-08-13", "2026-08-18", "2026-08-20", "2026-08-25", "2026-08-27"],
    joinPartway: false,
    locationIds: ["loc_fort"], channels: ["counter", "online"], status: "active", archivedAt: null,
    createdAt: T, updatedAt: T,
  },
  {
    // The overflow stress test — long names must truncate, never collide.
    id: "prd_stress",
    name: "Grand Heritage Architectural Walking Tour of Old Dhaka with Rooftop Iftar Experience",
    description: "The stress-test product: nothing may overflow, collide, or clip.",
    images: [], bookingType: "BT-03",
    tiers: [
      { id: "tier_st_adult", name: "Adult", price: 250000, active: true },
      { id: "tier_st_senior", name: "Senior Citizen (65+, valid ID required)", price: 180000, active: true },
    ],
    locationIds: ["loc_fort"], channels: ["counter"], status: "active", archivedAt: null,
    schedule: { slotMinutes: 60, sessionMinutes: 90, startTime: "17:00", endTime: "19:00", capacityPerSession: 18, dailyCapacity: null, openDays: [0, 1, 2, 3, 4, 5, 6], guideIds: [], exceptions: [] },
    createdAt: T, updatedAt: T,
  },
  {
    id: "prd_parking", name: "Parking Pass", description: "Issued at the gate against a plate number.", images: [], bookingType: "BT-14",
    tiers: [{ id: "tier_pk", name: "Pass", price: 10000, active: true }],
    locationIds: ["loc_fort"], channels: ["counter"], status: "active", archivedAt: null,
    flexibleDurations: [30, 60, 120, 180],
    // A pass is a span of time like any other, so it carries the same engine:
    // half-hour steps, ৳50 a step (so an hour is the ৳100 the tier says), and
    // an all-day price that beats the arithmetic.
    durationConfig: {
      minMinutes: 30, maxMinutes: 240, incrementMinutes: 30,
      pricingModel: "base_extension", basePrice: 5000, extensionPrice: 5000,
      priceOverrides: { 240: 30000 },
      mustEndByClose: false, walkInRoundMinutes: 15, leadTimeMinutes: 0,
    },
    passIdentifierLabel: "Plate number",
    taxClass: "exempt",
    createdAt: T, updatedAt: T,
  },
  {
    id: "prd_yoga", name: "Yoga Session", description: "Drop-in class, capped — join the waitlist when full.", images: [{ id: "img_yoga_1", url: "/demo/pages/yoga-1.jpg", alt: "A yoga class in warrior pose on mats in a wood-floored studio" }], bookingType: "BT-06",
    tiers: [{ id: "tier_yg", name: "Drop-in", price: 50000, active: true }],
    locationIds: ["loc_fort"], channels: ["counter", "online"], status: "active", archivedAt: null, waitlistEnabled: true,
    schedule: { slotMinutes: 60, sessionMinutes: 60, startTime: "07:00", endTime: "19:00", capacityPerSession: 0, dailyCapacity: 20, openDays: [0, 1, 2, 3, 4, 5, 6], guideIds: [], exceptions: [] },
    createdAt: T, updatedAt: T,
  },
  {
    id: "prd_donation", name: "Support the Museum", description: "A voluntary donation — pay what you want.", images: [], bookingType: "BT-01",
    tiers: [{ id: "tier_donation", name: "Donation", price: 5000, donation: true, admits: 0, active: true }],
    locationIds: ["loc_fort", "loc_museum"], channels: ["counter", "online"], status: "active", archivedAt: null,
    createdAt: T, updatedAt: T,
  },
];

/* Events are catalogue items now: the event-shaped builders in ./events are
   mapped through `productRecordFromEvent`, keeping their ids and slugs, and
   join the booking products. They go AFTER them and the sales generator is
   handed only the bookings (and itself skips BT-15), so the generated orders —
   which pick products by their order in this list — are exactly what they were. */
/* Three seeded facts that show the catalogue's three ways to sell (docs/catalog.md §2):
   the exhibition is sold at the museum's counter and listed on its page as well as the
   fort's; the club night is sold online ONLY by its link — never listed — the way a
   venue sells a night whose location is released hours before. */
const SEED_EVENT_TWEAKS: Record<string, Partial<Product>> = {
  evt_megaconcert: { images: [
    { id: "img_concert_1", url: "/demo/pages/concert-1.jpg", alt: "A stage lit by beams of purple and yellow light above a large festival crowd at night" },
    { id: "img_concert_2", url: "/demo/pages/concert-2.jpg", alt: "A big night crowd facing a brightly lit outdoor stage" },
    { id: "img_concert_3", url: "/demo/pages/concert-3.jpg", alt: "Fans with raised hands in red stage light at a night concert" },
    { id: "img_concert_4", url: "/demo/pages/concert-4.jpg", alt: "Audience on a grass slope facing a large festival stage in daylight" },
    { id: "img_concert_5", url: "/demo/pages/concert-5.jpg", alt: "A dark night crowd in front of a lit stage screen" },
  ] },
  evt_turfcup: { images: [
    { id: "img_turf_1", url: "/demo/pages/turf-1.jpg", alt: "A small football pitch lit by floodlights at dusk with players on the grass" },
    { id: "img_turf_2", url: "/demo/pages/turf-2.jpg", alt: "Players chasing the ball on a small artificial-turf pitch at night" },
    { id: "img_turf_3", url: "/demo/pages/turf-3.jpg", alt: "A floodlit football stadium at night seen from the stands" },
    { id: "img_turf_4", url: "/demo/pages/turf-4.jpg", alt: "A marked football pitch with goals seen from above" },
  ] },
  evt_techsummit: { images: [
    { id: "img_conf_1", url: "/demo/pages/conf-1.jpg", alt: "A large conference hall with an audience seated facing a stage and screens" },
    { id: "img_conf_2", url: "/demo/pages/conf-2.jpg", alt: "A wide auditorium with tiered seating and a speaker at a lectern" },
    { id: "img_conf_3", url: "/demo/pages/conf-3.jpg", alt: "Delegates seated and applauding at a conference session" },
    { id: "img_conf_4", url: "/demo/pages/conf-4.jpg", alt: "Delegates at tables in a hotel meeting room watching a presentation screen" },
  ] },
  evt_exhibition: { locationIds: ["loc_fort", "loc_museum"], images: [
    { id: "img_textile_1", url: "/demo/pages/textile-1.jpg", alt: "Visitors walking through a bright gallery with fibre sculptures on plinths" },
    { id: "img_textile_2", url: "/demo/pages/textile-2.jpg", alt: "Blue indigo-dyed woven garments hung on wooden racks at an exhibition" },
    { id: "img_textile_3", url: "/demo/pages/textile-3.jpg", alt: "A handloom with a blue cloth in progress in a weaving workshop" },
    { id: "img_textile_4", url: "/demo/pages/textile-4.jpg", alt: "Weavers' hands working a red patterned cloth on a loom" },
    { id: "img_textile_5", url: "/demo/pages/textile-5.jpg", alt: "Carved wooden textile printing blocks laid out on a white table" },
  ] },
  evt_sundarbans: { images: [
    { id: "img_sundarbans_1", url: "/demo/pages/sundarbans-1.jpg", alt: "A double-deck passenger boat on a wide river with mangrove forest along the bank under big clouds" },
    { id: "img_sundarbans_2", url: "/demo/pages/sundarbans-2.jpg", alt: "A passenger launch gliding along a misty river past mangroves" },
    { id: "img_sundarbans_3", url: "/demo/pages/sundarbans-3.jpg", alt: "Mangrove branches arching over still, misty water" },
    { id: "img_sundarbans_4", url: "/demo/pages/sundarbans-4.jpg", alt: "The bow of a boat heading down a narrow mangrove channel" },
    { id: "img_sundarbans_5", url: "/demo/pages/sundarbans-5.jpg", alt: "Mangrove trees standing in the water at high tide" },
  ] },
  evt_underground: { online: "link", images: [
    { id: "img_club_1", url: "/demo/pages/club-1.jpg", alt: "A club crowd under pink and white light beams, seen from behind" },
    { id: "img_club_2", url: "/demo/pages/club-2.jpg", alt: "A mirror ball and blue lights over a packed dance floor" },
    { id: "img_club_3", url: "/demo/pages/club-3.jpg", alt: "Dancers in motion under magenta club lighting" },
    { id: "img_club_4", url: "/demo/pages/club-4.jpg", alt: "Green laser beams cutting through haze above a dancing crowd" },
    { id: "img_club_5", url: "/demo/pages/club-5.jpg", alt: "A dark club dance floor filled with people" },
  ] },
};

export const products: Product[] = [
  ...bookingProducts,
  ...events.map(productRecordFromEvent).map((p) => ({ ...p, ...SEED_EVENT_TWEAKS[p.id] })),
];

export const counters: Counter[] = [
  {
    id: "cnt_fort_main",
    name: "Fort Main Gate",
    locationId: "loc_fort",
    allowedProductIds: "all",
    allowedPaymentMethods: ["cash", "bkash", "bangla_qr", "card_terminal"],
    status: "active",
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "cnt_fort_group",
    name: "Fort Group Desk",
    checkIn: "manual",
    locationId: "loc_fort",
    allowedProductIds: ["prd_tour"],
    allowedPaymentMethods: ["cash", "voucher", "credit"],
    status: "active",
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "cnt_museum_lobby",
    name: "Museum Lobby",
    locationId: "loc_museum",
    allowedProductIds: "all",
    allowedPaymentMethods: ["cash", "bkash", "bangla_qr"],
    status: "inactive",
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "cnt_fort_kiosk",
    name: "Fort Self-Service Kiosk",
    locationId: "loc_fort",
    allowedProductIds: ["prd_admission", "prd_garden"],
    allowedPaymentMethods: ["card_terminal", "bangla_qr"],
    status: "active",
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "cnt_museum_group",
    name: "Museum Group Desk",
    locationId: "loc_museum",
    allowedProductIds: ["prd_planetarium", "prd_tour"],
    allowedPaymentMethods: ["cash", "voucher", "credit"],
    status: "active",
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "cnt_garden_gate",
    name: "Garden Gate",
    locationId: "loc_garden",
    allowedProductIds: "all",
    allowedPaymentMethods: ["cash", "bkash"],
    status: "inactive",
    createdAt: T,
    updatedAt: T,
  },
];

export const roles: Role[] = [
  {
    id: "role_manager",
    name: "Manager",
    permissions: ["products.manage", "orders.refund", "reports.view", "staff.manage", "settings.manage"],
    refundLimit: null,
    discountLimitPct: null,
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "role_supervisor",
    name: "Supervisor",
    permissions: ["orders.refund", "reports.view", "pos.sell"],
    refundLimit: 500000,
    discountLimitPct: 25,
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "role_cashier",
    name: "Cashier",
    permissions: ["pos.sell", "scan.validate"],
    refundLimit: 0,
    discountLimitPct: 10,
    counterRefund: "request",
    counterReschedule: "request",
    counterWriteOff: "request",
    createdAt: T,
    updatedAt: T,
  },
];

export const staff: Staff[] = [
  {
    id: "stf_rahim",
    name: "Rahim Uddin",
    email: "rahim@lalbagh.example",
    phone: "+8801711000001",
    roleId: "role_manager",
    locationIds: ["loc_fort", "loc_museum"],
    counterIds: [],
    status: "active",
    hasPin: true,
    pinLength: 4,
    lastActiveAt: "2026-07-29T08:40:00+06:00",
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "stf_nadia",
    name: "Nadia Islam",
    email: "nadia@lalbagh.example",
    phone: null,
    roleId: "role_supervisor",
    locationIds: ["loc_fort"],
    counterIds: ["cnt_fort_main", "cnt_fort_group"],
    status: "active",
    hasPin: true,
    pinLength: 4,
    lastActiveAt: "2026-07-29T09:05:00+06:00",
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "stf_karim",
    name: "Karim Hossain",
    email: null,
    phone: "+8801711000003",
    roleId: "role_cashier",
    locationIds: ["loc_fort"],
    counterIds: ["cnt_fort_main"],
    status: "active",
    hasPin: true,
    pinLength: 4,
    lastActiveAt: "2026-07-28T18:20:00+06:00",
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "stf_tania",
    name: "Tania Akter",
    email: "tania@lalbagh.example",
    phone: "+8801711000004",
    roleId: "role_cashier",
    locationIds: ["loc_museum"],
    counterIds: ["cnt_museum_lobby"],
    status: "invited",
    lastActiveAt: null,
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "stf_former",
    name: "Imran Chowdhury",
    email: "imran@lalbagh.example",
    phone: null,
    roleId: "role_cashier",
    locationIds: ["loc_fort"],
    counterIds: [],
    status: "suspended",
    lastActiveAt: "2026-05-30T17:00:00+06:00",
    createdAt: "2025-11-01T10:00:00+06:00",
    updatedAt: "2026-06-01T10:00:00+06:00",
  },
  { id: "stf_sabbir", name: "Sabbir Ahmed", email: "sabbir@lalbagh.example", phone: "+8801711000006", roleId: "role_cashier", locationIds: ["loc_fort"], counterIds: ["cnt_fort_kiosk"], status: "active", hasPin: true, pinLength: 4, lastActiveAt: "2026-07-29T07:55:00+06:00", createdAt: T, updatedAt: T },
  { id: "stf_farhana", name: "Farhana Yasmin", email: "farhana@lalbagh.example", phone: null, roleId: "role_supervisor", locationIds: ["loc_museum"], counterIds: ["cnt_museum_lobby", "cnt_museum_group"], status: "active", hasPin: true, pinLength: 4, lastActiveAt: "2026-07-28T16:10:00+06:00", createdAt: T, updatedAt: T },
  { id: "stf_jamal", name: "Jamal Hossain", email: null, phone: "+8801711000007", roleId: "role_cashier", locationIds: ["loc_fort"], counterIds: ["cnt_fort_main"], status: "active", hasPin: true, pinLength: 4, lastActiveAt: "2026-07-29T09:12:00+06:00", createdAt: T, updatedAt: T },
  { id: "stf_ruma", name: "Ruma Begum", email: "ruma@lalbagh.example", phone: "+8801711000008", roleId: "role_cashier", locationIds: ["loc_museum"], counterIds: ["cnt_museum_group"], status: "invited", lastActiveAt: null, createdAt: T, updatedAt: T },
  { id: "stf_arif", name: "Arif Rahman", email: "arif@lalbagh.example", phone: "+8801711000009", roleId: "role_manager", locationIds: ["loc_fort", "loc_museum", "loc_garden"], counterIds: [], status: "active", hasPin: true, pinLength: 4, lastActiveAt: "2026-07-29T08:00:00+06:00", createdAt: T, updatedAt: T },
  { id: "stf_shila", name: "Shila Akter", email: "shila@lalbagh.example", phone: null, roleId: "role_cashier", locationIds: ["loc_fort"], counterIds: ["cnt_fort_group"], status: "active", lastActiveAt: "2026-07-27T15:30:00+06:00", createdAt: T, updatedAt: T },
  { id: "stf_mizan", name: "Mizanur Rahman", email: "mizan@lalbagh.example", phone: "+8801711000011", roleId: "role_supervisor", locationIds: ["loc_fort"], counterIds: ["cnt_fort_main", "cnt_fort_kiosk"], status: "suspended", lastActiveAt: "2026-06-15T12:00:00+06:00", createdAt: "2025-12-01T10:00:00+06:00", updatedAt: "2026-06-16T10:00:00+06:00" },
  { id: "stf_ayesha", name: "Ayesha Siddiqua", email: "ayesha@lalbagh.example", phone: "+8801711000012", roleId: "role_cashier", locationIds: ["loc_fort", "loc_museum"], counterIds: ["cnt_fort_group"], status: "active", hasPin: true, pinLength: 4, lastActiveAt: "2026-07-29T09:20:00+06:00", createdAt: T, updatedAt: T },
];

export const bookingRules: BookingRule[] = [
  { id: "brl_museum_slots", name: "Museum timed-entry slots", productId: "prd_planetarium", locationId: "loc_museum", capacity: 30, slotMinutes: 30, daysOfWeek: [6, 0], blackoutDates: ["2026-08-15"], status: "active", createdAt: T, updatedAt: T },
  { id: "brl_tour_capacity", name: "Heritage tour capacity", productId: "prd_tour", locationId: null, capacity: 12, slotMinutes: 90, daysOfWeek: [2, 3, 4, 5, 6], blackoutDates: [], status: "active", createdAt: T, updatedAt: T },
  { id: "brl_evening", name: "Evening pass window", productId: "prd_garden", locationId: "loc_fort", capacity: 200, slotMinutes: 120, daysOfWeek: [5], blackoutDates: [], status: "active", createdAt: T, updatedAt: T },
  { id: "brl_fort_default", name: "Fort general capacity", productId: null, locationId: "loc_fort", capacity: 500, slotMinutes: 60, daysOfWeek: [0, 2, 3, 4, 5, 6], blackoutDates: ["2026-12-16"], status: "active", createdAt: T, updatedAt: T },
];

export const priceRules: PriceRule[] = [
  { id: "prc_weekend_peak", name: "Weekend peak surcharge", productId: null, locationId: "loc_fort", channel: "all", kind: "peak", adjustmentPct: 20, status: "active", createdAt: T, updatedAt: T },
  { id: "prc_online_off", name: "Online early-bird", productId: null, locationId: null, channel: "online", kind: "off_peak", adjustmentPct: -10, status: "active", createdAt: T, updatedAt: T },
  { id: "prc_museum_std", name: "Museum standard", productId: "prd_planetarium", locationId: "loc_museum", channel: "all", kind: "standard", adjustmentPct: 0, status: "active", createdAt: T, updatedAt: T },
  { id: "prc_evening_peak", name: "Evening premium", productId: "prd_garden", locationId: "loc_fort", channel: "counter", kind: "peak", adjustmentPct: 15, status: "inactive", createdAt: T, updatedAt: T },
];

export const devices: Device[] = [
  { id: "dev_fort_ipad1", name: "Fort iPad 1", counterId: "cnt_fort_main", pairingCode: "PAIR-4821", status: "active", lastSeenAt: "2026-07-29T09:10:00+06:00", pairedAt: "2026-07-29T09:10:00+06:00", createdAt: T, updatedAt: T },
  { id: "dev_fort_ipad2", name: "Fort iPad 2", counterId: "cnt_fort_kiosk", pairingCode: "PAIR-7734", status: "active", lastSeenAt: "2026-07-28T18:02:00+06:00", pairedAt: "2026-07-28T18:02:00+06:00", createdAt: T, updatedAt: T },
  { id: "dev_museum_ipad", name: "Museum Tablet", counterId: "cnt_museum_lobby", pairingCode: "PAIR-1290", status: "inactive", lastSeenAt: null, pairedAt: T, createdAt: T, updatedAt: T },
];

export const resources: Resource[] = [
  { id: "res_court_1", name: "Championship Court 1 — Centre (Covered)", nounSingular: "Court", nounPlural: "Courts", locationId: "loc_fort", outOfService: false, outOfServiceReason: null, status: "active", createdAt: T, updatedAt: T },
  { id: "res_field_1", name: "Outdoor Field", nounSingular: "Field", nounPlural: "Fields", locationId: "loc_fort", outOfService: false, outOfServiceReason: null, status: "active", createdAt: T, updatedAt: T },
  { id: "res_field_2", name: "Indoor Field", nounSingular: "Field", nounPlural: "Fields", locationId: "loc_fort", outOfService: false, outOfServiceReason: null, status: "active", createdAt: T, updatedAt: T },
  { id: "res_badminton", name: "Badminton Court", nounSingular: "Court", nounPlural: "Courts", locationId: "loc_fort", outOfService: false, outOfServiceReason: null, status: "active", createdAt: T, updatedAt: T },
  { id: "res_lane_1", name: "Lane 1", nounSingular: "Lane", nounPlural: "Lanes", locationId: "loc_fort", outOfService: false, outOfServiceReason: null, status: "active", createdAt: T, updatedAt: T },
  { id: "res_lane_2", name: "Lane 2", nounSingular: "Lane", nounPlural: "Lanes", locationId: "loc_fort", outOfService: false, outOfServiceReason: null, status: "active", createdAt: T, updatedAt: T },
  { id: "res_lane_3", name: "Lane 3", nounSingular: "Lane", nounPlural: "Lanes", locationId: "loc_fort", outOfService: false, outOfServiceReason: null, status: "active", createdAt: T, updatedAt: T },
  { id: "res_lane_4", name: "Lane 4", nounSingular: "Lane", nounPlural: "Lanes", locationId: "loc_fort", outOfService: false, outOfServiceReason: null, rateOverride: { kind: "replace", amount: 100000 }, status: "active", createdAt: T, updatedAt: T },
];

// Transactional data — generated deterministically (see generate.ts).
const sales = generateSales({
  products: bookingProducts,
  locations,
  staff,
  counters,
  taxRatePct: operator.taxRatePct,
  reducedRatePct: operator.reducedRatePct,
});

// F12 permanent stress order: 6 lines incl. 2 add-on children, both discount
// levels, the long product/resource/tier strings and a long customer name —
// every list, detail and receipt must render it without overflow.
const stressSale = buildOrderLines(
  [
    { productId: "prd_stress", productName: "Grand Heritage Architectural Walking Tour of Old Dhaka with Rooftop Iftar Experience", tierId: "tier_st_adult", tierName: "Adult", admits: 1, quantity: 2, unitPrice: 250000, taxClass: "standard", taxRate: 0.15, booking: { date: "2026-07-29", startTime: "17:00", endTime: "18:30", guests: 3, durationMinutes: 90 } },
    { productId: "prd_stress", productName: "Grand Heritage Architectural Walking Tour of Old Dhaka with Rooftop Iftar Experience", tierId: "tier_st_senior", tierName: "Senior Citizen (65+, valid ID required)", admits: 1, quantity: 1, unitPrice: 180000, lineDiscount: 18000, taxClass: "standard", taxRate: 0.15 },
    { productId: "addon_add_ms_oils", productName: "Premium oils", tierName: "Each", admits: 0, quantity: 1, unitPrice: 30000, parentIndex: 0, taxClass: "standard", taxRate: 0.15 },
    { productId: "prd_futsal", productName: "Futsal", tierName: "Championship Court 1 — Centre (Covered)", admits: 4, quantity: 1, unitPrice: 150000, taxClass: "standard", taxRate: 0.15, booking: { date: "2026-07-29", startTime: "18:00", endTime: "19:00", resourceId: "res_court_1", resourceName: "Championship Court 1 — Centre (Covered)", guests: 4, durationMinutes: 60 } },
    { productId: "addon_add_fb_bibs", productName: "Bib set", tierName: "Each", admits: 0, quantity: 4, unitPrice: 20000, parentIndex: 3, taxClass: "standard", taxRate: 0.15 },
    { productId: "prd_admission", productName: "General Admission", tierId: "tier_adult", tierName: "Adult", admits: 1, quantity: 2, unitPrice: 50000, taxClass: "standard", taxRate: 0.15 },
  ],
  50000, // 5%-ish cart discount, allocated pro rata by the engine
  "CF-2026-999001",
);
const stressOrder: Order = {
  id: "ord_stress", reference: "CF-2026-999001", status: "paid", channel: "counter",
  locationId: "loc_fort", counterId: "cnt_fort_main", staffId: "stf_nadia",
  customerId: "cus_stress",
  customerName: "Mohammad Abdur Rahman Chowdhury",
  lines: stressSale.lines, payments: [{ id: "CF-2026-999001-P0", method: "cash", amount: stressSale.totals.total, tendered: stressSale.totals.total, change: 0, status: "confirmed", createdAt: "2026-07-29T11:05:00+06:00" }],
  ...stressSale.totals,
  createdAt: "2026-07-29T11:05:00+06:00", updatedAt: "2026-07-29T11:05:00+06:00",
};

/* Customers: the deterministic roster the generator attached to orders, plus
   the hand-authored detail a screen needs to be real — a marketing consent
   trail and an internal note. The stress order's customer
   is added here so the long-name overflow case has a record too. */
const cus = structuredClone(sales.customers);
const findCustomer = (name: string) => cus.find((c) => c.name === name);

const consent = (
  name: string,
  channel: "email" | "sms",
  granted: boolean,
  capturedAt: string,
  source: "counter" | "online" | "import" | "manager",
) => findCustomer(name)?.consents.push({ channel, granted, capturedAt, source });

consent("Ayesha Siddika", "email", true, "2026-03-14T10:20:00+06:00", "online");
consent("Ayesha Siddika", "sms", true, "2026-03-14T10:20:00+06:00", "online");
consent("Tanvir Ahmed", "email", true, "2026-01-08T16:05:00+06:00", "counter");
// Withdrawn later — the log keeps both decisions; the latest one is what counts.
consent("Tanvir Ahmed", "email", false, "2026-06-22T09:40:00+06:00", "manager");
consent("Nusrat Jahan", "sms", true, "2026-05-02T11:15:00+06:00", "counter");
consent("Sadia Rahman", "email", true, "2026-02-19T13:30:00+06:00", "import");
consent("Zahid Chowdhury", "email", true, "2026-04-11T08:55:00+06:00", "online");
consent("Nabila Anjum", "sms", false, "2026-06-30T17:45:00+06:00", "counter");

const zahid = findCustomer("Zahid Chowdhury");
if (zahid) {
  zahid.tags = ["corporate"];
  zahid.notes.push({
    at: "2026-04-11T09:00:00+06:00",
    who: "Nadia Islam",
    text: "Books the whole gallery for company visits — invoice to the company, not the card.",
  });
}

const rumana = findCustomer("Rumana Begum");
if (rumana) {
  rumana.tags = ["member"];
}

// The overflow stress case, as a customer record.
cus.push({
  id: "cus_stress",
  name: "Mohammad Abdur Rahman Chowdhury",
  email: "mohammad.abdur.rahman.chowdhury@averylongdomainname.com.bd",
  phone: "01712-345678",
  phoneKey: "1712345678",
  emailKey: "mohammad.abdur.rahman.chowdhury@averylongdomainname.com.bd",
  consents: [{ channel: "sms", granted: true, capturedAt: "2026-07-29T11:05:00+06:00", source: "counter" }],
  notes: [],
  tags: [],
  status: "active",
  createdAt: "2026-07-29T11:05:00+06:00",
  updatedAt: "2026-07-29T11:05:00+06:00",
});

export const customers: Customer[] = cus;

/* ── Memberships and loyalty (Milestone 2 part 2) ───────────────────────────
   Three tiers that between them exercise every mechanism a screen has to
   handle: an unlimited individual annual, a family membership covering four
   people, and a monthly tier whose discount is scoped to one category rather
   than everything. The memberships held cover every state — active, expiring
   within the month, lapsed, paused and cancelled — so the list screen has
   something in each tab without anyone having to fabricate it. */
export const membershipTiers: MembershipTier[] = [
  {
    id: "mtr_friend",
    name: "Friend of the Museum",
    description: "Unlimited entry all year, 10% off everything else, and two guest passes.",
    price: 350000,
    billingPeriod: "annual",
    autoRenew: true,
    renewalNoticeDays: 14,
    discountBps: 1000,
    discountScope: "all",
    discountProductIds: [],
    includedVisits: null,
    includedProductIds: ["prd_admission"],
    maxMembers: 1,
    guestPassesPerPeriod: 2,
    status: "active",
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "mtr_family",
    name: "Family Membership",
    description: "Covers four named people. Unlimited entry, 15% off tours and events.",
    price: 900000,
    billingPeriod: "annual",
    autoRenew: true,
    renewalNoticeDays: 21,
    discountBps: 1500,
    /* Was scoped to the Guided Tours and Events groups. With catalogue groups
       gone it names the things themselves, which is what it always meant. */
    discountScope: "products",
    discountProductIds: ["prd_tour", "prd_massage", "prd_swim", "prd_yoga", "prd_film", "prd_planetarium"],
    includedVisits: null,
    includedProductIds: ["prd_admission"],
    maxMembers: 4,
    guestPassesPerPeriod: 4,
    status: "active",
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "mtr_explorer",
    name: "Explorer",
    description: "Six visits a month and 5% off guided tours. Cancel any time.",
    price: 80000,
    billingPeriod: "monthly",
    autoRenew: true,
    renewalNoticeDays: 5,
    discountBps: 500,
    discountScope: "products",
    discountProductIds: ["prd_tour", "prd_massage", "prd_swim", "prd_yoga"],
    includedVisits: 6,
    includedProductIds: ["prd_admission", "prd_garden"],
    maxMembers: 1,
    guestPassesPerPeriod: 0,
    status: "active",
    createdAt: T,
    updatedAt: T,
  },
];

// Membership dates are written relative to the REAL today, so the states stay
// true however long this seed lives: a membership seeded "ending in 12 days"
// must not quietly become "ended" a month later. client.ts therefore takes
// memberships as written, not through rebaseSeed (which moves only records
// with no future date, and so moved the ended ones twice). The loyalty expiries
// below are always in the future, so rebaseSeed leaves them as written too.
const dayShift = (days: number) => realDay(days);
/** A moment N days from the real today, for the paused / cancelled stamps. */
const momentShift = (days: number) => `${realDay(days)}T10:00:00+06:00`;

const membershipRow = (
  id: string,
  seq: number,
  customerName: string,
  tierId: string,
  tierName: string,
  startedDays: number,
  expiresDays: number,
  extra: Partial<Membership> = {},
): Membership => ({
  id,
  customerId: cus.find((c) => c.name === customerName)?.id ?? "cus_001",
  tierId,
  tierName,
  code: `CF-M-${String(seq).padStart(6, "0")}`,
  status: "active",
  startedAt: dayShift(startedDays),
  expiresAt: dayShift(expiresDays),
  autoRenew: true,
  visitsUsed: 0,
  guestPassesUsed: 0,
  members: [],
  orderId: null,
  pausedAt: null,
  cancelledAt: null,
  createdAt: T,
  updatedAt: T,
  ...extra,
});

export const memberships: Membership[] = [
  // Active, most of the year still to run.
  membershipRow("mbs_001", 1, "Ayesha Siddika", "mtr_friend", "Friend of the Museum", -95, 270),
  // A family membership with its four named people.
  membershipRow("mbs_002", 2, "Zahid Chowdhury", "mtr_family", "Family Membership", -140, 225, {
    members: [
      { name: "Zahid Chowdhury" },
      { name: "Rehana Chowdhury" },
      { name: "Tahmid Chowdhury", note: "Child" },
      { name: "Zara Chowdhury", note: "Child" },
    ],
    guestPassesUsed: 1,
  }),
  // Expiring inside the notice window — the case the Expiring tab exists for.
  membershipRow("mbs_003", 3, "Nusrat Jahan", "mtr_explorer", "Explorer", -348, 12, {
    visitsUsed: 4,
  }),
  // Ran out last month and was never renewed.
  membershipRow("mbs_004", 4, "Rafiqul Islam", "mtr_explorer", "Explorer", -400, -26, {
    visitsUsed: 6,
    autoRenew: false,
  }),
  // Paused while the member is abroad; resuming pushes the expiry out.
  membershipRow("mbs_005", 5, "Shirin Akter", "mtr_friend", "Friend of the Museum", -200, 165, {
    status: "paused",
    pausedAt: momentShift(-18),
  }),
  // Cancelled with a reason on the record.
  membershipRow("mbs_006", 6, "Sabbir Alam", "mtr_explorer", "Explorer", -300, 40, {
    status: "cancelled",
    autoRenew: false,
    cancelledAt: momentShift(-9),
    cancelReason: "Moving out of Dhaka.",
  }),
  // The rest of the roster: a venue with members has more than six of them.
  ...moreMemberships(),
];

/* About eighteen more memberships, one per seeded customer who does not hold
   one yet, so the overview has real numbers. Chosen by index, never by
   rand(): the seed's PRNG is consumed in strict order by everything else. The
   pattern spreads them over all three plans and every state the screens show:
   mostly active, a few ending inside 30 days, a few ended, one paused. */
function moreMemberships(): Membership[] {
  const taken = new Set(["Ayesha Siddika", "Zahid Chowdhury", "Nusrat Jahan", "Rafiqul Islam", "Shirin Akter", "Sabbir Alam"]);
  const plans = [
    { id: "mtr_friend", name: "Friend of the Museum", period: 365 },
    { id: "mtr_explorer", name: "Explorer", period: 30 },
    { id: "mtr_friend", name: "Friend of the Museum", period: 365 },
    { id: "mtr_family", name: "Family Membership", period: 365 },
    { id: "mtr_explorer", name: "Explorer", period: 30 },
  ] as const;
  // [days since start, days to the end] — the end decides the state.
  const shapes: [number, number][] = [
    [-40, 325], [-12, 18], [-210, 155], [-60, 305], [-25, 5],
    [-300, 65], [-8, 22], [-380, -15], [-120, 245], [-28, 2],
    [-90, 275], [-35, -5], [-180, 185], [-15, 15], [-330, 35],
    [-5, 25], [-400, -40], [-45, 320],
  ];
  const out: Membership[] = [];
  // One person per name: the seed holds two unrelated Imran Hossains on purpose
  // (the duplicate finder's case), and two of them in a member list reads as a mistake.
  const seen = new Set<string>(taken);
  const people = cus.filter((c) => {
    if (seen.has(c.name) || c.status !== "active") return false;
    seen.add(c.name);
    return true;
  });
  for (let i = 0; i < Math.min(shapes.length, people.length); i++) {
    const p = plans[i % plans.length];
    const [start, end] = shapes[i];
    // Monthly plans run a month at a time: their dates fit one period.
    const [s, e] = p.period === 30 ? [Math.max(start, -29), Math.min(end, 30)] : [start, end];
    const name = people[i].name;
    const surname = name.split(" ").slice(-1)[0];
    out.push(
      membershipRow(`mbs_${String(i + 7).padStart(3, "0")}`, i + 7, name, p.id, p.name, s, e, {
        visitsUsed: p.id === "mtr_explorer" ? (i * 2) % 7 : 0,
        guestPassesUsed: p.id === "mtr_family" ? i % 3 : p.id === "mtr_friend" ? i % 2 : 0,
        autoRenew: i % 6 !== 4,
        ...(p.id === "mtr_family"
          ? { members: [{ name }, { name: `Rahima ${surname}` }, { name: `Arnob ${surname}`, note: "Child" }] }
          : {}),
        ...(i === 8 ? { status: "paused" as const, pausedAt: momentShift(-6) } : {}),
        createdAt: momentShift(s),
      }),
    );
  }
  return out;
}

export const loyaltyProgram: LoyaltyProgram = {
  enabled: true,
  pointsPerUnit: 1, // one point per taka spent
  pointValue: 25, // 100 points = ৳25
  minRedeemPoints: 100,
  expiryMonths: 12,
};

/* The points ledger. Built from the orders these customers actually placed, so
   a balance can be traced back to a sale rather than appearing from nowhere.
   One entry is deliberately close to expiry, and one member has already spent
   points, so the "expiring soon" and "spent" paths both have real data. */
const loyaltyMembers = [
  "Ayesha Siddika",
  "Zahid Chowdhury",
  "Nusrat Jahan",
  "Tasnim Ferdous",
  "Arif Mahmud",
  "Kamrul Hasan",
];
const pointEntries: LoyaltyEntry[] = [];
let pointSeq = 0;
for (const name of loyaltyMembers) {
  const customer = cus.find((c) => c.name === name);
  if (!customer) continue;
  const theirOrders = sales.orders
    .filter((o) => o.customerId === customer.id && o.status === "paid")
    .slice(0, 4);
  for (const o of theirOrders) {
    pointSeq += 1;
    pointEntries.push({
      id: `lyp_${String(pointSeq).padStart(4, "0")}`,
      customerId: customer.id,
      kind: "earn",
      points: Math.floor(o.total / 100),
      orderId: o.id,
      at: o.createdAt,
      // Earned a year ago on this seed's clock, so most have a while to run —
      // except Ayesha's oldest, deliberately inside the 60-day warning window.
      expiresAt: dayShift(name === "Ayesha Siddika" && theirOrders[0].id === o.id ? 34 : 300),
    });
  }
}
// Someone who has already spent points, and a manager goodwill adjustment.
const tasnim = cus.find((c) => c.name === "Tasnim Ferdous");
if (tasnim) {
  pointSeq += 1;
  pointEntries.push({
    id: `lyp_${String(pointSeq).padStart(4, "0")}`,
    customerId: tasnim.id,
    kind: "spend",
    points: 200,
    at: new Date(Date.now() - 21 * 86400000).toISOString(),
    note: "Spent at the counter",
  });
}
const nusrat = cus.find((c) => c.name === "Nusrat Jahan");
if (nusrat) {
  pointSeq += 1;
  pointEntries.push({
    id: `lyp_${String(pointSeq).padStart(4, "0")}`,
    customerId: nusrat.id,
    kind: "adjust",
    points: 250,
    note: "Goodwill after a cancelled session.",
    at: new Date(Date.now() - 40 * 86400000).toISOString(),
    expiresAt: dayShift(320),
  });
}
export const loyaltyEntries: LoyaltyEntry[] = pointEntries;

/* Holds (§61). One of each mechanism, so every branch of the availability
   engine and the "why can I not sell this?" explanation has real data behind
   it: a named school group holding places, a locked-off session, a resource
   held for maintenance, and one that has already expired. */
// Anchored to the DEMO clock, not the wall clock: a hold has to land on the
// same day the product's schedule is offering, or it blocks a session nobody
// can see.
const holdDate = (days: number) => demoDay(days);
const holdAt = (days: number, time: string) => `${holdDate(days)}T${time}:00+06:00`;

export const holds: Hold[] = [
  {
    id: "hld_school",
    productId: "prd_planetarium",
    productName: "Planetarium Show",
    locationId: "loc_museum",
    kind: "capacity",
    date: holdDate(3),
    slotStart: holdAt(3, "11:00"),
    quantity: 25,
    heldFor: "Sunbeams School — Class 6",
    reason: "Confirmed by phone, paying on the day.",
    placedBy: "Nadia Islam",
    expiresAt: null,
    status: "held",
    convertedOrderId: null,
    createdAt: T,
    updatedAt: T,
  },
  {
    // A stop-sell: Viator stops selling this show, the counter and website keep it.
    id: "hld_viator_stop",
    productId: "prd_planetarium",
    productName: "Planetarium Show",
    locationId: "loc_museum",
    kind: "capacity",
    date: holdDate(4),
    slotStart: holdAt(4, "14:00"),
    quantity: 12,
    scope: "marketplaces",
    marketplaceIds: ["viator"],
    heldFor: "School holiday — keep for walk-ups",
    reason: "Walk-ups fill this show in the holidays; keep it off Viator.",
    placedBy: "Nadia Islam",
    expiresAt: null,
    status: "held",
    convertedOrderId: null,
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "hld_session_lock",
    productId: "prd_tour",
    productName: "Heritage Walking Tour",
    locationId: "loc_fort",
    kind: "session",
    date: holdDate(2),
    slotStart: holdAt(2, "14:00"),
    quantity: 0,
    heldFor: "Private event",
    reason: "Booked out for a corporate visit — no public sales.",
    placedBy: "Nadia Islam",
    expiresAt: null,
    status: "held",
    convertedOrderId: null,
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "hld_lane_maintenance",
    productId: "prd_bowling",
    productName: "Bowling Lane",
    locationId: "loc_fort",
    kind: "resource",
    date: holdDate(1),
    slotStart: holdAt(1, "09:00"),
    slotEnd: holdAt(1, "13:00"),
    quantity: 0,
    resourceId: "res_lane_3",
    resourceName: "Lane 3",
    heldFor: "Maintenance",
    reason: "Pinsetter service booked in.",
    placedBy: "Rahim Uddin",
    expiresAt: null,
    status: "held",
    convertedOrderId: null,
    createdAt: T,
    updatedAt: T,
  },
  {
    // Already past its expiry — proves holds release themselves without a job.
    id: "hld_expired",
    productId: "prd_garden",
    productName: "Sculpture Garden",
    locationId: "loc_fort",
    kind: "capacity",
    date: holdDate(0),
    slotStart: null,
    quantity: 40,
    heldFor: "Tour operator provisional",
    reason: "Never confirmed.",
    placedBy: "Nadia Islam",
    expiresAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    status: "held",
    convertedOrderId: null,
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "hld_released",
    productId: "prd_admission",
    productName: "General Admission",
    locationId: "loc_fort",
    kind: "capacity",
    date: holdDate(5),
    slotStart: null,
    quantity: 60,
    heldFor: "City Tours Ltd",
    reason: "Partner allocation, given back when they did not take it up.",
    placedBy: "Nadia Islam",
    expiresAt: null,
    status: "released",
    convertedOrderId: null,
    createdAt: T,
    updatedAt: T,
  },
];

/* Marketplace bookings, hand-authored.

   The generated sales carry a few Viator orders, but almost all of them sit
   weeks in the past or at other venues, so the calendar's default week and the
   till's board for Lalbagh Fort show two at most. A channel that is hard to see
   is a channel nobody can judge the colour of. These are explicit fixtures,
   not rand() draws — drawing from the generator would shift every seeded
   order, price and booking.

   Four are on the fort's own courts, fields and lanes for the demo day, one of
   them already arrived (status wins over source, so it shows green with the
   badge); one is on a timed session. Viator and Klook both. The commission is
   the rate at the time of sale, snapshotted onto the order, as every
   marketplace order is. */
const marketOrder = (o: {
  seq: number;
  market: { id: "viator" | "klook"; name: string; bps: number };
  mref: string;
  guest: string;
  placedAt: string;
  line: Parameters<typeof buildOrderLines>[0][number];
}): Order => {
  const reference = `CF-2026-${String(9000 + o.seq).padStart(6, "0")}`;
  const sale = buildOrderLines([o.line], 0, reference);
  return {
    id: `ord_mk_${o.seq}`, reference, status: "paid", channel: "online",
    source: {
      marketplaceId: o.market.id,
      marketplaceName: o.market.name,
      reference: o.mref,
      commissionBps: o.market.bps,
      commissionAmount: Math.round((sale.totals.total * o.market.bps) / 10000),
    },
    locationId: "loc_fort", counterId: null, staffId: null,
    customerId: null, customerName: o.guest,
    lines: sale.lines,
    payments: [{ id: `${reference}-P0`, method: "card_terminal", amount: sale.totals.total, status: "confirmed", createdAt: o.placedAt }],
    ...sale.totals,
    createdAt: o.placedAt, updatedAt: o.placedAt,
  };
};
const VIATOR = { id: "viator", name: "Viator", bps: 2500 } as const;
const KLOOK = { id: "klook", name: "Klook", bps: 2000 } as const;
const marketOrders: Order[] = [
  marketOrder({
    seq: 1, market: VIATOR, mref: "VT-482910", guest: "Tanvir Rahman", placedAt: "2026-07-26T20:14:00+06:00",
    line: { productId: "prd_bowling", productName: "Bowling Lane", tierId: "tier_bw_hr", tierName: "Per hour", admits: 4, quantity: 1, unitPrice: 80000, taxClass: "standard", taxRate: 0.15, booking: { date: "2026-07-29", startTime: "11:00", endTime: "12:00", resourceId: "res_lane_2", resourceName: "Lane 2", guests: 4, durationMinutes: 60 } },
  }),
  marketOrder({
    seq: 2, market: KLOOK, mref: "KL-317264", guest: "Maliha Chowdhury", placedAt: "2026-07-27T09:40:00+06:00",
    line: { productId: "prd_futsal", productName: "Futsal", tierId: "tier_fb_slot", tierName: "Slot", admits: 10, quantity: 1, unitPrice: 150000, taxClass: "standard", taxRate: 0.15, booking: { date: "2026-07-29", startTime: "16:00", endTime: "17:00", resourceId: "res_field_2", resourceName: "Indoor Field", guests: 10, durationMinutes: 60 } },
  }),
  marketOrder({
    seq: 3, market: VIATOR, mref: "VT-503177", guest: "Imtiaz Karim", placedAt: "2026-07-28T13:05:00+06:00",
    line: { productId: "prd_badminton", productName: "Badminton Court", tierId: "tier_bd_hr", tierName: "Per hour", admits: 2, quantity: 1, unitPrice: 80000, taxClass: "standard", taxRate: 0.15, booking: { date: "2026-07-29", startTime: "14:00", endTime: "15:00", resourceId: "res_badminton", resourceName: "Badminton Court", guests: 2, durationMinutes: 60 } },
  }),
  marketOrder({
    seq: 4, market: KLOOK, mref: "KL-318850", guest: "Sadia Afrin", placedAt: "2026-07-28T18:22:00+06:00",
    line: { productId: "prd_bowling", productName: "Bowling Lane", tierId: "tier_bw_hr", tierName: "Per hour", admits: 6, quantity: 1, unitPrice: 80000, taxClass: "standard", taxRate: 0.15, booking: { date: "2026-07-29", startTime: "15:00", endTime: "16:00", resourceId: "res_lane_3", resourceName: "Lane 3", guests: 6, durationMinutes: 60 } },
  }),
  marketOrder({
    seq: 5, market: VIATOR, mref: "VT-511396", guest: "Rafi Ahmed", placedAt: "2026-07-28T21:30:00+06:00",
    line: { productId: "prd_stress", productName: "Grand Heritage Architectural Walking Tour of Old Dhaka with Rooftop Iftar Experience", tierId: "tier_st_adult", tierName: "Adult", admits: 1, quantity: 3, unitPrice: 250000, taxClass: "standard", taxRate: 0.15, booking: { date: "2026-07-30", startTime: "17:00", endTime: "18:30", guests: 3, durationMinutes: 90 } },
  }),
];

export const orders = [...sales.orders, stressOrder, ...marketOrders];

// A sold 10-Class Yoga Pack with 3 credits already spent — its code is the
// pass a customer hands over at POS ("Redeem a pass" → 7 credits left).
const yogaPassTicket = {
  id: "tkt_pass_demo", code: "CF-2026-PASS01", orderId: "ord_seed", productId: "prd_yoga_pack",
  tierName: "Pack", status: "issued" as const, validFor: "2026-07-20", redeemedAt: null, creditsUsed: 3,
};
export const tickets = [...sales.tickets, yogaPassTicket];

// Explicit turf bookings on the outdoor field — created via Futsal, but they
// block Cricket too, because both are sold on the same piece of grass. That
// shared-availability moment is the whole point of the turf demo.
const bk = (id: string, field: string, date: string, time: string) => ({
  id, orderId: "ord_seed", productId: "prd_futsal", locationId: "loc_fort",
  resourceId: field, slotStart: `${date}T${time}:00+06:00`, partySize: 1, status: "confirmed" as const,
});
const turfBookings = [
  bk("bkg_f1_today18", "res_field_1", "2026-07-29", "18:00"),
  bk("bkg_f1_today19", "res_field_1", "2026-07-29", "19:00"),
  bk("bkg_f2_today20", "res_field_2", "2026-07-29", "20:00"),
  bk("bkg_f1_sat18", "res_field_1", "2026-08-01", "18:00"),
  bk("bkg_f1_sat19", "res_field_1", "2026-08-01", "19:00"),
  bk("bkg_f1_sat20", "res_field_1", "2026-08-01", "20:00"),
  bk("bkg_f2_sat21", "res_field_2", "2026-08-01", "21:00"),
];

// Ayesha already leads the Saturday 10:00 walking tour — guides are capacity
// owners, so any other 10:00 departure that day offers only Rahim.
const guidedBookings = [
  {
    id: "bkg_tour_sat10", orderId: "ord_seed", productId: "prd_tour", locationId: "loc_fort",
    resourceId: "stf_ayesha", slotStart: "2026-08-01T10:00:00+06:00", slotEnd: "2026-08-01T11:30:00+06:00",
    partySize: 6, status: "confirmed" as const,
  },
];
/* The bookings behind the marketplace orders above. The first has already
   arrived (all four through the door), so it reads green with its badge; the
   rest are plain booked. */
const marketBooking = (
  n: number,
  productId: string,
  resourceId: string | undefined,
  start: string,
  end: string,
  partySize: number,
  extra: { checkedIn?: number } = {},
) => ({
  id: `bkg_mk_${n}`, orderId: `ord_mk_${n}`, productId, locationId: "loc_fort",
  ...(resourceId ? { resourceId } : {}),
  slotStart: `${start}:00+06:00`, slotEnd: `${end}:00+06:00`, partySize, status: "confirmed" as const,
  ...extra,
});
const marketBookings = [
  marketBooking(1, "prd_bowling", "res_lane_2", "2026-07-29T11:00", "2026-07-29T12:00", 4, { checkedIn: 4 }),
  marketBooking(2, "prd_futsal", "res_field_2", "2026-07-29T16:00", "2026-07-29T17:00", 10),
  marketBooking(3, "prd_badminton", "res_badminton", "2026-07-29T14:00", "2026-07-29T15:00", 2),
  marketBooking(4, "prd_bowling", "res_lane_3", "2026-07-29T15:00", "2026-07-29T16:00", 6),
  marketBooking(5, "prd_stress", undefined, "2026-07-30T17:00", "2026-07-30T18:30", 3),
];
export const bookings = [...sales.bookings, ...turfBookings, ...guidedBookings, ...marketBookings];

/**
 * Public pages, one per venue.
 *
 * Two are published and one is not, deliberately: Baldha Garden is an inactive
 * location, and a venue that is not selling should not have a live address.
 * Its record is minted on demand the first time anybody opens its editor.
 */
export const storefronts: Storefront[] = [
  {
    id: "sf_loc_fort",
    locationId: "loc_fort",
    slug: "lalbagh-fort",
    published: true,
    headline: "Four hundred years of Dhaka, open most days",
    intro:
      "An unfinished Mughal fort in the middle of the old city: a garden, a hammam, a mosque and the tomb of Pari Bibi. Come for an hour or spend the afternoon — the grounds, the courts and the lanes are all booked from here.",
    featured: ["prd_admission", "evt_megaconcert", "evt_turfcup", "evt_techsummit", "prd_tour", "prd_futsal", "prd_bowling", "prd_yoga"],
    contactPhone: "+8801711000000",
    contactEmail: "visit@lalbagh.example",
    links: [
      { id: "sfl_map", label: "Find us on the map", url: "https://maps.google.com/?q=Lalbagh+Fort+Dhaka" },
      { id: "sfl_access", label: "Getting here and access", url: "https://example.com/lalbagh/access" },
    ],
    accent: "orange",
    createdAt: T,
    updatedAt: T,
  },
  {
    id: "sf_loc_museum",
    locationId: "loc_museum",
    slug: "ahsan-manzil",
    published: true,
    headline: "The Pink Palace, on the river",
    intro:
      "The Nawab of Dhaka's riverside residence, restored and open at weekends. Twenty-three rooms, a domed hall, and an evening film in the courtyard.",
    featured: [],
    contactEmail: "ahsanmanzil@lalbagh.example",
    links: [],
    accent: "rose",
    createdAt: T,
    updatedAt: T,
  },
];

/* Inventory (inventory.v1).

   Written so every branch of the module has real data behind it: an item sold
   on its own and nothing else (tote bags), an item that is only ever an extra
   on a booking (bibs, shoe hire, oils — which were free-text add-ons before
   inventory existed and are now counted), a returnable one (audio guides), a
   consumable that is low (water), one that has run out (the exhibition
   programme), and one that nothing sells yet.

   The ledger is the truth, so there is no "stock" field anywhere here: the
   opening counts are `received` movements, dated before the demo's today, and
   on hand is their sum. */
export const inventoryItems: InventoryItem[] = [
  {
    id: "inv_programme", name: "Exhibition programme", sku: "PRG-WIN", kind: "merch", unit: "each",
    price: 15000, cost: 6000, taxClass: "standard", tracked: true, returnable: false, lowAt: 20,
    locationIds: ["loc_museum"], atCounter: true, status: "active", createdAt: T, updatedAt: T,
  },
  {
    id: "inv_tote", name: "Souvenir tote bag", sku: "TOTE-01", kind: "merch", unit: "each",
    price: 45000, cost: 18000, taxClass: "standard", tracked: true, returnable: false, lowAt: 10,
    locationIds: ["loc_fort", "loc_museum"], atCounter: true, status: "active", createdAt: T, updatedAt: T,
  },
  {
    id: "inv_water", name: "Bottled water", kind: "food", unit: "bottle",
    price: 3000, cost: 1200, taxClass: "reduced", tracked: true, returnable: false, lowAt: 48,
    locationIds: ["loc_fort", "loc_museum", "loc_garden"], atCounter: true, status: "active", createdAt: T, updatedAt: T,
  },
  {
    id: "inv_audio", name: "Audio guide", sku: "AUD-EN", kind: "equipment", unit: "each",
    price: 20000, cost: 0, taxClass: "standard", tracked: true, returnable: true, lowAt: 5,
    /* Kept at both: the tour leaves from the fort and the museum lends them
       inside, and stock that cannot be at the counter selling it is stock the
       till will refuse. */
    locationIds: ["loc_fort", "loc_museum"], atCounter: false, status: "active", createdAt: T, updatedAt: T,
  },
  {
    id: "inv_bibs", name: "Bib set", kind: "equipment", unit: "set",
    price: 20000, cost: 0, taxClass: "standard", tracked: true, returnable: true, lowAt: 2,
    locationIds: ["loc_fort"], atCounter: false, status: "active", createdAt: T, updatedAt: T,
  },
  {
    id: "inv_shoes", name: "Shoe hire", kind: "equipment", unit: "pair",
    price: 10000, cost: 0, taxClass: "standard", tracked: true, returnable: true, lowAt: 6,
    locationIds: ["loc_fort"], atCounter: false, status: "active", createdAt: T, updatedAt: T,
  },
  {
    id: "inv_oils", name: "Premium oils", kind: "food", unit: "treatment",
    price: 30000, cost: 9000, taxClass: "standard", tracked: true, returnable: false, lowAt: 4,
    locationIds: ["loc_fort"], atCounter: false, status: "active", createdAt: T, updatedAt: T,
  },
  {
    /* Not counted, on purpose: gift wrapping is somebody's minute, not a
       thing on a shelf, and a count of it would be a number nobody can ever
       correct. It proves the untracked branch. */
    id: "inv_wrap", name: "Gift wrapping", kind: "service", unit: "each",
    price: 5000, taxClass: "standard", tracked: false, returnable: false, lowAt: 0,
    locationIds: ["loc_museum"], atCounter: true, status: "active", createdAt: T, updatedAt: T,
  },
  {
    /* Nothing sells this yet — the state an operator lands in a minute after
       adding their first item, and the one the list has to say out loud. */
    id: "inv_poster", name: "Fort poster (A2)", kind: "merch", unit: "each",
    price: 25000, cost: 8000, taxClass: "standard", tracked: true, returnable: false, lowAt: 5,
    locationIds: ["loc_fort"], atCounter: true, status: "active", createdAt: T, updatedAt: T,
  },
];

const stockAt = (days: number) => `${demoDay(days)}T09:00:00+06:00`;
let mvId = 0;
const received = (itemId: string, locationId: string, quantity: number, days = -30, reason = "Opening stock") => ({
  id: `mv_${String(++mvId).padStart(3, "0")}`,
  itemId, locationId, kind: "received" as const, quantity, reason, by: "Nadia Islam", at: stockAt(days),
});

export const stockMovements: StockMovement[] = [
  // opening counts
  received("inv_programme", "loc_museum", 120),
  received("inv_tote", "loc_fort", 40),
  received("inv_tote", "loc_museum", 25),
  received("inv_water", "loc_fort", 240),
  received("inv_water", "loc_museum", 120),
  received("inv_water", "loc_garden", 60),
  received("inv_audio", "loc_museum", 18),
  received("inv_bibs", "loc_fort", 6),
  received("inv_shoes", "loc_fort", 24),
  received("inv_oils", "loc_fort", 12),
  received("inv_poster", "loc_fort", 30),
  // and what has happened since, so the ledger reads like a month of trading
  { id: "mv_101", itemId: "inv_programme", locationId: "loc_museum", kind: "sold", quantity: -118, reason: undefined, by: "Counter", at: stockAt(-9) },
  { id: "mv_102", itemId: "inv_programme", locationId: "loc_museum", kind: "damaged", quantity: -2, reason: "Water damage in the store room", by: "Rahim Uddin", at: stockAt(-8) },
  { id: "mv_103", itemId: "inv_water", locationId: "loc_fort", kind: "sold", quantity: -198, reason: undefined, by: "Counter", at: stockAt(-5) },
  { id: "mv_104", itemId: "inv_shoes", locationId: "loc_fort", kind: "sold", quantity: -19, reason: undefined, by: "Counter", at: stockAt(-4) },
  { id: "mv_105", itemId: "inv_shoes", locationId: "loc_fort", kind: "returned", quantity: 14, reason: "Returned at the desk", by: "Counter", at: stockAt(-4) },
  { id: "mv_106", itemId: "inv_audio", locationId: "loc_museum", kind: "sold", quantity: -11, reason: undefined, by: "Counter", at: stockAt(-3) },
  { id: "mv_107", itemId: "inv_audio", locationId: "loc_museum", kind: "returned", quantity: 9, reason: "Returned at the desk", by: "Counter", at: stockAt(-3) },
  { id: "mv_108", itemId: "inv_audio", locationId: "loc_museum", kind: "lost", quantity: -1, reason: "Not returned by a visitor", by: "Rahim Uddin", at: stockAt(-3) },
  { id: "mv_109", itemId: "inv_tote", locationId: "loc_fort", kind: "sold", quantity: -33, reason: undefined, by: "Counter", at: stockAt(-2) },
  { id: "mv_110", itemId: "inv_oils", locationId: "loc_fort", kind: "sold", quantity: -9, reason: undefined, by: "Counter", at: stockAt(-2) },
  /* A stocktake that found one fewer than the ledger said — the movement
     every real cupboard produces, and the reason the figure is a ledger. */
  { id: "mv_111", itemId: "inv_bibs", locationId: "loc_fort", kind: "stocktake", quantity: -1, reason: "Counted 5, one set missing", by: "Rahim Uddin", at: stockAt(-1) },
];

/** Event fixtures live in their own file — see the note there. They are not a
 *  collection any more: they entered the store as products (`products`). */
export { events } from "./events";

/**
 * One marketplace already connected, and one that needs a decision.
 *
 * A screen whose whole point is "is this worth it?" has nothing to answer with
 * on an empty fixture, so the seed carries a working channel with live
 * listings and a second whose listings the marketplace refused — because the
 * refused case is the one an operator has to learn to read, and a demo where
 * everything is green teaches nobody what the screen is for.
 */
export const marketplaceConnections: MarketplaceConnection[] = [
  {
    id: "mkc_viator",
    marketplaceId: "viator",
    status: "connected",
    commissionBps: 2500,
    accountRef: "SUP-4417",
    apiKeyLast4: "9f2c",
    lastSyncedAt: "2026-07-29T08:40:00+06:00",
    createdAt: "2026-05-02T10:00:00+06:00",
    updatedAt: T,
  },
  {
    id: "mkc_klook",
    marketplaceId: "klook",
    status: "attention",
    commissionBps: 2000,
    accountRef: "lalbagh-heritage",
    issue: "They asked for photographs before the listing can go live.",
    lastSyncedAt: "2026-07-21T19:05:00+06:00",
    createdAt: "2026-07-01T09:30:00+06:00",
    updatedAt: T,
  },
];

export const marketplaceListings: MarketplaceListing[] = [
  { id: "mkl_1", connectionId: "mkc_viator", productId: "prd_tour", productName: "Heritage Walking Tour", status: "live", lastSyncedAt: "2026-07-29T08:40:00+06:00", createdAt: "2026-05-02T10:05:00+06:00", updatedAt: T },
  { id: "mkl_2", connectionId: "mkc_viator", productId: "prd_admission", productName: "General Admission", status: "live", lastSyncedAt: "2026-07-29T08:40:00+06:00", createdAt: "2026-05-02T10:06:00+06:00", updatedAt: T },
  { id: "mkl_3", connectionId: "mkc_viator", productId: "prd_planetarium", productName: "Planetarium Show", status: "submitted", lastSyncedAt: null, createdAt: "2026-07-20T11:00:00+06:00", updatedAt: T },
  { id: "mkl_4", connectionId: "mkc_klook", productId: "prd_admission", productName: "General Admission", status: "rejected", rejectedReason: "Photographs needed", lastSyncedAt: null, createdAt: "2026-07-01T09:35:00+06:00", updatedAt: T },
  { id: "mkl_5", connectionId: "mkc_klook", productId: "prd_garden", productName: "Sculpture Garden", status: "draft", lastSyncedAt: null, createdAt: "2026-07-22T15:00:00+06:00", updatedAt: T },
];
