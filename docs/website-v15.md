# Counterfoil website v15: a full site — nav, use cases, the floating OS, the Go till, apps, demo, footer

v15 builds on the v9 look (dark, Lenis smooth scroll, ember light, `--cf-*` tokens, the v9 motion
kit in `_components/motion.tsx`), which is live (9c94a18). v15 does not restyle the page; it
completes it as a real company site and makes the product sections interactive.

What the owner asked for, and the response:

| Ask | Response |
|---|---|
| Remove "Other apps" and the Live switch from the dashboard (as in the Figma brand book) | Every OS recording and still is re-filmed with that chrome hidden (Opus). |
| Dashboard more interactive | The hero frame becomes a product tour: Dashboard / Calendar / Orders / Analytics tabs with an autoplay progress fill, click or arrow keys, crossfade between real recordings (Opus, Hero.tsx). |
| Counterfoil Go more interesting | Till.tsx: a stepped, clickable story (Sell, Pay, Ticket, Admit) that drives the phone's screen (agent C). |
| Counterfoil OS: no background, no side nav, only floating components, cards and buttons | Office.tsx: tabs over a stage of the app's own components floating at depth, with pointer parallax and a staged entrance (agent B). |
| Research counterfoil.app; add Use cases, request demo, App Store / Play Store, CTA | UseCases.tsx and GetApp.tsx are new (agent C); Close.tsx stays as the CTA. |
| Proper footer, proper nav and drop menu | Nav.tsx with a morphing mega menu and a phone sheet; Footer.tsx with full link columns (agent A). |

## Research: counterfoil.app (rendered 2026-12-13, headless Chromium)

- **Nav:** Platform, Solutions, Resources, Compare, Company, Pricing, then theme, Login and Get Started.
  - Platform is a mega menu with an "Overview" card and four pillars: Sell, Operate, Distribute and Grow. Each item has a one-line description and a Beta or Upcoming tag.
  - Solutions has a "Customer Stories" card and fifteen venue types, each with an icon and a line.
  - Resources, Compare and Company are short lists with descriptions.
- **Sections:**
  1. Hero with a product frame.
  2. "Everything you need to run the day", the four pillars as card grids.
  3. "Why operators switch", three cards.
  4. "Built for the way your venue actually runs", a carousel of tall photo cards.
  5. A black "Run the floor from your pocket" panel with App Store and Google Play badges, next to a "See it on your venue" demo form.
  6. A newsletter.
  7. A footer of 8 link groups, a payment-methods strip, socials and the legal line.
- **Weak spots to beat:**
  - The phone mockup is empty, and the demo form posts nowhere.
  - The hero frame is a fake "Acme Museum" with $ figures.
  - Cards are flat, and nothing moves.
- **Real URLs we reuse** (they are the company's own pages): `docs.counterfoil.app`, `status.counterfoil.app`, `counterfoil.app/{blog,stories,pricing,about,careers,press,contact,legal/*,compare/*}`, Google Play `com.counterfoilpos.app`, and the socials on x.com, LinkedIn, GitHub and Instagram.
- **App Store:** counterfoil.app links to the bare `apps.apple.com`, so there is no listing yet. We do the same and say so in the handover.

## Rules (unchanged from v9, plus two)

1. **Real product only.** Recordings and stills come from `public/website/dark`. The other option is the app's own components (`src/components/ui/*`) rendered in the app's dark theme inside a `Frag` island, with data from the demo that the recordings show:
   - Lalbagh Heritage Attractions and Ahsan Manzil Museum.
   - General Admission ৳500, Child ৳300, Badminton Court ৳1,400, Bowling Lane ৳2,250.
   - Codes like CF-2026-001074, and the people in the demo seed.

   Never invent customers, logos, testimonials or figures.
2. **One physics.**
   - Easing is `--cf-ease` (expo-out). Entrances take 500–900 ms, staggered by 50–90 ms. Nothing bounces.
   - Animate only transform, opacity, clip-path and filter.
   - Scroll and pointer work writes CSS variables or styles directly from refs, never React state every frame.
3. **Reduced motion** shows the finished state at once, and autoplay stops.
4. **Accessibility.**
   - Real buttons and links, with visible focus.
   - Tabs use `role=tablist`, `tab` and `tabpanel`, plus arrow keys.
   - Menus use `aria-expanded`, Esc closes them, and focus returns to the trigger.
   - Islands that are only presentation are `aria-hidden`, with one label.
   - Hit targets are 44 px on touch.
5. **No new dependencies.** lucide-react icons are fine because the app already uses them.
6. **Phones are first-class.** Check every section at 390 px.
7. **(new)** Links to pages this repo does not have go to the counterfoil.app page of the same name. "Upcoming" items are plain text, not dead links. In-page anchors go through `scrollToTarget`.
8. **(new)** Shared data lives in `_components/siteMap.ts`, which Opus owns. Nav, Footer and UseCases read from it. If you need a change, ask; don't fork the data.

## Page order (page.tsx, Opus)

Nav, then:

| # | Section | Status |
|---|---|---|
| 1 | Hero (tour) | Opus |
| 2 | BuiltFor | keep |
| 3 | Statement | keep |
| 4 | Surfaces | keep |
| 5 | Story | keep |
| 6 | Till | C |
| 7 | Office | B |
| 8 | UseCases | C, new, `#use-cases` |
| 9 | Details | keep |
| 10 | Bangladesh | keep |
| 11 | Pricing | keep |
| 12 | GetApp | C, new, `#get-app` and `#demo` |
| 13 | Faq | keep |
| 14 | Close | keep |

Footer (A) comes last.

## Section briefs

### Nav (A): `_components/Nav.tsx`, `_styles/nav.css`

Keep the v9 behaviour: transparent at the top, a floating glass pill once scrolled, a progress hairline, and hide on fast scroll down.

**Items and buttons**
- Items: Platform, Solutions, Resources, Compare and Company are menus; Pricing is a link to `#pricing`.
- On the right: Sign in, plus the "Start free" primary button. On desktop, "Book a demo" is a ghost button that scrolls to `#demo`.

**Desktop mega menu**
- One shared panel hangs under the bar. Moving between triggers morphs its width and height, and the content slides from the side you came from, Stripe-style.
- Hover intent opens it after about 80 ms and closes it after about 180 ms. Click also toggles it. It works from the keyboard. The panel has a hairline, blur, a soft shadow and a 14 px radius, with an arrow nub that glides under the active trigger.
- **Platform:**
  - On the left, an "Overview" feature card: the real `os-dashboard` still, cropped, with a line and an arrow to `#product`.
  - Four columns: Sell, Operate, Distribute and Grow. Each item has an icon, a title, a description and a Beta or Upcoming pill. Upcoming items are muted and not links.
- **Solutions:**
  - On the left, a photo card, "Every kind of venue", linking to `#use-cases`.
  - A three-column grid of USE_CASES from siteMap, each linking to `#use-cases` with `?case=<id>`. Clicking one scrolls to the section and selects that card, through a `cf:usecase` CustomEvent that UseCases listens for.
- **Resources, Compare and Company:** a compact two-column list with descriptions.

**Phone**
- A full-height sheet with accordions for each menu, the CTAs pinned at the bottom, staggered links, and body scroll locked.

### Footer (A): `_components/Footer.tsx`, `_styles/footer.css`

- **Top band:** the line "The system for the places that sell time." with Start free and Book a demo.
- **Link columns** from FOOTER in siteMap: Product, Solutions, Resources, Compare and Company. Upcoming items get a small pill.
- **Bottom rows:**
  - A "Pay with" strip of text pills: bKash, Nagad, Rocket, Bangla QR, Visa, Mastercard, Amex, Cash. These are words, not logos.
  - Socials as icons with labels for assistive tech.
  - © 2026 Ternary Solutions and the legal links.
- Keep the giant ember "counterfoil" wordmark at the very bottom, from v9.

### Till / Counterfoil Go (C): `_sections/Till.tsx`, `_styles/go.css`

**Copy**
- The heading stays: "Counterfoil Go — A till that knows your calendar."
- There are four steps, each a real button:

| Step | What it shows |
|---|---|
| Sell | `go-sell` clip |
| Cart and pay | `go-cart` still |
| Ticket | `go-ticket` still |
| Admit | `go-scan` still |

**Behaviour**
- The active step expands to show its description and a progress line. It autoplays about every 5 s while in view, pauses on hover or focus, and stops once the visitor clicks a step.
- The phone screen changes with a depth transition: the outgoing screen slides up and fades, and the incoming one rises from below.
- The phone keeps PointerTilt. A soft ember horizon sits behind it.
- On Ticket, a slim real ticket stub (crop the `go-ticket` still) slides out beside the phone without covering UI text.
- Under the steps, three quiet facts with icons:
  - Works on any phone or tablet.
  - Bangla and English.
  - Refunds and write-offs with a manager's say-so.

### Office / Counterfoil OS (C→B): `_sections/Office.tsx`, `_styles/os.css`, restore `_components/frag.tsx` from d1aacaa

**Layout**
- Centred heading: "Counterfoil OS — See the whole day from one place."
- A pill tab bar: Calendar, Orders, Analytics and Customers, with an autoplay fill.
- Below it, a stage about 1200×620 on desktop with **no browser frame, no sidebar and no background panel**. Each tab shows a constellation of 3–5 real components, each on its own card (app surface, hairline, shadow), at three depths.

**Motion**
- Cards enter with staggered rise, fade and unblur.
- They idle with a slow drift, each with its own phase, of 4–6 px over 6–9 s.
- They lean with pointer parallax by depth.
- On tab change, the old cards scatter back and fade out while the new ones come in.

**What each tab shows** (build from `src/components/ui`)
- **Calendar:**
  - A ResourceTimeline card.
  - A "New booking" card with a Book or Hold SegmentedControl and two slot rows (Badminton Court ৳1,400, Bowling Lane ৳2,250).
  - A primary "Book" Button.
  - A "Booking confirmed" toast card.
- **Orders:**
  - An order list card with 3–4 rows and status badges.
  - A refund card with "Refund ৳500" and the manager's approval.
  - A paid-by-bKash chip card.
- **Analytics:**
  - An AreaChart card: 30-day sales of ৳148,433.91.
  - Two stat tiles: Places sold 34 / 735, and Arrived 7 of 34.
  - A busy-hours card.
- **Customers:**
  - A customer card from the demo seed: name, visits and spend.
  - A membership pill card.
  - A note card.

**Phones**
- The stage becomes a vertical stack of the same cards, without parallax.
- Reduced motion shows a static layout.

### UseCases (C, new): `_sections/UseCases.tsx`, `_styles/usecases.css`, `#use-cases`

- Heading: "Built for the way your venue runs." with a short lead.
- A horizontal carousel of tall photo cards from USE_CASES. It can be dragged or swiped, snaps, has arrow buttons and a progress bar, and works from the keyboard.
- **Each card:**
  - The photo, a gradient, the kind name as eyebrow, and the headline.
  - On hover or focus, the photo zooms slightly and three "what they sell" lines slide up, taken from USE_CASES.
- **The active card** (from the `cf:usecase` event or a click) widens a little and gets a hairline ring.

### GetApp + demo (C, new): `_sections/GetApp.tsx`, `_styles/getapp.css`, `#get-app` and `#demo`

Two panels side by side; they stack on phones.

**Left panel: the app**
- "Run the floor from your pocket."
- Copy about Counterfoil Go for staff: check guests in, take payment, edit a booking, pull a manifest. It's free with every plan.
- App Store and Google Play badges, drawn as SVG/HTML with their marks. Links come from siteMap STORE.
- A real phone with the `go-schedule` clip, cropped into the panel bottom, rising on scroll.

**Right panel: "See it on your venue."**
- "A 30-minute walkthrough on your real schedule, ticket types and check-in flow."
- An email-or-phone input with inline validation, and a "Request a demo" button.
- There is no backend, so on submit it opens the counterfoil.app contact page in a new tab with the value in the query (`STORE.demoUrl(value)`) and shows an inline "Thanks — we'll be in touch" state. The privacy note goes underneath.

## Hero tour (Opus)

The tabs sit above the frame: Dashboard, Calendar, Orders and Analytics.

| Tab | Media |
|---|---|
| Dashboard | `os-hero` clip |
| Calendar | `os-calendar` clip |
| Orders | `os-orders` clip |
| Analytics | `os-analytics` still |

- Each tab has a progress fill and advances when its clip ends, or after 6 s for a still.
- Switching crossfades with a slight scale and blur. The v9 tilt, beam and horizon stay.

## Checks before handover

Screenshot every section at 1440, 1024 and 390 px, and confirm:
- Menus open and close, and work from the keyboard.
- No console errors, and no horizontal overflow at 390.
- Every image and video loads.
- `npx tsc --noEmit` and `npx eslint src/app/website` are clean.

## As built (2026-12-13)

- **Media re-filmed without "Other apps" and the Live switch:** os-hero (now also hovers the chart, switches 14/7/30 days and Today/This week, and ends on its first frame so it loops), os-calendar (drag-to-book on next week, because the seed's this-week slots are past), os-orders, and the stills os-dashboard, os-analytics, os-catalog, os-emails, os-customer, os-writeoff, os-calendar-panel and os-refund-spot. The v9 originals are kept in the scratchpad web15/cap/vid. Details' refund tile origin moved to 62% 62% to match the new still.
- **Hero tour:** `_components/HeroTour.tsx` + `_styles/hero-tour.css`. A recording advances when it ends; the analytics still holds 6 s. Progress is written as `--p` from the playhead. The route crossfades in the window bar.
- **Office:** built by agent B and retuned in review. Cards now overlap at depth with an ember ground light. The invented busy-hours heatmap was replaced by the dashboard's real "At a glance" figures, and "Open orders 4" became "Waiting on a manager: 2 refunds · 2 write-offs", which is what the 4 counts.
- **Nav and Footer:** agent A. The GitHub stand-in icon was replaced with a drawn mark in review.
- **Till, UseCases and GetApp:** agent C. The Ticket stub shows from 1024 px up. On phones the phone sits below the steps.
- **Rule bends, accepted:** the mega-panel morph animates width and height, and the UseCases active card and the Till step expansion animate layout. All three are off under reduced motion.
- **Checks:** tsc and eslint (src/app/website) clean. No console errors and no horizontal overflow at 1440, 1024 or 390. Scripts are in scratchpad web15/v15 (`secs.mjs`, `hero.mjs`, `os.mjs`, `det.mjs`), and the recorder is in web15/cap (`f15.mjs`, `d15.mjs`, `d15b.mjs`, `vsheet.mjs` for contact sheets).
