# Website v20: one design, two countries

`/website/bd` (Bangladesh) and `/website/us` (United States) are the same pages with different facts. Version 1 is gone; the
look is v2's (docs/website-v19.md) on every page.

## Countries
- `src/app/website/[market]/` holds every page. `_market/market.ts` has the countries, links (`to`), money and the switch (`swap`).
- Content is written once, for Bangladesh. `_market/words.ts` says it in American: a whole sentence if `SENTENCES` has it, else
  names, places and terms one by one, then taka to dollars (÷25) and dates. `useSay`, `useLocal`, `<Say>` in the browser;
  `say`, `local` in server pages. What differs in substance has two versions: `_content/plans.ts`, `_content/pricing.ts`,
  the first reason in `_content/compare.ts`.
- Pictures: `public/website/dark` and `dark-us`, same names. The American ones are the demo venue Hudson Heritage Attractions
  (`src/lib/mock/hudson.ts`, storefront `/s/fort-hudson`). Photos and licences: `public/demo/hudson/CREDITS.md`.
- An address without a country goes to the one picked last (cookie `cf-market`), else Bangladesh for a visitor there, else the
  United States. `next.config.ts` names the pages: add a new one there. `/website/v2` lands in the same way.
- `npm run check:market` crawls a running build: every page answers, no link crosses countries, no Bangladesh words in the US.
- Policies are the same verbatim text in both.

## Facts
- US prices and card rates: counterfoil.app/pricing, read 27 December 2026. Not repeated here: "save up to 25%" (its yearly
  prices save about 16%). The 4.7% in-person rate on Advanced is as published and may be a slip.
- US payments run on Stripe Connect in the venue's own account: the venue is merchant of record. Text only, no invented badge.
- bKash is a Bangladesh customer and partner, so the US pages leave it out of the customer row, press and stories.

## Pages
- Kit: `_components/page.tsx` (SitePage, PageHero, Part, Rows, Facts, Shot), `_components/Walk.tsx` (words that stay while the
  screens pass), `_sections/Payout.tsx` (what lands in the bank, US only), `_styles/v2-pages.css`.
- Each page opens on one shape of the crowd, set by `form`. The rows under the reading, the clock and the name are shared.
