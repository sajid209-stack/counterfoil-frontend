# Counterfoil Rails: design spec (v2, 2026-12-23)

Rails is the panel a marketplace's staff use (Turfly, selling Counterfoil venues). v1
shipped on 2026-12-23 with the OS shell and kit cards on every block. v2 makes it
modern-minimal and smooth: fewer boxes, open sections, quiet status, forms behind
actions, motion on the house curve. Desktop and phone are designed together.

The OS rules still hold (docs/design-system.md, docs/mobile.md): tokens only, Inter,
400/500/600, no uppercase labels, one primary action per screen, `npm run lint:tokens`
clean. This file adds what is particular to Rails.

## 1. Principles

1. **Dashboard blocks are OS dashboard cards.** On the overview every block is a
   `Card`: the title and its one aside (a count, a scope) inside the card, then the
   body, then an optional quiet footer link ("View all sales"), exactly as the OS
   dashboard draws its Activity and Recent orders cards. List pages keep `Section`
   (title on the page) over a `Panel` or table. Each headline figure is its own card
   (`Figures`), separated by a gap, with no divider lines (owner, 2026-12-23).
2. **One card style.** Every box is the OS card (`.card-surface`, the same surface
   DataTable uses: a soft lift in light, a 1px line in dark) through `Card`,
   `Panel` or `Figures`. Never a card inside a card. Lists inside a card keep
   hairlines between rows; separate figures are separate cards.
3. **One grid.** The figure band and the body share columns and gap (`lg:grid-cols-3`,
   `gap-wide`): on the overview the third figure card and the right column start and
   end on the same edges.
4. **Status is a dot and a word** (`StatusDot`), in its tone. No filled pills in lists.
   The normal state (Paid, Listed, Active, Delivered) may stay quiet; the exception
   carries the colour.
5. **State first, editing second.** A page shows what is true. Changing it is a
   deliberate step behind a button that opens a `Modal` (desktop) or `Sheet` (phone):
   "Set a rate", "Change default", "Add field", "New credential", "Invite".
6. **Money reads like money.** `money()` drops ".00" on whole taka (৳62,100) and shows
   paisa only when there are some. Never DM Mono on money, counts, dates or times.
7. **Mono is for identifiers only**: API ids, keys, paths, scopes, event names, code.
   Order numbers (TX-…) are Inter medium; they are names people read aloud.
8. **Calm attention.** "Needs attention" is ONE card (owner, 2026-12-23): the count in
   its header, then each item as a row with a round icon in its tone's wash, the
   title, a line or two of why and the action (`AttentionRow` in an `AttentionList`).
   No boxes and no lines between items; the severity is also said in words for a
   screen reader. No saturated blocks; dark
   mode stays calm.
9. **No AI tropes.** No uppercase micro-labels, no coloured dots before headings, no
   01/02 numbering on things that are not steps, no slogan copy, no chip clouds, no em
   or en dashes in text (comma, colon, full stop, or " · ").

## 2. Shell (src/app/rails/_components/RailsShell.tsx)

- **Desktop**: 240px rail on chrome (Logo · Rails, the marketplace as a plain line,
  places, Settings, Back to Counterfoil at the foot). Glass bar: page title left
  (PageShell portals it); environment ("Production", a dot and the word) and the
  account avatar right. The account opens a small dialog: marketplace, Appearance
  (light/dark), Marketplace settings, Back to Counterfoil.
- **Phone**: slim sticky bar (mark · Rails, environment, avatar opening the menu). The
  page's large title is in the page. A floating capsule dock at the foot, drawn as the
  OS dock: Overview, Sales, Venues, Settlement, More. The current tab is a solid ember
  circle; More is lit when the page lives outside the dock (Developers, Settings,
  Customers is under Sales so Sales lights). More opens the full rail as a sheet with
  Appearance and Back to Counterfoil.
- Pages reserve the dock's height (`.rails-dock-clear`, applied by the shell).
- Content fills the frame with one equal gutter on every side: 16px on a phone, 20px from sm, 32px from lg (`.rails-canvas` overrides `--spacing-gutter`). No centred max-width: on a wide screen it left ~180px either side against a 20px top.

## 3. Kit (src/app/rails/_components/kit.tsx)

| Piece | Use |
|---|---|
| `Section` | A titled region: title (text-md 600), optional description, one `aside` (count, scope, `SectionLink`). |
| `Card` | A dashboard block in the OS dashboard's anatomy: `title`, one `aside`, body, optional `footer` link. `padded` for prose or a chart; rows run edge to edge. |
| `SectionLink` | "View all sales" with a chevron that nudges on hover. |
| `Panel` | The container: `.card-surface` (the OS card). Add `p-card` when it holds prose or a chart rather than rows. |
| `Figures` | One card per figure, no divider lines. 2 across on phone (an odd last card spans the row), up to 4 from lg; gap 12 / 32 from lg to match the body grid. Value 2xl/3xl 600. Tone colours the note, never the value. |
| `StatusDot` | Dot + word in tone. |
| `Rows`, `Row`, `EmptyRow` | Hairline rows in a Panel. `Row` with href/onClick is a full-width target with hover wash and chevron. |
| `Initials`, `IconTile` | 36px tiles: a venue or person; a kind of thing in a tone's wash. |
| `AttentionList`, `AttentionRow` | The rows of a Needs attention `Card`: round toned icon, title, why, action; the whole row links to the fix with a hover wash. |
| `Meter` | Segmented bar that grows in (320ms). |
| `KeyValues` | Label/value pairs, hairline-divided. |

Tables: keep the OS `DataTable` (it becomes cards on phones), inside a `Panel` or on
its own; fewer columns, merged where two facts belong together (Order + placed time).

## 4. Motion

- Page enter: 200ms fade + 4px rise on `ease-counterfoil` (`.rails-enter`, keyed on the
  path by the shell). Do not add more entrance animation inside pages.
- Bars grow in from their start edge in 320ms (`.rails-grow`, used by `Meter`).
- Hover: rows wash to `bg-subtle` in 120ms; chevrons nudge 2px.
- Sheets and modals use the kit's own motion.
- Reduced motion collapses all of it (globals.css).

## 5. Pages

- **Overview**: three figure cards (Sales, Commission earned, Credit left; Owed to
  venues lives in Follow the money) on the same three columns as the body. Two
  columns from lg, every block a `Card`: left = Follow the money (one sentence,
  `Meter`, three labelled amounts, the latest paid order as one line), Sales chart,
  Latest orders (5 `Row`s, footer "View all sales"); right = Needs attention (one
  card of `AttentionRow`s), Orders right now (rows: status dot, label, count, linking to the filtered
  Sales list).
- **Sales**: one filter row (search, status, period; period as a Select on phone), a
  quiet summary line instead of boxes, the table at about six columns (Order + placed,
  Venue + slot, Buyer, Status, Amount with paid under it, Commission). Phone: rows
  grouped by day. **OrderSheet**: number + status head, the money as a receipt (total,
  paid, commission kept, owed to venue), a simple timeline, buyer, actions at the foot.
- **Customers**: a list (name, phone, orders, spend, last order).
- **Venues**: rows with initials, owner, status, listings, commission, owed; a row
  opens a details Sheet.
- **Commission**: "Which rate applies" explainer as open text with the four levels as a
  short ordered list (these ARE steps), Rates in force table, History list. "Set a
  rate" / "Change default" open a Modal.
- **Venue pages**: fields list + sticky live preview; "Add field" opens a Modal.
- **Settlement**: Figures; owed-per-venue table (fewer columns, a row action menu);
  payouts list; payout destinations.
- **Settings**: Stripe-style setting rows (label + current value + Change), team list,
  invite behind a button.
- **Developers**: credentials and endpoints as calm rows (mono only on ids/keys/URLs),
  deliveries and calls tables, the guide restyled to the same type and spacing.

## 6. Checks

`npx tsc --noEmit`, `npx eslint src/app/rails`, `npm run lint:tokens` (0 errors);
screenshots of every page at 1440 and 390, light and dark: no sideways overflow inside
`#rails-main`, no console errors, nothing clipped.
