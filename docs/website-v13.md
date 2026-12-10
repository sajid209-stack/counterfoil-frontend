# Website v13 — The stub you keep

Owner (2026-12-10): more modern, more interactive UI elements and scrolling motion; inspiration
xtract.framer.ai, reflex-template.framer.ai, veylnacre.com ("in Counterfoil ticket vibe"), unitedcarriers.com;
connect HorizonX and Higgsfield MCP and make the motion work with them.

## 1. Research (rendered with wheel scrolling, 1440 × 900)
| Site | Mechanism | Taken |
|---|---|---|
| veylnacre | one cinematic object is the protagonist; scroll scrubs its story; tiny chrome | the **ticket** is ours: scroll tears it along the perforation — the guest's half leaves, the stub (the counterfoil) stays |
| unitedcarriers | pinned stage where a physical process plays as you scroll; statements lit grey→black | a pinned tear stage + one scroll-lit statement that explains the name |
| reflex | ROI calculator with sliders; workflow graph; an input you can use in the hero | **plan finder** with sliders over the real plan limits; **try it**: a till the visitor drives |
| xtract | animated mini UIs in cards, drag-to-explore | fragments the visitor operates, not only watches |

## 2. HorizonX and Higgsfield
- Both servers are added to the user config (`claude mcp add --scope user`): `horizonx` → https://horizonx.so/api/mcp,
  `higgsfield` → https://claude-mcp.higgsfield.ai/mcp. Both report **Needs authentication** (browser sign-in), which
  a non-interactive session cannot complete. Higgsfield's own page gives https://mcp.higgsfield.ai/mcp as its URL.
- What they are: **HorizonX** = a subscription library of UI kits, shaders, textures and mockups exported as code
  (tools: search_components, get_component, export_component, search_library, download_library_item, …).
  **Higgsfield** = generative image and video (35+ models, camera-move presets).
- Slots this build leaves for them (nothing in the page depends on them):
  1. **Tear stage backdrop** (`.cf-tear-stage`): a HorizonX shader or paper texture can replace the CSS grain-free
     black; a Higgsfield image-to-video of a paper ticket tearing (shot on black, 24 fps, camera locked) can be
     scrubbed as an image sequence in place of the code-built tear — the code tear stays as the reduced-motion and
     no-asset fallback.
  2. **Ticket material**: a HorizonX paper texture as the TicketCard surface on the website only.
  Product UI stays the app's own components — generated imagery never stands in for OS or Go.

## 3. Page (v12 grammar kept)
Hero · Built for · **Tear** (pinned, new) · Sell (lanes + payments) · **Try it** (new) · Gate · Day · Bangladesh ·
Pricing + **plan finder** (new) · FAQ · Close.

## 4. Ownership
- Opus: Tear section, scroll depth in the kit, Sell reshape, page, review, checks.
- Sonnet A: `_sections/Try.tsx` + `_styles/try.css`.
- Sonnet B: `_sections/PlanFinder.tsx` (+ `_styles/plan.css`), mounted inside `Pricing.tsx`.

## 5. As built
- **Tear** (`_sections/Tear.tsx`, `_styles/tear.css`): a 300vh section (240vh on phones) with a sticky 100svh stage.
  `useScrollProgress` (motion.tsx) writes `--p`; CSS derives `--enter` (0–.22), `--run` (.22–.42) and `--tear` (.42–.72).
  Two copies of the real `TicketCard` are clipped at `--cut`, the measured top of the stub, so the split falls on
  the dashed perforation at any width. An ember bead runs the perforation, the guest half hinges at the left notch
  and lifts away, and the stub rises to centre. "A counterfoil is the half of the ticket you keep." lights word by
  word, followed by "Counterfoil keeps it for you: every sale, scan and refund on one record." Under reduced motion
  nothing is pinned: both halves sit just apart and the sentence is fully lit. `TEAR_VIDEO` is the Higgsfield slot:
  a clip scrubbed by the same progress.
- **Try** (`_sections/Try.tsx`, `_styles/try.css`): an interactive dark island built from real buttons (not Frag's
  aria-hidden copy).
  - Sell: four tiers capped at 6 each, the method radiogroup, subtotal, VAT 15% and Charge.
  - Charge issues one ticket per tier unit, each with a real QR and the codes CF-2026-867839-01…
  - "Scan at the gate" answers Let in, then Already used with scan.json's reason.
- **Sell** now holds lanes and payments only (two cells). The auto-playing till and its CSS are gone because Try
  replaces it.
- **Plan finder** (`_sections/PlanFinder.tsx`, `_styles/plan.css`, mounted in Pricing): sliders for seats (1–25),
  locations (1–3) and messages (0–5,000).
  - It picks the smallest plan in PLANS that fits, using the LIMITS map, which quotes the plan lines.
  - The price rolls to its new value, and the result states which limit decided it.
  - Past Advanced it says to talk to us about Events.
- **Depth** (`DepthRoot` in motion.tsx, rule in quiet.css): on desktop with a fine pointer, each stage on screen
  gets `--d`, and its fragment drifts ±18px against the panel. It is off under reduced motion.
- Page order: Hero · Built for · Tear · Sell · Try · Gate · Day · Bangladesh · Pricing (+ finder) · FAQ · Close.
- Checks: f19663fb scratchpad `v13/checks.mjs`, 69 checks (v12's 47, adapted, plus tear, try, finder and depth).
  All pass. tsc, eslint, lint:tokens, i18n and build are clean.
- Still waiting on the owner: sign in to HorizonX and Higgsfield via /mcp. Until then no generated asset is in
  the page, and the slots above stay empty by design.
