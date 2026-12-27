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
  access: { title: "Access control", desc: "The right gate opens for the right ticket.", href: "/website/platform/operate/access-control" },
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
      {
        title: "Your own storefront, on your venue's look.",
        body: "Visitors choose a date and tickets on a page that carries your name and photographs and pays by bKash, card or Bangla QR. What they buy comes out of the same capacity the counter sells from.",
        points: [{ title: "Instant confirmation, tickets by SMS" }, { title: "Opening hours stated on the page" }],
        shot: { kind: "browser", name: "web-storefront-dark", alt: "A venue's public storefront for Lalbagh Fort in a light theme, with Book tickets, opening hours and a From ৳300 price." },
      },
      {
        title: "A gate that tells staff yes or no in one glance.",
        body: "Scan the QR on a phone. An accepted ticket reads Let in with the ticket type and date; a ticket that was already used is refused, and the screen says so.",
        shot: { kind: "phone", name: "go-scan", alt: "Counterfoil Go scan result reading Let in, General Admission Adult, ticket for 9 Dec, with the ticket code." },
      },
      {
        title: "Tours, guides and the day on one calendar.",
        body: "The week shows every booking, including the Heritage Walking Tour with its guests, beside the rest of the site. Drag to add a booking; a provisional hold shows as a hatched block.",
        shot: { kind: "browser", name: "os-calendar", alt: "Counterfoil OS week calendar with a Heritage Walking Tour booking on Tuesday and bookings on Sunday." },
      },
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
      {
        title: "The counter sees the day by lane, field and court.",
        body: "Pick the date, switch between Lanes, Fields and Courts, and tap an open hour. The legend names every state: free, booked, marketplace, on hold, your selection, can't book.",
        shot: { kind: "phone", name: "go-schedule", alt: "Counterfoil Go schedule for Thursday 10 December with Lanes, Fields and Courts tabs, a grid of four lanes by hour and a legend of booking states." },
      },
      {
        title: "Book a slot without leaving the grid.",
        body: "Touch a free slot and the sheet shows the time, the resource and what it costs, with other resources open at that time listed under it.",
        shot: { kind: "phone", name: "go-schedule-select", alt: "Counterfoil Go New booking sheet for Thu 10 Dec 1:30 to 2:30 PM on Lane 3 at ৳1,000 with other open options." },
      },
      {
        title: "The office sees every field at once.",
        body: "The week view carries futsal, badminton and bowling together, so a manager can see where capacity is spoken for and where it is idle.",
        shot: { kind: "browser", name: "os-calendar", alt: "Counterfoil OS week calendar with Badminton Court, Futsal and Bowling Lane bookings on Sunday." },
      },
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
      {
        title: "Packs and courses next to a day pass.",
        body: "The till shows a 10-class pack at ৳4,000, an all-day pass at ৳800 and a swim course starting 16 Dec as ordinary items. One tap adds one to the cart.",
        shot: { kind: "phone", name: "go-sell", alt: "Counterfoil Go sell screen with a 10-Class Yoga Pack at ৳4,000, All-Day Re-entry Pass at ৳800, Badminton Court at ৳800 and Beginner Swim Course at ৳8,000." },
      },
      {
        title: "Members, plans and who is about to lapse.",
        body: "See active members, what the plans bring in each month, and who is ending soon. Visits left show on each member, such as 2 of 6.",
        shot: { kind: "browser", name: "os-memberships", alt: "Counterfoil OS Memberships page: 14 members, ৳8,002 each month, 6 ending soon, plans Explorer, Friend of the Museum and Family Membership, and a member list with visits left." },
      },
      {
        title: "Check people in by session.",
        body: "Arrivals are grouped by time and class with a count of who is in. Check in one guest of a booking or all of them.",
        shot: { kind: "phone", name: "go-checkin", alt: "Counterfoil Go Check in arrivals for 10 Dec 2026, grouped by session with Sculpture Garden 1 of 2 in and Bowling Lane Everyone's in." },
      },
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
      {
        title: "Multi-day and day trips in one catalogue.",
        body: "A three-day Sundarbans trip departing Khulna Launch Ghat sits in the same list as a walking tour, each with where it is sold: online, at the counter or by link.",
        shot: { kind: "browser", name: "os-catalog", alt: "Counterfoil OS catalog listing bookings including Sundarbans: Three Days on the Water, Chattogram Turf Cup and Sylhet Tech Summit 2026, with where each is sold." },
      },
      {
        title: "The manifest, per departure.",
        body: "Open the arrivals list and see each booking with its party size. Check in one guest or the whole party as they step aboard.",
        shot: { kind: "phone", name: "go-checkin", alt: "Counterfoil Go Check in arrivals for 10 Dec 2026, grouped by session, with party sizes and Check in buttons." },
      },
      {
        title: "Guides and tours on the week.",
        body: "Tour bookings appear with their guests on the same calendar as everything else, so a manager sees a tour next to the lane or field bookings on the day.",
        shot: { kind: "browser", name: "os-calendar", alt: "Counterfoil OS week calendar with a Heritage Walking Tour booking for Ayesha Siddika and other bookings." },
      },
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
      {
        title: "Events sit in the same catalogue as everything else.",
        body: "A concert, a summit and a turf cup are each a booking with a venue, price and sales channels. A private one can be sold by link only.",
        shot: { kind: "browser", name: "os-catalog", alt: "Counterfoil OS catalog with Nogor Baul: The Return at Army Stadium, DHAKA UNDERGROUND sold by link and Sylhet Tech Summit 2026." },
      },
      {
        title: "A scan that reads in a second.",
        body: "The result fills the screen: Let in, the ticket type, the date and the code. A refused ticket looks different in shape and text, not only colour.",
        shot: { kind: "phone", name: "go-scan", alt: "Counterfoil Go scan result reading Let in for a General Admission Adult ticket for 9 Dec." },
      },
      {
        title: "Sell online from the same capacity.",
        body: "Your event page takes bKash, cards and Bangla QR, confirms instantly and texts the ticket.",
        shot: { kind: "browser", name: "web-storefront-dark", alt: "A venue's public storefront with Book tickets, instant confirmation, tickets by SMS and pay with bKash, card or Bangla QR." },
      },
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
      "A plan has categories such as Stalls and Balcony, each with its own price and colour.",
      "Stalls and balcony are sections with their own prices, chosen in the sheet when you sell.",
    ],
    rows: [
      {
        title: "Shows and seat plans, in the catalogue.",
        body: "Your shows sit in the catalogue like any other booking, and Seat plans is one tap away from the same screen to draw or edit the hall.",
        shot: { kind: "browser", name: "os-catalog", alt: "Counterfoil OS catalog with a Seat plans button beside Add booking and a list of bookings with sales channels and status." },
      },
      {
        title: "Sell at the counter, one tap at a time.",
        body: "The till lists what is on, with price and availability on each tile. Add to the cart, take payment in cash, bKash or Bangla QR.",
        shot: { kind: "phone", name: "go-sell", alt: "Counterfoil Go sell screen with bookings, prices and a cart bar reading Cart 0 and Take ৳0." },
      },
      {
        title: "Let people in.",
        body: "Scan the ticket at the door. The screen says Let in, with the ticket type and date.",
        shot: { kind: "phone", name: "go-scan", alt: "Counterfoil Go scan result reading Let in, General Admission Adult, ticket for 9 Dec." },
      },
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
      "Evening rates are price bands: a 90-minute booking that starts at 17:00 is priced hour by hour across the change.",
      "Shoe hire is an add-on on the booking, shown as its own line on the receipt.",
    ],
    rows: [
      {
        title: "Pick a lane and a start time.",
        body: "The sheet shows the lane, the start and end, the length and the price. Other lanes open at that time are listed under it.",
        shot: { kind: "phone", name: "go-schedule-select", alt: "Counterfoil Go New booking sheet: Thu 10 Dec 1:30 to 2:30 PM, Lane 3, 1 hr, Bowling Lane ৳1,000, 4 places open." },
      },
      {
        title: "The lanes, as the counter sees them.",
        body: "Lanes 1 to 4 across the day with booked, free and held hours distinguished by a legend.",
        shot: { kind: "phone", name: "go-schedule", alt: "Counterfoil Go schedule with Lane 1 to Lane 4 by hour on Thursday 10 December and a legend of booking states." },
      },
      {
        title: "Every lane in the office.",
        body: "The week shows bowling lanes next to futsal and courts, so the whole site is visible at once.",
        shot: { kind: "browser", name: "os-calendar", alt: "Counterfoil OS week calendar with Bowling Lane, Futsal and Badminton Court bookings." },
      },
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
      {
        title: "Sell the treatment and the add-on together.",
        body: "The till shows each treatment with its price. Add one to the cart and the sheet asks for therapist, time and add-ons.",
        shot: { kind: "phone", name: "go-sell", alt: "Counterfoil Go sell screen with bookings, prices and a cart bar." },
      },
      {
        title: "The day, by room and by therapist.",
        body: "Bookings sit on the calendar with the guest and party size, and a manager can switch between day, week and month.",
        shot: { kind: "browser", name: "os-calendar", alt: "Counterfoil OS week calendar with Day, Week and Month views and a New booking button." },
      },
      {
        title: "Arrivals, one name at a time.",
        body: "Search by name, booking code or phone. Take any balance due before check-in.",
        shot: { kind: "phone", name: "go-checkin", alt: "Counterfoil Go Check in screen with a search for name, booking code or phone and arrivals grouped by time." },
      },
    ],
    points: [
      { title: "Per-therapist premium", body: "An extra for a named therapist, shown on the line." },
      { title: "Deposits", body: "Part now, balance on arrival." },
      { title: "Waiver gate", body: "Require the guest to have signed before the sale." },
      { title: "Customer records", body: "Phone, history and notes on one record." },
      { title: "Memberships", body: "Plans with member prices." },
      { title: "Reschedule", body: "Move a booking to another time that is free." },
    ],
    platform: ["pay", "calendar", "members"],
  },
  workshops: {
    lead: "Courses sold as one enrolment, season passes with the right validity, and exhibitions that sell by date.",
    how: [
      "A workshop is a course: it has a start date and sells as one enrolment rather than one ticket at a time.",
      "A season pass is a ticket whose validity runs to the end of the season. A week or a month can be offered at their own prices.",
      "An exhibition runs on dates: the catalogue flags a booking that has no dates left after a given day.",
    ],
    rows: [
      {
        title: "Exhibitions, courses and passes in one catalogue.",
        body: "A gallery's show, a course and a pass sit in one list, with where each is sold and whether it is published.",
        shot: { kind: "browser", name: "os-catalog", alt: "Counterfoil OS catalog with Beginner Swim Course, Threads of the Delta at Bengal Gallery of Fine Arts and other bookings." },
      },
      {
        title: "A course at the counter.",
        body: "A course shows its start date and price on the tile, so staff can say both before the customer commits.",
        shot: { kind: "phone", name: "go-sell", alt: "Counterfoil Go sell screen with Beginner Swim Course starting 16 Dec at ৳8,000." },
      },
      {
        title: "Members and regulars.",
        body: "Plans, renewals and the count of visits left sit on one page, with those ending soon in their own tab.",
        shot: { kind: "browser", name: "os-memberships", alt: "Counterfoil OS Memberships with plans and a list of members, visits left and when each membership ends." },
      },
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
