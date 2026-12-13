# Website v16 — the real app, and no dead space

Owner review (2026-12-13) of the v9-era sections, with the v15 nav and footer kept:

1. The Platform carousel cards have empty space beside the phones (Counter, Gate).
2. A sudden white receipt in a dark page is bad UI (Paper card, Details tile).
3. Counterfoil OS wastes space: plan and present it in a new way.
4. Counterfoil Go wastes space: plan and present it in a new way.
5. Under the hero: ONE screen, and it must be interactive, not an image or a video.
6. Overall: less boring, less "AI-made".

## Research that shaped this

- Linear, Vercel and Raycast put one large product surface under the hero and let it carry
  the page. Stripe and Linear make product sections dense: every card is filled edge to
  edge with UI, and nothing floats in an empty stage.
- The strongest "interactive hero" pattern is the product itself running in the frame (as in
  Framer's or Arc's sites), not a recording. Counterfoil can do that literally, because the
  marketing site and the app are the same Next.js app on the same origin.

## Decisions

### Hero: the real app, live
`_components/LiveApp.tsx`. A same-origin `<iframe src="/dashboard">` rendered at 1440×900 and
scaled into the 1200px frame. The page forces the dark theme inside the frame (adds the
`dark` class, never writes the shared `theme` key in localStorage), hides "Other apps" and
the page-state picker, and keeps every click inside the OS routes (anything else opens in a
new tab). It loads after the hero has painted, behind the dashboard still, and crossfades in.
No tabs. From lg only: on smaller screens the still is shown with an "Open the live demo" link.

### Platform carousel (Surfaces)
- Phone surfaces fill their stage: the surface's phone in front, with the neighbouring steps'
  real phone screens behind it, so there is no empty half-card.
- Paper: no white paper in a dark page. It shows the dark e-mail screen and the ticket on the
  phone instead (receipts are still named in the copy).
- Details: the white receipt tile becomes the phone ticket (go-ticket).

### Counterfoil OS: one control room, no tabs
The v15 floating cards (real `Frag` components with demo-data numbers only) are laid out as a
single dense 12-column composition: calendar with drag-to-book, sales chart with hover, the at-a-glance
row, orders and activity. Everything is visible at once, and every card is its own small
interaction. No empty stage, no tab bar.

### Counterfoil Go: the sale as a filmstrip
Four real phones across the full width: Sell (recording), Pay, Ticket, Check in. A progress
line runs under them, and the step lights as the line reaches it. Hover or tap a phone and it
comes forward. On phones it becomes a horizontal snap row.

### Higgsfield
The connector is read-only with 0 credits, so nothing can be generated. All motion is code.

## As built (2026-12-13)

- **Hero** (`_components/LiveApp.tsx`): a same-origin iframe of `/dashboard`, drawn at 1440×900 and
  scaled to the frame. Desktop with a fine pointer only, mounted after idle; phones keep the still.
  Inside the frame: dark mode is forced, "Other apps", the page-state picker and dev toasts are
  hidden, wheel events scroll the page, and links that leave the OS open in a new tab.
  Caption: "This is the real Counterfoil OS, running on demo data. Click around."
- **Surfaces**: Counter and Gate show three phones each, the centre one in focus. Paper is the
  e-mail settings screen bleeding off the bottom of its stage, with a ticket phone over it. The
  white receipt is gone.
- **Details**: the receipt tile became "Tickets on every phone" (go-ticket in a phone).
- **Office** (`_styles/os.css`): one 12-column grid. Four stat tiles; calendar with drag-to-book
  (7) beside the 30-day sales chart (5); then At a glance + Customer (5), Orders + Payment (4),
  Refund approval + Messages + Open slots (3). The three bottom columns end level. Every figure is
  one the v15 section already showed. The app timeline's DM Mono is overridden to Inter here.
  On phones the Places sold and Arrived tiles sit side by side.
- **Till** (`_styles/go.css`): four phones in a row — Sell, Book any length (drag on the
  schedule), Ticket, Admit — with a progress line that steps through them (paused on hover or
  focus, still under reduced motion). On phones it is a snap row.
- **Higgsfield**: not used. The connector is read-only with 0 credits; all motion is in code.

Checked on a production build: no sideways overflow at 390, 1024 and 1440; no console errors;
all nine anchors present; a click inside the live hero opens the real Calendar.
