"use client";

import Link from "next/link";
import { createContext, useContext, useMemo, type ComponentProps, type ReactNode } from "react";
import { money, to, type Market } from "./market";
import { local, say } from "./words";

const Here = createContext<Market>("us");

export function MarketProvider({ market, children }: { market: Market; children: ReactNode }) {
  return <Here value={market}>{children}</Here>;
}

export const useMarket = () => useContext(Here);
/** A sentence, in this country's words. */
export function useSay() {
  const market = useMarket();
  return useMemo(() => (text: string) => say(market, text), [market]);
}
/** Any content written for Bangladesh, in this country's words. */
/** Text in a server page, said in this country's words. */
export const Say = ({ children }: { children: string }) => <>{useSay()(children)}</>;

export function useLocal<T>(content: T): T {
  const market = useMarket();
  return useMemo(() => local(market, content), [market, content]);
}
export const useMoney = () => money[useMarket()];
export function useTo() {
  const market = useMarket();
  return useMemo(() => (href: string) => to(market, href), [market]);
}

/** A link that never leaves the visitor's country. */
export function MarketLink({ href, ...rest }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  return <Link href={to(useMarket(), href)} {...rest} />;
}
