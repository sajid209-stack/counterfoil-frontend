import { MarketBadge } from "@/components/ui";
import type { MarketplaceId } from "@/lib/api";

/** The marketplaces a stop-sell keeps places off, as their badges. More than
 *  two collapse to "+N": a block is narrow and the detail names them all. */
export function OffMarketBadges({ ids, max = 2 }: { ids: MarketplaceId[]; max?: number }) {
  const shown = ids.slice(0, max);
  const more = ids.length - shown.length;
  return (
    <>
      {shown.map((id) => (
        <MarketBadge key={id} id={id} />
      ))}
      {more > 0 && <span aria-hidden className="shrink-0 text-xs font-semibold leading-none">+{more}</span>}
    </>
  );
}

/** The draft block's marketplace cue, in its top-right corner: the marketplaces
 *  a draft stop-sell keeps places off, or the one a draft booking came from. */
export function DraftBadges({ offMarket, market }: { offMarket?: MarketplaceId[]; market?: MarketplaceId }) {
  if (!offMarket?.length && !market) return null;
  return (
    <span aria-hidden className="absolute right-0.5 top-0.5 flex items-center gap-0.5 rounded-xs bg-card px-0.5 text-fg">
      {offMarket?.length ? <OffMarketBadges ids={offMarket} max={1} /> : market ? <MarketBadge id={market} /> : null}
    </span>
  );
}
