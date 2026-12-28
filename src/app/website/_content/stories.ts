import type { ShotSpec } from "../_components/page";

/* Days at made-up venues, told by the hour. Every page says so. They show what Counterfoil does on a real kind of day until
   customers' own stories are written; no person, figure or place in them is real. */

export type Hour = { h: string; title: string; body: string; shot?: ShotSpec };
export type Story = { slug: string; venue: string; kind: string; solution: string; title: string; lead: string; hours: Hour[]; close: string };

const shot = (kind: ShotSpec["kind"], name: string, alt: string): ShotSpec => ({ kind, name, alt });

export const STORIES: Story[] = [
  {
    slug: "a-holiday-at-the-fort", venue: "Lalbagh Fort", kind: "Heritage site", solution: "heritage",
    title: "A holiday at the fort",
    lead: "Two gates, forty people every half hour, and a school that rang yesterday. One public holiday, from the first scan to the last.",
    hours: [
      { h: "8:30 AM", title: "The day is already half sold", body: "The manager opens the dashboard before the gates. Most of the morning went online last night. The two o'clock tour still has room, so it goes to the top of the page.", shot: shot("browser", "os-dashboard", "The dashboard, with sales, places sold and guests still to arrive") },
      { h: "9:40 AM", title: "A school needs sixty places", body: "They are held in the eleven o'clock under the school's name. The website stops offering them at once. Nobody has to tell the counter." },
      { h: "10:15 AM", title: "Five people, one phone", body: "Sadia has a Family ticket that admits four, and a sister who came too. Four are let in on one scan. The fifth buys a ticket on the spot, from the same tablet.", shot: shot("phone", "go-tiers", "The till, with Adult, Child, Senior and Family tickets") },
      { h: "12:05 PM", title: "The noon slot is full", body: "The counter sees it the moment the last place sells online. The cashier offers half past, and the guest takes it." },
      { h: "2:00 PM", title: "The guide is where they should be", body: "Eleven people meet at the south gate. The guide was never offered for the garden tour at the same hour, because one person cannot lead two.", shot: shot("browser", "os-tour", "The Heritage Walking Tour, with its next departures and how full each one is") },
      { h: "4:30 PM", title: "Back from tea", body: "Three guests with an all-day pass come in again. The same code works, and the count inside goes up by three." },
      { h: "6:00 PM", title: "Closing", body: "The day's sales, by gate and by way of paying, are on one page. The manager looks at when the line was longest, and moves one person for tomorrow." },
    ],
    close: "What would your holiday look like?",
  },
  {
    slug: "saturday-on-the-courts", venue: "Port City Turf Arena", kind: "Fields and courts", solution: "turf",
    title: "Saturday on the courts",
    lead: "One field, two sports, and everyone wants six o'clock. A Saturday told by the person holding the tablet.",
    hours: [
      { h: "7:00 AM", title: "Cricket takes the field", body: "Field 1 is booked for cricket until nine. Football on the same field shows as blocked for those hours, so the first phone call of the day is a short one.", shot: shot("phone", "go-schedule", "The day by lane, field and court, on a phone") },
      { h: "9:20 AM", title: "A net comes down", body: "Court 1 is marked out of service with a reason. It stops selling everywhere until the net is back up." },
      { h: "11:30 AM", title: "The same Wednesday, seven times", body: "A team wants every Wednesday at six. The till finds the next seven dates, and says one is already taken before anybody pays." },
      { h: "3:10 PM", title: "Running over", body: "Lane 3 asks for another half hour. The lane is free behind them, so it is added to the booking and to the bill.", shot: shot("phone", "go-schedule-select", "An hour picked on Lane 3, with its price") },
      { h: "6:00 PM", title: "The evening rate starts by itself", body: "A booking from five to seven is charged one hour at each rate, and the receipt shows both." },
      { h: "9:45 PM", title: "One order still owes", body: "The deposit was paid on Monday. The balance is on the order, the captain pays it at the counter, and the lights go off." },
    ],
    close: "Who has your six o'clock?",
  },
  {
    slug: "opening-night", venue: "Nogor Baul: The Return", kind: "Concert", solution: "events",
    title: "Opening night",
    lead: "Four kinds of ticket, twelve hundred people and one hour to get them in. A concert, from the first sale to the first song.",
    hours: [
      { h: "Three weeks before", title: "Early birds go first", body: "Four tiers go on sale, each with its own price and count. The early birds sell out and the page moves on to general admission without anyone touching it.", shot: shot("phone", "go-show", "The concert's tickets at the till: Early bird is sold out, three more are on sale") },
      { h: "4:00 PM", title: "Phones, not turnstiles", body: "Six volunteers sign in on six phones. Each one is now a scanner, and each can only do what a volunteer should." },
      { h: "6:30 PM", title: "Doors", body: "Scan, let in, next. The screen says it in two words, large enough to read at arm's length.", shot: shot("phone", "go-scan", "A scanned ticket: a large Let in") },
      { h: "7:12 PM", title: "The same ticket, twice", body: "Someone has sent a friend a picture of their ticket. The second scan is refused and says when the first one was used. There is nothing to argue about." },
      { h: "7:40 PM", title: "Three of four", body: "A group ticket arrives one person short. Three go in, and the ticket keeps a place for the one looking for parking." },
      { h: "8:00 PM", title: "The first song", body: "The organiser can see how many are inside and how many are still to come. They hold the opener five minutes." },
    ],
    close: "Planning a night of your own?",
  },
];
