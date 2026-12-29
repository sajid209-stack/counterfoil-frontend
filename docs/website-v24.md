# Website v24: the phone, reorganised

Asked for: the way round at the foot of the screen, a menu that opens and closes like Counterfoil OS's phone menu, and every page organised to one phone standard. Desktop (1024px and up) is unchanged.

## The dock (`_components/Dock.tsx`, `_styles/dock.css`, below 1024px)
- Mounted once in `[market]/layout.tsx`, so it stays while pages change and the ember mark glides to the new tab.
- Home, Platform, Solutions, Pricing, Menu. A page that belongs to no tab lights Menu.
- First screen: icons with names, because a visitor does not know the icons. On the way down it draws in to five circles (46px, 8px apart, 6px to the edge); on the way up it opens out again. Five equal slots at every width.
- The bar holds places to go, never an action. "Start free" shared it at first and left 41px slots for 46px circles on a 360px phone. It is in the top row and in the menu.
- Menu open: the capsule parts into the sheet's foot, "Start free" and a round close. The button that opens is the button that closes.
- Pressing the tab you are on goes to its top. It leaves while a text field has focus.
- The top bar is the logo, Sign in and Start free, and scrolls away with the page.

## The menu
- OS anatomy: drag handle, light tile with the name, a Country row that opens in place (the OS's Venue row), rows with a separate chevron, one open at a time.
- Platform opens to icon tiles (only what is live or in beta), Solutions to a strip of venue photos, the rest to names.
- In 460ms `cubic-bezier(0.32, 0.72, 0, 1)`, out 300ms. Rows follow 26ms apart.
- Closes by: the same button, the backdrop, Escape, the phone's Back where the browser has `CloseWatcher`, a drag past 28% of its height, or a flick over 0.45px/ms. A drag may start in the list when the list is at its top.
- The page lock and the crowd's rest wait until the sheet has arrived; both cost a frame. Nothing is rendered before the first press.

The last group is the app: Counterfoil Go, its App Store and Google Play badges (44px high, 40px below 340px), then Book a demo
and Sign in as two equal buttons.

## The first screen

Words, the product screens, then Start free and See the live demo under them. Start free is also in the top row, so there is
always one in view. No small print under the buttons.

## Three shapes for every page (`_styles/phone.css`, below 768px)
- **Group**: a card of rows with hairlines. Every list, fact sheet, set of questions, role, step and comparison.
- **Row**: cards you swipe, with dots (`Dots.tsx`). Office parts, Rails stops, the small things, plans, screens of a venue.
- **Step**: words on top, the screen coming up from the card's foot. Product pages.
- Section bar (`Here.tsx`): the page's own h2s under the clock, once the title has gone. Three or more headings, and no contents list of its own.
- Footer: one line per column until opened, with room under it for the dock.

Home went from 16,726 to about 12,200px at 390 wide; Payments 7,812 to 6,077; Solutions 3,391 to 2,117.

## Icons
One set (lucide, the one Counterfoil OS uses), one meaning each, on every menu.
- **Dock**: Home house, Platform layers (parts on one base; four squares read as "apps"), Solutions storefront (a kind of business; a pin reads as "location"), Pricing tag, Menu three lines (three dots mean "more options"). The three lines turn into the close cross.
- The tab you are on is filled in, drawn on the outline's own shape.
- **Same as the OS**: Memberships badge, Analytics columns, Sequences workflow, Rails waypoints, Pricing tag, Calendar.
- **Changed because it was used twice or said something else**: online sales (globe is Country), register, check-in (a QR code), access control (a person and a lock, it is roles), discounts (a coupon), integrations (plug), play zones (gamepad, was sparkles), courts (ball, was a trophy).
- Resources and Company rows have icons; Compare rows do not, because they are other companies' names.
