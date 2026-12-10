# Website v10 — review, plan, build

v9 (f3d5c65) added the motion kit. The owner asked again for "more modern, more smooth, more
catchy, more interesting motion". v10 starts from a hard review of v9 as built, because the
standing lesson on this site is that composition, not more effects, is what makes it land
(see v8/v9 docs). Every new motion has to serve the real product.

## 1. Review of v9 (production, 1440 × 900)

| # | Finding | Severity |
|---|---|---|
| R1 | Hero first screen is text only; the product frame starts at y≈775, so the first view shows a strip of it. | High |
| R2 | The hero pill carries a pulsing coloured dot — a stock trope. | Medium |
| R3 | Story: a giant outlined "02" numeral floats in the stage — the watermark-number trope — and the phone is small (≈230px) in a 640px empty stage. | High |
| R4 | Hard background seam after Office: the page changes from #111 to #0a0a09 on a straight line. | High |
| R5 | Rhythm: 250–300px of dead dark between Details and Bangladesh; sections do not breathe evenly. | Medium |
| R6 | The taka sign falls back to a face whose ৳ reads like ₺ at display size. | Medium |
| R7 | Section headings simply fade up; only the hero headline has a considered entrance. | Medium |
| R8 | Nothing ties the page to the brand idea: a counterfoil is the stub torn off a ticket. | Opportunity |
| R9 | The page explains the dashboard only by showing it whole; nothing guides the eye into it. | Opportunity |

## 2. Plan

Composition (fixes R1–R6):
- Hero tighter (less top padding), frame rises so ~40% of it is in the first screen; the pill loses
  its dot and says "New" as a small tag.
- Story: no numeral; the stage holds one large device; screens change by a vertical film-reel slide;
  a quiet "Step n of 4" caption under it (they are real steps).
- One page background; every section transparent over it. Section rhythm on one scale.
- ৳ always set in Hind Siliguri (`.cf-tk`).

New motion (R7–R9):
- **Line-mask headings** — every section h2 rises line by line out of a mask (one kit component).
- **Perforation** — a ticket-stub perforation (dashed rule with two half-circle notches) that draws
  itself across the column as it scrolls in, between the big chapters. Graphic, not UI.
- **Day tour** — new pinned section after the Statement: the real dashboard capture, and the scroll
  drives a camera that moves from the whole screen into the stat tiles, the sales chart and the
  activity feed, with a caption per stop. Real capture, no drawn UI.
- **Stacked chapters** — Pricing slides up over Bangladesh; the covered section scales to .94 and dims.
- **Cursor ring** — desktop fine pointers only: a soft ring trails the pointer and swells over links
  and buttons. Never on touch, never under reduced motion; the native cursor stays.
- **Gallery parallax** — the media inside each pinned-gallery card drifts against the track.

Reduced motion: every one of these shows its end state at once.

## 3. Ownership (build)
- Opus: kit (motion.tsx, website.css), Hero, page.tsx, seams/rhythm, stacking, cursor, perforation,
  gallery parallax, final review + checks.
- Sonnet A: Story.tsx (+ `_styles/story.css`).
- Sonnet B: new DayTour.tsx (+ `_styles/daytour.css`).

## 4. As built (2026-12-10)
- R1 hero: top padding 200→148, frame margin 80→56; the frame now starts at y≈685 at 1440×900. Pill = "New" tag + copy, no dot.
- R3 Story: numeral removed; device ≈625px tall; film-reel swap (`_styles/story.css`, `.cfs-*`); "Step n of 4 · Title" caption.
- R4 `Section tone="raise"` is now `.cf-band` (fades in/out); Pricing + FAQ are the `.cf-stack-over` panel.
- R6 `.cf-root` font stack puts Hind Siliguri after Inter, so ৳ is the real taka sign.
- R7 `Heading` (string titles) and the Surfaces h2 use `.cf-maskh`: words rise out of a mask with a 4° lean.
- R8 `Perforation` after the Statement and before Close (Close lost its top border).
- R9 `DayTour` (`#tour`, `_styles/daytour.css`): 450vh track, 4 stops with holds + smoothstep, clamped camera,
  focus vignette, caption + 4 segments; stop 1 widened to z 1.22 so the four stat tiles show whole.
- `StackUnder` around Bangladesh; `CursorRing` mounted in page.tsx.
- Checks: v9 checks 28/28, web8 20/20 (story selector now `[data-state]`), tsc, eslint, tokens, i18n, build.
