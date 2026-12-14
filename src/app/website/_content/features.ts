import {
  Banknote,
  BadgePercent,
  BarChart3,
  CalendarDays,
  CircleCheck,
  Clock,
  Download,
  Filter,
  Gift,
  Globe,
  History,
  Hourglass,
  KeyRound,
  Layers,
  LayoutGrid,
  ListChecks,
  Lock,
  type LucideIcon,
  MapPin,
  Palette,
  Plus,
  Rows3,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Store,
  Tablet,
  Ticket,
  Timer,
  Undo2,
  UserCog,
  UserPlus,
  Users,
  CreditCard,
  Receipt,
  Repeat,
  PauseCircle,
  Bell,
  ScanLine,
} from "lucide-react";

/* v18: the nine live Platform pages. Every line is checked against the app in this repo
   (src/app/(os), (go), s, lib) and shown beside a real capture. What counterfoil.app says
   that the product does not do (Apple/Google Pay, other currencies, embeddable widget,
   offline mode, fraud scoring, PCI, SSO, cohort analysis, card rebilling, Google
   Calendar sync, audience targeting) is left out on purpose. */

export type MediaSpec = {
  device: "browser" | "phone" | "paper";
  /** A capture in public/website/dark (see media.tsx `still`). */
  still: string;
  alt: string;
  /** Tailwind object-position class for the picture. */
  fit?: string;
};

export type FeatureRowSpec = {
  title: string;
  body: string;
  points: { title: string; body?: string }[];
  media: MediaSpec;
};

export type FeatureContent = {
  pillar: "sell" | "operate" | "grow";
  pillarTitle: "Sell" | "Operate" | "Grow";
  slug: string;
  /** The feature's name, as the nav and the page title use it. */
  name: string;
  beta?: boolean;
  /** The page's one h1. */
  h1: string;
  lead: string;
  description: string;
  hero: MediaSpec;
  rows: [FeatureRowSpec, FeatureRowSpec, FeatureRowSpec];
  factsTitle: string;
  facts: { title: string; body: string; icon: LucideIcon }[];
  faq: { q: string; a: string }[];
  related: { title: string; desc: string; href: string }[];
};

const P = "/website/platform";

export const FEATURES: FeatureContent[] = [
  /* ───────────── Sell ───────────── */
  {
    pillar: "sell",
    pillarTitle: "Sell",
    slug: "online-sales",
    name: "Direct online sales",
    h1: "Sell online from your own page.",
    lead: "Every venue gets a public booking page in its own name and colours. Guests pick a date, pay with bKash, a card or Bangla QR, and get a ticket with a QR code.",
    description: "A public booking page for each venue, selling from the same live availability as your counter, with tickets sent by SMS and e-mail.",
    hero: { device: "browser", still: "web-storefront", alt: "A venue's public booking page: Lalbagh Fort with a Book tickets button, the opening status, a price from 300 taka and bKash, card and Bangla QR listed as ways to pay" },
    rows: [
      {
        title: "One catalog, two doors.",
        body: "Each booking in your catalog is switched on for the online page, the counter, or both. You set it up once and both follow.",
        points: [
          { title: "Choose where each booking is sold", body: "The catalog shows a globe for online and a till for the counter." },
          { title: "One count of places", body: "A seat sold at the gate is gone online, and the other way round." },
          { title: "A warning before dates run out", body: "A booking with no dates left says so in the list." },
        ],
        media: { device: "browser", still: "os-catalog", alt: "The Counterfoil catalog: each booking listed with icons for where it is sold, online and at the counter, and a Published status" },
      },
      {
        title: "Made for a phone.",
        body: "Most guests book from a phone. The page opens with your name, whether you are open now and what a visit costs, then lists everything they can book.",
        points: [
          { title: "Open or closed, right now", body: "The status at the top reads from your opening hours." },
          { title: "Price from, address and a basket", body: "The first things a guest looks for are on the first screen." },
          { title: "Pay your way", body: "bKash, card or Bangla QR." },
        ],
        media: { device: "phone", still: "web-m-storefront", alt: "The booking page on a phone: venue name and basket at the top, a ticket illustration, Closed now opens tomorrow at 10:00 AM, a headline and Book tickets and Plan your visit buttons" },
      },
      {
        title: "A ticket the moment they pay.",
        body: "Confirmation goes out in your brand with the QR code inside, so there is nothing to print. You write the subject and the wording.",
        points: [
          { title: "Your logo and your words", body: "Edit the subject line and the message for each e-mail." },
          { title: "Preview before it goes", body: "See it on desktop and phone, in light and dark, and send yourself a test." },
          { title: "Tickets by SMS too", body: "The guest gets the ticket on their phone." },
        ],
        media: { device: "browser", still: "os-emails", alt: "The e-mail settings in Counterfoil: a booking confirmation with the venue logo, a greeting, the booking details and a QR code, with desktop, phone, light and dark previews" },
      },
    ],
    factsTitle: "What the page does",
    facts: [
      { title: "A page per venue", body: "Public, on its own link, in the venue's own theme.", icon: Globe },
      { title: "Live availability", body: "Guests only see what can really be booked now.", icon: CalendarDays },
      { title: "Local ways to pay", body: "bKash, card or Bangla QR at checkout.", icon: CreditCard },
      { title: "Same catalog as the counter", body: "Prices and capacity are set once.", icon: Store },
      { title: "Tickets by SMS and e-mail", body: "A QR code on the guest's phone.", icon: Send },
      { title: "Your brand on the paper", body: "Logo and wording on every e-mail.", icon: Palette },
    ],
    faq: [
      { q: "Do I need my own website?", a: "No. Counterfoil hosts the booking page. Link to it from wherever you already have guests: your site, social pages or a QR code on a poster." },
      { q: "Can I put the booking flow inside my own website?", a: "Not today. Guests book on your Counterfoil page, which you link to. We do not offer an embeddable widget." },
      { q: "What stops two people buying the last place?", a: "The page and the counter draw from the same availability, and places you hold are taken off sale. A full session cannot be bought." },
      { q: "How do guests pay?", a: "With bKash, a card or Bangla QR. Cash is for the counter." },
    ],
    related: [
      { title: "Payments", desc: "bKash, Bangla QR, cards and cash, with part payments tracked.", href: `${P}/sell/payments` },
      { title: "Booking and ticketing", desc: "Capacity, holds and tickets that follow your rules.", href: `${P}/operate/booking-ticketing` },
      { title: "Memberships", desc: "Plans with renewals, included visits and member prices.", href: `${P}/sell/memberships` },
    ],
  },
  {
    pillar: "sell",
    pillarTitle: "Sell",
    slug: "payments",
    name: "Payments",
    h1: "Take payment the way guests pay.",
    lead: "Cash, bKash, Nagad, Rocket, Bangla QR and cards at the counter and online, all recorded on one order. Part payments stay on the books until the balance is taken.",
    description: "Take cash, bKash, Nagad, Rocket, Bangla QR and cards on one order, with part payments, refunds and VAT receipts in your name.",
    hero: { device: "browser", still: "os-orders", alt: "The Orders list in Counterfoil OS with sales, still owed and paid totals, and each order showing its method (bKash, Bangla QR, card or cash) and a Paid or Part paid status" },
    rows: [
      {
        title: "Every method on the same order.",
        body: "Whatever the guest pays with, the sale lands on one order with one reference. Filter the list by method, status or date and export it.",
        points: [
          { title: "bKash, Nagad, Rocket, Bangla QR, cards and cash" },
          { title: "Split payments stay honest", body: "An order paid in two ways says so; it is never guessed." },
          { title: "Cash shows change due", body: "Quick amounts and an exact-amount button at the till." },
        ],
        media: { device: "phone", still: "go-ticket", alt: "A completed cash sale on a phone: Sale complete, paid by cash, exact amount and no change, Print and Send buttons, and a QR ticket for each guest" },
      },
      {
        title: "Part payments and deposits.",
        body: "Take a deposit now and the rest when the guest arrives. What is still owed is visible on the order and on the day of the visit.",
        points: [
          { title: "Pay in full or pay when they come", body: "Chosen when the booking is made." },
          { title: "Balances in one list", body: "Still owed is a figure at the top of Orders." },
          { title: "Check-in waits for the balance", body: "A booking that owes money is settled before the guest goes in." },
        ],
        media: { device: "browser", still: "os-calendar-panel", alt: "The new booking panel on the calendar with a time, the bookings that fit, Direct as the booking source and the choice between Pay all now and Pay when they come" },
      },
      {
        title: "Receipts and VAT in your name.",
        body: "A tax invoice with your logo, address and BIN, line by line, with discounts and VAT shown. Print it or send it.",
        points: [
          { title: "Your logo, address and BIN" },
          { title: "80 mm roll, 58 mm roll or A4" },
          { title: "Discounts and add-ons on their own lines" },
        ],
        media: { device: "paper", still: "os-receipt-crop", alt: "A tax invoice: the venue logo, address and BIN, invoice number, counter and staff, customer, and line items with add-ons and a discount line" },
      },
    ],
    factsTitle: "Around the sale",
    facts: [
      { title: "Refunds with a reason", body: "On the spot or as a request, by role.", icon: Undo2 },
      { title: "Write-offs", body: "What will not be paid is closed out, not left hanging.", icon: Receipt },
      { title: "VAT per line", body: "Each line carries a tax class you set.", icon: BadgePercent },
      { title: "Cash with change", body: "Change due is on screen before the drawer opens.", icon: Banknote },
      { title: "One ledger", body: "Counter and online sales in one list.", icon: Layers },
      { title: "Export", body: "Take the list into your own books.", icon: Download },
    ],
    faq: [
      { q: "Which payment methods are supported?", a: "Cash, bKash, Nagad, Rocket, Bangla QR and cards. Online checkout offers bKash, card and Bangla QR." },
      { q: "Can a guest pay in parts?", a: "Yes. Take a deposit or a part payment, and the balance stays on the order until it is paid. Check-in asks for it at the door." },
      { q: "What happens when a refund is bigger than a cashier may give?", a: "It becomes a request for someone whose role allows it. Limits are set per role." },
      { q: "Is VAT handled?", a: "Every line has a tax class that you set, for example standard, reduced or exempt, and receipts show the VAT." },
    ],
    related: [
      { title: "Direct online sales", desc: "A booking page on your own link.", href: `${P}/sell/online-sales` },
      { title: "Access control", desc: "Roles, refund limits and paired tablets.", href: `${P}/operate/access-control` },
      { title: "Discounts and codes", desc: "Coupons, automatic offers and a cashier limit.", href: `${P}/grow/promotions` },
    ],
  },
  {
    pillar: "sell",
    pillarTitle: "Sell",
    slug: "memberships",
    name: "Memberships",
    beta: true,
    h1: "Plans your regulars can keep.",
    lead: "Sell memberships with a price, a billing period, included visits and a member discount. Each member's renewals, pauses and expiry are tracked, and the gate checks them when the code is scanned.",
    description: "Sell membership plans with included visits, family cover and member prices, and track renewals, pauses and expiries.",
    hero: { device: "browser", still: "os-memberships", alt: "The Memberships screen: member and monthly totals, three plan tiles, tabs for Active, Ending soon, Ended, Paused and Cancelled, and a table of members with their plan, visits left and end date" },
    rows: [
      {
        title: "Plans you set up yourself.",
        body: "A plan is a price and a period, plus what it includes. Make as many as you need: a monthly pass, a yearly friend of the venue, a family plan.",
        points: [
          { title: "Monthly or yearly" },
          { title: "Included visits, or unlimited", body: "Limited plans count down as members visit." },
          { title: "Family cover", body: "A plan can cover several people." },
          { title: "Member discount", body: "On everything, on chosen categories or on chosen bookings." },
        ],
        media: { device: "browser", still: "os-memberships", alt: "Membership plans shown as tiles with their price and member count above the list of members" },
      },
      {
        title: "Checked at the gate.",
        body: "A membership code scans in the same place as a ticket. A valid one is let in and spends a visit. An expired, paused or used-up one is refused, with the reason on screen.",
        points: [
          { title: "Same scan screen as tickets" },
          { title: "Visits spent on entry", body: "Unlimited plans are never counted down." },
          { title: "Refusals say why" },
        ],
        media: { device: "phone", still: "go-scan", alt: "The Counterfoil Go scan result on a phone: a large Let in, the ticket type and date, the code and a prompt to tap to scan the next one" },
      },
      {
        title: "Renewals on the member's record.",
        body: "Open a customer to see who they are, what they have booked and their notes. Renew, pause or cancel their membership from there.",
        points: [
          { title: "Renewing early never loses time", body: "The new period starts from the later of today and the current end date." },
          { title: "Pausing adds the days back", body: "A member who pauses does not pay for the pause." },
          { title: "Cancelling asks for a reason" },
        ],
        media: { device: "browser", still: "os-customer", alt: "A customer record in Counterfoil OS with call, SMS and e-mail buttons, upcoming bookings, notes, contact details and whether they agreed to messages" },
      },
    ],
    factsTitle: "What it tracks",
    facts: [
      { title: "Renewal", body: "Staff renew a member at the counter or from their record.", icon: Repeat },
      { title: "Pause and resume", body: "Time on pause is added back to the end date.", icon: PauseCircle },
      { title: "Ending soon", body: "A tab for memberships ending in the next 30 days.", icon: Bell },
      { title: "Member prices at the till", body: "Applied once the member is attached to the sale.", icon: BadgePercent },
      { title: "Guest passes", body: "A plan can include passes for guests.", icon: Ticket },
      { title: "Family plans", body: "One membership, several people.", icon: Users },
    ],
    faq: [
      { q: "Does it charge members' cards automatically?", a: "No. Counterfoil does not rebill cards on file today. Renewing is something your team does at the counter or from the member's record." },
      { q: "Is there a member portal?", a: "Not yet. Members are managed by your team." },
      { q: "What happens when a membership runs out?", a: "It shows as ended on the date it lapses, and the gate refuses it with that reason. Renewing it starts a new period." },
      { q: "Is this finished?", a: "It is in beta. It works end to end today, and we are still adding to it." },
    ],
    related: [
      { title: "Payments", desc: "Take the membership fee any way guests pay.", href: `${P}/sell/payments` },
      { title: "Check-in", desc: "Scan and admit at the gate.", href: `${P}/operate/check-in` },
      { title: "Analytics", desc: "Revenue, attendance and busy hours.", href: `${P}/grow/analytics` },
    ],
  },

  /* ───────────── Operate ───────────── */
  {
    pillar: "operate",
    pillarTitle: "Operate",
    slug: "booking-ticketing",
    name: "Booking and ticketing",
    h1: "Bookings that follow your rules.",
    lead: "Timed entry, guided tours, hourly fields, lanes, packs and passes live in one catalog. Counterfoil counts capacity, holds places off sale, and gives every guest a ticket with a QR code.",
    description: "One catalog for timed entry, sessions, lanes, fields, packs and passes, with capacity, holds and QR tickets.",
    hero: { device: "browser", still: "os-catalog", alt: "The Counterfoil catalog listing bookable items such as a swim course, a turf cup, a concert, a yoga pack, a re-entry pass, a badminton court and a bowling lane" },
    rows: [
      {
        title: "Capacity that counts itself.",
        body: "Lanes, fields and courts are resources. Something booked on one is not free for another, so two sports sharing a field cannot clash.",
        points: [
          { title: "Sessions with a seat count" },
          { title: "Fields, lanes and courts by the hour" },
          { title: "Guides who can only be in one place" },
          { title: "A buffer between bookings" },
        ],
        media: { device: "phone", still: "go-schedule", alt: "The Counterfoil Go schedule on a phone: a week of dates, tabs for Lanes, Fields, Courts and Appointments, four bowling lanes by hour, and a key for Free, Booked, On hold and Can't book" },
      },
      {
        title: "Hold places for someone.",
        body: "Take places off sale for a school group, a private event or maintenance, and release them later. Held places show on the calendar so nobody sells them by mistake.",
        points: [
          { title: "Hold some places, a whole session or a lane" },
          { title: "Every hold says who it is for" },
          { title: "Holds expire on their own" },
        ],
        media: { device: "browser", still: "os-calendar", alt: "The week calendar with an all-day hold labelled Tour operator provisional, and booked sessions for badminton, bowling and futsal" },
      },
      {
        title: "A ticket for every guest.",
        body: "The sale ends on a screen with every ticket ready. Print them, send them or show the QR code on the phone.",
        points: [
          { title: "One QR ticket per guest" },
          { title: "Group tickets admit several", body: "A family ticket can admit four." },
          { title: "Re-entry passes", body: "Valid for going out and back in on the day." },
        ],
        media: { device: "phone", still: "go-ticket", alt: "A completed sale on a phone: Sale complete with two tickets ready, paid by cash, Print and Send buttons, and a QR code for each General Admission ticket" },
      },
    ],
    factsTitle: "Also in the engine",
    facts: [
      { title: "Waitlists", body: "Add a guest to a full session and sell it if a place frees up.", icon: Hourglass },
      { title: "Policies per booking", body: "Sales window, cancellation, rescheduling, re-entry and deposit.", icon: SlidersHorizontal },
      { title: "Add-ons", body: "Bibs, shoes and extras sold with the booking.", icon: Plus },
      { title: "Prices by day and time", body: "Evening and weekend rates on the same booking.", icon: Clock },
      { title: "Seat maps", body: "Pick seats on a plan for a show.", icon: LayoutGrid },
      { title: "Time-based pricing", body: "Charge by the hour or by the duration booked.", icon: Timer },
    ],
    faq: [
      { q: "What kinds of booking can I sell?", a: "Open-entry tickets, date passes, timed sessions, guided tours with a guide, hourly fields and lanes, appointments with a provider, seated shows, class packs, courses and bundles." },
      { q: "Can I run waitlists?", a: "Yes. When a session is full, a cashier can add the guest to its waitlist." },
      { q: "Does the till work without internet?", a: "No. The app opens quickly from your device, but selling needs a connection today." },
      { q: "Can I change a booking after the sale?", a: "Yes. Change its date or time from the order; availability is checked again before it moves. A manager can lock a booking so it cannot be changed." },
    ],
    related: [
      { title: "Check-in", desc: "Scan or find a name, and admit the group.", href: `${P}/operate/check-in` },
      { title: "Calendar", desc: "Every booking, lane and guide in one view.", href: `${P}/operate/calendar` },
      { title: "Direct online sales", desc: "A booking page on your own link.", href: `${P}/sell/online-sales` },
    ],
  },
  {
    pillar: "operate",
    pillarTitle: "Operate",
    slug: "check-in",
    name: "Check-in",
    h1: "Get guests through the gate.",
    lead: "Scan a ticket or find the booking by name, code or phone. Groups can come in part, balances are settled at the desk, and the arrivals list shows who is in and who is not.",
    description: "Scan QR tickets or search by name, code or phone, admit groups in part and settle balances at the gate, on a phone or tablet.",
    hero: { device: "phone", still: "go-scan", alt: "The Counterfoil Go scan result on a phone: a large Let in, General Admission Adult, the ticket date and code, and a prompt to tap to scan the next one" },
    rows: [
      {
        title: "Arrivals by session.",
        body: "Today's bookings are grouped by start time, with how many of each group are in. Search by name, booking code or phone, and add a walk-in from the same screen.",
        points: [
          { title: "All, due, not in yet and in" },
          { title: "Part of a group in", body: "Check in one of two and the rest later." },
          { title: "The lane or court beside the name" },
        ],
        media: { device: "phone", still: "go-checkin", alt: "The Check in screen on a phone with Scan and Arrivals tabs, a date, a search box, counts for All, Due, Not in yet and In, and bookings by start time showing how many of each party are in" },
      },
      {
        title: "Every ticket on record.",
        body: "See each ticket that has been issued, whether it has been used, and the order it belongs to. Search by code, filter by date and export.",
        points: [
          { title: "Used, unused and voided" },
          { title: "Search by ticket code or order" },
          { title: "Filter by date and export" },
        ],
        media: { device: "browser", still: "os-tickets", alt: "The Issued orders list with a count of tickets issued, used and voided, and a table of booking numbers with status, start time, booking name, variant and order" },
      },
      {
        title: "Walk-ins and late changes.",
        body: "Ring up a walk-in from the arrivals list and the guest lands on today's roster with a ticket in hand. Take a balance, add an extra or upgrade a ticket without leaving the screen.",
        points: [
          { title: "Take the balance in any method", body: "Check-in waits until it is settled." },
          { title: "Upgrading pays only the difference" },
          { title: "No-shows are marked with a reason" },
        ],
        media: { device: "phone", still: "go-ticket", alt: "A completed sale on a phone with two General Admission tickets, each with a QR code, and Print and Send buttons" },
      },
    ],
    factsTitle: "At the gate",
    facts: [
      { title: "Scan or type", body: "Scan the QR code or enter the ticket code.", icon: ScanLine },
      { title: "Groups in part", body: "Admit some of a group now and the rest later.", icon: Users },
      { title: "Walk-ins", body: "Sell and admit in one go.", icon: UserPlus },
      { title: "A tablet per counter", body: "Each device is paired to its counter.", icon: Tablet },
      { title: "Live arrival counts", body: "In and not in yet, by session.", icon: ListChecks },
      { title: "Used tickets refused", body: "A second scan of the same ticket does not get in.", icon: ShieldCheck },
    ],
    faq: [
      { q: "Do guests need to print anything?", a: "No. The QR code on the phone is enough, whether it arrived by SMS or e-mail." },
      { q: "What if a group arrives in two waves?", a: "Admit the first people now and the rest when they arrive. The count on the arrivals list keeps track." },
      { q: "Can I find a booking without the ticket?", a: "Yes. Search by name, booking code or phone number." },
      { q: "Does check-in capture waivers?", a: "Not today. Waivers and forms are on the roadmap, and are not part of check-in yet." },
    ],
    related: [
      { title: "Access control", desc: "Roles, paired tablets and sign-in rules.", href: `${P}/operate/access-control` },
      { title: "Booking and ticketing", desc: "Capacity, holds and QR tickets.", href: `${P}/operate/booking-ticketing` },
      { title: "Calendar", desc: "See the day's bookings in one place.", href: `${P}/operate/calendar` },
    ],
  },
  {
    pillar: "operate",
    pillarTitle: "Operate",
    slug: "calendar",
    name: "Calendar",
    beta: true,
    h1: "One calendar for the whole venue.",
    lead: "Bookings, holds, lanes and guides on a day, week or month view. Drag across a span to book exactly what fits it, and see held places beside sold ones.",
    description: "A day, week and month calendar of bookings, holds, lanes and guides, with drag-to-book on desktop and phone.",
    hero: { device: "browser", still: "os-calendar-panel", alt: "The Counterfoil week calendar with the new booking panel open, listing what fits Thursday 10 to 11:45 AM with prices, and Book and Hold tabs" },
    rows: [
      {
        title: "Drag to book.",
        body: "Drag across a lane and a span of time and the panel lists what fits it, with prices. Choose one and book it, or hold it instead.",
        points: [
          { title: "Handles stretch the booking" },
          { title: "Only what fits is listed" },
          { title: "Book or hold from the same panel" },
        ],
        media: { device: "phone", still: "go-schedule-select", alt: "On a phone, a selected hour on bowling Lane 3 with drag handles, and a New booking panel offering Bowling Lane at 2:00 to 3:00 PM for 1,000 taka" },
      },
      {
        title: "Day, week and month.",
        body: "Switch from today's detail to the month ahead. Filter by booking, category or resource. Bookings that overlap sit side by side, and the overflow collapses to a count.",
        points: [
          { title: "Held places hatched, sold places solid" },
          { title: "Filters for booking, category and resource" },
          { title: "Resource lanes on the day view" },
        ],
        media: { device: "browser", still: "os-calendar", alt: "The week view of the calendar with an all-day hold, arrived and upcoming bookings in different colours and overlapping evening bookings side by side" },
      },
      {
        title: "In your pocket.",
        body: "On a phone the week becomes an agenda. Days carry a dot for each booking, and each line shows the time, who is coming and whether they have arrived.",
        points: [
          { title: "A dot for every booking" },
          { title: "Arrived and on hold shown on the line" },
          { title: "Add a booking with one tap" },
        ],
        media: { device: "phone", still: "os-m-calendar", alt: "The Calendar on a phone: a week strip with dots for each day and an agenda of bookings with times, names, party sizes and Arrived or On hold status" },
      },
    ],
    factsTitle: "What you can see",
    facts: [
      { title: "Holds", body: "Spoken-for places, kept apart from sold ones.", icon: Lock },
      { title: "Three views", body: "Day, week and month.", icon: CalendarDays },
      { title: "Resource lanes", body: "Lanes, fields, courts and guides.", icon: Rows3 },
      { title: "Filters", body: "By booking, category and resource.", icon: Filter },
      { title: "Arrival status", body: "Who has checked in, on every booking.", icon: CircleCheck },
      { title: "On a phone", body: "An agenda built for a small screen.", icon: Smartphone },
    ],
    faq: [
      { q: "Can I move a booking?", a: "Yes. Change its date or time from the order. Availability is checked again, so you cannot move it onto a full session." },
      { q: "Does it sync with Google Calendar?", a: "No." },
      { q: "Can I see what is on hold?", a: "Yes. Holds are drawn hatched on the calendar and counted at the top." },
      { q: "Is this finished?", a: "It is in beta and in daily use. We are still improving it." },
    ],
    related: [
      { title: "Booking and ticketing", desc: "Capacity, holds and QR tickets.", href: `${P}/operate/booking-ticketing` },
      { title: "Check-in", desc: "Admit guests on the day.", href: `${P}/operate/check-in` },
      { title: "Analytics", desc: "Busy hours and capacity filled.", href: `${P}/grow/analytics` },
    ],
  },
  {
    pillar: "operate",
    pillarTitle: "Operate",
    slug: "access-control",
    name: "Access control",
    h1: "The right people at the right counter.",
    lead: "Give each job its own permissions and its own discount and refund limits. Tills are tablets paired to a counter, sign in with a PIN, and lock themselves when idle.",
    description: "Roles with discount and refund limits, tablets paired to counters, and sign-in rules for your team.",
    hero: { device: "browser", still: "os-devices", alt: "The Devices settings: tablets named by counter and venue with last seen time, who can sign in, and an on and off switch for each" },
    rows: [
      {
        title: "Refund limits by person.",
        body: "Roles decide what a job can do. Beyond that, you can switch on refunds on the spot for a person, for chosen catalogs, with a cap on each refund. A refund above someone's limit becomes a request.",
        points: [
          { title: "Cashier, supervisor, manager or your own roles" },
          { title: "A biggest discount and refund per role" },
          { title: "A cap per refund, catalog by catalog" },
          { title: "A history of who changed what" },
        ],
        media: { device: "browser", still: "os-refund-spot", alt: "Refunds and write-offs settings: staff listed with their roles and a Refunds on the spot badge, and for one person the catalogs she can refund without approval and a per-refund cap" },
      },
      {
        title: "Tablets paired to a counter.",
        body: "Add a device and pair the tablet with a code. Each tablet belongs to a counter and shows when it was last seen and how many people can sign in on it.",
        points: [
          { title: "Pair with a code" },
          { title: "Switch a device off", body: "A switched-off device can no longer be used." },
          { title: "Last seen, so a quiet tablet stands out" },
        ],
        media: { device: "phone", still: "go-sell", alt: "The Counterfoil Go till on a phone, set to the counter Fort Main Gate with the signed-in person's initial, showing today's bookable items with prices and a cart bar" },
      },
      {
        title: "Limits that hold at the till.",
        body: "Set the most a cashier can take off a sale by hand, and whether they must give a reason. Above the limit, the till asks for a manager.",
        points: [
          { title: "A biggest discount for cashiers" },
          { title: "A reason, if you want one" },
          { title: "Above the limit, ask a manager" },
        ],
        media: { device: "browser", still: "os-promotions", alt: "The Promotions screen with a Cashier discount limit panel set to 10 percent with Cashier must give a reason ticked, above a list of promotions" },
      },
    ],
    factsTitle: "Sign-in rules",
    facts: [
      { title: "Two-step sign-in", body: "Require it of everyone, of managers, or of no one.", icon: ShieldCheck },
      { title: "Session length", body: "Choose how long an OS sign-in lasts.", icon: Timer },
      { title: "Till lock", body: "An idle till locks itself after the minutes you set.", icon: Lock },
      { title: "PIN guard", body: "Set the PIN length and the wrong guesses allowed.", icon: KeyRound },
      { title: "Tied to a device", body: "Counter sign-ins can be bound to the paired tablet.", icon: Tablet },
      { title: "Activity log", body: "Sign-ins, shifts, refunds asked and setting changes.", icon: History },
    ],
    faq: [
      { q: "Is there single sign-on?", a: "No. People sign in with their own account, and counter staff with a PIN on a paired tablet." },
      { q: "Is there an audit log?", a: "The dashboard has an activity log of sign-ins, shifts, refund requests and changed settings, and refund permissions keep their own history. It is not a full audit trail of every action." },
      { q: "What if a tablet goes missing?", a: "Switch the device off in Devices and it can no longer be used." },
      { q: "Can I limit what a cashier refunds?", a: "Yes. Set a refund limit on the role, or choose per person which catalogs they can refund and the largest amount." },
    ],
    related: [
      { title: "Check-in", desc: "Scan and admit at the gate.", href: `${P}/operate/check-in` },
      { title: "Payments", desc: "Refunds, write-offs and receipts.", href: `${P}/sell/payments` },
      { title: "Discounts and codes", desc: "Coupons and a cashier discount cap.", href: `${P}/grow/promotions` },
    ],
  },

  /* ───────────── Grow ───────────── */
  {
    pillar: "grow",
    pillarTitle: "Grow",
    slug: "analytics",
    name: "Analytics",
    beta: true,
    h1: "See what is selling, and when.",
    lead: "Revenue, orders, average order, guests, capacity filled and refunds for any period, compared with the one before. Break sales down by booking, payment method and hour.",
    description: "Revenue, orders, guests, capacity filled and refunds for any period, compared with the last one, with breakdowns and export.",
    hero: { device: "browser", still: "os-analytics", alt: "The Analytics screen: Last 7 days compared with the previous week, six figures for revenue, orders, average order, guests, capacity filled and refunds, and a revenue chart with a dashed comparison line" },
    rows: [
      {
        title: "Always against the last period.",
        body: "Pick a period and a comparison. Every figure shows how it moved, and the revenue chart draws the two lines together.",
        points: [
          { title: "Revenue, orders and average order" },
          { title: "Guests, capacity filled and refunds" },
          { title: "Export what you are looking at" },
        ],
        media: { device: "browser", still: "os-analytics", alt: "Six figures with their change against the previous period and a revenue over time chart with this period in orange and the earlier one dashed" },
      },
      {
        title: "Where sales come from.",
        body: "See how much came through each channel, what sold best and how guests paid. The same screens fit a phone, so you can look from the gate.",
        points: [
          { title: "By channel, booking and payment method" },
          { title: "Busy hours and days of the week" },
          { title: "Saved views and shareable links" },
        ],
        media: { device: "phone", still: "os-m-analytics", alt: "Analytics on a phone: revenue and orders for the last 7 days with changes, a revenue chart against the previous period, and summaries of where sales come from and what sells" },
      },
      {
        title: "Today, at a glance.",
        body: "The dashboard answers the questions of the day: how many places are sold, how many have arrived, what is booked for the week ahead and where there is room to sell.",
        points: [
          { title: "Places sold against capacity" },
          { title: "Arrived against sold, and no-shows" },
          { title: "Unsold capacity in the next two days" },
        ],
        media: { device: "browser", still: "os-dashboard", alt: "The dashboard: sales, places sold out of capacity, arrived out of sold, and booked ahead, a 30-day sales chart, an at a glance row and an activity feed" },
      },
    ],
    factsTitle: "What you can measure",
    facts: [
      { title: "Compare periods", body: "Any period against the one before.", icon: BarChart3 },
      { title: "Capacity filled", body: "How full your sessions and resources are.", icon: Layers },
      { title: "Busy hours", body: "Sales by hour of day and day of week.", icon: Clock },
      { title: "Payment mix", body: "How guests pay.", icon: CreditCard },
      { title: "By venue", body: "Switch venue, or break sales down by location.", icon: MapPin },
      { title: "Export", body: "Take any report out as a file.", icon: Download },
    ],
    faq: [
      { q: "Can I export my data?", a: "Yes. Reports and order lists export, so you can work with them elsewhere." },
      { q: "Can I compare with last week or last month?", a: "Yes. Choose the period and its comparison; every figure shows the change." },
      { q: "Is there repeat-visit or cohort analysis?", a: "Not yet. Today's reports cover sales, guests, capacity, refunds and busy hours." },
      { q: "Can I see more than one venue?", a: "Yes. Switch venue at the top, or group sales by location." },
    ],
    related: [
      { title: "Discounts and codes", desc: "Coupons, offers and a cashier limit.", href: `${P}/grow/promotions` },
      { title: "Memberships", desc: "Plans with renewals and included visits.", href: `${P}/sell/memberships` },
      { title: "Calendar", desc: "Every booking, lane and guide.", href: `${P}/operate/calendar` },
    ],
  },
  {
    pillar: "grow",
    pillarTitle: "Grow",
    slug: "promotions",
    name: "Discounts and codes",
    beta: true,
    h1: "Discounts, with limits.",
    lead: "Run coupons and automatic offers such as buy three, get the fourth half price, and cap what a cashier can take off by hand. Every discount lands on the order and the receipt.",
    description: "Coupons and automatic offers, plus a cashier discount limit with a required reason.",
    hero: { device: "browser", still: "os-promotions", alt: "The Promotions screen: a Cashier discount limit panel and a table of promotions with their type, whether they are automatic or a coupon, and their status" },
    rows: [
      {
        title: "Coupons and automatic offers.",
        body: "A promotion is either a code the guest or cashier enters, or an offer that applies by itself when the sale qualifies.",
        points: [
          { title: "Percent off or an amount off" },
          { title: "A fixed price for a set of tickets" },
          { title: "Buy some, get some off" },
        ],
        media: { device: "browser", still: "os-promotions", alt: "A list of two active promotions: an automatic buy-some-get-some-off offer and a percent-off coupon" },
      },
      {
        title: "Entered at the till.",
        body: "A cashier can enter a coupon, or take a percentage off a line or the whole sale. The VAT is worked out on the discounted amount.",
        points: [
          { title: "A coupon, checked as it is entered" },
          { title: "A discount on one line or the whole order" },
          { title: "Over the limit, ask a manager" },
        ],
        media: { device: "phone", still: "go-cart", alt: "The cart on a phone: General Admission twice at 500 taka, quantity buttons, Discount and Remove actions, subtotal, 15 percent VAT, total and a Take button" },
      },
      {
        title: "On the receipt, line by line.",
        body: "A discount is printed under the line it applies to, so the guest and your accountant see the same thing as the till did.",
        points: [
          { title: "Discount under the line it applies to" },
          { title: "VAT shown after the discount" },
          { title: "Kept on the order" },
        ],
        media: { device: "paper", still: "os-receipt-crop", alt: "A tax invoice with a senior ticket line and a discount of 180 taka printed directly under it, and add-on lines for premium oils and a bib set" },
      },
    ],
    factsTitle: "Guardrails",
    facts: [
      { title: "A cashier limit", body: "The most a cashier can take off a sale by hand.", icon: UserCog },
      { title: "A required reason", body: "Cashiers must say why, if you switch it on.", icon: ShieldCheck },
      { title: "Automatic offers", body: "Applied when the sale qualifies, without a code.", icon: Gift },
      { title: "Coupons", body: "A code for the guest or the cashier to enter.", icon: Ticket },
      { title: "Member prices stay apart", body: "A member's price is an entitlement, not counted against the limit.", icon: BadgePercent },
      { title: "On every order", body: "Discounts are recorded with the sale.", icon: Receipt },
    ],
    faq: [
      { q: "Can I limit who gives discounts?", a: "Yes. Set a discount limit per role, and a separate limit and reason rule for manual discounts at the counter." },
      { q: "Can I target a group of guests?", a: "Not yet. Offers apply to a sale or a booking, not to a defined segment of guests." },
      { q: "Does a discount change the VAT?", a: "Yes. VAT is worked out on the discounted amount." },
      { q: "Is this finished?", a: "It is in beta. Coupons, offers and the cashier limit work today." },
    ],
    related: [
      { title: "Analytics", desc: "Revenue, attendance and busy hours.", href: `${P}/grow/analytics` },
      { title: "Memberships", desc: "Member prices and included visits.", href: `${P}/sell/memberships` },
      { title: "Access control", desc: "Roles and refund limits.", href: `${P}/operate/access-control` },
    ],
  },
];

export const featureHref = (f: Pick<FeatureContent, "pillar" | "slug">) => `/website/platform/${f.pillar}/${f.slug}`;

export function getFeature(pillar: string, slug: string): FeatureContent | undefined {
  return FEATURES.find((f) => f.pillar === pillar && f.slug === slug);
}
