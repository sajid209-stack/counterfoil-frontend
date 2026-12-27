/* The website in two countries. One set of pages under /website/[market]; what differs (words, prices, pictures, links)
   is chosen here. Pages and links are written for Bangladesh, the first market, as "/website/pricing"; `to` puts the
   country in. Spec: docs/website-v20.md. */

export const MARKETS = ["bd", "us"] as const;
export type Market = (typeof MARKETS)[number];

export const isMarket = (v: string): v is Market => (MARKETS as readonly string[]).includes(v);
export const MARKET_NAME: Record<Market, string> = { bd: "Bangladesh", us: "United States" };
export const MARKET_LANG: Record<Market, string> = { bd: "en-BD", us: "en-US" };
/** Remembers the visitor's choice; next.config.ts reads it when an address has no country in it. */
export const MARKET_COOKIE = "cf-market";

/** An address inside the site, in this country: "/website/pricing" is "/website/us/pricing". Others are left alone. */
export function to(market: Market, href: string) {
  if (href === "/") return market === "us" ? "/demo/hudson" : "/";
  return href.replace(/^\/website(?!\/(?:bd|us)(?:[/#?]|$))(?=[/#?]|$)/, `/website/${market}`);
}

/** The same page in the other country. */
export const swap = (path: string, next: Market) => path.replace(/^\/website\/(bd|us)(?=\/|$)/, `/website/${next}`);

const whole = (n: number) => Math.round(n).toLocaleString("en-US");
/** Money as this country writes it: ৳1,500 or $60, with cents only when there are some. */
export const money: Record<Market, (n: number) => string> = {
  bd: (n) => `৳${whole(n)}`,
  us: (n) => `$${Math.abs(n % 1) < 0.005 ? whole(n) : n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
};
/** ৳25 to the dollar: the rate the US demo venue's prices were set at (lib/mock/hudson.ts), so pages match the screens. */
export const RATE = 25;
