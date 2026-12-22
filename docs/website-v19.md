# Website version 2, "The half you keep" (v19)

`/website/v2`. Version 1 stays at `/website`. Same product, prices and facts; its own composition.

## The idea
A counterfoil is the half of the ticket you keep, and the logo mark is that torn stub. So the page's one moving picture is
tickets. They arrive whole, tear in two at the gate, and the stubs go on down the page:

| Section | What the stubs do |
|---|---|
| Hero | tickets pass behind the glass dashboard and phone, and tear at the gate |
| Day | a timetable, one stub to an hour, filling as it sells |
| Mark | every stub pours into the logo mark, which grows until it is the page |
| Till | a joined roll of tickets feeds round the phones |
| Pricing | stacks of 1, 3, 10 and 25, the seats in each plan; the plan that fits lights up |
| Details, questions, demo | a few, dim, at the edges |
| Close | they take their seats: a full house |

## How
- `v2/_parts/stubs.ts`: pure maths, one function per formation, tied to section selectors. A new section adds one entry to
  `FORMATIONS`. `v2/_parts/Tickets.tsx`: WebGL2 instancing, no dependency, one texture printed at load from `LOGO_MARK`.
- Words come first: tickets fade out over `[data-quiet]` areas.
- `GlassScene.tsx` is drawn, not filmed, because a capture is opaque. The dashboard's frost is done in the ticket shader
  between its `[data-corner]` marks: Chrome drops `backdrop-filter` part-way across a large tilted pane at high density.
  The small phone still uses `backdrop-filter`. No filter, mask or lasting opacity on its ancestors:
  that cuts `backdrop-filter` off from the canvas.

## Rules
- Never a black logo on the primary. The ember mark itself becomes the panel; only large white type sits on it (3.5:1).
- Stubs stay near upright. Teeth up, they read as crowns.
- No label above headings, gradient text, decorative numbers, loader or marquee.
- Reduced motion: still frames, pinned scenes become ordinary sections, everything is visible.
