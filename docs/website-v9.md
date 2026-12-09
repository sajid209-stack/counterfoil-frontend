# Counterfoil website v9: smoother, livelier, more cinematic

v8 (docs/website-v8.md) set the dark look. Its type, tokens, real-product-only rule and
section copy stay. The owner asked for v9 to be "more modern, more smooth, more interesting,
more catchy", with more animated and scroll-driven motion. v9 is a **motion pass on a strong
composition**, not a redesign of the content.

## Principles (the review bar)

1. **Every motion explains or rewards.** It shows the product working, links a step to its
   screen, or answers the scroll with something that feels physical. Nothing loops at random
   on the edge of the eye. The hero aurora and the border beam are the only ambient loops.
2. **Scroll is the timeline.** The best moments are scrubbed by the scroll, so the visitor
   drives them: text lights up, the track slides, frames open out, the glow rises. Time-based
   animation is kept for one-off entrances.
3. **One physics.** Lenis inertial scrolling, one ease `--cf-ease` (expo-out), 600–1100 ms
   entrances, staggers of 60–90 ms. Nothing bounces.
4. **Real product only.** Media come from `public/website/dark/` through `Clip` / `Still` in
   `_components/media.tsx`. No drawn UI, fake dashboards, floating chips or invented numbers.
   Abstract motion (light, lines, grain, reels of digits that are true facts) is fine.
5. **Reduced motion = the end state at once.** Every kit class already handles it. Anything
   new must too.
6. **Performance.** Animate only transform, opacity, clip-path and filter (sparingly). Scroll
   work writes CSS variables, never React state per frame (setState only when a discrete
   index changes). No new dependencies beyond `lenis`.

## The kit (`_components/motion.tsx` + `website.css` "v9 kit"; Opus owns these files)

| Piece | What it does | Hook / class |
|---|---|---|
| `SmoothScroll` | Lenis inertial scroll; writes `--cf-v` (velocity −1…1) and `--cf-page` (0…1) on `#cf-root` | mounted in page.tsx |
| `scrollToTarget(y \| sel \| el, offset)` | glides through Lenis (use it instead of `window.scrollTo`) | |
| `Magnetic` | child leans toward the pointer and springs back | `.cf-magnetic` |
| `PointerTilt` | 3D lean toward the pointer, with a glare | `.cf-ptilt` |
| `ScrubText` | words light up faint → full as the paragraph crosses the screen; `*phrase*` = accent | `.cf-scrub` |
| `PinnedTrack` | sticky stage; vertical scroll slides a horizontal track (desktop), swipe row (phone) | `.cf-htrack` |
| `RollingNumber` | odometer digits roll in when seen; re-roll on change | `.cf-odo` |
| `ExpandOnScroll` | media opens from inset + rounded to full as it scrolls in | `.cf-expand` |
| `.cf-beam` | a bright arc travelling round a rounded frame's border | CSS |
| `.cf-shine` | slow accent sweep through display text | CSS |
| `.cf-skew` | leans with scroll velocity (`--cf-v`) | CSS |
| `.cf-progress` | `scaleX(--cf-page)` page-progress hairline | CSS |
| `.cf-aurora`, `.cf-floor` | drifting ember lights; a perspective grid plane moving toward you | CSS |
| `.cf-cliplines` + `.cf-clipline > span` (with `--cf-line: n`) | lines slide up out of their own mask on reveal | CSS, on a `data-reveal` element |
| `.cf-draw` (stroke with `pathLength="1"`) | SVG stroke draws itself when its `data-reveal` parent shows | CSS |
| v8 still there | `RevealRoot`/`data-reveal`, `RisingWords`, `TiltOnScroll`, `Spotlight`, `ScrollVar`, `useScrollProgress`, `useInView`, `useSequence`, `CountUp` | |
| Page | `.cf-grain` film-grain overlay; buttons get a hover shine automatically | |

## Page order and the motion in each section

| # | Section | File(s) | Owner | Motion |
|---|---|---|---|---|
| 0 | Nav | Nav.tsx | A | transparent at top; once scrolled it becomes a centred floating glass pill (narrower, blurred, hairline), with a `.cf-progress` ember hairline. Hides on fast scroll down, returns on scroll up. Mobile menu animates (staggered links). |
| 1 | Hero | Hero.tsx | A | `.cf-aurora` + `.cf-floor` behind; announcement pill with a `.cf-beam`; headline `RisingWords` with "sell time." in `.cf-shine`; `Magnetic` CTAs; hero frame = TiltOnScroll × PointerTilt × `.cf-beam`; the frame scales and fades into the next section as you leave (ScrollVar). |
| 2 | Built for | BuiltFor.tsx | A | two marquee rows in opposite directions, `.cf-skew` by velocity. |
| 3 | Statement (new) | Statement.tsx | A | one large `ScrubText` paragraph that lights up as you scroll; small eyebrow. Copy: see below. |
| 4 | Surfaces | Surfaces.tsx | B | becomes a `PinnedTrack`: 6 cards of real captures (OS dashboard, Go till, Storefront/catalog, Calendar, Check-in, Receipts) slide sideways as you scroll down; counter "01 / 06" and a progress bar; cards Spotlight; each card's image slowly zooms (parallax inside its frame) by track progress. |
| 5 | Story | Story.tsx | B | keep the pinned four steps. Media swap becomes a depth transition (outgoing drifts back and blurs, incoming rises); big step numeral "01" that rolls (RollingNumber) as steps change; the ember rail fills smoothly; a glow under the media takes the active step's position. |
| 6 | Till | Till.tsx | B | phone rises in with PointerTilt; a second, smaller real still (e.g. go-ticket) slides out from behind it on scroll (ScrollVar, no overlap of UI text); facts list with `.cf-draw` check marks drawing in sequence. |
| 7 | Office | Office.tsx | C | browser frame in `ExpandOnScroll`; tabs get an autoplay progress fill (the active tab's background fills left→right over its 6 s, Vercel-style), paused on hover; panel swap = crossfade + slight scale + blur. |
| 8 | Details | Details.tsx | C | bento grid (mixed spans) of real stills (os-receipt-crop, os-writeoff, os-emails, os-refund-spot-crop, go-checkin …); cards Spotlight + a hover lift and an image drift; staggered `cf-cliplines` titles. |
| 9 | Bangladesh | Bangladesh.tsx | C | big true facts as `RollingNumber`s (e.g. 2 languages, 4 ways to pay, 15% VAT worked per line, 0% cut on monthly plans: use only facts in the current copy/product); `ScrubText` lead. |
| 10 | Pricing | Pricing.tsx | C | prices roll (RollingNumber) on the billing toggle; the toggle thumb glides; the featured plan carries `.cf-beam`; cards Spotlight. |
| 11 | FAQ | Faq.tsx | C | smooth open/close (grid-template-rows 0fr→1fr), plus icon rotates to ×, keyboard intact. |
| 12 | Close | Close.tsx | A | `.cf-floor` + an ember sunrise that rises and brightens with scroll (ScrollVar), headline in `cf-cliplines`, Magnetic CTA. |
| 13 | Footer | Footer.tsx | A | a giant "counterfoil" wordmark across the bottom whose fill rises (outline → filled) as you reach the end (ScrollVar); links stagger in. |

**Statement copy (A):** "Tickets in one app, bookings in another, cash in a drawer and the totals
in a spreadsheet at midnight. *Counterfoil puts the whole day in one place* — the counter, the gate,
the office and your booking page."

## Checks (each builder runs theirs; Opus runs the whole suite)

`npx tsc --noEmit`, `npx eslint src/app/website`, `npm run -s lint:tokens`, the v8 harness
(scratchpad web8/run.mjs, updated where markup changed), no x-overflow at 320/390/768/1024/1440,
no console errors, reduced-motion end states, and screenshots reviewed at 1440 and 390.

## As built (2026-12-10)

The three Sonnet builders hit the usage limit before editing anything, so the Opus session built
every section itself against this spec. Section styles live in `website.css` under "v9 sections"
(one file, no per-builder CSS).

- **Nav**: bar → 880px floating glass pill (Tailwind `backdrop-blur-xl`; a raw `backdrop-filter`
  in website.css is dropped by the CSS pipeline), ember progress hairline, hides on scroll down,
  link underline sweeps, staggered phone menu. `display: flow-root` stops the pill's margin collapsing.
- **Hero**: aurora + receding grid floor, beam on the announcement pill with a pulse dot, "sell time."
  shine, magnetic CTAs, frame = scroll tilt × pointer tilt × beam, steps back as you leave (inner
  `.cf-hero-out` so the reveal transition does not lag the scroll).
- **Built for**: two marquees in opposite directions, leaning with scroll velocity.
- **Statement** (new): ScrubText paragraph that lights word by word, accent phrase in ember.
- **Surfaces**: PinnedTrack of six real captures (OS, Go, Storefront, Calendar, Check-in, Receipts),
  01/06 counter + progress bar, inactive cards dimmed, images drift with progress; phones swipe.
- **Story**: depth swap (past drifts back and blurs, next rises), rolling outlined step numeral,
  glow that shifts per step, step clicks glide through Lenis.
- **Till**: phone leans to the pointer; the printed ticket slides out from behind it on scroll;
  check marks draw in sequence.
- **Office**: frame opens out (ExpandOnScroll); autoplay is driven by the active tab's fill
  animation (`onAnimationEnd`), so hover/focus pauses it exactly; blur crossfade between panels.
- **Details**: bento (wide refund card, tall receipt, 2+2, 3+3), hover lift and image drift.
- **Bangladesh**: four product facts as rolling numbers (0% · 2 · 15% · ৳10,000), rows in two columns.
- **Pricing**: prices roll between monthly and yearly (digits keyed from the right), gliding toggle
  thumb, beam round the featured plan.
- **FAQ**: 500 ms row open, answer fades up, plus turns to an ember ×.
- **Close**: sunrise that climbs and brightens with scroll, clip-line headline with shine, magnetic CTAs.
- **Footer**: giant wordmark that fills outline → ember over the last 7% of the page (`--cf-page`).

RollingNumber draws reels and symbols with CSS `content`, so the page text (innerText, copy,
search) is the value once, from an sr-only span. Checks: scratchpad v9/checks.mjs (28) and
web8/run.mjs (20, selectors updated), both green; tsc, eslint, tokens, i18n and build clean.
