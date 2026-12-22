import { Code2, LayoutDashboard, ReceiptText, Settings, Store, Wallet, type LucideIcon } from "lucide-react";

/**
 * Everywhere a marketplace's staff can go in Rails, in ONE list: the rail, the
 * phone's menu and the page names all read it.
 *
 * The real panel had thirteen tabs in one wrapped row (Overview, Contacts,
 * Branding, Sales, Customers, API credentials, Tenants, Commission, Finances,
 * Webhooks, API calls, Developer guide, Team). Grouped the way OS groups its
 * rail, they are five places and Settings:
 *  - Sales, with the buyers behind them;
 *  - Venues, with what they earn you (Commission) and how their pages look;
 *  - Settlement, the money the marketplace holds for venues (was "Finances");
 *  - Developers, everything an engineer needs and nobody else does;
 *  - Settings: the marketplace, its contact numbers and the team.
 * "Tenants" became Venues: it is the word the marketplace's buyers use, and the
 * operator vocabulary rule already bans "tenant" in OS.
 */
export interface RailsDestination {
  href: string;
  label: string;
  icon: LucideIcon;
  children?: readonly { href: string; label: string }[];
}

export const RAILS_NAV: readonly RailsDestination[] = [
  { href: "/rails", label: "Overview", icon: LayoutDashboard },
  { href: "/rails/sales", label: "Sales", icon: ReceiptText, children: [{ href: "/rails/customers", label: "Customers" }] },
  {
    href: "/rails/venues",
    label: "Venues",
    icon: Store,
    children: [
      { href: "/rails/commission", label: "Commission" },
      { href: "/rails/venue-pages", label: "Venue pages" },
    ],
  },
  { href: "/rails/settlement", label: "Settlement", icon: Wallet },
  {
    href: "/rails/developers",
    label: "Developers",
    icon: Code2,
    children: [
      { href: "/rails/developers/webhooks", label: "Webhooks" },
      { href: "/rails/developers/calls", label: "API calls" },
      { href: "/rails/developers/guide", label: "Integration guide" },
    ],
  },
];

export const RAILS_SETTINGS: RailsDestination = { href: "/rails/settings", label: "Settings", icon: Settings };

/** True when `pathname` is this page or one beneath it. Overview matches only itself. */
export const railsIsAt = (href: string, pathname: string) =>
  href === "/rails" ? pathname === "/rails" : pathname === href || pathname.startsWith(`${href}/`);

/** The group a page belongs to: itself or one of its children. */
export const railsGroupOf = (pathname: string) =>
  [...RAILS_NAV, RAILS_SETTINGS].find((d) => (d.children ?? []).some((c) => railsIsAt(c.href, pathname)) || railsIsAt(d.href, pathname));

/** The bar's name for the page: the child it is on, else its group. */
export function railsPageName(pathname: string): string {
  for (const d of [...RAILS_NAV, RAILS_SETTINGS]) {
    const c = (d.children ?? []).find((k) => railsIsAt(k.href, pathname));
    if (c) return c.label;
  }
  return railsGroupOf(pathname)?.label ?? "Rails";
}
