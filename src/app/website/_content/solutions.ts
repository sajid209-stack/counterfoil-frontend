/* Solutions: one entry per venue kind in USE_CASES (siteMap.ts). Every claim here is
   true of this repo's app (PROJECT_LOG.md) and every capture is a real one in
   public/website/dark; alt text describes what is on screen. */

export type Shot = { kind: "browser" | "phone"; name: string; alt: string };
export type SolutionRow = { title: string; body: string; points?: { title: string; body?: string }[]; shot: Shot };
export type Solution = {
  lead: string;
  /** For each "what they sell" line (same order as USE_CASES.sells): how Counterfoil handles it. */
  how: [string, string, string];
  rows: SolutionRow[];
  points: { title: string; body: string }[];
  /** Platform feature pages most relevant to this venue. */
  platform: string[];
};

const P = {
  online: { title: "Direct online sales", desc: "A storefront on your own link, selling from live availability.", href: "/website/platform/sell/online-sales" },
  checkin: { title: "Check-in", desc: "Scan a QR or find a name. Groups and re-entry handled.", href: "/website/platform/operate/check-in" },
  calendar: { title: "Calendar", desc: "Every booking, lane and guide on one drag-to-book canvas.", href: "/website/platform/operate/calendar" },
  members: { title: "Memberships", desc: "Plans with renewals, included visits and member prices.", href: "/website/platform/sell/memberships" },
  pay: { title: "Payments", desc: "Cash, cards, bKash and Bangla QR, part payments tracked.", href: "/website/platform/sell/payments" },
  booking: { title: "Booking and ticketing", desc: "Capacity, holds and tickets that follow your real rules.", href: "/website/platform/operate/booking-ticketing" },
  access: { title: "Access control", desc: "Roles, limits and paired tablets for the counter.", href: "/website/platform/operate/access-control" },
  analytics: { title: "Analytics", desc: "Revenue, attendance and busy hours for every venue.", href: "/website/platform/grow/analytics" },
  promo: { title: "Discounts and codes", desc: "Promotions, coupons and a cashier discount cap.", href: "/website/platform/grow/promotions" },
};
export const PLATFORM_LINKS = P;

export const SOLUTIONS: Record<string, Solution> = {
  heritage: {
    lead: "Sell timed entry, family tickets and guided tours online and at the gate, from one live capacity, and let the gate scan every ticket.",
    how: [
      "Tickets have tiers. A Family tier can admit four, so one scan lets the whole group in and shows how many are still outside.",
      "A tour has fixed departures, a seat limit and a named guide. A guide who leads one tour is not offered for another at the same time.",
      "A re-entry pass is a ticket that stays valid for the day, so the same code works at the gate again.",
    ],
    rows: [
      { title: "Your own page, on your own look.", body: "Visitors pick a date and tickets on a page with your name and photographs. What they buy comes off the same count as the counter.", shot: { kind: "browser", name: "web-storefront-dark", alt: "The storefront of Lalbagh Fort in its dark style, with Book tickets and what there is to book" } },
      { title: "Every age on one sheet.", body: "Adult, child, senior and family, with extras under them.", shot: { kind: "phone", name: "go-tiers", alt: "General Admission at the till, with Adult, Child, Senior and Family tickets and extras" } },
      { title: "Yes or no, in one glance.", body: "A used ticket is refused, and the screen says so.", shot: { kind: "phone", name: "go-scan", alt: "A scanned ticket on a phone: a large Let in" } },
    ],
    points: [
      { title: "Family and group tiers", body: "A tier says how many people it admits, so the gate counts people, not tickets." },
      { title: "Partial group entry", body: "If three of four arrive, three are admitted and the fourth is still on the ticket." },
      { title: "Guides as capacity", body: "A guide is booked like a lane: never on two tours at once." },
      { title: "Holds for school groups", body: "Set places aside for a named group. They come off public sale until released." },
      { title: "Re-entry", body: "A day pass admits again while it is valid." },
      { title: "Refused scans say why", body: "A used ticket is refused and the screen says so." },
    ],
    platform: ["checkin", "online", "calendar"],
  },
  turf: {
    lead: "Fields and courts sold by the hour, shared across sports so one field is never sold twice, with evening rates and a standing weekly slot.",
    how: [
      "Football and cricket can share the same fields. Book a field for one and it is blocked for the other, with a buffer between bookings.",
      "A court is a resource you sell by the hour at your own rates, with evening and weekend bands that apply themselves.",
      "Repeat weekly: pick the day and time once and the till books the next dates, listing any that are already taken before you take payment.",
    ],
    rows: [
      { title: "The week, field by field.", body: "Fields, courts and lanes on one calendar, so you can see which hours are taken and which are idle.", shot: { kind: "browser", name: "os-calendar", alt: "The week in the office calendar, with bookings and held places" } },
      { title: "The day at the counter.", body: "Pick a date, then lanes, fields or courts, and tap an open hour.", shot: { kind: "phone", name: "go-schedule", alt: "The schedule on a phone: a grid of lanes by the hour with a key for each state" } },
      { title: "Book it in place.", body: "The sheet shows the time, the place and the price.", shot: { kind: "phone", name: "go-schedule-select", alt: "An hour picked on Lane 3, with its price" } },
    ],
    points: [
      { title: "Shared fields", body: "Two sports on one field block each other automatically." },
      { title: "Price bands", body: "Evening and weekend rates by day and time, with a preview before they go live." },
      { title: "Buffers", body: "A gap between bookings for turnaround." },
      { title: "Out of service", body: "Mark a field unusable with a reason; it stops selling." },
      { title: "Part payments", body: "Take a deposit now and the balance on arrival." },
      { title: "Repeat weekly", body: "A standing booking, checked date by date." },
    ],
    platform: ["calendar", "pay", "booking"],
  },
  classes: {
    lead: "Courses, class packs and memberships sold from the same till, with the count of classes left going down at the door.",
    how: [
      "A course such as Beginner Swim is sold as one enrolment with its start date, so a customer buys the whole series at once.",
      "A 10-class pack is one ticket that counts down. Each visit spends a class until the pack is used up or expires.",
      "Membership plans set the price, the billing period, included visits and a member discount. Renewals and pauses are recorded.",
    ],
    rows: [
      { title: "Members, and who is about to lapse.", body: "Who is active, what the plans bring in each month, and how many visits each person has left.", shot: { kind: "browser", name: "os-memberships", alt: "Memberships: three plans, and each member with visits left and end date" } },
      { title: "A pack sells like a ticket.", body: "One tap puts a ten-class pack in the cart.", shot: { kind: "phone", name: "go-sell", alt: "The till with a 10-Class Yoga Pack, an All-Day Re-entry Pass and a Beginner Swim Course" } },
      { title: "A course sells once.", body: "Eight classes, one start date, one price.", shot: { kind: "phone", name: "go-course", alt: "The Beginner Swim Course at the till: its dates, one enrolment and its price" } },
    ],
    points: [
      { title: "Class packs", body: "A pack is a ticket with credits that count down." },
      { title: "Family memberships", body: "A plan can cover several people." },
      { title: "Member prices", body: "The discount applies at the till once the member is attached." },
      { title: "Waitlist", body: "A full class can take a waitlist." },
      { title: "Renew or pause", body: "Renewing early never shortens a membership." },
      { title: "Expiry warnings", body: "Memberships ending soon have their own tab." },
    ],
    platform: ["members", "checkin", "pay"],
  },
  tours: {
    lead: "Fixed departures, guides who cannot be double-booked, and an arrivals list per departure for whoever is at the jetty.",
    how: [
      "A departure has a time, a seat limit and the days it runs. Sold seats come off the same count online and at the counter.",
      "Guides are capacity. The sheet offers only guides who are free at that departure and marks a departure with no guide free.",
      "Arrivals are grouped by departure, with each booking's party size and a count of who has checked in.",
    ],
    rows: [
      { title: "How full is Saturday?", body: "Each departure shows how many places are taken, and what the tour has sold so far.", shot: { kind: "browser", name: "os-tour", alt: "The Heritage Walking Tour: its next departures, how full each one is, and sales by ticket" } },
      { title: "A departure and its guide.", body: "Pick the time, then a guide who is free for it.", shot: { kind: "phone", name: "go-tour", alt: "The Heritage Walking Tour at the till: two departures with seats left, and the guide" } },
      { title: "The list at the jetty.", body: "Who is due, how many are in the party, and who is already here.", shot: { kind: "phone", name: "go-checkin", alt: "Arrivals on a phone, by start time, with how many of each party are in" } },
    ],
    points: [
      { title: "Seat limits per departure", body: "One live count, online and at the counter." },
      { title: "Guides", body: "A guide is assigned per departure and cannot be in two places." },
      { title: "Minimum party", body: "Set a minimum to run and a meeting point." },
      { title: "Holds for operators", body: "A provisional tour-operator hold shows on the calendar." },
      { title: "Part payments", body: "Deposit at booking, balance at the jetty." },
      { title: "Reschedule", body: "Move a booking to another departure that has room." },
    ],
    platform: ["booking", "checkin", "calendar"],
  },
  events: {
    lead: "Sell tiers and timed entry online and at the door, scan every ticket, and keep the gate moving.",
    how: [
      "Tiers are ordinary ticket types with their own price and count, so early-bird and VIP are set up as such.",
      "A timed entry window is a session with its own seat limit. Sold-out windows are shown as full.",
      "A group ticket can admit four: one scan counts four people in, and a partly used ticket keeps the rest.",
    ],
    rows: [
      { title: "Every ticket, accounted for.", body: "What was issued, what has been used and what was cancelled. Search by code or by order.", shot: { kind: "browser", name: "os-tickets", alt: "Every ticket issued, with its number, status and order" } },
      { title: "Tiers with their own count.", body: "Early birds sell out, and the next tier carries on.", shot: { kind: "phone", name: "go-show", alt: "A concert at the till: Early bird sold out, General admission, Front standing and VIP box on sale" } },
      { title: "Let in, or not.", body: "Two words, large enough to read at arm’s length.", shot: { kind: "phone", name: "go-scan", alt: "A scanned ticket on a phone: a large Let in" } },
    ],
    points: [
      { title: "Events plan", body: "6% of ticket revenue with nothing monthly, for organisers who prefer it." },
      { title: "Group tickets", body: "One code admits several people." },
      { title: "Coupons", body: "Promotions and codes with a cashier discount cap." },
      { title: "Unlimited seats", body: "The Events plan has unlimited seats and locations." },
      { title: "Hidden venue", body: "A location can be released to ticket holders later." },
      { title: "Counts", body: "Arrivals against tickets sold, live." },
    ],
    platform: ["access", "online", "promo"],
  },
  cinema: {
    lead: "Shows with seat plans: pick seats on a map, with stalls and balcony priced apart, and sell them at the counter.",
    how: [
      "A seat plan is drawn in Counterfoil OS under Seat plans, linked to a show, and the counter picks seats from the map.",
      "Each showing is its own session with its own seats, so the six o'clock can sell out while the nine o'clock is still open.",
      "A plan has categories such as Stalls and Balcony, each with its own price and colour.",
    ],
    rows: [
      { title: "Draw the hall once.", body: "Rows, a screen, doors and labels on a grid. Each seat type has its own colour and price.", shot: { kind: "browser", name: "os-hall", alt: "The seat plan of the Main Hall: 96 seats in eight rows, stalls in orange and balcony in blue" } },
      { title: "Know which showing pays.", body: "Sales by booking, by hour and by way of paying, against the week before.", shot: { kind: "browser", name: "os-analytics", alt: "Analytics: six figures for the week and a revenue chart against the week before" } },
    ],
    points: [
      { title: "Seat picker", body: "Choose seats on a visual map at the till." },
      { title: "Sections", body: "Stalls and balcony at different prices." },
      { title: "Seats held", body: "A held seat is off sale until released." },
      { title: "Add-ons", body: "Extras sold on the same line as the show." },
      { title: "Refused scans", body: "A used ticket is refused with a reason." },
      { title: "Sales reports", body: "Sales by booking, hour and payment type." },
    ],
    platform: ["booking", "online", "checkin"],
  },
  play: {
    lead: "Lanes sold by the minute, with evening rates that apply themselves, extensions at the counter and shoe hire in the same cart.",
    how: [
      "Lanes have a minimum length and a step, so a booking is any length you allow. The engine prices it, blending bands where a booking crosses one.",
      "Evening rates are price bands: a 90-minute booking that starts at 5 PM is priced hour by hour across the change.",
      "Shoe hire is an add-on on the booking, shown as its own line on the receipt.",
    ],
    rows: [
      { title: "All the lanes, all week.", body: "Bowling beside every other thing you run, with held hours hatched.", shot: { kind: "browser", name: "os-calendar", alt: "The week in the office calendar, with bookings and held places" } },
      { title: "Any length you allow.", body: "Pick how long, which lane and when to start.", shot: { kind: "phone", name: "go-lane", alt: "A bowling lane at the till: length, lane and start times, with the price" } },
      { title: "Four lanes, one screen.", body: "Free, booked, on hold, and what cannot be booked.", shot: { kind: "phone", name: "go-schedule", alt: "Four lanes by the hour on a phone" } },
    ],
    points: [
      { title: "Any length", body: "A minimum, a maximum and a step, set by you." },
      { title: "Extend", body: "Add time to a booking if the lane behind it is free." },
      { title: "Per-lane rates", body: "A premium lane can have its own rate." },
      { title: "Evening bands", body: "Rates by day and time, previewed with real numbers." },
      { title: "Add-ons", body: "Shoe hire sold as a line on the booking." },
      { title: "Start now", body: "One tap puts the next free lane from now in the cart." },
    ],
    platform: ["calendar", "booking", "pay"],
  },
  spa: {
    lead: "Treatments by therapist, a deposit taken when the booking is made, and add-ons that appear on the same receipt.",
    how: [
      "Each therapist has their own availability. Choose First available or a named therapist, whose premium, if any, is stated on the line.",
      "A deposit policy takes part of the price at booking. The cart shows what is due now and the balance at arrival.",
      "Add-ons such as premium oils are sold on the treatment as their own receipt line.",
    ],
    rows: [
      { title: "One record for each guest.", body: "What they have booked, what they like, and how to reach them.", shot: { kind: "browser", name: "os-customer", alt: "A customer record with contact buttons, upcoming bookings and notes" } },
      { title: "Who, when and how long.", body: "Choose a therapist or whoever is free first, then a start time.", shot: { kind: "phone", name: "go-spa", alt: "Deep Tissue Massage at the till: the date, the therapist and start times" } },
    ],
    points: [
      { title: "Per-therapist premium", body: "An extra for a named therapist, shown on the line." },
      { title: "Deposits", body: "Part now, balance on arrival." },
      { title: "Signed forms", body: "The till can ask staff whether the guest has signed before the sale goes through." },
      { title: "Customer records", body: "Phone, history and notes on one record." },
      { title: "Memberships", body: "Plans with member prices." },
      { title: "Reschedule", body: "Move a booking to another time that is free." },
    ],
    platform: ["pay", "calendar", "members"],
  },
  workshops: {
    lead: "Courses sold as one enrolment, season passes with the right validity, and exhibitions that sell by date.",
    how: [
      "A single workshop is a session with a set number of places, sold like any other ticket, online or at the counter.",
      "A season pass is a ticket whose validity runs to the end of the season. A week or a month can be offered at their own prices.",
      "A course has a start date and a set number of classes, sold once. The till shows the dates before anyone pays.",
    ],
    rows: [
      { title: "An exhibition, by ticket.", body: "Entry, entry with a curator’s walk, and members, each with its own count and sales.", shot: { kind: "browser", name: "os-exhibit", alt: "An exhibition: 881 of 3,740 tickets sold, and sales by ticket" } },
      { title: "Free for members.", body: "The same show at three prices, one of them nothing.", shot: { kind: "phone", name: "go-exhibit", alt: "An exhibition at the till: Entry, Entry and curator’s walk, and Members" } },
      { title: "A course, with its dates.", body: "Staff can say when it starts before anyone pays.", shot: { kind: "phone", name: "go-course", alt: "A course at the till: its dates, one enrolment and its price" } },
    ],
    points: [
      { title: "Enrolment", body: "A course is one sale with a start date." },
      { title: "Validity", body: "Choose how long a pass runs, from a week to a season." },
      { title: "Capacity", body: "A daily or per-session limit, live." },
      { title: "Storefront", body: "Your own storefront takes bookings from the same count." },
      { title: "Customer records", body: "Everything a person has bought, on one record." },
      { title: "Refunds", body: "Per line, with a reason." },
    ],
    platform: ["online", "members", "booking"],
  },
};
