import {
  Activity,
  AppWindow,
  BadgeCheck,
  Braces,
  BriefcaseBusiness,
  CalendarDays,
  ChartNoAxesColumn,
  Clapperboard,
  CreditCard,
  FileCode,
  FileSignature,
  Flower2,
  Gamepad2,
  Gift,
  Landmark,
  LayoutDashboard,
  LifeBuoy,
  type LucideIcon,
  Mail,
  MessageSquare,
  MessageSquareQuote,
  MousePointerClick,
  Music2,
  Network,
  Newspaper,
  NotebookPen,
  PackagePlus,
  Palette,
  Plug,
  ScanQrCode,
  Ship,
  ShoppingBag,
  SwatchBook,
  TabletSmartphone,
  TicketCheck,
  TicketPercent,
  TrendingUp,
  UserLock,
  UsersRound,
  Utensils,
  Volleyball,
  Waves,
  Waypoints,
  Workflow,
} from "lucide-react";
import type { Market } from "../_market/market";
import { local } from "../_market/words";

/* The website's one map of links and copy that more than one section uses, written for Bangladesh. Addresses have no
   country in them: `to` and `useLocal` in _market add it. Spec: docs/website-v20.md.

   Taxonomy and statuses follow counterfoil.app (the company's own site, rendered
   2026-12-13). v18: every live page now exists here under /website (spec
   docs/website-v18.md); only the help centre, status page and data-security
   policy still leave the site. "Upcoming" items carry no href: they are text,
   never a dead link. An icon means one thing across every menu, and what Counterfoil OS already
   has an icon for keeps it (docs/website-v24.md, "Icons"). */

/** The inner pages, for sitemaps and checks. */
export const solutionHref = (id: string) => `/website/solutions/${id}`;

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
      { title: "Direct online sales", desc: "A storefront on your own link, selling from live availability.", icon: AppWindow, href: `/website/platform/sell/online-sales` },
      { title: "Counter till", desc: "Tickets, sessions and add-ons rung up from one screen.", icon: TabletSmartphone, href: "/website#till" },
      { title: "Payments", desc: "Cash, cards, bKash and Bangla QR, part payments tracked.", icon: CreditCard, href: `/website/platform/sell/payments` },
      { title: "Memberships", desc: "Plans with renewals, included visits and member prices.", icon: BadgeCheck, href: `/website/platform/sell/memberships`, status: "beta" },
      { title: "Food and drink", desc: "The café on the same till as the main attraction.", icon: Utensils, status: "upcoming" },
      { title: "Merchandise", desc: "Branded goods in the same cart as the ticket.", icon: ShoppingBag, status: "upcoming" },
    ],
  },
  {
    title: "Operate",
    blurb: "The day, in lockstep.",
    items: [
      { title: "Booking and ticketing", desc: "Capacity, holds and tickets that follow your real rules.", icon: TicketCheck, href: `/website/platform/operate/booking-ticketing` },
      { title: "Check-in", desc: "Scan a QR or find a name. Groups and re-entry handled.", icon: ScanQrCode, href: `/website/platform/operate/check-in` },
      { title: "Calendar", desc: "Every booking, lane and guide on one drag-to-book canvas.", icon: CalendarDays, href: `/website/platform/operate/calendar`, status: "beta" },
      { title: "Access control", desc: "Roles, limits and paired tablets for the counter.", icon: UserLock, href: `/website/platform/operate/access-control` },
      { title: "Waivers and forms", desc: "Signed before the guest arrives, kept on the booking.", icon: FileSignature, status: "upcoming" },
      { title: "Sequences", desc: "Confirmations, reminders and follow-ups that send themselves.", icon: Workflow, status: "upcoming" },
    ],
  },
  {
    title: "Distribute",
    blurb: "More doors into your inventory.",
    items: [
      { title: "Marketplaces", desc: "Viator, GetYourGuide and friends without double bookings.", icon: Network, status: "upcoming" },
      { title: "Integrations", desc: "Your accounts, CRM and messaging, connected.", icon: Plug, status: "upcoming" },
      { title: "Open API", desc: "Webhooks and a clean REST API for your developers.", icon: Braces, status: "upcoming" },
    ],
  },
  {
    title: "Grow",
    blurb: "Bring guests back.",
    items: [
      { title: "Analytics", desc: "Revenue, attendance and busy hours for every venue.", icon: ChartNoAxesColumn, href: `/website/platform/grow/analytics`, status: "beta" },
      { title: "Discounts and codes", desc: "Promotions, coupons and a cashier discount cap.", icon: TicketPercent, href: `/website/platform/grow/promotions`, status: "beta" },
      { title: "Loyalty", desc: "Points on every visit, spent at the counter.", icon: Gift, status: "upcoming" },
      { title: "Messaging", desc: "SMS and email in your brand, from the guest's record.", icon: MessageSquare, status: "upcoming" },
      { title: "Upsells and add-ons", desc: "The right extra offered at the right moment.", icon: PackagePlus, status: "upcoming" },
      { title: "Dynamic pricing", desc: "Charge more on the days demand says you can.", icon: TrendingUp, status: "upcoming" },
    ],
  },
];

/** Counterfoil Rails has its own section in the Platform menu. */
export const RAILS: MenuGroup = {
  title: "Rails",
  blurb: "Marketplaces sell, you stay in charge.",
  items: [
    { title: "How Rails works", desc: "List, sell, admit and get paid: one booking, followed.", icon: Waypoints, href: "/website#rails" },
    { title: "Rails panel", desc: "Sales, commission and payouts for a marketplace.", icon: LayoutDashboard, href: "/rails" },
    { title: "Integration guide", desc: "Sell Counterfoil venues through one API.", icon: FileCode, href: "/rails/developers/guide" },
  ],
};

/** The panel and its guide are a Bangladesh demo, so the United States menu goes to the walkthrough alone. */
export const railsFor = (market: Market): MenuGroup => (market === "us" ? { ...local(market, RAILS), items: local(market, RAILS.items.slice(0, 1)) } : RAILS);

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
    icon: Volleyball,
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
    icon: Gamepad2,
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

export type LinkItem = { title: string; desc?: string; href?: string; status?: Status; icon?: LucideIcon };

export const RESOURCES: LinkItem[] = [
  { title: "Blog", desc: "Notes for operators on what is working.", icon: NotebookPen, href: "/website/blog" },
  { title: "Help centre", desc: "Step-by-step guides for every screen.", icon: LifeBuoy, href: "https://docs.counterfoil.app/" },
  { title: "Live demo", desc: "Click around a real venue, no sign-up.", icon: MousePointerClick, href: "/" },
  { title: "System status", desc: "Live uptime and incident history.", icon: Activity, href: "https://status.counterfoil.app/" },
  { title: "API documentation", desc: "REST, webhooks and SDKs.", icon: Braces, status: "upcoming" },
];

export const COMPARE: LinkItem[] = [
  { title: "FareHarbor", desc: "Tours and rentals booking, side by side with Counterfoil.", href: `/website/compare/fareharbor` },
  { title: "RocketRez", desc: "Large-attraction ticketing, side by side with Counterfoil.", href: `/website/compare/rocketrez` },
  { title: "TripWorks", desc: "Tour and activity booking, side by side with Counterfoil.", href: `/website/compare/tripworks` },
  { title: "Bookeo", desc: "Appointments, classes and tours, side by side with Counterfoil.", href: `/website/compare/bookeo` },
  { title: "Resova", desc: "Activity venue booking, side by side with Counterfoil.", href: `/website/compare/resova` },
  { title: "Xola", desc: "Tours and attractions booking, side by side with Counterfoil.", href: `/website/compare/xola` },
];

export const COMPANY: LinkItem[] = [
  { title: "About us", desc: "Who we are and why we build this.", icon: UsersRound, href: "/website/about" },
  { title: "Customer stories", desc: "How venues run their day on Counterfoil.", icon: MessageSquareQuote, href: "/website/stories" },
  { title: "Careers", desc: "Help build the system for places that sell time.", icon: BriefcaseBusiness, href: "/website/careers" },
  { title: "Brand", desc: "Logos, colours and guidelines to download.", icon: SwatchBook, href: "/website/brand" },
  { title: "Press and media", desc: "News, launches and partnerships.", icon: Newspaper, href: "/website/press" },
  { title: "Contact us", desc: "Sales, support and partnerships.", icon: Mail, href: "/website/contact" },
];

export const LEGAL: LinkItem[] = [
  { title: "Privacy", href: "/website/legal/privacy-policy" },
  { title: "Terms", href: "/website/legal/terms-of-service" },
  { title: "Cookies", href: "/website/legal/cookie-policy" },
  { title: "Accessibility", href: "/website/legal/accessibility-statement" },
  { title: "Data security", href: `${CF}/legal/data-security` },
  { title: "Refund policy", href: "/website/legal/refund-policy" },
];

export const SOCIAL = [
  { name: "X", href: "https://x.com/counterfoilapp" },
  { name: "LinkedIn", href: "https://linkedin.com/company/counterfoil/" },
  { name: "GitHub", href: "https://github.com/Counterfoil-app" },
  { name: "Instagram", href: "https://instagram.com/counterfoilapp/" },
] as const;

/** Words, not logos: how guests can pay. */
const PAY: Record<Market, string[]> = {
  bd: ["bKash", "Nagad", "Rocket", "Bangla QR", "Visa", "Mastercard", "Amex", "Cash"],
  us: ["Visa", "Mastercard", "Amex", "Apple Pay", "Google Pay", "Cash App Pay", "Cash"],
};
export const payWith = (market: Market) => PAY[market];

/** Where the United States pages show an American place instead. Photos: public/demo/hudson/CREDITS.md. */
const US_PHOTO: Record<string, { photo: string; credit: string }> = {
  heritage: { photo: "/demo/hudson/fort-1.jpg", credit: "Fort Ticonderoga, Dvortygirl, CC BY 2.0" },
  turf: { photo: "/demo/hudson/field.jpg", credit: "Collin Anderson, CC BY 2.0" },
  tours: { photo: "/demo/hudson/harbor-2.jpg", credit: "massmatt, CC BY 2.0" },
  play: { photo: "/demo/hudson/bowling.jpg", credit: "Steve Snodgrass, CC BY 2.0" },
  workshops: { photo: "/demo/hudson/gallery-1.jpg", credit: "Christina Rutz, CC BY 2.0" },
};
export const useCases = (market: Market): UseCase[] => (market === "us" ? local(market, USE_CASES).map((u) => ({ ...u, ...US_PHOTO[u.id] })) : USE_CASES);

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
      { title: "Counterfoil OS", href: "/website#office" },
      { title: "Counterfoil Go", href: "/website#till" },
      { title: "Online booking", href: `/website/platform/sell/online-sales` },
      { title: "Counterfoil Rails", href: "/website#rails" },
      { title: "Check-in", href: `/website/platform/operate/check-in` },
      { title: "Calendar", href: `/website/platform/operate/calendar`, status: "beta" },
      { title: "Memberships", href: `/website/platform/sell/memberships`, status: "beta" },
      { title: "Analytics", href: `/website/platform/grow/analytics`, status: "beta" },
      { title: "Pricing", href: "/website/pricing" },
    ],
  },
  { title: "Solutions", links: USE_CASES.map((u) => ({ title: u.name, href: `/website/solutions/${u.id}` })) },
  { title: "Resources", links: RESOURCES.map(({ title, href, status }) => ({ title, href, status })) },
  { title: "Compare", links: COMPARE.map(({ title, href }) => ({ title: `vs ${title}`, href })) },
  { title: "Company", links: COMPANY.map(({ title, href }) => ({ title, href })) },
];
