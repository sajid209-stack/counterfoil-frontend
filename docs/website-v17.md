# Website v17 — OS on the phone, a demo you book like a slot, Go to download

Owner brief (2026-12-13): show Counterfoil OS mobile screens in some sections; add a
book-a-demo call to action that is "cool, interesting and standard"; add a section to
download the Go app.

## Research

- **What exists.** OS has a full phone shell (docs/mobile.md): agenda calendar, orders with
  what is still owed, refund requests with Refund / Decline on a sheet, customer records with
  Call / SMS / Email, analytics. None of it was on the site: every `os-*` capture was desktop.
- **Captures.** Seven new 393×852 @3x dark captures, filmed on the live app with "Other apps"
  and the page-state picker hidden: `os-m-calendar`, `-orders`, `-refunds`, `-refund` (sheet
  open), `-customer`, `-analytics`, `-catalog`. The dashboard was left out: early in the day it
  reads "Sales today ৳0.00 · Nothing sold yet today".
- **Store listings.** Go has a real Google Play listing (`STORE.googlePlay`). There is no App
  Store listing, so the site must not show an App Store badge. Go is also an installable web app
  (manifest, standalone), so iPhone and iPad use it from Safari.
- **Demo.** There is no form backend; the request opens the counterfoil.app contact page with
  the details filled in (`STORE.demoUrl`). The nav and footer "Book a demo" buttons already
  scroll to `#demo` when it exists.
- **Patterns.** Demo CTAs on Linear, Cal.com, Stripe and Vercel either embed a scheduler or ask
  for one field. Counterfoil sells time slots, so the demo is booked the way a guest books a
  slot: pick a day, pick a time, get a ticket stub. That is the product's own idea, not a trope.

## Plan (page order)

Hero · BuiltFor · Statement · Surfaces · Story · Till · **GetGo** · Office · **Pocket** ·
Details · Bangladesh · Pricing · **Demo** · Faq · Close

1. **Hero on phones** shows the OS phone (`os-m-orders`) instead of a squeezed desktop still.
2. **Surfaces "Office" card** gets an OS phone over the desktop frame, as Paper does.
3. **Pocket** (`#pocket`, new): "The office, on your phone." Five OS phones in a row that fan
   out from a stack as the section scrolls in; each has a short caption. A snap row on phones.
4. **GetGo** (`#get-go`, new): Google Play badge (real), a QR code to the Play listing on
   desktop, and "iPhone and iPad: open Go in Safari, then Add to Home Screen". Two Go phones.
5. **Demo** (`#demo`, new): day chips (the next five weekdays from today) → 30-minute times →
   e-mail or phone → "Book this time". The confirmation is a perforated ticket stub for the demo.
   It opens the contact page in a new tab with topic, slot and contact filled in.

Rules carried over: real UI only, no invented figures or availability, Inter only (no mono),
no glow blobs or slogan copy, reduced motion respected, no page overflow at 390/1024/1440.

## As built (2026-12-13)

- **Hero**: below `md` the desktop browser is replaced by a phone showing OS Orders (`os-m-orders`).
- **Surfaces**: the Office card has an OS phone (`os-m-calendar`) floating over the desktop shot.
- **Pocket** (`#pocket`, after Office): five real OS phone screens (calendar, orders, the refund request, a customer record, analytics) fan out on scroll. Below 1024px it is a snap row; with reduced motion it is a static row.
- **GetGo** (`#get-go`, after Till): the Google Play badge, a QR for the Play listing (1024px and up), and three rows (Android, iPhone and iPad via Safari's Add to Home Screen, any browser). Two Go phones rise from the panel bottom. There is no App Store badge because there is no iOS listing.
- **Demo** (`#demo`, before FAQ): a picker for the next five Sun–Thu days in Dhaka time with slots from 10:00 to 4:30 PM and a contact field. Submitting opens `counterfoil.app/contact?topic=demo&slot=…&contact=…` in a new tab and prints a ticket stub (notches at the perforation). The nav and footer "Book a demo" buttons scroll here.
- All motion is CSS or scroll-variable driven; none of it uses generated video.
- Verified: tsc and eslint clean, production build passes, and on that build all ids are present, nothing overflows and there are 0 console errors at 390, 1024 and 1440.
