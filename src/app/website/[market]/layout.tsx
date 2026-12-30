import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Dock } from "../_components/Dock";
import { Passage } from "../_components/Passage";
import { MarketProvider } from "../_market/client";
import { MARKETS, isMarket } from "../_market/market";

export const generateStaticParams = () => MARKETS.map((market) => ({ market }));

/** One design, two countries: everything under here reads its words, prices, pictures and links from the market. */
export default async function MarketLayout({ children, params }: { children: ReactNode; params: Promise<{ market: string }> }) {
  const { market } = await params;
  if (!isMarket(market)) notFound();
  return (
    <MarketProvider market={market}>
      {children}
      <Dock />
      <Passage />
    </MarketProvider>
  );
}
