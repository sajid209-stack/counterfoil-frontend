import {
  Banknote,
  BarChart3,
  BellRing,
  Boxes,
  CalendarDays,
  ClipboardCheck,
  Clapperboard,
  Code2,
  CreditCard,
  DoorOpen,
  FileSignature,
  Gift,
  Globe,
  Landmark,
  Layers,
  type LucideIcon,
  MessageSquare,
  Network,
  PercentCircle,
  Repeat,
  ScanLine,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  TicketCheck,
  Trophy,
  Users,
  Utensils,
  Waves,
  Ship,
  Music2,
  Flower2,
  Palette,
  TrendingUp,
  Undo2,
} from "lucide-react";

/* v15: the website's one map of links and copy that more than one section uses.
   Nav, Footer, UseCases and GetApp read from here; Opus owns this file.
   Spec: docs/website-v15.md.

   Taxonomy and statuses follow counterfoil.app (the company's own site, rendered
   2026-12-13). A link to a page this repo does not have goes to the counterfoil.app
   page of the same name. "Upcoming" items carry no href: they are text, never a
   dead link. */

export const CF = "https://counterfoil.app";

export type Status = "beta" | "upcoming";

export type MenuItem = {
  title: string;
  desc: string;
  icon: LucideIcon;
  /** Absent for upcoming items. Starts with "#" for an anchor on this page. */
  href?: string;
  status?: Status;
};

export type MenuGroup = { title: string; blurb: string; items: MenuItem[] };

/** Platform: the four pillars. */
export const PLATFORM: MenuGroup[] = [
  {
    title: "Sell",
    blurb: "Online, at the counter, one cart.",
    items: [
      { title: "Direct online sales", desc: "A booking page on your own link, selling from live availability.", icon: Globe, href: `${CF}/platform/sell/online-sales` },
      { title: "Counter till", desc: "Tickets, sessions and add-ons rung up from one screen.", icon: Store, href: "#till" },
      { title: "Payments", desc: "Cash, cards, bKash and Bangla QR, part payments tracked.", icon: CreditCard, href: `${CF}/platform/sell/payments` },
      { title: "Memberships", desc: "Plans with renewals, included visits and member prices.", icon: Repeat, href: `${CF}/platform/sell/memberships`, status: "beta" },
      { title: "Food and drink", desc: "The café on the same till as the main attraction.", icon: Utensils, status: "upcoming" },
      { title: "Merchandise", desc: "Branded goods in the same cart as the ticket.", icon: ShoppingBag, status: "upcoming" },
    ],
  },
  {
    title: "Operate",
    blurb: "The day, in lockstep.",
    items: [
      { title: "Booking and ticketing", desc: "Capacity, holds and tickets that follow your real rules.", icon: TicketCheck, href: `${CF}/platform/operate/booking-ticketing` },
      { title: "Check-in", desc: "Scan a QR or find a name. Groups and re-entry handled.", icon: ScanLine, href: `${CF}/platform/operate/check-in` },
      { title: "Calendar", desc: "Every booking, lane and guide on one drag-to-book canvas.", icon: CalendarDays, href: `${CF}/platform/operate/calendar`, status: "beta" },
      { title: "Access control", desc: "The right gate opens for the right ticket.", icon: DoorOpen, href: `${CF}/platform/operate/access-control` },
      { title: "Waivers and forms", desc: "Signed before the guest arrives, kept on the booking.", icon: FileSignature, status: "upcoming" },
      { title: "Sequences", desc: "Confirmations, reminders and follow-ups that send themselves.", icon: BellRing, status: "upcoming" },
    ],
  },
  {
    title: "Distribute",
    blurb: "More doors into your inventory.",
    items: [
      { title: "Marketplaces", desc: "Viator, GetYourGuide and friends without double bookings.", icon: Network, status: "upcoming" },
      { title: "Integrations", desc: "Your accounts, CRM and messaging, connected.", icon: Layers, status: "upcoming" },
      { title: "Open API", desc: "Webhooks and a clean REST API for your developers.", icon: Code2, status: "upcoming" },
    ],
  },
  {
    title: "Grow",
    blurb: "Bring guests back.",
    items: [
      { title: "Analytics", desc: "Revenue, attendance and busy hours for every venue.", icon: BarChart3, href: `${CF}/platform/grow/analytics`, status: "beta" },
      { title: "Discounts and codes", desc: "Promotions, coupons and a cashier discount cap.", icon: PercentCircle, href: `${CF}/platform/grow/promotions`, status: "beta" },
      { title: "Loyalty", desc: "Points on every visit, spent at the counter.", icon: Gift, status: "upcoming" },
      { title: "Messaging", desc: "SMS and e-mail in your brand, from the guest's record.", icon: MessageSquare, status: "upcoming" },
      { title: "Upsells and add-ons", desc: "The right extra offered at the right moment.", icon: ShoppingCart, status: "upcoming" },
      { title: "Dynamic pricing", desc: "Charge more on the days demand says you can.", icon: TrendingUp, status: "upcoming" },
    ],
  },
];

export type UseCase = {
  id: string;
  /** The kind of venue, as the eyebrow and the menu label. */
  name: string;
  /** One line for the menu. */
  line: string;
  /** The card's headline. */
  headline: string;
  /** Three plain "what they sell" lines. */
  sells: [string, string, string];
  icon: LucideIcon;
  /** Real photograph in public/ (see `credit`). */
  photo: string;
  /** Attribution for CC BY / BY-SA photographs (public/demo/pages/CREDITS.md). */
  credit: string;
};

/** Solutions: the venues Counterfoil runs, in this market. Photos are the repo's own
 *  licensed set (public/demo/pages, public/seed). */
export const USE_CASES: UseCase[] = [
  {
    id: "heritage",
    name: "Heritage sites and museums",
    line: "Timed entry, guided tours and re-entry passes.",
    headline: "Timed entry that holds up on a holiday.",
    sells: ["General admission and child tickets", "Guided tours with a named guide", "All-day re-entry passes"],
    icon: Landmark,
    photo: "/demo/pages/admission-2.jpg",
    credit: "Lalbagh Fort, Anik Sarker, CC BY-SA 4.0",
  },
  {
    id: "turf",
    name: "Turfs and courts",
    line: "Hourly fields and courts, shared across sports.",
    headline: "Every field and court, booked by the hour.",
    sells: ["Football and cricket on shared fields", "Badminton courts by the hour", "The next seven Wednesdays at six"],
    icon: Trophy,
    photo: "/demo/pages/turf-2.jpg",
    credit: "PattayaPatrol, CC BY-SA 4.0",
  },
  {
    id: "classes",
    name: "Pools, gyms and classes",
    line: "Sessions, class packs and memberships.",
    headline: "Classes that fill, packs that count down.",
    sells: ["Swim courses and lane sessions", "10-class yoga packs", "Monthly and family memberships"],
    icon: Waves,
    photo: "/demo/pages/swim-1.jpg",
    credit: "WikiFix2007, CC BY-SA 4.0",
  },
  {
    id: "tours",
    name: "Tours and cruises",
    line: "Departures, guides and capacity on the water.",
    headline: "Departures, guides and the manifest at the jetty.",
    sells: ["Day cruises with fixed departures", "Guides who can't be double-booked", "A manifest for every boat"],
    icon: Ship,
    photo: "/demo/pages/sundarbans-3.jpg",
    credit: "MD sajjad hossain photography, CC BY-SA 4.0",
  },
  {
    id: "events",
    name: "Concerts and events",
    line: "Tiers, timed entry and a fast gate.",
    headline: "A gate that moves as fast as the queue.",
    sells: ["Early-bird and VIP tiers", "Timed entry windows", "Group tickets that admit four"],
    icon: Music2,
    photo: "/demo/pages/concert-1.jpg",
    credit: "PinkBeachPlanet, CC BY-SA 4.0",
  },
  {
    id: "cinema",
    name: "Cinemas and planetariums",
    line: "Shows, seats and sections.",
    headline: "Shows and seats from one screen.",
    sells: ["Seats picked on a map", "Morning and evening shows", "Stalls and balcony prices"],
    icon: Clapperboard,
    photo: "/demo/pages/film-1.jpg",
    credit: "Mojmir Churavy, CC0",
  },
  {
    id: "play",
    name: "Bowling and play zones",
    line: "Lanes by the minute, extended at the counter.",
    headline: "Lanes by the minute, extended in a tap.",
    sells: ["Lanes for any length", "Evening rates that apply themselves", "Shoe hire as an add-on"],
    icon: Sparkles,
    photo: "/seed/bowling.jpg",
    credit: "Counterfoil demo",
  },
  {
    id: "spa",
    name: "Spas and salons",
    line: "Therapists, deposits and treatment lengths.",
    headline: "Therapists, treatments and the deposit up front.",
    sells: ["Treatments by therapist", "Deposits taken at booking", "Premium oils as add-ons"],
    icon: Flower2,
    photo: "/demo/pages/massage-1.jpg",
    credit: "Basile Morin, CC BY-SA 4.0",
  },
  {
    id: "workshops",
    name: "Workshops and exhibitions",
    line: "Courses, seasons and exhibition passes.",
    headline: "Courses, seasons and the passes in between.",
    sells: ["Weaving and craft workshops", "Season exhibition passes", "Courses sold as one enrolment"],
    icon: Palette,
    photo: "/demo/pages/textile-3.jpg",
    credit: "Wasiul Bahar, CC BY-SA 4.0",
  },
];

export type LinkItem = { title: string; desc?: string; href?: string; status?: Status };

export const RESOURCES: LinkItem[] = [
  { title: "Blog", desc: "Notes for operators on what is working.", href: `${CF}/blog` },
  { title: "Help centre", desc: "Step-by-step guides for every screen.", href: "https://docs.counterfoil.app/" },
  { title: "Live demo", desc: "Click around a real venue, no sign-up.", href: "/" },
  { title: "System status", desc: "Live uptime and incident history.", href: "https://status.counterfoil.app/" },
  { title: "API documentation", desc: "REST, webhooks and SDKs.", status: "upcoming" },
];

export const COMPARE: LinkItem[] = [
  { title: "FareHarbor", desc: "All-in-one operations without the per-booking surcharge.", href: `${CF}/compare/fareharbor` },
  { title: "RocketRez", desc: "The same depth, minus the long implementation.", href: `${CF}/compare/rocketrez` },
  { title: "Tripworks", desc: "Till, marketing and analytics in one tool.", href: `${CF}/compare/tripworks` },
  { title: "Bookeo", desc: "Bookings plus the rest of the day.", href: `${CF}/compare/bookeo` },
  { title: "Resova", desc: "Room to grow past a starter product.", href: `${CF}/compare/resova` },
  { title: "Xola", desc: "Lower processing rates, no booking fees.", href: `${CF}/compare/xola` },
];

export const COMPANY: LinkItem[] = [
  { title: "About us", desc: "Who we are and why we build this.", href: `${CF}/about` },
  { title: "Customer stories", desc: "How venues run their day on Counterfoil.", href: `${CF}/stories` },
  { title: "Careers", desc: "Help build the system for places that sell time.", href: `${CF}/careers` },
  { title: "Press and media", desc: "Releases and brand assets.", href: `${CF}/press` },
  { title: "Contact us", desc: "Sales, support and partnerships.", href: `${CF}/contact` },
];

export const LEGAL: LinkItem[] = [
  { title: "Privacy", href: `${CF}/legal/privacy-policy` },
  { title: "Terms", href: `${CF}/legal/terms-of-service` },
  { title: "Cookies", href: `${CF}/legal/cookie-policy` },
  { title: "Accessibility", href: `${CF}/legal/accessibility-statement` },
  { title: "Data security", href: `${CF}/legal/data-security` },
  { title: "Refund policy", href: `${CF}/legal/refund-policy` },
];

export const SOCIAL = [
  { name: "X", href: "https://x.com/counterfoilapp" },
  { name: "LinkedIn", href: "https://linkedin.com/company/counterfoil/" },
  { name: "GitHub", href: "https://github.com/Counterfoil-app" },
  { name: "Instagram", href: "https://instagram.com/counterfoilapp/" },
] as const;

/** Words, not logos: how guests can pay. */
export const PAYMENT_METHODS = ["bKash", "Nagad", "Rocket", "Bangla QR", "Visa", "Mastercard", "Amex", "Cash"] as const;

export const STORE = {
  /** The real Play listing (from counterfoil.app). */
  googlePlay: "https://play.google.com/store/apps/details?id=com.counterfoilpos.app",
  /** counterfoil.app links the bare App Store too: no iOS listing exists yet. */
  appStore: "https://apps.apple.com/",
  /** No form backend on this site: the demo request opens the company contact page. */
  demoUrl: (contact: string) => `${CF}/contact?topic=demo&from=website&contact=${encodeURIComponent(contact)}`,
};

/** Footer columns, in order. Product merges the four pillars' live items. */
export const FOOTER: { title: string; links: LinkItem[] }[] = [
  {
    title: "Product",
    links: [
      { title: "Counterfoil OS", href: "#office" },
      { title: "Counterfoil Go", href: "#till" },
      { title: "Online booking", href: `${CF}/platform/sell/online-sales` },
      { title: "Check-in", href: `${CF}/platform/operate/check-in` },
      { title: "Calendar", href: `${CF}/platform/operate/calendar`, status: "beta" },
      { title: "Memberships", href: `${CF}/platform/sell/memberships`, status: "beta" },
      { title: "Analytics", href: `${CF}/platform/grow/analytics`, status: "beta" },
      { title: "Pricing", href: "#pricing" },
    ],
  },
  { title: "Solutions", links: USE_CASES.map((u) => ({ title: u.name, href: `#use-cases?case=${u.id}` })) },
  { title: "Resources", links: RESOURCES.map(({ title, href, status }) => ({ title, href, status })) },
  { title: "Compare", links: COMPARE.map(({ title, href }) => ({ title: `vs ${title}`, href })) },
  { title: "Company", links: COMPANY.map(({ title, href }) => ({ title, href })) },
];

/** Open the use-case card `id`: UseCases listens for this and scrolls itself in. */
export const USECASE_EVENT = "cf:usecase";
export function openUseCase(id: string) {
  window.dispatchEvent(new CustomEvent(USECASE_EVENT, { detail: { id } }));
}

/** Icons other sections may want for the "pay with" strip or facts. */
export const ICONS = { Banknote, Boxes, ClipboardCheck, Undo2, Users };
