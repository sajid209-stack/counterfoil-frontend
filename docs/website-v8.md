# Counterfoil website v8 — dark, quiet, alive

Written 2026-12-09. Supersedes v7 (light). The owner asked for a dark site with the
minimal, interactive feel of the Linear website — the vibe, not a copy — with much more
motion, especially on scroll.

## 1. What stays from v7 (non-negotiable)

- **The product is only ever real.** Films and captures of the running app, in its own
  dark theme (`public/website/dark/`). No drawn UI, no invented customers, logos,
  quotes or usage figures.
- **Composition before effects.** One readable product frame per idea, nothing
  overlapping product UI, real UI cropped large instead of whole screens shrunk.
- **No AI tropes.** No monospace or spaced caps labels, no coloured dots before
  eyebrows, no giant watermark numbers, no "X, not Y" or tricolon slogans, no card
  around every block, no pastel blob per feature, no chip clouds.

## 2. The look

| Token | Value | Use |
|---|---|---|
| `--cf-bg` | `#0A0A09` | page |
| `--cf-raise` | `#111110` | raised surfaces, frames |
| `--cf-raise-2` | `#171716` | hover, tabs track |
| `--cf-line` | `rgb(255 255 255 / 0.08)` | hairlines |
| `--cf-line-strong` | `rgb(255 255 255 / 0.14)` | frame edges |
| `--cf-fg` | `#F3F1EC` | headings |
| `--cf-body` | `#A19E97` | body copy (8.0:1) |
| `--cf-faint` | `#6E6B65` | captions only (4.6:1) |
| `--cf-accent` | `#F94A00` | the one warm light: horizon glow, active states |
| `--cf-accent-text` | `#FF8A4C` | accent as text (7.4:1) |

Warm black rather than blue-black: Counterfoil's paper and ember, turned down.
Inter throughout. Display 76px / 0.98 / -0.045em; h2 52px / 1.04 / -0.035em; lead 20px.
Primary button is light (`#F3F1EC` on ink) — the restraint that makes the page read as
premium; ember is reserved for light and state. One light source per screen: a horizon
glow above the hero frame and below the closing CTA.

## 3. Motion

Every motion has a job: to show order, follow the reader, or answer a pointer.

| Motion | Where | Spec |
|---|---|---|
| Blur-up reveal | every block | opacity 0→1, y 20→0, blur 8→0px, 900ms `cubic-bezier(.16,1,.3,1)`, stagger 70ms |
| Word rise | hero h1 | each word from y 100% under a clip, 800ms, 45ms stagger, on load |
| Tilt to flat | hero frame | scroll-linked: rotateX 22°→0, scale .9→1, y 40→0 across the first 70% of a screen |
| Sticky story | "From booking to the gate" | 4 steps, the frame cross-fades/scales between real media, a progress rail fills |
| Parallax | large media | ±32px against scroll |
| Spotlight | feature grid, plans | a 520px radial light follows the pointer inside the tile and its border |
| Marquee | venues row | 48s loop, edges masked, pauses on hover |
| Tab glide | operations tabs | the active pill slides between tabs, the frame cross-fades |
| Lift | buttons, links | 1px rise, arrow nudges 3px |

Reduced motion: the end state at once — no tilt, no parallax, no marquee, reveals shown.
Scroll work writes CSS variables, never React state, so scrolling never re-renders.

## 4. The page

1. **Nav** — translucent ink with blur; hairline appears after the first scroll.
2. **Hero** — announcement link (a real recent release), the promise, two actions, the
   OS dashboard film tilting flat as you scroll, under the horizon glow.
3. **Built for** — the venue types, as a slow marquee.
4. **Two surfaces** — the office (OS), the till (Go), online (storefront): three open
   columns with hairline rules and real crops.
5. **From booking to the gate** — the sticky scroll story: Book → Pay → Ticket → Check in.
6. **The till** — the Go film at phone size beside what a cashier gets.
7. **The office** — tabs over one large frame: Calendar · Orders · Analytics · Customers.
8. **Details** — a hairline grid of six capabilities with crops and the spotlight.
9. **Made for Bangladesh** — payment rails, VAT receipts, Bangla.
10. **Pricing** — the real plans, the yearly toggle.
11. **Questions** — accordion.
12. **Close** — one line, two actions, the horizon glow from below.
13. **Footer**.

## 5. Checks

`scratchpad/web8/run.mjs`: h1 on load, one hero frame ≥ 1100px at 1440, frame flattens
after scrolling, sticky story switches media per step, tabs keyboard, spotlight moves,
reduced motion shows end states, no page x-overflow 320–1440, 44px targets on phones,
contrast on body copy, images and films load, no console errors.

## 6. As built (2026-12-10)

Sections in `src/app/website/_sections`: Hero, BuiltFor, Surfaces (#product), Story (sticky 400vh, active step from
scroll progress, steps clickable), Till (#till), Office (tabs with gliding pill, 6s auto-advance), Details (one bordered
grid, crops are real stills zoomed with scale + transform-origin), Bangladesh, Pricing (#pricing, PricingChart dropped),
Faq (#faq), Close. Nagad is not a PaymentMethod in the app, so copy says bKash and Bangla QR.
`os-refund-spot-crop.jpg` shows the wrong area (staff list); the refund tile uses `os-refund-spot.jpg` zoomed.
Fixed `RisingWords`: the space between words now sits outside the clipped word span.
