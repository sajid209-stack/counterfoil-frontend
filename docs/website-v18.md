# Website v18 — every page

Owner ask (2026-12-14): "all button and pages UI/UX design for counterfoil website, every pages design".

## Research

- The nav and footer linked ~40 destinations. Before v18 only the home page existed in this repo;
  every Platform, Compare, Company, Legal and Blog link left for counterfoil.app, and the Solutions
  links pointed at a `#use-cases` section the home page no longer has (dead).
- counterfoil.app's real copy for each page was rendered and saved (scratchpad web18/src/*.txt). It is
  the source of truth for company facts (team, offices, legal entity, press items, open roles, legal
  text). Its feature copy is partly generic (Apple Pay, multi-currency, escape rooms): on our pages a
  feature claim must be true of the product in this repo, shown with a real capture.
- Captures added: os-memberships, os-promotions, os-tickets, os-devices, web-storefront,
  web-m-storefront (live app, dark; the public storefront is the venue's own light theme).

## Plan — routes (all under /website, mirroring counterfoil.app paths)

| Family | Routes |
|---|---|
| Platform | /platform, /platform/{sell,operate,grow}/{feature} (9 live features) |
| Solutions | /solutions, /solutions/{id} (8 venue kinds from USE_CASES) |
| Pricing | /pricing (plans + full comparison table) |
| Compare | /compare, /compare/{fareharbor,rocketrez,tripworks,bookeo,resova,xola} |
| Company | /about, /stories, /careers, /press, /contact, /blog |
| Legal | /legal/{privacy-policy,terms-of-service,cookie-policy,accessibility-statement,refund-policy} |
| Other | website not-found |

Upcoming features have no page (text only, as before). Help centre, status and data-security stay external.

## Design rules (inherited, unchanged)

Real UI only; no invented customers, figures, logos or quotes. v9 dark look. No mono caps labels, no
slogans, no glow blobs, no card-everything: hairlines, white space, one accent. All motion in code
(reveals, scroll tilt, pointer tilt), all of it off under reduced motion. Every inner page ends on the
Book a demo section, so "Book a demo" anywhere has somewhere to land.

## Kit (Opus-owned)

`_components/page.tsx`: SitePage, Crumbs, PageHero, FeatureRow, Points, Related, SiteLink, Prose, Band.
`_components/DemoButton.tsx`. `_styles/page.css`.

## Buttons

One system: `cf-btn` primary (light) / ghost (hairline), `md` 44px, `sm` 36px (44px on coarse
pointers), arrow nudges on hover, shine on hover, press scales to 0.98, 2px accent focus ring,
disabled at 45% with no motion. `<button>` and `<a>` look identical.

## As built (2026-12-14)

**Routes (41 checked):** platform index + 9 feature pages · solutions index + 9 venue kinds ·
pricing (plans, full limits table from the sales deck, FAQ) · compare index + 6 competitors ·
about · careers (department filter) · press (milestones + real logo downloads) · stories ·
blog · contact · 5 legal pages (verbatim from counterfoil.app) · the site's own 404 for any
unknown `/website/*` path (`[...rest]` catch-all calls `notFound()`).

**Nav/footer:** every Platform, Solutions, Compare, Company, Pricing and Legal link now stays
on `/website`. Data security, the help centre and system status still go to counterfoil.app
(nothing to mirror honestly). Hash links fall back to `/website#…` from inner pages; Book a
demo from an inner page lands on the home demo widget.

**Buttons:** one `.cf-btn` system — press scale 0.98 / 80ms, 2px accent focus ring, disabled
and `aria-disabled` states, `button.cf-btn` inherits font + pointer, `.cf-btn-sm` grows to
44px on coarse pointers. Audit: no unnamed controls; every tabbable class shows a focus ring.

**Claims deliberately dropped** (on counterfoil.app, not true of the product): Apple Pay,
multi-currency, an embeddable widget, PCI claims, SSO, Google Calendar sync, offline mode,
"offline-resilient", "one transparent rate". Stories and Blog are honest placeholders — no
invented customers or posts.

**Verified:** tsc + eslint clean on `src/app/website`; production build; sweep of 41 routes ×
390/1024/1440 (status, one h1, no x-overflow, no console errors, no broken images) — 0
failures on dev and on `next start`; home page chk unchanged.
