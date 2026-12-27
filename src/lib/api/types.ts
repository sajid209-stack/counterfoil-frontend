/* ───────────────────────────────────────────────────────────────────────────
   Counterfoil API contract.

   This file is the shared shape between the frontend and the (not-yet-built)
   backend. If the backend returns a different shape, integration becomes a
   rewrite instead of swapping `client.ts`. Treat every change here as a
   contract change.

   Conventions:
   - Money is INTEGER minor units (paisa/cents). Never floats. All `Minor`
     values are in the operator's single currency (`Operator.currency`).
   - Timestamps are ISO 8601 with offset. Dates are "YYYY-MM-DD".
   - Every entity carries `createdAt`/`updatedAt` and a `status` lifecycle.
   ────────────────────────────────────────────────────────────────────────── */

import type { CategoryId, SectionId } from "@/lib/events/catalog";
import type { EventDay, EventHighlight, EventLineupEntry, EventOrganiser, EventSponsor, EventStat, ExternalLink } from "./events";

// ── Scalars ────────────────────────────────────────────────────────────────
export type ID = string; // ULID/UUID
export type Minor = number; // 1050 = ৳10.50, in Operator.currency
export type ISODate = string; // "2026-07-29"
export type ISODateTime = string; // "2026-07-29T09:00:00+06:00"
export type CurrencyCode = string; // ISO 4217, e.g. "BDT"

export type Channel = "counter" | "online";

/** One lifecycle pattern for every configurable entity.
 *  active   → available for use/sale
 *  inactive → hidden/paused but not deleted (toggle)
 *  archived → soft-deleted; excluded from normal lists unless asked for */
export type Lifecycle = "active" | "inactive" | "archived";

// ── Booking types ──────────────────────────────────────────────────────────
// The full 14-type classification. DERIVED from the wizard's plain questions;
// never assembled by hand and never shown (except read-only in Advanced).
export type BookingTypeCode =
  | "BT-01" // open — any time
  | "BT-02" // date, validity window
  | "BT-03" // fixed time slot
  | "BT-04" // resource, exclusive (turf field)
  | "BT-05" // resource, flexible duration (bowling lane)
  | "BT-06" // daily capacity cap
  | "BT-07" // sections / seated
  | "BT-08" // multi-attraction bundle
  | "BT-09" // guided / departure
  | "BT-10" // provider (person)
  | "BT-11" // waitlist (modifier)
  | "BT-12" // package / credits
  | "BT-13" // course / series
  | "BT-14" // field-issued pass
  | "BT-15"; // on a date: an event — one date or a run of days, tickets with their own numbers

// ── Resources — first-class, shared across products ─────────────────────────
// Availability is computed PER RESOURCE across every product attached to it,
// so two products on the same field block each other. Named with the operator's
// own word (Field / Court / Lane / Room / Table / Studio).
/** A resource-level price adjustment (centre court costs more than court 4).
 *  Resolution order: pricing model → time-band rules → this override. */
export interface ResourceRateOverride {
  kind: "premium" | "replace";
  amount: Minor; // premium: added per booking · replace: the hourly rate
}

export interface Resource {
  id: ID;
  name: string; // "Field 1"
  nounSingular: string; // "Field"
  nounPlural: string; // "Fields"
  locationId: ID | null;
  outOfService: boolean;
  outOfServiceReason: string | null;
  rateOverride?: ResourceRateOverride | null;
  status: Lifecycle;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}
export type ResourceInput = Omit<Resource, "id" | "createdAt" | "updatedAt">;
export type ResourcePatch = Partial<ResourceInput>;

// ── Operator (tenant) ──────────────────────────────────────────────────────
export interface Operator {
  id: ID;
  name: string;
  currency: CurrencyCode; // every Minor in the system is denominated in this
  defaultTimezone: string; // "Asia/Dhaka"
  taxRatePct: number; // STANDARD sales tax / VAT percent, e.g. 15
  reducedRatePct?: number; // reduced tax class rate, e.g. 7.5
  smsTemplate?: string; // ticket SMS body with {{placeholders}}
  /** The ticket e-mail, the operator's own words. Subject and body are stored
   *  apart because an inbox shows them apart, and the subject is the half that
   *  has to survive being cut at about 45 characters on a phone. */
  emailSubject?: string;
  emailTemplate?: string;
  /** Bookings older than this many days cannot be edited (§61.10). Null means
   *  history stays editable. */
  pastEditLockDays?: number | null;
  /** Printed on receipts, so a customer holding one can call. */
  contactPhone?: string;
  /** Shown in the e-mails customers receive. */
  contactEmail?: string;
  /** Printed on receipts beside the phone number. */
  website?: string;
  /** Printed under the total on every receipt — returns, opening hours, a thank-you. */
  receiptFooter?: string;
  /** The business's logo: a stored image (data URL) or a path. Printed at the
   *  top of receipts and on the letterhead of A4 reports. Absent = none. */
  logo?: string | null;
  /** How receipts print. Absent = `DEFAULT_RECEIPT_SETTINGS` (lib/receipt). */
  receipt?: ReceiptSettings;
  /** The look every customer e-mail shares. Absent = `DEFAULT_EMAIL_BRAND` (lib/emailHtml). */
  emailBrand?: EmailBrand;
  /** The operator's own wording per customer e-mail. A kind left out uses
   *  `defaultEmailTemplate(kind)`. */
  emailTemplates?: Partial<Record<EmailKind, EmailTemplate>>;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}
export type OperatorPatch = Partial<
  Pick<Operator, "name" | "currency" | "defaultTimezone" | "taxRatePct" | "reducedRatePct" | "smsTemplate" | "emailSubject" | "emailTemplate" | "pastEditLockDays" | "contactPhone" | "contactEmail" | "website" | "receiptFooter" | "logo" | "receipt" | "emailBrand" | "emailTemplates">
>;

/* ── Customer e-mail (HTML) ───────────────────────────────────────────────
 *
 * Two layers, the way every serious e-mail tool splits them (Mailchimp,
 * Postmark, Shopify Notifications): ONE brand layout every message is wrapped
 * in, and per-message content made of blocks. The operator changes the look
 * once and every e-mail follows; they reword a reminder without touching the
 * cancellation. Rendering is `renderEmail` in lib/emailHtml.ts — table-based,
 * inline-styled HTML that survives Gmail, Outlook and Apple Mail, plus a
 * plain-text twin. */
export type EmailKind = "confirmation" | "reminder" | "rescheduled" | "cancelled" | "refunded" | "followUp";

export interface EmailBrand {
  showLogo: boolean;
  logoAlign: "left" | "center";
  /** Logo height in px on a 600px e-mail, 24–80. */
  logoHeight: number;
  /** Buttons and links. A hex colour. */
  accent: string;
  /** The page around the card. */
  background: string;
  /** The card the message sits on. */
  surface: string;
  /** Body text. */
  text: string;
  font: "system" | "serif" | "rounded";
  corners: "square" | "soft" | "round";
  buttonStyle: "solid" | "outline";
  /** Under every message, placeholders allowed. */
  footer: string;
  showAddress: boolean;
  showContact: boolean;
  /** "Sent with Counterfoil" and the Counterfoil logo at the very foot.
   *  Absent = shown. */
  poweredBy?: boolean;
  social: { label: string; url: string }[];
  /** Ship dark-mode styles for the clients that honour them (Apple Mail, Outlook app). */
  darkMode: boolean;
}

export type EmailButtonAction = "tickets" | "manage" | "review" | "directions" | "url";
export type EmailBlock =
  | { id: string; type: "heading"; text: string; align?: "left" | "center" }
  | { id: string; type: "text"; text: string }
  | { id: string; type: "button"; label: string; action: EmailButtonAction; url?: string }
  /** The booking card: what, when, where, how many — filled in from the order. */
  | { id: string; type: "booking" }
  /** The ticket QR codes, one per ticket. */
  | { id: string; type: "tickets" }
  /** The order lines and the total — the receipt. */
  | { id: string; type: "summary" }
  | { id: string; type: "image"; src: string; alt: string; href?: string }
  | { id: string; type: "divider" }
  | { id: string; type: "spacer"; size: "sm" | "md" | "lg" }
  /** Raw HTML for what blocks cannot say. Sanitised of scripts on render. */
  | { id: string; type: "html"; html: string };

export interface EmailTemplate {
  subject: string;
  /** The grey line an inbox shows after the subject. */
  preheader: string;
  blocks: EmailBlock[];
}

/** The receipt's own options, set once in Settings → Business profile. The
 *  print screen can switch the logo off for one print without changing these. */
export interface ReceiptSettings {
  /** Print the business logo at the top. Ignored while there is no logo. */
  showLogo: boolean;
  /** How large the logo prints: small 24mm, medium 36mm, large 48mm wide at most. */
  logoSize: "small" | "medium" | "large";
  /** Roll width of the receipt printer; `a4` prints a full-page invoice. */
  paper: "80mm" | "58mm" | "a4";
  /** "Served by Nadia" under the reference. */
  showCashier: boolean;
  /** The customer's name and phone, when the sale has one. */
  showCustomer: boolean;
  /** A QR of the order reference at the foot, for returns and look-ups. */
  showLookupQr: boolean;
}

export type TaxClass = "standard" | "reduced" | "exempt";

// ── Booking rules — capacity / slots / weekly pattern / blackouts ───────────
export interface BookingRule {
  id: ID;
  name: string;
  productId: ID | null; // null = applies to all products
  locationId: ID | null; // null = all locations
  capacity: number; // guests per slot
  slotMinutes: number; // slot length
  daysOfWeek: number[]; // 0–6 the rule is active
  blackoutDates: ISODate[];
  status: Lifecycle;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}
export type BookingRuleInput = Omit<BookingRule, "id" | "createdAt" | "updatedAt">;
export type BookingRulePatch = Partial<BookingRuleInput>;

// ── Pricing rules — peak/off-peak adjustments per channel/location ──────────
export type PriceRuleKind = "standard" | "peak" | "off_peak";
export interface PriceRule {
  id: ID;
  name: string;
  productId: ID | null;
  locationId: ID | null;
  channel: Channel | "all";
  kind: PriceRuleKind;
  adjustmentPct: number; // + surcharge / − discount applied to base tier price
  status: Lifecycle;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}
export type PriceRuleInput = Omit<PriceRule, "id" | "createdAt" | "updatedAt">;
export type PriceRulePatch = Partial<PriceRuleInput>;

// ── Accent colours ─────────────────────────────────────────────────────────
/**
 * The five colours anything in this product may be painted.
 *
 * A NAME, not a hex. The two themes need different steps of the same hue —
 * rose-700 reads on paper and disappears on ink — so storing `#be185d` would
 * pin the dark mode to a colour that fails there. The design system owns the
 * values; the record owns the choice.
 *
 * The five were chosen by running the dataviz palette validator over the
 * app's own ramps, all-pairs rather than adjacent: orange, amber, green, blue
 * and rose pass the lightness band, the chroma floor, the normal-vision floor
 * and contrast in both modes. See globals.css for the measured steps and the
 * two warnings that survive.
 *
 * It was `CategoryColor` while catalogue categories existed. They are gone;
 * the palette outlived them because a storefront still picks from it.
 */
export type AccentColor = "orange" | "amber" | "green" | "blue" | "rose";

// ── Product ────────────────────────────────────────────────────────────────
export interface ProductImage {
  id: ID;
  url: string;
  alt?: string;
}

/** A time/day price override. Rules are checked top-to-bottom; first match wins. */
export interface PricingRule {
  id: ID;
  days: number[]; // 0–6; empty = any day
  fromTime: string; // "18:00"
  toTime: string; // "23:00"
  price: Minor; // resolved slot price when this rule matches
}

/** A named section for BT-07 (Stalls / Balcony / VIP) — sections, not seat maps. */
export interface ProductSection {
  id: ID;
  name: string;
  capacity: number;
  price: Minor;
}

/** Something a ticket carries a number of: a park package is 4 entries, 12
 *  rides and 4 swims on one code, and the scanner counts each down. */
export type IncludedKey = "entry" | "rides" | "swim" | "games";
export interface IncludedUse {
  key: IncludedKey;
  count: number;
}

export interface PriceTier {
  id: ID;
  name: string; // "Adult", "Child", "Senior"
  price: Minor; // for donation tiers this is the MINIMUM (suggested floor)
  maxPerOrder?: number; // tier cap; must be ≤ Product.maxPerOrder if both set
  admits?: number; // how many people this ticket admits (default 1; Family = 4)
  ageNote?: string; // e.g. "5–12" — printed on the ticket
  /** What this ticket includes, in the operator's words. A till row has no
   *  space for it and does not need it — the cashier knows — but a storefront
   *  page is read by somebody choosing between General, Regular and VIP, and
   *  three prices with no difference stated is not a choice. */
  note?: string;
  donation?: boolean; // pay-what-you-want: the buyer/staff enters the amount (≥ price)
  active: boolean;
  // ── BT-15 (events). Optional everywhere else, so every tier written before
  //    events joined the catalogue reads exactly as it did. ──
  /** How many of this ticket exist. Absent means the ticket has no cap of its own. */
  capacity?: number;
  /** What had sold before Counterfoil recorded sales (a venue that moves here
   *  mid-season). Sales made here are replayed from orders and added on read. */
  openingSold?: number;
  /** Which of the item's days this ticket admits. Absent means all of them. A
   *  both-days pass draws down every day it admits: the grouped capacity a
   *  festival is run on. */
  dayIds?: ID[];
  /** An early-bird ticket stops selling on its own. */
  salesEndsAt?: ISODateTime;
  /** Counted uses on the ticket (entries, rides, swims), spent one by one at the scanner. */
  includes?: IncludedUse[];
  /** What it includes, listed — the line a buyer compares across tickets. */
  perks?: string[];
}

// ── The duration engine (liquid time — flexible resource products) ──────────
export type DurationPricingModel = "list" | "hourly" | "base_extension";

/** How a flexible product books time. Valid durations = min + n×increment.
 *  Time-band PricingRules layer on top of whichever model is chosen. */
export interface DurationConfig {
  minMinutes: number; // nothing shorter is bookable
  maxMinutes: number; // cap per booking
  incrementMinutes: number; // must divide (max − min)
  pricingModel: DurationPricingModel;
  priceList?: Record<number, Minor>; // "list": explicit price per duration
  hourlyRate?: Minor; // "hourly": one rate, prorated per increment
  basePrice?: Minor; // "base_extension": the first block (minMinutes)
  extensionPrice?: Minor; // "base_extension": each additional increment
  /** Deal prices that beat the formula for one exact duration — "1 hr is
   *  1,000 and every 15 min after is 250, BUT 2 hr is 1,750". A formula
   *  cannot express a deal, and operators sell deals; kept separate from
   *  priceList so switching pricing model never silently resurrects an old
   *  list as a set of overrides. Ignored by the "list" model, where the list
   *  already IS the prices. */
  priceOverrides?: Record<number, Minor>;
  mustEndByClose: boolean; // on: latest start = close − duration
  walkInRoundMinutes: number; // "Start now" rounds to this
  leadTimeMinutes: number; // minimum notice before start
}

/** An optional extra attached to a product (shoe hire, bibs, oils). */
export interface AddOn {
  id: ID;
  name: string;
  price: Minor;
  perPerson: boolean;
  /** The inventory item this extra hands over, when it is a countable thing.
   *  An extra with no item is a charge and nothing else — which is what every
   *  add-on was before inventory existed, and still the right shape for a
   *  service. With one, the till can only sell what is on the shelf and the
   *  sale moves the count. */
  itemId?: ID;
}

/** Operational policies around a booking. Sensible defaults; edited post-create. */
export interface ProductPolicies {
  salesWindowDays: number; // bookable up to N days ahead
  cutoffMinutes: number; // sales cut off N min before start
  cancellation: "none" | "free_until" | "fee";
  cancelHours: number;
  cancelFeePct: number;
  reschedule: "none" | "until";
  rescheduleHours: number;
  reentry: "single" | "same_day" | "while_valid";
  partyMin: number;
  partyMax: number;
  waiver?: boolean; // requires waiver acknowledgement at sale
}

/** A closure or custom-hours date. `times` only for kind "custom". */
export interface ScheduleException {
  date: ISODate;
  kind: "closed" | "custom";
  times?: string[];
}

/** Different hours on a specific weekday (Fri 14:00–23:00 while other days
 *  run the schedule's base hours). Keyed by day-of-week 0–6. */
export interface DayHours {
  startTime: string; // "14:00"
  endTime: string; // "23:00"
}

/** Schedule config for timed products. Present only for BT-03 / BT-06 / BT-09;
 *  null for open (BT-01) and date-range (BT-02) products.
 *  - slot-based (BT-03/09): slotMinutes/startTime/endTime/capacityPerSession
 *  - daily-capped (BT-06): dailyCapacity + openDays only */
export interface ProductSchedule {
  slotMinutes: number; // interval between session starts
  sessionMinutes: number; // how long each session lasts
  startTime: string; // "10:00"
  endTime: string; // "16:30"
  capacityPerSession: number; // seats per slot (BT-03/09)
  dailyCapacity: number | null; // BT-06 (null for slot-based)
  openDays: number[]; // 0–6
  dayOverrides?: Record<number, DayHours>; // per-day hours that differ from base
  guideIds: string[]; // BT-09 — team members who can lead
  exceptions: ScheduleException[];
}

/** One length a BT-02 pass can be sold for. */
export interface ValidityOption {
  id: ID;
  /** The operator's own words — "7 days", "Season". Shown as the chip. */
  label: string;
  /** Days from the chosen start date; null means the product's whole window
   *  (a season pass runs to windowEnd rather than a rolling count). */
  days: number | null;
  /** Charged per ticket on top of the tier price, as a line of its own — the
   *  same shape the provider premium already uses, so the receipt says what
   *  the extra was for. Omit or 0 when every length costs the same. */
  priceDelta?: number;
}

export interface Product {
  id: ID;
  name: string;
  description: string;
  images: ProductImage[];
  bookingType: BookingTypeCode;
  tiers: PriceTier[];
  locationIds: ID[];
  channels: Channel[];
  status: Lifecycle;
  archivedAt: ISODateTime | null; // set iff status === "archived"
  maxPerOrder?: number;
  minAge?: number;
  validityMode?: "unlimited" | "days" | "same_day"; // BT-01 validity after purchase
  validityDays?: number; // BT-01 ("days" mode) / BT-02 window length
  /** BT-02: the lengths this pass is sold in. The customer picks one at the
   *  till and it sets the pass's expiry from the chosen start date. Absent or
   *  empty means the product has a single fixed answer, which is what
   *  windowMode/validityDays below already describe. */
  validityOptions?: ValidityOption[];
  windowMode?: "rolling" | "fixed"; // BT-02: N days from purchase vs season dates
  windowStart?: ISODate; // BT-02 fixed/season window
  windowEnd?: ISODate;
  schedule?: ProductSchedule | null; // slot/capacity timing (BT-03/04/06/09)
  sessionNames?: Record<string, string>; // BT-03: "11:00" → "Morning show"
  // Resource booking (BT-04 exclusive fields, BT-05 flexible lanes):
  resourceIds?: ID[]; // resources this product can be booked on
  resourceExclusive?: boolean; // one booking at a time per resource (BT-04) vs shared (BT-05)
  bufferMinutes?: number; // gap between bookings for changeover/cleaning
  flexibleDurations?: number[]; // BT-05 selectable durations (derived from durationConfig)
  durationConfig?: DurationConfig | null; // BT-05/BT-14 — the duration engine
  pricingRules?: PricingRule[]; // time/day price overrides, first match wins
  sections?: ProductSection[]; // BT-07 named sections (Stalls/Balcony/VIP)
  providerIds?: ID[]; // BT-10 people who deliver this
  providerNoun?: string; // "Therapist" / "Instructor"
  providerPickable?: boolean; // BT-10 choose by name vs first-available
  providerPremiums?: Record<ID, Minor>; // per-provider surcharge (Karim +৳500)
  providerDurations?: Record<ID, number[]>; // per-provider offered durations
  minPartyToRun?: number; // BT-09: departure runs only with N+ booked
  meetingPoint?: string; // BT-09: printed on the ticket
  creditsPerBooking?: number; // BT-12: credits one booking costs (default 1)
  joinPartway?: boolean; // BT-13: can enrol after the course starts
  passIdentifierLabel?: string; // BT-14: "Plate number"
  bundleComponentIds?: ID[]; // BT-08 products combined into this ticket
  credits?: { count: number; expiryDays: number; productIds: ID[] } | null; // BT-12
  courseDates?: ISODate[]; // BT-13 session dates
  waitlistEnabled?: boolean; // BT-11
  pricingBasis?: "per_person" | "per_booking"; // tiers × people vs flat per session
  taxClass?: TaxClass; // which tax rate applies (default standard)
  addOns?: AddOn[]; // optional extras offered at POS
  policies?: ProductPolicies; // operational policies (sales window, cancellation…)
  /** What can be paid now for this booking (Settings → Payment choices).
   *  Absent = the business default (PayNowSettings.default). */
  payNow?: PayNowRule;
  layoutId?: ID | null; // BT-07 seated: the seat layout this product sells (M1)
  /** BT-15: what makes an item an event — when it happens, over which days and
   *  where. Absent on every other kind. See docs/catalog.md. */
  event?: ProductEvent;
  /** The item's own page: the page a customer reads before booking, on the
   *  storefront and at the item's own link. Designed from the Catalog, never
   *  from Storefront settings (those design only the venue's front page).
   *  Absent means the default page for its kind. */
  page?: ProductPage;
  /** When the channels include "online": is it listed on the storefront, or
   *  only bookable by its own link? Absent means listed, which is what every
   *  item written before this did. Not online is simply no "online" channel. */
  online?: OnlineListing;
  /** The item's own link, /b/<slug>. Unique across the business. Absent until
   *  it is first needed; minted from the name. */
  slug?: string;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

/** Listed on the storefront (and at its own link), or only at its own link —
 *  Shopify's Active and Unlisted, which are a different question from where it
 *  is sold. */
export type OnlineListing = "listed" | "link";

/** BT-15. */
export interface ProductEvent {
  /** Old records only (docs/catalog.md §10.6): picks a default look for a
   *  page designed before every booking shared one designer. Never asked. */
  kind?: CategoryId;
  /** Old records only: the operator's word for it ("Concert"). Never asked. */
  subtype?: string;
  /** The first day's opening instant, with its offset. Everything that sorts,
   *  counts down or states when it begins reads this. */
  startsAt: ISODateTime;
  endsAt?: ISODateTime;
  /** The days it runs, in order, when it runs on more than one. Absent or a
   *  single entry both mean one day. */
  days?: EventDay[];
  /** Where it happens, in the operator's words. Not a Location: an event at a
   *  stadium across town is still sold at the fort's box office. */
  venueName: string;
  venueAddress?: string;
}

/** How the page looks. Events have six designed looks, one per kind; every
 *  other item has the standard page. */
export type PageLook = "standard" | CategoryId;

/** A section of an item's page. The event sections, plus two only the
 *  standard page draws: what each ticket includes, and the good-to-know list
 *  built from the item's policies. */
export type PageSectionId = SectionId | "included" | "know" | "quote" | "host" | "steps" | "text" | "cta";

/* ── Page style (docs/page-style.md) ──────────────────────────────────────
   How a public page looks, beyond its look preset. A storefront carries one
   (`Storefront.style`, its brand); an item's page either follows its venue's
   storefront brand or carries its own (`ProductPage.styleSource`). Every field
   is optional: absent means "the look's own" (product page) or "the storefront
   default" (storefront), so a record written before this renders exactly as it
   did. Resolved and contrast-checked by `src/lib/pageStyle/resolve.ts` — no
   renderer reads these fields directly. */
export type PageFontId = string; // an id from src/lib/pageStyle/fonts.ts
export interface PageStyle {
  /** The named palette or preset the colours came from, for the editor only. */
  palette?: string;
  preset?: string;
  /** Hex colours. */
  primary?: string; // buttons, the one action
  secondary?: string; // tags, highlights, small marks
  background?: string; // the page ground
  surface?: string; // cards
  text?: string; // body text; muted text is derived from it
  headingFont?: PageFontId;
  bodyFont?: PageFontId;
  headingWeight?: 400 | 500 | 600 | 700 | 800;
  typeScale?: "compact" | "standard" | "large";
  headingCase?: "normal" | "upper";
  corners?: "sharp" | "soft" | "round";
  buttonStyle?: "solid" | "outline" | "pill" | "underline";
  cardStyle?: "flat" | "bordered" | "shadow" | "tinted";
  hero?: "split" | "cover" | "editorial" | "collage" | "text";
  heroHeight?: "short" | "medium" | "tall";
  /** The point of the cover photo that stays in view when it is cropped: "x% y%".
   *  Records from a short while ago may say "top", "center" or "bottom". */
  coverFocus?: string;
  /** Darkness of the scrim over a cover photo, 0–80 (%). */
  overlay?: number;
  width?: "narrow" | "standard" | "wide";
  spacing?: "tight" | "standard" | "airy";
  dividers?: "none" | "line";
  /** Product pages only. */
  bookingPanel?: "sidebar" | "inline";
  gallery?: "mosaic" | "grid" | "strip";
  texture?: "none" | "grain" | "dots" | "lines";
  imageTone?: "none" | "warm" | "mono" | "duotone";
  iconStroke?: "thin" | "regular" | "bold";
  /** Words: the main button, the label before a price, a small badge on the hero. */
  ctaLabel?: string;
  priceLabel?: string;
  badge?: string;
}

/** The content of the five operator-written blocks (section ids quote, host,
 *  steps, text, cta). All optional; an empty block renders nothing. */
export interface PageBlocks {
  quotes?: { id: string; text: string; who: string; detail?: string }[];
  host?: { name: string; role?: string; bio?: string; photoUrl?: string; links?: ExternalLink[] };
  steps?: { title?: string; items: { id: string; title: string; detail?: string }[] };
  text?: { title?: string; body: string };
  cta?: { title: string; line?: string; button?: string };
}

/** An item's designed page: its look and the words in each section. */
export interface ProductPage {
  look: PageLook;
  /** Hex. Absent means the look's own. */
  accent?: string;
  displayFont?: string;
  bodyFont?: string;
  /** The look's layout variant (events: poster, floodlit…). */
  variant?: string;
  /** The sections shown, in order. */
  sections: PageSectionId[];
  /** Absent means the item's first photo, then designed art. */
  coverUrl?: string;
  /** One line under the name. */
  tagline?: string;
  stats: EventStat[];
  highlights: EventHighlight[];
  /** The facts a buyer checks before committing, with the operator's labels. */
  info: { id: string; label: string; value: string }[];
  faq: { id: string; q: string; a: string }[];
  /** The bill, the programme, the itinerary: people and sessions. */
  lineup: EventLineupEntry[];
  videoUrl?: string;
  organiser?: EventOrganiser;
  sponsors: EventSponsor[];
  /** Sections still showing sample text the operator has not confirmed. A
   *  page is never published with words nobody chose without saying so. No
   *  new page is seeded with sample text (§10.5); old records may carry some. */
  samples?: PageSectionId[];
  /** The countdown's settings. Absent: off, except an on-a-date booking
   *  designed before this, which counts to its first day. */
  countdown?: PageCountdown;
  /** "brand" (default): the venue's storefront style. "custom": `style`,
   *  layered over the storefront's. */
  styleSource?: "brand" | "custom";
  style?: PageStyle;
  blocks?: PageBlocks;
}

/** A countdown on a booking's page (docs/catalog.md §10.5). */
export interface PageCountdown {
  /** Off; to the first day (on-a-date bookings only); or to a moment chosen. */
  mode: "off" | "start" | "date";
  /** For "date": when it reaches zero. */
  at?: ISODateTime;
  /** What it counts to, in the operator's words: "Starts in", "Offer ends in". */
  label?: string;
  /** Hide the countdown once it reaches zero. Default true. */
  hideAtZero?: boolean;
}

// ── Location ───────────────────────────────────────────────────────────────
/** A single open interval. `closesAt < opensAt` means it runs past midnight. */
export interface TimeInterval {
  opensAt: string; // "09:00"
  closesAt: string; // "18:00"
}

export interface OpeningHours {
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  intervals: TimeInterval[]; // empty ⇒ closed that day
}

export interface Location {
  id: ID;
  name: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  country: string;
  timezone: string; // "Asia/Dhaka"
  openingHours: OpeningHours[];
  status: Lifecycle;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

// ── storefront.v1 ──────────────────────────────────────────────────────────
/**
 * A location's public page.
 *
 * One per location rather than one per business, because that is how a visitor
 * arrives: they are going to Lalbagh Fort, not to an operator. The bookings on
 * it, the address, the hours and the words are all that venue's.
 *
 * It **publishes**; it does not sell. Online checkout is deferred by design in
 * this project (see the Phase-8 note), so the page states what is on, what it
 * costs and where it is bought. Wiring a basket to it is a money-path change,
 * not a page change, and the contract is shaped so it can be added without
 * moving anything here.
 */
export interface StorefrontLink {
  id: ID;
  label: string;
  url: string;
}

export interface Storefront {
  /** "sf_<locationId>" for the first storefront a venue has; any later one has
   *  its own id. A venue can have several — "Lalbagh Fort — Tours" and
   *  "Lalbagh Fort — Courts" — each with its own address, words and bookings. */
  id: ID;
  locationId: ID;
  /** What the operator calls it in their own list. Absent means the venue's
   *  name, which is what the first storefront at a venue has always been. */
  name?: string;
  /** The public path segment: /s/<slug>. Unique across the business. */
  slug: string;
  /** Off until somebody decides the page is ready; the route 404s while off. */
  published: boolean;
  headline?: string;
  intro?: string;
  /** Which bookings appear, in this order. Empty means every booking sold
   *  online at this location, which is the sensible default and the one an
   *  operator who never opens this screen gets. */
  featured: ID[];
  contactPhone?: string;
  contactEmail?: string;
  links: StorefrontLink[];
  /** The one colour the page is painted in, from the five the calendar's
   *  category palette already validated — so a storefront cannot be given a
   *  hue that fails its own contrast checks. */
  accent?: AccentColor | null;
  /** The cover photo: the address of one of this venue's own booking images.
   *  Absent means the page draws its designed cover instead. */
  heroImage?: string | null;
  /** The venue's own logo for the page header, in place of its initials. */
  logo?: string | null;
  /** The storefront's brand style (colours, fonts, shape, layout). Its item
   *  pages follow it unless they carry their own. */
  style?: PageStyle;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}
export type StorefrontInput = Omit<Storefront, "id" | "createdAt" | "updatedAt">;
export type StorefrontPatch = Partial<StorefrontInput>;

// ── Counter ────────────────────────────────────────────────────────────────
export type PaymentMethod =
  | "cash"
  | "card_terminal"
  | "bkash"
  | "bangla_qr"
  | "voucher"
  | "credit"
  // US businesses (lib/region): Cash App Pay at the counter and online; a phone
  // wallet (Apple Pay / Google Pay) and pay-in-4 (Afterpay) online only.
  | "cashapp"
  | "wallet"
  | "paylater";

export interface Counter {
  id: ID;
  name: string;
  locationId: ID;
  allowedProductIds: ID[] | "all";
  allowedPaymentMethods: PaymentMethod[];
  status: Lifecycle;
  /** A counter whose job includes checking guests in: by a person ("manual") or
   *  automatically ("auto"). Absent on an ordinary selling counter. */
  checkIn?: "manual" | "auto";
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
  // NOTE: runtime open/closed state lives on a future Shift entity, not here.
}

// ── Role ───────────────────────────────────────────────────────────────────
export type Permission = string; // tighten to a union at the Roles screen

/** A counter action's access: hidden, asked of a manager, or done on the spot
 *  (a refund still stops at the role's refundLimit and becomes a request). */
export type CounterActionMode = "off" | "request" | "direct";

export interface Role {
  id: ID;
  name: string;
  permissions: Permission[];
  refundLimit: Minor | null; // null = unlimited
  discountLimitPct: number | null; // integer percent 0–100; null = unlimited
  /** What this role may do at the counter (POS) when a guest wants their money
   *  back, or a booking moved. Absent reads as the behaviour before these
   *  existed — see `counterAction` in lib/permissions. */
  counterRefund?: CounterActionMode;
  counterReschedule?: CounterActionMode;
  /** Writing off a balance a guest still owes, from the counter. Absent reads
   *  as "request" for a role that cannot refund orders, "direct" for one that
   *  can — the same reading `counterRefund` has. */
  counterWriteOff?: CounterActionMode;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

// ── Staff ──────────────────────────────────────────────────────────────────
export type StaffStatus = "invited" | "active" | "suspended";

export interface Staff {
  id: ID;
  name: string;
  email: string | null; // validation: at least one of email/phone required
  phone: string | null;
  roleId: ID;
  locationIds: ID[];
  counterIds: ID[];
  /** Reaches every venue and counter through the workspace (an organization
   *  admin), rather than being named on each one. */
  workspaceWide?: boolean;
  status: StaffStatus;
  lastActiveAt: ISODateTime | null;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
  /**
   * What the person has set up to sign in with. Flags only: the password and
   * the PIN themselves are never on this shape (the mock keeps a fake hash
   * apart from the records, and a real backend keeps a real one).
   */
  hasPassword?: boolean;
  /** True until they have changed a password somebody else chose for them. */
  mustChangePassword?: boolean;
  /** A till PIN has been set. Absent = the demo PIN still applies. */
  hasPin?: boolean;
  /** How many digits it has (4 to 6), so the till can draw the right dots. */
  pinLength?: number;
}

// ── Input payloads (create/update) ─────────────────────────────────────────
// Create omits server-assigned fields; update is a partial of the same.
type Assigned = "id" | "createdAt" | "updatedAt" | "archivedAt";

export type PriceTierInput = Omit<PriceTier, "id"> & { id?: ID };

export type ProductInput = Omit<Product, Assigned | "tiers"> & {
  tiers: PriceTierInput[];
};
export type ProductPatch = Partial<ProductInput>;


export type LocationInput = Omit<Location, Assigned>;
export type LocationPatch = Partial<LocationInput>;

export type CounterInput = Omit<Counter, "id" | "createdAt" | "updatedAt">;
export type CounterPatch = Partial<CounterInput>;

export type RoleInput = Omit<Role, "id" | "createdAt" | "updatedAt">;
export type RolePatch = Partial<RoleInput>;

export type StaffInput = Omit<Staff, "id" | "createdAt" | "updatedAt" | "lastActiveAt">;
export type StaffPatch = Partial<StaffInput>;

// ── Devices — tablets paired to a counter ──────────────────────────────────
export interface Device {
  id: ID;
  name: string;
  counterId: ID | null;
  pairingCode: string; // shown once at registration
  /**
   * Who can pick their name on this tablet's PIN screen.
   * "venue" (or absent) — everyone who works at its counter, which is how it
   * always worked. "assigned" — only the people in `staffIds`.
   */
  access?: "venue" | "assigned";
  /** The people allowed when `access` is "assigned". */
  staffIds?: ID[];
  /** Someone's own device ("Nadia's phone"): lists only them. */
  ownerStaffId?: ID | null;
  status: Lifecycle;
  lastSeenAt: ISODateTime | null;
  /**
   * When the tablet itself was paired by typing `pairingCode` on it. `null` =
   * waiting to pair. ABSENT = an older record, which is treated as paired so
   * nothing that worked before stops working.
   */
  pairedAt?: ISODateTime | null;
  /** The code stops working at this time (15 minutes after it was issued). */
  pairingExpiresAt?: ISODateTime | null;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}
export type DeviceInput = Pick<Device, "name" | "counterId" | "status"> &
  Partial<Pick<Device, "access" | "staffIds" | "ownerStaffId">>;
export type DevicePatch = Partial<DeviceInput>;

// ── Orders / payments / tickets / bookings ─────────────────────────────────
export type OrderStatus = "paid" | "pending" | "partial" | "refunded" | "partly_refunded" | "cancelled";

/** What was booked, snapshotted onto the line at time of sale. */
export interface OrderLineBooking {
  date: ISODate;
  startTime?: string; // "18:00"
  endTime?: string;
  resourceId?: ID;
  resourceName?: string; // snapshot — renaming Field 1 must not rewrite history
  providerId?: ID;
  providerName?: string;
  durationMinutes?: number;
  guests?: number;
  /**
   * Which seat this line bought, for a seated performance.
   *
   * Without it the sale records that two Stalls tickets went, and not WHICH
   * two — so nothing downstream can say a seat is taken, the guest's ticket
   * cannot name their seat, and two tills can sell A5 twice. A seat is claimed
   * for a PERFORMANCE, which is this booking's own (date, startTime).
   */
  seatLabel?: string;
}

/** One sold thing. EVERYTHING here is a snapshot at time of sale — names,
 *  prices and rates are stored, never looked up, so reports can't change
 *  retrospectively when a product is edited. Revenue attributes per line. */
export interface OrderLine {
  id: ID;
  parentLineId?: ID; // set on add-on lines (bib hire under the Field 1 booking)
  productId: ID;
  productName: string;
  tierId?: ID;
  tierName: string;
  admits: number; // people per unit (Family = 4); 0 for add-ons
  quantity: number;
  unitPrice: Minor; // resolved price at time of sale
  subtotal: Minor; // unitPrice × quantity
  lineDiscount: Minor; // applied directly to this line
  allocatedOrderDiscount: Minor; // this line's pro-rata share of the cart discount
  taxableAmount: Minor; // subtotal − lineDiscount − allocatedOrderDiscount
  taxClass: TaxClass;
  taxRate: number; // snapshot fraction, e.g. 0.15
  taxAmount: Minor;
  total: Minor; // taxableAmount + taxAmount
  booking?: OrderLineBooking;
  // structure now, UI later
  refundedQuantity: number;
  refundedAmount: Minor;
}

export type PaymentStatus = "pending" | "confirmed" | "failed";
export interface Payment {
  id: ID;
  method: PaymentMethod;
  amount: Minor;
  tendered?: Minor; // cash
  change?: Minor; // cash
  reference?: string; // bKash txn id etc.
  status: PaymentStatus;
  createdAt: ISODateTime;
  /** Who took it (a till's signed-in staff). Absent on online and seeded payments. */
  staffId?: ID | null;
  /** A balance collected after the sale (a due payment), not part of the sale itself. */
  balance?: boolean;
}

export interface Order {
  id: ID;
  reference: string; // "CF-2026-008479"
  status: OrderStatus;
  channel: Channel;
  /** Set when the sale came through a marketplace rather than direct. Kept
   *  beside `channel` rather than widening it: a marketplace booking is still
   *  an online sale, and every report that buckets by channel keeps working. */
  source?: OrderSource;
  locationId: ID;
  counterId: ID | null;
  staffId: ID | null;
  shiftId?: ID | null;
  /** The customer record this sale is attached to (Milestone 2). Null for a
   *  true anonymous walk-up. */
  customerId?: ID | null;
  /** Snapshot of the name at time of sale — renaming a customer must not
   *  rewrite history, exactly as with product names on lines. */
  customerName: string | null;
  lines: OrderLine[];
  payments: Payment[];
  subtotal: Minor; // sum of line subtotals
  lineDiscountTotal: Minor; // sum of line-level discounts
  orderDiscount: Minor; // cart-level discount, before allocation
  discountTotal: Minor; // lineDiscountTotal + orderDiscount
  taxTotal: Minor; // SUM OF LINE TAXES — never computed on the order total
  total: Minor;
  /** Who did what and when — refunds, resends, date changes. */
  history?: { at: ISODateTime; who: string; text: string }[];
  /** Internal notes, never shown to guests. */
  notes?: { at: ISODateTime; who: string; text: string }[];
  /** Balance cleared without a refund (bad debt / dispute / goodwill). */
  writeOffs?: { at: ISODateTime; who: string; amount: Minor; category: WriteOffCategory; reason: string }[];
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}
export type WriteOffCategory = "uncollectible" | "customer_dispute" | "business_decision" | "administrative";

export type TicketStatus = "issued" | "redeemed" | "void";
export interface Ticket {
  id: ID;
  code: string; // "CF-2026-008479-01"
  orderId: ID;
  lineId?: ID; // which order line minted it — a scan traces back to the sale
  productId: ID;
  tierName: string;
  admits?: number; // snapshot from the line (Family = 4); fallback: tier lookup
  status: TicketStatus;
  validFor: ISODate;
  redeemedAt: ISODateTime | null;
  creditsUsed?: number; // BT-12 packs: credits spent against this pass so far
  admitted?: number; // group tickets: people through the gate so far (3 of 4)
  includes?: IncludedUse[]; // counted uses as sold, so a later change to the offer leaves this ticket alone
  used?: Partial<Record<IncludedKey, number>>; // counted uses spent so far (PriceTier.includes)
  /** Terminated by hand: the entitlement is dead, with a reason on the record.
   *  Distinct from `void`, which is what a refund does to it. */
  terminatedAt?: ISODateTime | null;
  terminatedReason?: string;
}

/* ── Credentials ───────────────────────────────────────────────────────────
 *
 * A credential is NOT the ticket. The ticket is the right to come in; the
 * credential is the token that proves it at the gate. Keeping them apart is
 * what makes a lost or photographed ticket fixable: re-issue mints a new
 * credential, supersedes the old one, and the entitlement — the sale, the
 * seat, the money — is untouched.
 *
 * At most one credential per ticket is ACTIVE. `Ticket.code` mirrors it, so
 * everything that prints, texts or scans keeps reading one field and a
 * re-issue changes what they all say at once.
 */
export type CredentialKind = "qr" | "barcode";
export type CredentialStatus = "active" | "superseded" | "revoked";
/** Why it exists: the first one, or a replacement for one that was replaced. */
export type CredentialReason = "initial" | "reissue";
export interface TicketCredential {
  id: ID;
  ticketId: ID;
  /** What actually scans. Short and unambiguous, like the ticket's own code. */
  code: string;
  kind: CredentialKind;
  reason: CredentialReason;
  status: CredentialStatus;
  /** Why it was replaced, in the operator's words — "guest lost their phone".
   *  Never blank on a reissue: an unexplained replacement is indistinguishable
   *  from a mistake six weeks later, the rule holds and locks already follow. */
  note?: string;
  issuedBy?: string;
  createdAt: ISODateTime;
  supersededAt?: ISODateTime | null;
  /** The credential that replaced this one, so the trail reads forwards. */
  supersededById?: ID | null;
}

/**
 * One scan at the gate. Written whether or not it admitted, because "this was
 * refused four times in a minute" is the thing a steward needs to see and a
 * counted total cannot say.
 */
export type ScanOutcome = "admitted" | "refused";
/** Why a scan was turned away. A typed kind rather than a sentence: the gate
 *  speaks two languages and a stored English phrase would read as English on a
 *  Bangla screen for ever. */
export type ScanRefusal = "replaced" | "terminated" | "void" | "already_redeemed" | "unpaid";
export interface TicketScan {
  id: ID;
  ticketId: ID;
  /** Which token was presented — so "somebody tried the old code" is legible. */
  credentialId?: ID | null;
  at: ISODateTime;
  outcome: ScanOutcome;
  refusal?: ScanRefusal;
  /** How many of a group went through on this scan. */
  admitted?: number;
  by?: string;
}

export type BookingStatus = "confirmed" | "cancelled";
export interface Booking {
  id: ID;
  orderId: ID;
  productId: ID;
  locationId: ID;
  resourceId?: ID | null; // set for resource bookings; blocks that resource+slot
  slotStart: ISODateTime;
  slotEnd?: ISODateTime; // for flexible/duration bookings
  partySize: number;
  checkedIn?: number; // people checked in so far (partial groups: 3 of 4)
  noShow?: boolean; // recorded no-show (with an optional reason)
  noShowReason?: string;
  status: BookingStatus;
  /** Locked bookings cannot be changed or cancelled (§61.7). Unlocking takes
   *  a reason (§61.8), so the record says who overrode what and why. */
  lockedAt?: ISODateTime | null;
  lockedBy?: string | null;
  lockReason?: string | null;
  /** A soft edit lease so two staff do not edit one booking at once (§61.12).
   *  Short-lived and advisory — the backend enforces it. */
  editingBy?: string | null;
  editingUntil?: ISODateTime | null;
}

// ── List / pagination / filtering ──────────────────────────────────────────
export interface ListParams<F = Record<string, unknown>> {
  page?: number; // 1-based
  pageSize?: number;
  sort?: string; // field key
  order?: "asc" | "desc";
  search?: string;
  filters?: F;
}

export interface PageInfo {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ListResponse<T> {
  data: T[];
  page: PageInfo;
}

// ── Errors ─────────────────────────────────────────────────────────────────
export type ApiErrorCode =
  | "validation"
  | "not_found"
  | "conflict"
  | "permission_denied"
  | "unauthenticated"
  | "rate_limited"
  | "network"
  | "server";

export interface ApiError {
  code: ApiErrorCode;
  message: string; // human-facing
  fieldErrors?: Record<string, string>; // form field → message (validation)
  requestId?: string;
}

/** Every api function returns this. Callers must handle the failure path. */
export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };

// ═══════════════════════════════════════════════════════════════════════════
// Milestone 1 — surfaces modeled on the real backend OpenAPI contracts.
// Field names/enums mirror `counterfoil-app/application` so the eventual
// client.ts → SDK swap is mechanical. Money stays INTEGER minor units.
// ═══════════════════════════════════════════════════════════════════════════

// ── payments.v2 · PaymentAccount — the operator's connected PSP account ──────
export type PaymentProvider = "stripe" | "sslcommerz" | "bkash";
export type PaymentPosture = "merchant_of_record" | "connect";
export type PaymentAccountStatus =
  | "pending_onboarding"
  | "active"
  | "restricted"
  | "disabled";
export interface PaymentAccount {
  id: ID;
  locationId: ID | null; // null = tenant-wide
  provider: PaymentProvider;
  posture: PaymentPosture;
  status: PaymentAccountStatus;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  requirementsDue: string[]; // outstanding onboarding items
  country: string; // ISO-3166 alpha-2
  defaultCurrency: CurrencyCode;
  providerAccountRef?: string;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}
export type PaymentAccountInput = Pick<
  PaymentAccount,
  "provider" | "posture" | "locationId" | "country" | "defaultCurrency"
>;
/** Hosted onboarding link returned when connecting a provider. */
export interface AccountLink {
  url: string;
  expiresAt: ISODateTime;
}

// ── settings.v2 · TaxConfig — tenant/location tax mode + rate ────────────────
export type TaxMode = "inclusive" | "exclusive";
/* ── payment choices (what can be paid now) ───────────────────────────────────
   Which amounts a customer may pay when they book. Set in Settings → Payment
   choices: one business default, and an override per booking. It replaces both
   the booking's old "deposit" policy (Catalog) and the business advance rule
   (Payments), which answered the same question in two places.

   Full is always offered: paying everything is never refused. The operator
   chooses which part payments sit beside it:
     full         Full only
     full_min     Full, or the minimum
     full_custom  Full, or any amount from the minimum (৳1 where none is set)
     all          Full, the minimum, or any amount
   Part payment only applies to a booking the guest arrives for LATER; a sale
   for now is always taken in full (see lib/payNow). */
export type PayNowOptions = "full" | "full_min" | "full_custom" | "all";
export interface PayNowRule {
  options: PayNowOptions;
  /** The least that may be paid now: a percent of the booking, or an amount. */
  minKind: "percent" | "amount";
  /** Percent 0–100 when minKind is "percent", otherwise a Minor amount. 0 with
   *  full_custom means no floor beyond one whole unit. */
  minValue: number;
}
export interface PayNowSettings {
  /** What a booking with no rule of its own uses. */
  default: PayNowRule;
}

export interface TaxConfig {
  mode: TaxMode;
  rateBasisPoints: number; // 1500 = 15%
  taxName: string; // "VAT"
  registrationNumber?: string;
  /** Print "{taxName} reg. {number}" under the business name on receipts. */
  showOnReceipts?: boolean;
}

// ── catalog.v1 · seat maps (layouts / seats / seat-categories) ───────────────
export type SeatPricingMode = "fixed" | "inherit";
export interface SeatCategory {
  uid: ID;
  name: string; // "Stalls", "Balcony", "VIP"
  color: string; // hex for the map (e.g. "#F94A00")
  price: Minor;
  pricingMode: SeatPricingMode;
  isGeneralAdmission: boolean;
  gaCapacity?: number; // when GA, capacity of the standing area
}
export type SeatShape = "square" | "circle" | "rounded";
/**
 * What a sellable element on a plan IS. Absent reads as "seat", so every
 * layout written before the designer existed is still valid and needs no
 * migration — the same rule `EventDay` follows on an event.
 */
export type LayoutElementKind = "seat" | "table" | "ga";
/**
 * Scenery. It says where you are in the room — a screen, a stage, the door,
 * the bar — and is never sellable, which is the whole reason it is a separate
 * array from `seats` rather than a seat with no category.
 */
export type LayoutFixtureKind = "screen" | "stage" | "door" | "bar" | "wall" | "text";
export interface LayoutFixture {
  id: ID;
  kind: LayoutFixtureKind;
  label: string; // "SCREEN", "Bar", "Entrance", or whatever the operator types
  posX: number;
  posY: number;
  width: number;
  height: number;
  rotation: number;
}
/** What kind of room this is, which decides the palette and the templates. */
export type LayoutExperience = "cinema" | "theatre" | "restaurant" | "stadium" | "general";
export interface LayoutSeat {
  id: ID;
  name: string; // seat label, e.g. "A1"
  kind?: LayoutElementKind; // absent = "seat"
  /* Canvas units, one unit being one seat pitch. A plain rows x columns grid
     is the special case where these are the integer row and column, which is
     why the layouts drawn before the designer existed still place correctly. */
  posX: number;
  posY: number;
  seatRow: string; // row label, e.g. "A"
  seatNumber: number;
  seatCategoryId: ID | null; // null = not for sale / aisle gap
  isAvailable: boolean; // false = blocked/held/sold
  capacity: number; // seats admitted (usually 1; GA blocks > 1)
  shape: SeatShape;
  width: number;
  height: number;
  rotation: number;
  assignOrder: number; // best-available fill order
}
export interface SeatLayout {
  id: ID;
  locationId: ID | null;
  name: string;
  rows: number;
  seatsPerRow: number;
  rowLabels: string[]; // ["A","B",…]
  bufferAfterMinutes: number;
  seatCount: number;
  experience?: LayoutExperience; // absent = "general"
  categories: SeatCategory[];
  seats: LayoutSeat[];
  fixtures?: LayoutFixture[]; // absent = none

  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}
export type SeatLayoutInput = Pick<
  SeatLayout,
  "name" | "locationId" | "rows" | "seatsPerRow" | "rowLabels" | "bufferAfterMinutes"
>;
/** Read shape for the POS/storefront seat picker (catalog available-seats). */
export interface AvailableSeat {
  label: string;
  available: boolean;
  section: string; // category name
  categoryUid: ID;
  categoryName: string;
  color: string;
  price: Minor;
  posX: number;
  posY: number;
  /* The shape of the thing, so the till draws the room the operator designed
     rather than a grid of squares. All optional: a picker written before the
     designer existed reads a plain 1x1 seat from the absent values. */
  kind?: LayoutElementKind;
  shape?: SeatShape;
  width?: number;
  height?: number;
  rotation?: number;
  capacity?: number; // a table seats this many
  /**
   * Why it cannot be had, when it cannot. "blocked" is the operator taking it
   * off sale on the plan (a broken chair); "sold" and "held" are about this
   * performance. A refusal that names its own mechanism is the rule the gate
   * and the holds register already follow.
   */
  unavailableReason?: "sold" | "held" | "blocked";
  /** For a held seat: who it is being held for. */
  heldFor?: string;
}
/** A plan as a buyer's screen draws it: what is for sale, and the scenery. */
export interface SeatMap {
  seats: AvailableSeat[];
  fixtures: LayoutFixture[];
  experience: LayoutExperience;
}
/* ── Marketplaces (channel manager) ────────────────────────────────────────
 *
 * The shape every tours-and-attractions channel manager converges on — Rezdy,
 * Bokun, TrekkSoft, FareHarbor: a CONNECTION to a marketplace, a COMMISSION
 * agreed with it, and a LISTING per catalogue item you want it to sell. The
 * marketplace takes the booking and remits what it owes, less its cut.
 *
 * Two things are deliberately on the contract even though the mock cannot do
 * them, because they are what the backend will have to carry: the credential
 * a connection needs, and the moment each listing last synced.
 */
export type MarketplaceId = "viator" | "getyourguide" | "klook" | "airbnb" | "expedia" | "tripadvisor";
/** Not connected → connecting → live; `attention` is connected but unhappy. */
export type ConnectionStatus = "disconnected" | "connecting" | "connected" | "attention";
export interface MarketplaceConnection {
  id: ID;
  marketplaceId: MarketplaceId;
  status: ConnectionStatus;
  /** What the marketplace keeps, in basis points — 2500 is 25%. Negotiated per
   *  contract, which is why it lives on the connection and not on the channel. */
  commissionBps: number;
  /** The account the operator holds with them, as they would recognise it. */
  accountRef?: string;
  /** Stored so a reconnect does not start from nothing. Never rendered. */
  apiKeyLast4?: string;
  /** Why it needs attention, in the operator's words. */
  issue?: string;
  lastSyncedAt?: ISODateTime | null;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}
/** draft → submitted → live, or refused with a reason the marketplace gave. */
export type ListingStatus = "draft" | "submitted" | "live" | "paused" | "rejected";
export interface MarketplaceListing {
  id: ID;
  connectionId: ID;
  /** The catalogue item being sold — a booking's or an event's product id. */
  productId: ID;
  /** Snapshot, so renaming a booking does not rewrite what was listed. */
  productName: string;
  status: ListingStatus;
  /** An override for this channel only. Absent means the catalogue price. */
  priceOverride?: Minor | null;
  rejectedReason?: string;
  lastSyncedAt?: ISODateTime | null;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}
/** Where a sale came from, when it did not come from this operator's own
 *  counter or website. Optional and additive: an order without it is a direct
 *  sale, which is what every order written before marketplaces was. */
export interface OrderSource {
  marketplaceId: MarketplaceId;
  marketplaceName: string;
  /** The marketplace's own reference, which is what a dispute is argued with. */
  reference?: string;
  /** Snapshot of the rate at the time of sale — a renegotiated commission must
   *  not rewrite what was owed on last month's bookings. */
  commissionBps: number;
  commissionAmount: Minor;
}

/** Link between a product and a seat layout (ConfigLayoutLink). */
export interface ConfigLayoutLink {
  layoutId: ID;
  name: string;
  isPrimary: boolean;
  seatCount: number;
}

// ── promotions.v2 · discounts, coupons, manual-discount policy ───────────────
export type PromotionKind =
  | "percentage_off"
  | "fixed_amount_off"
  | "buy_x_get_y"
  | "fixed_price"
  | "bundle_price";
export type PromotionSource = "coupon" | "manual" | "membership" | "automatic";
export interface BuyXGetYConfig { buyQuantity: number; getQuantity: number; getDiscountBps: number; }
export interface BundleConfig { bundlePrice: Minor; componentSkus: ID[]; }
export interface PromotionEligibility {
  channels: Channel[];
  minSubtotal?: Minor;
  minQuantity?: number;
  firstPurchaseOnly?: boolean;
}
export interface PromotionStacking { stackable: boolean; exclusive: boolean; }
export interface Promotion {
  id: ID;
  locationId: ID | null;
  name: string;
  kind: PromotionKind;
  source: PromotionSource;
  percentBps?: number; // percentage_off (1000 = 10%)
  amount?: Minor; // fixed_amount_off / fixed_price
  buyXGetY?: BuyXGetYConfig;
  bundle?: BundleConfig;
  maxDiscountAmount?: Minor;
  eligibility: PromotionEligibility;
  stacking: PromotionStacking;
  maxUsesTotal?: number;
  maxUsesPerCustomer?: number;
  validFrom?: ISODate;
  validTo?: ISODate;
  status: Lifecycle;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}
export type PromotionInput = Omit<Promotion, "id" | "createdAt" | "updatedAt">;
export interface Coupon {
  id: ID;
  promotionId: ID;
  code: string;
  status: "active" | "disabled" | "exhausted";
  maxUsesTotal?: number;
  maxUsesPerCustomer?: number;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}
export interface ManualDiscountPolicy {
  locationId: ID | null;
  maxPercentBps: number; // cap on ad-hoc cashier %
  maxAmount?: Minor;
  requireReason: boolean;
}
export interface AppliedPromotion {
  promotionId: ID;
  kind: PromotionKind;
  source: PromotionSource;
  code?: string;
  name: string;
  discount: Minor; // total minor units discounted
}
/** A cart line as the promotions engine sees it (promotions QuoteRequest). */
export interface QuoteLine {
  lineId: string;
  quantity: number;
  unitAmount: Minor;
}
export interface PromotionQuote {
  subtotal: Minor;
  discountTotal: Minor;
  netTotal: Minor;
  applied: AppliedPromotion[];
  rejected: { code: string; reason: string }[];
}

// ═══════════════════════════════════════════════════════════════════════════
// Milestone 2 — customers, memberships, holds.
// Same rule as Milestone 1: field names/enums mirror the backend contracts so
// the client.ts → SDK swap stays mechanical. Money is INTEGER minor units.
// ═══════════════════════════════════════════════════════════════════════════

// ── customers.v1 · the person behind the sale ────────────────────────────────
/** Where a consent decision was captured — an audit trail requirement, not
 *  decoration: "who told us we could email them, and when". */
export type ConsentSource = "counter" | "online" | "import" | "manager";
export type ConsentChannel = "email" | "sms";

export interface MarketingConsent {
  channel: ConsentChannel;
  granted: boolean;
  capturedAt: ISODateTime;
  source: ConsentSource;
}

export interface CustomerNote {
  at: ISODateTime;
  who: string;
  text: string;
}

export interface Customer {
  id: ID;
  name: string;
  email: string | null;
  phone: string | null;
  /** Normalised match keys — how a walk-up purchase finds an existing record.
   *  Derived on write; the backend indexes these. */
  phoneKey: string | null;
  emailKey: string | null;
  consents: MarketingConsent[];
  notes: CustomerNote[];
  tags: string[];
  status: Lifecycle;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export type CustomerInput = Pick<Customer, "name"> &
  Partial<Pick<Customer, "email" | "phone" | "tags">>;
export type CustomerPatch = Partial<Pick<Customer, "name" | "email" | "phone" | "tags" | "status">>;

/** Derived, never stored — the backend computes these from the ledger, so the
 *  frontend must too, or the two will disagree. */
export interface CustomerStats {
  orders: number;
  spent: Minor;
  /** Bookings the customer actually turned up to. */
  visits: number;
  noShows: number;
  firstSeen: ISODateTime | null;
  lastSeen: ISODateTime | null;
  outstanding: Minor;
  upcoming: number;
}

/** A customer as the list screen receives them — record plus the totals the
 *  backend computes alongside. */
export interface CustomerWithStats extends Customer {
  stats: CustomerStats;
}

// ── membership.v1 · membership tiers and the memberships people hold ─────────
export type BillingPeriod = "monthly" | "quarterly" | "annual" | "lifetime";

/** What a tier's discount applies to. "all" is the common case; the other two
 *  exist because operators sell "20% off tours, full price on the cafe". */
/** Everything, or a chosen few. Catalogue groups are gone, so a scope
 *  between the two no longer exists. */
export type MembershipDiscountScope = "all" | "products";

export interface MembershipTier {
  id: ID;
  name: string;
  description: string;
  price: Minor;
  billingPeriod: BillingPeriod;
  /** Renewal is a property of the tier the member signed up to (§16.11). */
  autoRenew: boolean;
  /** How many days before renewal the member is told (§16.12). */
  renewalNoticeDays: number;
  /** Member price = list price less this, wherever the scope applies (§16.4). */
  discountBps: number;
  discountScope: MembershipDiscountScope;
  discountProductIds: ID[];
  /** Visits included in each period; null means unlimited (§16.5). */
  includedVisits: number | null;
  /** Which products an included visit can be spent on. Empty = any. */
  includedProductIds: ID[];
  /** 1 = individual. Above 1 is a family or group membership (§16.6). */
  maxMembers: number;
  guestPassesPerPeriod: number;
  status: Lifecycle;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}
export type MembershipTierInput = Omit<MembershipTier, "id" | "createdAt" | "updatedAt">;

export type MembershipStatus = "active" | "lapsed" | "paused" | "cancelled";

/** A named person a family membership covers. */
export interface MembershipMember {
  name: string;
  note?: string;
}

export interface Membership {
  id: ID;
  customerId: ID;
  tierId: ID;
  /** Snapshot — renaming a tier must not rewrite what someone bought. */
  tierName: string;
  /** What the gate scans (§16.10). */
  code: string;
  status: MembershipStatus;
  startedAt: ISODate;
  /** End of the current period. Lifetime memberships carry a far date. */
  expiresAt: ISODate;
  autoRenew: boolean;
  /** Included visits spent in the current period (§16.15). */
  visitsUsed: number;
  guestPassesUsed: number;
  members: MembershipMember[];
  /** The sale that created it, when sold through POS. */
  orderId?: ID | null;
  pausedAt?: ISODateTime | null;
  cancelledAt?: ISODateTime | null;
  cancelReason?: string;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

/** A membership resolved against today — what a screen actually needs to
 *  show. Derived, because "lapsed" is a date crossing, not a stored flag. */
export interface MembershipView extends Membership {
  /** Effective status once the expiry date is taken into account. */
  effectiveStatus: MembershipStatus;
  daysToExpiry: number;
  expiringSoon: boolean;
  visitsLeft: number | null;
  customerName: string;
}

/** What the till needs to price a sale for a member. */
export interface MemberBenefit {
  membershipId: ID;
  tierName: string;
  discountBps: number;
  /** Product ids the discount applies to; null means everything. */
  productIds: ID[] | null;
  visitsLeft: number | null;
  includedProductIds: ID[];
}

// ── loyalty.v1 · points earned and spent ─────────────────────────────────────
export interface LoyaltyProgram {
  enabled: boolean;
  /** Points earned per whole currency unit spent (per taka, not per paisa). */
  pointsPerUnit: number;
  /** What one point is worth when spent, in minor units. */
  pointValue: Minor;
  minRedeemPoints: number;
  /** Points expire this many months after they were earned; null = never. */
  expiryMonths: number | null;
}

export type LoyaltyEntryKind = "earn" | "spend" | "expire" | "adjust";

export interface LoyaltyEntry {
  id: ID;
  customerId: ID;
  kind: LoyaltyEntryKind;
  /** Always positive; `kind` carries the direction. */
  points: number;
  orderId?: ID | null;
  note?: string;
  at: ISODateTime;
  /** Set on "earn" entries when the programme expires points. */
  expiresAt?: ISODate | null;
}

export interface LoyaltyAccount {
  customerId: ID;
  balance: number;
  lifetimeEarned: number;
  lifetimeSpent: number;
  /** Points that will expire within 60 days — what a member needs warning of. */
  expiringSoon: number;
  entries: LoyaltyEntry[];
}

// ── booking.v1 · holds and locks (§61) ───────────────────────────────────────
/** What a hold takes off sale. `session` is the whole remaining capacity of one
 *  slot — "stop selling this departure" is a hold of everything left, so it is
 *  the same mechanism rather than a second one. */
export type HoldKind = "capacity" | "seats" | "resource" | "session";
export type HoldStatus = "held" | "released" | "converted" | "expired";

export interface Hold {
  id: ID;
  productId: ID;
  /** Snapshot — renaming a product must not rewrite what was held. */
  productName: string;
  locationId: ID | null;
  kind: HoldKind;
  date: ISODate;
  /** Absent for a whole-day hold on a daily-capacity product. */
  slotStart?: ISODateTime | null;
  slotEnd?: ISODateTime | null;
  /** Places held. Ignored for seat and resource holds. */
  quantity: number;
  seatLabels?: string[];
  resourceId?: ID | null;
  resourceName?: string | null;
  /** Who it is being held for — a school, a partner, or the till during
   *  checkout. Never blank: an unexplained hold is indistinguishable from a
   *  bug six weeks later. */
  heldFor: string;
  reason?: string;
  placedBy: string;
  /** Null means it sits until someone releases it. */
  expiresAt?: ISODateTime | null;
  /** Which channels the places are kept off — the channel manager's "stop
   *  sell". Absent or "all": everywhere, the counter and the storefront
   *  included. "marketplaces": only what the marketplaces see; the counter and
   *  the storefront keep selling them. */
  scope?: HoldScope;
  /** With scope "marketplaces": which ones. Absent or empty = every one. */
  marketplaceIds?: MarketplaceId[] | null;
  status: HoldStatus;
  convertedOrderId?: ID | null;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export type HoldScope = "all" | "marketplaces";

export type HoldInput = Omit<
  Hold,
  "id" | "createdAt" | "updatedAt" | "status" | "convertedOrderId" | "productName"
> & { productName?: string };

/** A hold resolved against the clock — expiry is a date crossing, so it is
 *  derived rather than written by a job that may not have run. */
export interface HoldView extends Hold {
  effectiveStatus: HoldStatus;
  /** True while it is actually taking capacity off sale. */
  active: boolean;
  minutesToExpiry: number | null;
}

/** Why a slot that looks free is not sellable (§61.14). One answer, one
 *  vocabulary — every surface that refuses a sale reads from this. */
export type UnavailableReason =
  | "sold_out"
  | "held_back"
  | "session_locked"
  | "past_date"
  | "closed"
  | "out_of_service"
  | "no_owner_free"
  | "lead_time";

export interface Unavailability {
  reason: UnavailableReason;
  /** Plain-language sentence naming the mechanism AND the way forward. */
  message: string;
  /** The hold responsible, when one is. */
  holdId?: ID;
}

// ── notifications.v1 — what customers and staff are sent, and when ───────────
export type NotificationChannel = "sms" | "email";
export type CustomerNotificationEvent = "confirmation" | "reminder" | "rescheduled" | "cancelled" | "refunded" | "followUp";
export type StaffNotificationEvent = "soldOut" | "cashVariance" | "deviceOffline" | "largeRefund" | "dailySummary";
export interface NotificationSettings {
  customer: Record<CustomerNotificationEvent, Record<NotificationChannel, boolean>>;
  /** Hours before the visit the reminder is sent. */
  reminderHours: number;
  /** Hours after the visit the follow-up is sent. */
  followUpHours: number;
  /** No SMS between these local times; anything due waits for the window to end. */
  quietHours: { enabled: boolean; from: string; to: string };
  /** The SMS sender ID customers see: up to 11 letters or digits. */
  senderName: string;
  replyToEmail: string | null;
  staff: Record<StaffNotificationEvent, { enabled: boolean; roleIds: ID[] }>;
}

// ── access-policy.v1 — sign-in rules for the whole team ──────────────────────
export type TwoStepRequirement = "off" | "managers" | "everyone";
export interface AccessPolicy {
  twoStep: TwoStepRequirement;
  /** An OS sign-in lasts this many hours before asking again. */
  sessionHours: number;
  /** The till locks itself after this many idle minutes; null never locks. */
  tillLockMinutes: number | null;
  pinLength: number;
  /** Wrong PINs in a row before the till pauses that person's sign-in. */
  pinAttempts: number;
  /** Staff can only open a till on a device paired to one of their counters. */
  deviceBound: boolean;
}

// ── payments.v2 — the till's payment buttons, payouts and the cash drawer ────
export type TillMethod = Extract<PaymentMethod, "cash" | "bkash" | "bangla_qr" | "card_terminal" | "cashapp">;
export type PayoutSchedule = "daily" | "weekly" | "monthly";
/**
 * What a ticket carries, and what the till listens for (ticketcodes.v1).
 *
 * `print` is the code drawn on a printed ticket, and it is always a QR: a
 * barcode option (Code 39, for laser handhelds) was offered here until the
 * owner asked for QR only on 2026-10-06. It stays a field so that a setting
 * saved before then still reads, as a QR. `showText` keeps the code readable
 * so it can be typed when a scanner fails, which is the reason it defaults on.
 */
export interface TicketCodeSettings {
  print: "qr";
  showText: boolean;
  /** The till adds a shop item when its SKU is scanned. */
  scanToSell: boolean;
}

export interface PaymentSettings {
  /** The till's payment buttons, in the order shown. Cash is always on. */
  methods: { method: TillMethod; enabled: boolean }[];
  payoutSchedule: PayoutSchedule;
  /** Weekly: 0–6, Sunday first. Monthly: 1–28. Unused when daily. */
  payoutDay: number;
  /** The opening cash suggested when a shift opens. */
  defaultFloat: Minor;
  /** A closing count within this of expected is square; beyond it needs a reason. */
  countTolerance: Minor;
}

// ── inventory.v1 — the countable things a venue hands over ───────────────────
/*
   What this is, and what it deliberately is not.

   An inventory item is a countable thing a venue hands over: a programme, a
   tote bag, a bottle of water, a set of bibs, a pair of hire shoes. It is NOT
   a booking (that is the catalogue — what you sell time and entry to) and it is
   NOT a resource (a lane is a capacity owner, not stock: you cannot receive
   forty more of it). The distinction matters because it decides what the app
   can promise. A booking's capacity resets every session; a tote bag does not
   come back.

   The count is NEVER stored. On hand is the replay of an append-only ledger of
   movements, the way the loyalty balance already works in this codebase — a
   stored total and a ledger disagree exactly once, and then nobody can tell
   which is right.

   **One figure, deliberately.** Shopify splits stock into on hand, committed
   and available, and that split is right for a warehouse that ships days after
   it sells. It cannot be computed honestly here: a sale takes the stock the
   moment it is rung up, so counting a future booking's extras as "committed"
   as well would subtract them twice — and NOT taking them at sale time would
   leave on hand over-reporting for ever, because there is no hand-over event
   in this product to settle it against. A figure that is sometimes wrong is
   worse than a figure that is missing, so there is one: on hand, net of
   everything sold, which is what the till may sell and what the cupboard
   should contain. When hand-over exists, the other two follow from it.
*/
export type InventoryKind = "merch" | "food" | "equipment" | "service";

/** Why the count moved. Every movement carries one — an unexplained stock
 *  correction is indistinguishable from a bug, which is the same rule holds
 *  and locks already follow. */
export type StockMoveKind =
  | "received"
  | "sold"
  | "returned"
  | "damaged"
  | "lost"
  | "stocktake"
  | "adjusted";

export interface InventoryItem {
  id: ID;
  name: string;
  /** The operator's own code for it. Optional: most venues have none. */
  sku?: string;
  kind: InventoryKind;
  /** What one of it is called — "each", "pair", "bottle". Shown beside counts
   *  so "3" is never ambiguous. */
  unit: string;
  /** What it sells for. Zero is legitimate: something included with a ticket
   *  still needs counting. */
  price: Minor;
  /** What it cost to buy. Values the stock on hand, and nothing else. */
  cost?: Minor;
  taxClass: TaxClass;
  /** Whether the count is kept at all. A service (a guide's time, a gift
   *  wrap) is sold without being counted; everything physical is counted. */
  tracked: boolean;
  /** Equipment comes back: hire shoes, audio guides, bibs. A returnable item
   *  is handed over rather than sold away, so its ledger has returns in it. */
  returnable: boolean;
  /** Below this, the item reports itself as low — per item, because ten tote
   *  bags is plenty and ten hire shoes is a Saturday. */
  lowAt: number;
  /** Where it is kept. An item at no location cannot be sold anywhere. */
  locationIds: ID[];
  /**
   * Sold on its own at the counter, as well as offered with a booking.
   *
   * A tote bag and a bottle of water are things somebody walks up and buys; a
   * set of bibs and a pair of hire shoes only ever go out WITH a booking and
   * would be clutter on the sell wall. The operator decides, because only they
   * know which — but the default follows the kind, so a venue that never opens
   * this screen still gets the right wall.
   */
  atCounter: boolean;
  status: Lifecycle;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export type InventoryItemInput = Omit<InventoryItem, "id" | "createdAt" | "updatedAt">;

/** One entry in an item's ledger. Signed: received is positive, sold is
 *  negative, and a stocktake is the difference it corrects. */
export interface StockMovement {
  id: ID;
  itemId: ID;
  locationId: ID;
  kind: StockMoveKind;
  /** Signed, in units of the item. */
  quantity: number;
  /** What the operator typed. Required for a correction, optional for a sale
   *  — the order is the reason there. */
  reason?: string;
  /** The sale that caused it, where one did. */
  orderId?: ID;
  by: string;
  at: ISODateTime;
}

export type StockMovementInput = Omit<StockMovement, "id" | "at">;

/** An item's count at one location, derived on read. */
export interface StockLevel {
  itemId: ID;
  locationId: ID;
  onHand: number;
}

/** Everything a screen needs about an item without asking twice: the record,
 *  its figures summed across the locations asked for, and what sells it. */
export interface InventoryItemView extends InventoryItem {
  onHand: number;
  /** on hand × cost — what the cupboard is worth. */
  value: Minor;
  /** tracked && onHand <= 0 */
  outOfStock: boolean;
  /** tracked && onHand > 0 && onHand <= lowAt */
  low: boolean;
  /** What offers it: a booking's extras, an event's extras. Derived from the
   *  catalogue rather than stored on the item, so a booking that stops
   *  offering it cannot leave a stale link behind. */
  soldWith: { kind: "booking" | "event"; id: ID; name: string }[];
}
