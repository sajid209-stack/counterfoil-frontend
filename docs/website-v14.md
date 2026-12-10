# Website v14 — One ticket's day

Owner (2026-12-10, on v13): "that's so basic way to represent UI screens". They asked for a redesign that is more
modern, smoother and catchier, with interesting motion and scroll motion. Inspiration: xtract, reflex, veylnacre
("in Counterfoil ticket vibe") and unitedcarriers. Use the taste-skill, Emil Kowalski's skills and impeccable.
HorizonX and Higgsfield are still waiting on sign-in, so this spec leaves them slots.

## 1. Diagnosis: why v12/v13 read as basic
- **Every product moment is the same object.** A cropped fragment sits in a hairline cell under a one-line
  caption, about twenty times down the page. That is a feature grid, which impeccable calls "same-size cards as
  the page structure" and taste calls "only fragments on panels".
- **The screens never do the job together.** Sell, Gate and Day show till, ticket, scan and report as unrelated
  tiles, but Counterfoil's whole claim is that they are one record.
- **Scroll does almost nothing.** Apart from the Tear, the page only reveals; no section is driven by the scroll.
- **One ground throughout.** It is #08090a top to bottom. The references all change ground at their big moment:
  veylnacre goes black to white, unitedcarriers goes globe night to industrial white.

## 2. What the references actually do (rendered, 1440 × 900)
| Site | Device worth taking | Counterfoil's version |
|---|---|---|
| unitedcarriers | One physical object performs the business's real process across a pinned scroll (a reach stacker lifts a container onto a truck, the truck drives off) on a white ground, after a dark globe hero. | **The Journey:** one ticket travels five stations of the real product on a paper ground. |
| veylnacre | One protagonist object and a ground flip from black to white; tiny chrome. | The Tear ends by flooding the ground to paper (#f5f2eb, the brand's paper) and hands the stub to the Journey. |
| reflex | A glowing horizon behind the product; a workflow graph with pulses; an ROI calculator; a big wordmark footer. | An ember perforation horizon behind the hero app frame; the plan finder (built in v13); a giant wordmark footer. |
| xtract | A centred hero; alternating feature rows with live mini-UI; a marquee of logos. | A marquee of the kinds of place Counterfoil runs (no invented customers). |

## 3. Page (v14)
Ink → paper → ink:
1. **Hero (ink).**
   - The headline words rise out of masks once.
   - A cursor spotlight lights a fine dot grid on the ground.
   - The full OS app frame sits tipped back in 3D under an ember perforation horizon. Scrolling stands it up,
     scales it to full and lifts the booking panel.
2. **Marquee (ink).** The places Counterfoil runs, as one slow row that pauses under the pointer and has its own
   pause button.
3. **Tear (ink → paper).** As in v13, but the ground floods to paper at the end, so the stub lands on paper.
4. **Journey (paper, pinned, 5 stations).** "One ticket, five stops."
   - Left: the station list (Book · Pay · Ticket · Gate · Close the day) with the active station's title and
     sentence.
   - Right: one dark device window. Its content crossfades with blur between the real fragments: lanes calendar,
     payments, the TicketCard, the gate check-in and the day's sales.
   - Underneath: a perforated track whose bead (the ticket) moves station to station with the scroll.
   - Clicking a station scrolls to it. Under reduced motion the five stations are stacked, unpinned.
   - This replaces Sell, Gate and Day.
5. **Try the till (ink).** Back to ink, as built in v13.
6. **Bangladesh (ink).** One giant statement turns from English to Bangla word by word as it crosses the screen,
   using real strings only ("Pick tickets" → "টিকিট বাছুন"), over the three existing fragments.
7. **Pricing + plan finder, then FAQ.** As built.
8. **Close + footer.** The close keeps its line. The footer ends on a giant `counterfoil` wordmark cut by a
   perforation; hovering runs the ember bead along the cut.

## 4. Motion system (Emil Kowalski's tokens; impeccable's floor)
- **Curves:** `--ease-out: cubic-bezier(.23,1,.32,1)` for UI response and `--ease-in-out: cubic-bezier(.77,0,.175,1)`
  for movement on screen. Never ease-in.
- **Durations:** UI ≤ 300ms; buttons press to `scale(.97)` in 160ms; crossfades use `filter: blur(4px)` to merge
  the two states.
- **Scroll work:** CSS variables only (`useScrollProgress` → `--p`); never React state per frame.
- **Authored moments, not scattered effects:** hero pullback, Tear, Journey and the Bangla word flip. No section
  fades in the same way as every other.
- **Reduced motion** shows the end state. The page reads with JS off (`.cf-ready` gates hidden states).

## 5. HorizonX / Higgsfield slots (filled when signed in; nothing depends on them)
- `HERO_GROUND`: a HorizonX shader for the hero ground behind the perforation horizon. Fallback: the CSS dot grid
  and spotlight.
- `TEAR_VIDEO`: a Higgsfield image-to-video of a paper ticket tearing (exists since v13).
- `PAPER_TEXTURE`: a HorizonX paper texture on the Journey's paper ground. Fallback: flat #f5f2eb.

## 6. Ownership
- Opus:
  - `page.tsx`, the kit (`quiet.tsx`, `quiet.css`, `motion.tsx`) and the Tear's paper flood;
  - review, checks, docs and deploy.
- Sonnet A: `Hero.tsx` + `_styles/hero.css`.
- Sonnet B: `Journey.tsx` + `_styles/journey.css`. It may only add `export` to fragments in `Sell.tsx`,
  `Gate.tsx` and `Day.tsx`.
- Sonnet C:
  - `BuiltFor.tsx` → marquee (+ `_styles/marquee.css`);
  - `Bangladesh.tsx` statement (+ `_styles/bd.css`);
  - `Footer.tsx` wordmark (+ `_styles/footer.css`).

## 7. As built (2026-12-10)
- **Page order:** Hero → marquee → Tear (ink → paper) → Journey (paper, pinned) → Try → Bangladesh statement and
  cells → Pricing and plan finder → FAQ → Close → footer wordmark. Sell, Gate and Day no longer render; Journey
  imports their fragments.
- **Bangla statement** uses only the app's own strings: `pos.sheet.pickTickets`, `pos.charge` and
  `pos.complete.print` ("Choose tickets" → "টিকিট বাছুন", "Take payment" → "পেমেন্ট নিন", "Print" → "প্রিন্ট").
- **Review fixes (Opus):**
  - The nav, footer and hero "New" pill linked to `#sell`, `#gate` and `#day`, which no longer exist. They now
    point to `#journey` and `#try`; the nav's "Workflow" became "Try it" and the footer's "Reporting" was removed.
  - The footer wordmark overflowed at 320px (343px wide), so its minimum size is now 3.5rem.
- **HorizonX / Higgsfield** are still unsigned. The `HERO_GROUND`, `TEAR_VIDEO` and `PAPER_TEXTURE` slots use
  their CSS fallbacks.
- **Verified:**
  - 83/83 browser checks (the v13 suite updated for v14): hero stand-up, marquee pause, tear 0 → 1 and the
    paper flood, Journey stations in scroll order, click-to-station, bead and screen swap, paper ground,
    English → Bangla flip with real strings, the till, the plan finder, anchors, wordmark fit and no x-overflow
    at 320–1440, touch targets, and the reduced-motion end states (Journey stacked).
  - tsc, eslint, tokens, i18n and `npm run build` are clean.
