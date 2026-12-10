# Website v11 — the product, live

Owner (2026-12-10): screenshots in frames are "so basic"; research modern minimal SaaS sites like
Linear (do not copy) and redesign, with more interesting motion and creativity.

## 1. Research (rendered in headless Chromium, 1440 × 900: linear.app, attio.com, raycast.com, resend.com)

What the best sites do with product UI, and what we take:
1. **UI is rebuilt as live HTML, not pictured.** Linear and Attio render small pieces of their app — one panel,
   one dropdown, a list being worked — sharp at any size, partly animated (items checking, agents typing).
2. **Fragments, not screens.** A single component cropped large, low contrast, dissolving into the page with masks.
   No browser chrome, no device bezels for desktop UI.
3. **Hairline grids.** Feature cells divided by 1px rules instead of floating cards; each cell = a live fragment on
   top, a caption at the bottom written as one sentence: **Bold title.** grey continuation.
4. **Two-tone headings.** A white statement and a grey second sentence, at a modest size (40–56px), left aligned.
5. **Workflow diagrams.** Linear draws Intake → Plan → Build → Review as nodes joined by lines. Counterfoil's day
   has exactly that shape: Book → Pay → Ticket → Check in → Close the day.
6. **One physical brand object.** Raycast leans on its keyboard. Counterfoil has the ticket itself — the stub torn
   along a perforation, which is what the word means. The app already draws it (`TicketCard`, real QR, notches).
7. **Restraint.** Few colours, one accent, small type in the UI, lots of black.

## 2. The idea

**The website shows Counterfoil running, built from Counterfoil's own code.** Every fragment is rendered with the
app's components (`src/components/ui`) inside a `.dark` island, so it is OS and Go — the reason drawn mockups were
rejected before ("doesn't match OS and GO") does not apply. Data is the demo's own (the venue, products and prices
the captures show). Screenshots stay only where a whole screen is the point (the Day tour camera).

## 3. Page

| # | Section | What moves |
|---|---|---|
| 1 | Hero | Left-aligned two-tone headline. Below: an **exploded isometric stack** — the real calendar capture as the base plane, a live booking panel above it, a live ticket on top. Scrolling folds the stack flat and lands face-on on the calendar. |
| 2 | Built for | marquee (kept) |
| 3 | Statement | scroll-lit text (kept) |
| 4 | Flow | Book → Pay → Ticket → Check in → Close the day as connected nodes; a light pulse travels the line; the active node opens a live mini fragment. |
| 5 | Features | 3 × 2 hairline grid, each cell a live fragment (calendar drag, payment methods, ticket tear, gate scan, sales chart, live activity). |
| 6 | Counter | the till, live: a pointer taps Adult +, Child +, picks bKash, totals update, the sale completes and a ticket prints. |
| 7 | Day tour | camera over the dashboard capture (kept, frame without traffic lights) |
| 8 | Bangladesh → Pricing/FAQ stack, Close, Footer | kept |

Removed: Surfaces gallery, Story, Till phone screenshot, Office tabs, Details bento — all replaced by live fragments.

## 4. Kit (Opus)
- `_components/frag.tsx`: `Frag` (dark island, `fade` masks, `label`), `useLoop(ref, steps, ms)` (runs only on
  screen, pins the finished state under reduced motion), `Pointer` (a pointer that glides and presses).
- `Heading` gains `tail` (grey continuation, `.cf-tail`).

## 5. Ownership
- Opus: kit, Heading, Hero, page.tsx, removals, Day tour frame, review, checks, deploy.
- Sonnet A: `_sections/Features.tsx` + `_styles/features.css`.
- Sonnet B: `_sections/Flow.tsx` + `_styles/flow.css`.
- Sonnet C: `_sections/Counter.tsx` + `_styles/counter.css`.

## 6. As built (2026-12-10)
- Hero: left-aligned headline + grey tail; the stack = `os-calendar` still (base), live `BookingPanel` (SegmentedControl,
  rows from the real panel, Charge follows the choice), real `TicketCard`. `--cf-f` from page scroll over 0.85 screens;
  the ticket lifts toward the camera and is gone by f = .75; the panel lands at 57% / 29.5% where the real one sits.
  Phones: base plane only, flat. Reduced motion: flat, no ticket.
- Flow (`#flow`): 5 nodes, travelling pulse, 3.2s autoplay until a click, shared stage with a live fragment per step;
  phones get a vertical list in finished states.
- Features (`#features`): 3 × 2 hairline grid — ResourceTimeline selection, SegmentedControl payments, TicketCard,
  Qr + gate result, AreaChart, ActivityList (times as in the dashboard capture: 6 hr, 13 hr, 15 hr, 1 d).
- Counter (`#till`): a live Go till rebuilt with the app's token classes and real `Qr` (the Go sheet components need
  POS context); totals derived from quantities; finished "Sale complete" under reduced motion.
- `Heading` has `tail`; `.cf-h2` is 30–44px; `Browser chrome={false}` for the Day tour.
- Removed: Surfaces, Story, Till, Office, Details (+ story.css). Nav/Footer "Product" → `#features`.
- Checks: f19663fb scratchpad v11/checks.mjs (34: order, hero fold, flow click/autoplay, 6 fragments, till advances,
  taka font, pricing toggle, anchors, overflow at 320–1440, console, requests, reduced motion). v8/v9 suites retired
  (they test removed sections). tsc, eslint, tokens, i18n, build clean.
