import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/** The website has a country in its address. Without one: the country picked last time, else Bangladesh for a visitor there,
 *  else the United States. Only the website's own pages are named, because /website/… also serves its pictures. */
const PAGES = "about|blog|brand|careers|compare|contact|legal|platform|press|pricing|solutions|stories";
const website = [
  { has: [{ type: "cookie" as const, key: "cf-market", value: "bd" }], to: "bd" },
  { has: [{ type: "cookie" as const, key: "cf-market", value: "us" }], to: "us" },
  { has: [{ type: "header" as const, key: "x-vercel-ip-country", value: "BD" }], to: "bd" },
  { to: "us" },
].flatMap(({ to, ...when }) => [
  // The second version of the site lived at /website/v2; it is the site now.
  { source: "/website{/v2}?", destination: `/website/${to}`, permanent: false, ...when },
  { source: `/website/v2/:page(${PAGES})/:rest*`, destination: `/website/${to}/:page/:rest*`, permanent: false, ...when },
  { source: `/website/:page(${PAGES})/:rest*`, destination: `/website/${to}/:page/:rest*`, permanent: false, ...when },
]);

const nextConfig: NextConfig = {
  async redirects() {
    return [
      ...website,
      // The two early reference pages are the Design System now: /tokens was
      // the palette, type and spacing (Foundations), /kitchen-sink the
      // primitives (Components). Anything linked or bookmarked still lands on
      // the section that replaced it. Not permanent, like the rest: where a
      // reference lives is a product decision.
      { source: "/tokens", destination: "/design-system/colour", permanent: false },
      { source: "/kitchen-sink", destination: "/design-system/buttons", permanent: false },
      // Holds are not a destination any more. A hold is capacity taken off
      // sale, so it belongs where capacity is SHOWN — on the calendar, where a
      // manager places and releases it, and at the till, where a cashier holds
      // places for the party in front of them. The register it used to have
      // was a fourth place to look.
      { source: "/holds", destination: "/calendar", permanent: false },
      // Membership plans left Settings for their own menu (docs/memberships.md).
      { source: "/settings/memberships", destination: "/memberships/plans", permanent: false },
      // The catalogue is called Bookings now, and the breadcrumb is derived
      // from the path — so the route had to move with the word. Anything
      // already linked or bookmarked at /products still lands.
      { source: "/products", destination: "/catalog", permanent: false },
      { source: "/products/:path*", destination: "/bookings/:path*", permanent: false },
      // Bookings and Events are one feature now, the Catalog — everything the
      // operator sells, in one list with one way to add to it. The old doors
      // stay open: every list, form and record that was linked, bookmarked or
      // remembered under its old name lands in the same place under the new
      // one. Specific paths first, so /bookings/new is not read as a record.
      { source: "/bookings", destination: "/catalog", permanent: false },
      { source: "/bookings/new", destination: "/catalog/new", permanent: false },
      { source: "/bookings/layouts", destination: "/catalog/layouts", permanent: false },
      { source: "/bookings/layouts/:id", destination: "/catalog/layouts/:id", permanent: false },
      { source: "/bookings/:id", destination: "/catalog/:id", permanent: false },
      { source: "/events", destination: "/catalog", permanent: false },
      { source: "/events/new", destination: "/catalog/new", permanent: false },
      { source: "/events/:id", destination: "/catalog/:id", permanent: false },
      { source: "/events/:id/edit", destination: "/catalog/:id?tab=details", permanent: false },
      // The breadcrumb is built from the path, so a record's trail has a
      // "bookings" or "events" crumb — which lands on its tab of the list.
      { source: "/catalog/bookings", destination: "/catalog", permanent: false },
      // /settings is a page (src/app/(os)/settings/page.tsx): a phone lists the
      // sections there (docs/mobile.md §8); from md it moves on to the first section.
      { source: "/catalog/events", destination: "/catalog", permanent: false },
      // Adding opens the wizard directly (docs/catalog.md §10.3): the chooser and its
      // per-kind addresses are gone, so /catalog/new/<kind>, /catalog/new/booking?kind=
      // and /catalog/new/event?… all land on /catalog/new. `:path+` and not `:path*`,
      // which would also match /catalog/new itself and loop.
      { source: "/catalog/new/:path+", destination: "/catalog/new", permanent: false },
      // One record page for every item (docs/catalog.md §9.4): a booking and an
      // event are both /catalog/<id>, and an event's old editor is its Details tab.
      { source: "/catalog/bookings/:id", destination: "/catalog/:id", permanent: false },
      { source: "/catalog/events/:id/edit", destination: "/catalog/:id?tab=details", permanent: false },
      { source: "/catalog/events/:id", destination: "/catalog/:id", permanent: false },
      // Finances is one page now: the venue's money with Counterfoil as a
      // single balance, with Withdraw, Deposit and an activity list. It
      // replaced Transactions, Fees & balances, Payouts and Fee collections —
      // four views of the same money. Not permanent: where the money lives is
      // still being settled. Next keeps the query string on a redirect.
      { source: "/transactions", destination: "/finances", permanent: false },
      { source: "/money", destination: "/finances", permanent: false },
      { source: "/money/balances", destination: "/finances", permanent: false },
      { source: "/money/payouts", destination: "/finances", permanent: false },
      { source: "/money/payouts/:id", destination: "/finances", permanent: false },
      { source: "/money/collections", destination: "/finances", permanent: false },
      { source: "/money/collections/:id", destination: "/finances", permanent: false },
      // Reports became Analytics: one dashboard-style page instead of a report with
      // tabs. Transactions live in Finances and unpaid balances in Orders (Part
      // paid). Not permanent, like the others; Next keeps the query string.
      { source: "/reports", destination: "/analytics", permanent: false },
      { source: "/reports/sales", destination: "/analytics", permanent: false },
    ];
  },
};

export default withNextIntl(nextConfig);
