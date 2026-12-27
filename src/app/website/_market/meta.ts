import type { Metadata } from "next";
import { MARKETS, MARKET_LANG, type Market } from "./market";
import { say } from "./words";

export type InMarket = { params: Promise<{ market: Market }> };

/** Title and description in this country's words, and where the same page is for the other country. */
export const metaFor = (market: Market, path: string, title: string, description: string): Metadata => {
  const t = { absolute: `${say(market, title)} | Counterfoil` }, d = say(market, description);
  return {
    title: t,
    description: d,
    alternates: { canonical: `/website/${market}${path}`, languages: Object.fromEntries(MARKETS.map((m) => [MARKET_LANG[m], `/website/${m}${path}`])) },
    openGraph: { title: t, description: d, locale: MARKET_LANG[market].replace("-", "_") },
  };
};
export const pageMeta = (path: string, title: string, description: string) => async ({ params }: InMarket) => metaFor((await params).market, path, title, description);
