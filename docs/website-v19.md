# Website version 2, "Foil" (v19)

`/website/v2`. Version 1 stays at `/website`. Same product, prices and facts; its own composition.

## The idea
The foil in Counterfoil. One long strip of ember metal foil turns down the page in real depth and catches a moving studio
light. It has a ticket's perforation, torn edge and fine engraving, so it could only belong here. It sweeps behind the
product, circles the logo mark, wraps the till, widens with the pricing slider and closes round your own counter. It is
never cut or swapped, only bent into its next shape. Tried and dropped: strands (too close to a reference), drawn tickets
(clip art), flat line engraving (quiet).

## How
- `v2/_parts/Foil.tsx`: WebGL2, no dependency. A pose is eight points (x, y, z, turn) plus a width and a light level, tied
  to a section in `STOPS`, so any one glides into any other. The foil goes dark behind text (`HUSH`) and behind the menu.
  `cf-guest` events send a glint down it. Resolution drops by itself on a slow machine.
- Light, not paint: the colour comes from a reflected studio. Copper base, near-white flashes, gold to rose to violet edge.
  Keep the bright flashes; without them it reads as red cloth.
- **Smoothness:** `useGlide` eases every scroll-tied scene to its target; `SmoothScroll glide` eases the wheel. No animated
  blur and no `backdrop-filter` in the page body.
- `Close.tsx`: name a venue and see its counter; the name goes to `/sign-up?business=`. Photos carry their credit.

## Rules
- Screens are solid. The hero window lets 12% through and nothing else is see-through.
- Never a black logo on the primary. Only large white type sits on ember (3.5:1).
- No label above headings, gradient text, decorative numbers, loader or marquee.
- Reduced motion: still frames, pinned scenes become ordinary sections, everything is visible.
