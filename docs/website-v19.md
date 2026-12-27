# Website version 2, "Full house" (v19)

`/website/v2`. Version 1 stays at `/website`. Same product, prices and facts; its own composition.

## The idea
Every point of light is a guest. One crowd of particles takes its seats in an arena with the product on its stage, then
regroups down the page: rows of an open day, a rush through the logo, a gate round the till, the tracks a booking rides, a theatre that lights one row
per person selling,
a queue beside the questions, a clock behind the demo form and, at the end, a full house round your own counter. Grey seats
are empty, ember ones are taken, white is the crowd wave. If a new shape cannot be explained as guests in a venue, leave it
out: that is what keeps it from being a stock particle effect. Tried and dropped: strands, drawn tickets, line engraving,
metal foil.

## How
- `v2/_parts/Crowd.tsx`: WebGL2 points, no dependency. 46,000 on desktop, 20,000 on phones. Each point works out its own
  place in the vertex shader from the form, the time and the scroll, so nothing is simulated or uploaded per frame. A pose is
  a form plus centre, size, tilt, fill and light, tied to a section in `STOPS`.
- Points leave for the next shape at different moments and on a curve. The pointer parts the crowd. `cf-guest` sends a ripple
  up the seats. Light falls off across the whole
  screen towards the copy (`shade`) and dips between some shapes (`dip`). Never darken a box round text: it reads as a card. A slow machine draws fewer points.
- **Smoothness:** `useGlide` eases every scroll-tied scene to its target; `SmoothScroll glide` eases the wheel. No animated
  blur and no `backdrop-filter` in the page body.
- `GetGo.tsx`: the App Store and Google Play badges in the till section, both the stores' own artwork, 44px high. Google Play
  opens the real listing. There is no App Store listing (checked 2026-12-24), so that badge opens a note that leads to `/pos`;
  set `APP_STORE` in the file when Go is listed and it becomes a plain link.
- `Trust.tsx`: two moving rows. Names wait dim on the right, cross the gate (`--gate`, 40%) and light up; the light is a mask
  that stays put while the row moves. Scrolling hurries them; they can be dragged, paused, or walked with Tab, and stop under the
  mouse. Top row: real customers only, with their agreement. Bottom row: made-up venues, labelled "Example venues". Keep them apart.
- `Venues.tsx`: eight kinds of venue as photos, one open at a time, each with a product and price from the demo till. Panels
  are painted with the page: no `will-change`, 3D transform or `clip-path`. As clipped layers they smeared the page while
  scrolling on machines with a graphics card, which a test browser does not show. The photos are Creative Commons (`public/demo/pages/CREDITS.md`), so the
  credit on each one has to stay.
- `Office.tsx`: Counterfoil OS in short, as five parts of the real dashboard (today, waiting for you, sales, orders,
  activity) in the app's own tokens, buttons and block colours. One reducer holds the day, so a booking or an answer shows in
  every part it touches, and each part's edge lights once as the news arrives (`told`). `DAY` plays a few events while the
  section is in view, waits while the mouse is on it, then stops. Keep it to one screen and keep the sums true: orders,
  prices, guests and sales all come from the same demo day. Do not bring the full week calendar back.
- `GoRail.tsx`: one real sale on the tablet till, played by the scroll: `SCREENS` holds when each capture shows, where the
  view leans in and where the finger taps. Then a phone scans at the gate. Captures are `till-1` to `till-7` and `till-gate`;
  retake them together, as one sale, or the amounts stop matching. Below 768px it is a row of phones to swipe.
  The title and lead fill columns 1 to 5, the title on two lines; a longer title needs a smaller size to stay there.
  Keep the tablet near half the screen: any larger and
  it hides the crowd's gate behind it. The detail steps lean in to
  stay readable at that size.
- `Rails.tsx`: Counterfoil Rails for venues. The section holds still while one booking rides four stations: list, sell, admit,
  get paid. `data-travel` drives both the stations and the crowd's `rails` form: tracks that part between stations and meet at
  each, lit as far as the booking has come. The marketplace's own site is the only light panel, because it is not ours. Below
  1024px the line runs down the side. After it, a block for marketplaces with a real capture of `/rails`
  (`rails-overview.jpg`, the demo marketplace's name replaced by "Your marketplace"). Do not name a partner, and do not
  mention what is switched off or Counterfoil's own fee. The menu's Rails section is `RAILS` in `siteMap.ts`.
- `Index.tsx`: six details as a deck of screens. The section holds still; the front screen is whole when it arrives, the
  camera moves in on the detail the text names, then it tips away. Titles turn on a reel beside it and can be clicked. Zoom
  points land on a panel's edge, never through a menu. Below 1024px, and with reduced motion, the same six are cards.
  The storefront captures (`web-storefront-dark`, `web-m-storefront-dark`) are the live `/s/lalbagh-fort` page in the
  product's own dark style, taken from the dev server with `?ps={"background":"#181715","primary":"#d43e00"}` at an open
  hour. Keep that accent: the brighter ember puts black letters on the button.
- `Close.tsx`: name a venue and see its counter; the name goes to `/sign-up?business=`. Photos carry their credit.
- `Foot.tsx`: links without lines or pills; pointing at one dims the rest. Under them the crowd spells the name on a grid of
  seats: grey is empty, ember is taken, filling left to right as the page runs out. `nameSeats` samples the real typeface and
  puts letters first, so a machine that draws fewer points still gets the whole name. Without WebGL it is plain text.
- `brand/`: the brand guidelines, at `/website/v2/brand` and under Company in the menu. Ten sections in the owner's order, with
  the contents in columns 1 to 3 and the guide in 4 to 12. In the hero the crowd takes its seats as the mark (`mark` form, `BRAND`
  stops), in white, because the logo is only ever black or white. Behind the guide it stays low and dim.
  `_lib/art.mjs` holds the artwork and `_lib/colours.mjs` the colours. The page draws from them and `npm run brand:kit` makes
  every file in `public/brand` from them (SVG, PNG, CSS, JSON, the PDF and the zip), so change those two and run it again;
  never edit `public/brand` by hand. It stops if a colour stops matching `globals.css`. The word in the logo is traced from
  `logo-counterfoil.png`, the one the products use; `public/logo.svg` has heavier letters, so do not use it.
  Clear space (a third of the mark) and the smallest sizes (20 px and 16 px, 6 mm and 5 mm) are our proposal: owner to confirm.

## Rules
- **One grid.** 12 columns, 24px apart, centred, the same margin left and right: 20px on phones, 32px on tablets, then 32px
  growing to 88px, and never wider than 1560px. The tokens are `--grid-*` at the top of `v2.css`. `Container` puts a section
  on it; sections with words and a screen use columns 1 to 5 and 6 to 12. Never set a section's own max width or side
  padding, and never use `100vw` to break out (it counts the scrollbar and pushes things off centre). Only light, and a
  screen on its way in or out, may cross the margins. `column()` in `Crowd.tsx` does the same sums, so change both together.
- `main`, the footer and the crowd stay at `opacity: 0.999`. At 1, some graphics cards smear old text over the page while
  it scrolls. Test browsers do not show it.
- Screens are solid. The hero window lets 12% through and nothing else is see-through.
- Never a black logo on the primary. Only large white type sits on ember (3.5:1).
- No label above headings, gradient text, decorative numbers, loader or marquee.
- Reduced motion: still frames, pinned scenes become ordinary sections, everything is visible.
