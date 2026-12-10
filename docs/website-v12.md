# Website v12 — Quiet

Owner (2026-12-10, after v11): "i need something modern minimal like linear app". Research, plan, review,
design, review again.

## 1. Research — linear.app measured (headless Chromium, 1440 × 900)

| Token | Linear | v11 had |
|---|---|---|
| Page | `#08090a`, no glows, no grain | warm black, orange glows, grain, cursor ring |
| Text | `#f7f8f8` · `#d0d6e0` · `#8a8f98` · `#62666d` | warm greys + orange eyebrows |
| H1 | 44px / 590 / -0.01em, left | 76px word-rise + shine |
| H2 | 32/40 / 590, two-tone (white + `#8a8f98`) on two lines | 44px |
| Panel | 1px `white/8%`, radius 12, `#0f1011`, cells split by hairlines | per-section layouts |
| Cell caption | 18/28: **white title.** grey sentence + round arrow link | mixed |
| Buttons | pill, 40px, 15/510; primary `#e5e5e6` on black, secondary `white/5%` | glow buttons, magnetic |
| Column | panels 1,330px at 1440 (x=55), headings indented to x=85 | 1,200px |
| Page height | 8,819px, ~1,000px per section | 14,265px |
| Product UI | quiet: near greyscale, low contrast, fading into the panel | bright orange everywhere |

What makes it feel modern is **restraint and repetition**: one grammar repeated (two-tone heading → hairline
panel → cells of live UI with one-sentence captions), colour only inside the product, small type, lots of black.

## 2. Design

- **Colour:** Linear's neutral ladder. Orange appears only inside the product fragments, which rest
  desaturated and come to full colour under the cursor. Focus rings white.
- **Grammar** (`_components/quiet.tsx`): `Section(title, tail)` → `Panel(cols)` → `Cell(title, body, href, stage)`.
  Every cell's arrow opens the live demo route that does that thing — genuine, not decorative.
- **Motion:** heading lines blur in (title, then tail); panels rise; cursor spotlight inside cells; fragments
  loop only while on screen; the hero frame settles from a slight tilt on load and parallaxes apart from its
  floating panel on scroll; a light travels the workflow lines. Lenis smooth scroll stays. Removed: cursor ring,
  grain, glows, magnetic buttons, shine, marquee, scroll-lit statement, pinned day-tour camera, odometers,
  perforations, the stacked pricing card, the giant wordmark.
- **Reduced motion:** everything in its finished state; no tilt; no travelling light.

## 3. Page

| # | Section | Content |
|---|---|---|
| 1 | Hero | H1 "Run the places that sell time." + one grey line; Start free / See the live demo; "New" pill right. Real dashboard capture in a flat frame, a live booking panel floating over its lower right. |
| 2 | Built for | one quiet line of verticals in grey (no marquee) |
| 3 | Sell `#sell` | 3 cells: the till (live sale) · lanes and courts (timeline drag) · every way to pay |
| 4 | Gate `#gate` | Book → Pay → Ticket → Check in → Close the day nodes with branch lines, then 3 cells: the ticket · at the gate · close the day |
| 5 | Day `#day` | sales chart (2 cols) · activity |
| 6 | Bangladesh `#bangladesh` | bKash and Bangla QR · বাংলা throughout · VAT per line |
| 7 | Pricing `#pricing` | 4 plans in one panel + events row |
| 8 | FAQ `#faq` | heading left, questions right |
| 9 | Close + footer | big centred two-line close, quiet footer columns |

## 4. Ownership
- Opus: kit (`quiet.tsx`, `_styles/quiet.css`), Hero, Nav, BuiltFor, Faq, Close, Footer, page.tsx, cleanup, review, checks.
- Sonnet A: `_sections/Sell.tsx` (+`_styles/sell.css`), `_sections/Pricing.tsx`.
- Sonnet B: `_sections/Gate.tsx` (+`_styles/gate.css`).
- Sonnet C: `_sections/Day.tsx` (+`_styles/day.css`), `_sections/Bangladesh.tsx`.

## 5. As built (2026-12-10)
- **Kit:** `_components/quiet.tsx` (Wrap, Title, Section, Panel, Cell, Pill) + `_styles/quiet.css` (tokens, type,
  panel/cell hairlines, cursor spotlight, quiet→full-colour fragments, hero, nav, close, fade masks).
  `website.css` pruned from 1,658 to ~250 lines (base tokens, Frag, reveal, Lenis); `motion.tsx` trimmed to
  RevealRoot, useInView, useReducedMotion, SmoothScroll. Removed: ui.tsx, media.tsx, Counter, Features, Flow,
  DayTour, Statement and their CSS.
- **Hero:** OS calendar capture (saturate .45, brightness .7) with the live booking panel at its true position
  (57.2% / 29.1% / 96.4%), all ten real rows; panel scale = width / 380 via ResizeObserver; window settles from
  rotateX 22° on load; `--cf-h` lifts the panel 28px and deepens its shadow over one screen of scroll. Phones:
  the panel alone.
- **Sell** (bento): till down the left (two rows), lanes timeline and payments stacked right.
- **Gate:** five `aria-pressed` nodes, connectors with arrowheads, SVG branch lines into the three cells (≥1024px),
  a travelling light; autoplay 2.8s in view, a click stops it; the active step lights its cell (`data-active`).
- **Day:** sales card with a cycling 7/14/30-day range; activity with a row sliding in (real rows only).
- **Bangladesh:** bKash transaction ID → confirmed ৳1,495.00; the till cross-fading EN ↔ বাংলা using the app's
  own strings (টিকিট বাছুন, বড়দের, শিশু, পরিবার, পেমেন্ট নিন); a VAT receipt with the demo BIN
  (BIN-000123456-0201).
- **Pricing:** 4 plans in one panel + Events row; data unchanged (PricingData.ts).
- Page 9,018px at 1440 (Linear 8,819; v11 14,265).
- **Checks:** f19663fb scratchpad v12/checks.mjs — 47 (order, palette #08090a, no orange outside the product,
  h2 32px, two-tone, captions, every cell arrow → a live route, panels r12, ≥12 live islands, hero lift + scale +
  loop, gate nodes/autoplay/click/cell, till loop, Bangla script, pricing, length, anchors, overflow 320–1440,
  44px touch targets on phones, console, requests, reduced motion). tsc, eslint, tokens, i18n, build clean.
