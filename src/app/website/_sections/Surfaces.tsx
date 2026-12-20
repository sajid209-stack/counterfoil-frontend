"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { Container, delay } from "../_components/ui";
import { Browser, Clip, Phone, Still } from "../_components/media";
import "../_styles/platform.css";

/* "One calendar, six surfaces". A tab row, one calm stage, one caption.
   Choosing a surface crossfades the stage and its caption in place: no pinned
   scroll, no coverflow, no blur, no tilt. The page scrolls like the rest of the
   site. The stage keeps one height so nothing below it jumps. */
type Kind = "os" | "phone" | "paper";
type Card = {
  kicker: string;
  title: string;
  body: string;
  still: string;
  alt: string;
  fit: string;
  kind: Kind;
  href: string;
  /** Real phone screens shown beside a phone card's own phone (left, right). */
  sides?: [string, string];
  /** A recording of the real product that fits this card's caption. */
  clip?: string;
  /** The same surface on a phone (an OS mobile capture), laid over the desktop frame. */
  phone?: { still: string; alt: string };
};
const CARDS: Card[] = [
  { kicker: "Office", title: "Counterfoil OS", body: "Catalog, calendar, orders, money and reports for every venue.", still: "os-dashboard", alt: "The Counterfoil OS dashboard with today's sales, places sold and arrivals", fit: "object-left-top", kind: "os", href: "/dashboard", clip: "os-hero", phone: { still: "os-m-calendar", alt: "Counterfoil OS on a phone: the week as an agenda of bookings" } },
  { kicker: "Counter", title: "Counterfoil Go", body: "Sell, scan and check guests in from any phone or tablet.", still: "go-sell", alt: "The Counterfoil Go till on a phone, showing bookable items", fit: "object-top", kind: "phone", href: "/sell", clip: "go-sell", sides: ["go-sell", "go-ticket"] },
  { kicker: "Online", title: "Storefront", body: "Your own page in your venue's name, selling from the same live availability.", still: "web-storefront", alt: "A venue's public storefront for Lalbagh Fort with Book tickets, opening hours and a From ৳300 price", fit: "object-left-top", kind: "os", href: "/catalog", phone: { still: "web-m-storefront", alt: "The same storefront on a phone: venue name and basket, a headline and Book tickets and Plan your visit buttons" } },
  { kicker: "Planning", title: "Calendar", body: "Drag across any span and book exactly what fits it.", still: "os-calendar-panel", alt: "The Counterfoil calendar with the new booking panel open", fit: "object-right-top", kind: "os", href: "/calendar", clip: "os-calendar" },
  { kicker: "Gate", title: "Check-in", body: "Arrivals by session, groups and partial check-ins handled.", still: "go-checkin", alt: "Counterfoil Go arrivals list for checking guests in", fit: "object-top", kind: "phone", href: "/checkin", sides: ["go-checkin", "go-ticket"] },
  { kicker: "Paper", title: "Receipts and e‑mails", body: "Your logo, VAT and BIN on every receipt, ticket and e-mail.", still: "os-emails", alt: "The Counterfoil e-mail template for a booking confirmation, branded with the venue's logo", fit: "object-left-top", kind: "paper", href: "/orders" },
];
const N = CARDS.length;

function Media({ c, active }: { c: Card; active: boolean }) {
  const still = <Still name={c.still} alt={c.alt} className={c.fit} />;
  const picture = c.clip ? <Clip name={c.clip} label={c.alt} playing={active} className={c.fit} /> : still;

  if (c.kind === "paper") {
    return (
      <div className="cf-pf-media">
        <Browser className="cf-pf-browser cf-pf-browser-wide">{still}</Browser>
        <Phone className="cf-pf-overlay">
          <Still name="go-ticket" alt="A Counterfoil ticket on a phone, with the venue logo and a QR code" />
        </Phone>
      </div>
    );
  }
  if (c.kind === "phone") {
    const [left, right] = c.sides ?? ["go-sell", "go-ticket"];
    return (
      <div className="cf-pf-media">
        <Phone className="cf-pf-phone cf-pf-side cf-pf-side-l">
          <Still name={left} alt="A neighbouring Counterfoil Go screen" />
        </Phone>
        <Phone className="cf-pf-phone cf-pf-side cf-pf-side-r">
          <Still name={right} alt="A neighbouring Counterfoil Go screen, the ticket" />
        </Phone>
        <Phone className="cf-pf-phone cf-pf-main">{picture}</Phone>
      </div>
    );
  }
  return (
    <div className="cf-pf-media">
      <Browser className={c.phone ? "cf-pf-browser cf-pf-browser-with" : "cf-pf-browser"}>{picture}</Browser>
      {c.phone && (
        <Phone className="cf-pf-overlay">
          <Still name={c.phone.still} alt={c.phone.alt} />
        </Phone>
      )}
    </div>
  );
}

export function Surfaces() {
  const [idx, setIdx] = useState(0);
  const rail = useRef<HTMLDivElement>(null);

  const select = (i: number) => {
    setIdx(i);
    const r = rail.current;
    const b = r?.querySelectorAll<HTMLElement>('[role="tab"]')[i];
    if (r && b) r.scrollTo({ left: b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
  };

  const onKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    const tabs = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const cur = tabs.indexOf(document.activeElement as HTMLButtonElement);
    let next = -1;
    if (e.key === "ArrowRight") next = (Math.max(cur, 0) + 1) % N;
    else if (e.key === "ArrowLeft") next = (Math.max(cur, 0) + N - 1) % N;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = N - 1;
    if (next < 0) return;
    e.preventDefault();
    tabs[next]?.focus();
    select(next);
  };

  return (
    <section id="product" aria-label="The platform" className="cf-pf">
      <Container className="cf-pf-head">
        <div>
          <p data-reveal className="cf-eyebrow cf-pf-eyebrow">
            The platform
          </p>
          <h2 data-reveal style={delay(70)} className="cf-h2 cf-pf-h2">
            One system for the office, the till and the web.
          </h2>
        </div>
        <p data-reveal style={delay(140)} className="cf-lead cf-pf-lead">
          Set prices and capacity once. The counter, your storefront and every marketplace sell from the same calendar, so nothing is ever sold twice.
        </p>
      </Container>

      <Container className="cf-pf-railwrap">
        <div ref={rail} role="tablist" aria-label="Surfaces" className="cf-pf-rail" style={{ ["--i" as string]: idx }} onKeyDown={onKeys}>
          <div className="cf-pf-track">
            <span aria-hidden className="cf-pf-pill" />
            {CARDS.map((c, i) => (
            <button key={c.kicker} type="button" role="tab" id={`cf-pf-tab-${i}`} aria-selected={idx === i} aria-controls={`cf-pf-panel-${i}`} tabIndex={idx === i ? 0 : -1} className="cf-pf-tab" onClick={() => select(i)}>
              {c.kicker}
            </button>
            ))}
          </div>
        </div>
      </Container>

      <Container>
        <div className="cf-pf-deck">
          {CARDS.map((c, i) => {
            const active = idx === i;
            return (
              <article key={c.title} id={`cf-pf-panel-${i}`} role="tabpanel" aria-labelledby={`cf-pf-tab-${i}`} className="cf-pf-card" data-active={active || undefined} inert={!active}>
                <div className="cf-pf-face">
                  <Media c={c} active={active} />
                </div>
                <div className="cf-pf-text">
                  <h3 className="cf-h3 cf-pf-title">{c.title}</h3>
                  <p className="cf-body cf-pf-copy">{c.body}</p>
                  <Link href={c.href} className="cf-pf-link">
                    Try it in the live demo <span aria-hidden>→</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
