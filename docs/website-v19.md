# Website version 2, "Engraved" (v19)

`/website/v2`. Version 1 stays at `/website`. Same product, prices and facts; its own composition.

## The idea
Tickets and banknotes carry guilloché: woven line engraving that is hard to copy. One engraving runs the page. It is a
rosette behind the product, a seal round the logo mark, unrolls into a border behind the till, grows with the pricing
slider and closes round your own counter. Abstract on purpose: strands were too close to a reference, and drawn tickets
looked like clip art.

## How
- `v2/_parts/Engraving.tsx`: WebGL2 lines, no dependency. Every pose is the same ten numbers (`Pose`), tied to a section in
  `STOPS`, so any one glides into any other. Lines fade over `[data-quiet]` areas and soften inside the hero window
  (`[data-corner]`). `cf-guest` events send a glint round it.
- **Smoothness:** `useGlide` eases every scroll-tied scene to its target; `SmoothScroll glide` eases the wheel. No animated
  blur and no `backdrop-filter` in the page body.
- `Close.tsx`: name a venue and see its counter; the name goes to `/sign-up?business=`. Photos carry their credit.

## Rules
- Screens are solid. The hero window lets 12% through and nothing else is see-through.
- Never a black logo on the primary. Only large white type sits on ember (3.5:1).
- No label above headings, gradient text, decorative numbers, loader or marquee.
- Reduced motion: still frames, pinned scenes become ordinary sections, everything is visible.
