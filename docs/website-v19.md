# Website version 2, "One light" (v19)

`/website/v2`. Version 1 stays at `/website`. Same product, captures, prices and facts; new composition.

## Why
The previous version 2 put a smoke shader behind all text, set the black mark on ember, repeated two near-identical ember
plates, and relied on shimmer headings, a counting loader, numbered chapters, marquees and long empty scroll.

## Rules
- **One light.** `v2/_parts/Strands.tsx`: 120 strands in one WebGL canvas, routed by `KNOTS` tied to section ids. Sharp
  where the page is open, soft where there is text, a ring around the close. Renaming a section id means updating KNOTS.
- **Never a black logo on the primary.** The ember mark itself grows into the panel (`Stub.tsx`); only white type sits on it.
- No label above headings, gradient text, decorative numbers, loader or marquee. Numbers only where there is an order.
- White on ember is 3.5:1, so large type only.
- Reduced motion: strands draw still frames, pinned scenes become ordinary sections, everything is visible.

## Order
Hero, Venues, Day (v1's working calendar and chart), Stub, Go (pinned phones), Details, Pricing, Questions, Demo, Close.
