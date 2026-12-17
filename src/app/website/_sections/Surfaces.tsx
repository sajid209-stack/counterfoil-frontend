"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { Container, delay } from "../_components/ui";
import { Browser, Clip, Phone, Still } from "../_components/media";
import { PointerTilt, Spotlight, scrollToTarget, useReducedMotion } from "../_components/motion";
import "../_styles/platform.css";

/* "One calendar, six surfaces". Desktop: a pinned coverflow whose six cards all
   derive their place from one scroll variable (--p, written on the section).
   Phone: a snap carousel under a chip row. Reduced motion: a plain grid.
   React state changes only when the ACTIVE card changes, never per frame. */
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
  /** Real phone screens shown behind a phone card's own phone (left, right). */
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
const pad = (n: number) => String(n).padStart(2, "0");

type Mode = "stage" | "flow" | "grid";

function subscribeDesktop(cb: () => void) {
  const mq = window.matchMedia("(min-width: 768px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const isDesktop = () => window.matchMedia("(min-width: 768px)").matches;

function Media({ c, active, mode }: { c: Card; active: boolean; mode: Mode }) {
  const still = <Still name={c.still} alt={c.alt} className={c.fit} />;
  const moving = mode !== "grid" && c.clip;
  const picture = moving ? <Clip name={c.clip!} label={c.alt} playing={active} className={c.fit} /> : still;

  if (c.kind === "paper") {
    return (
      <div className="cf-pf-media cf-pf-media-mail">
        <div className="cf-pf-mail">
          <Browser>{still}</Browser>
        </div>
        <Phone className="cf-pf-mail-phone">
          <Still name="go-ticket" alt="A Counterfoil ticket on a phone, with the venue logo and a QR code" />
        </Phone>
      </div>
    );
  }
  if (c.kind === "phone") {
    const [left, right] = c.sides ?? ["go-sell", "go-ticket"];
    return (
      <div className="cf-pf-media cf-pf-media-phone">
        <div className="cf-pf-trio">
          <Phone className="cf-pf-phone cf-pf-side cf-pf-side-l">
            <Still name={left} alt="A neighbouring Counterfoil Go screen" />
          </Phone>
          <Phone className="cf-pf-phone cf-pf-side cf-pf-side-r">
            <Still name={right} alt="A neighbouring Counterfoil Go screen, the ticket" />
          </Phone>
          <PointerTilt max={3} className="cf-pf-tilt cf-pf-main">
            <Phone className="cf-pf-phone">{picture}</Phone>
          </PointerTilt>
        </div>
      </div>
    );
  }
  return (
    <div className="cf-pf-media">
      <PointerTilt max={3} className="cf-pf-tilt">
        <Browser>{picture}</Browser>
      </PointerTilt>
      {c.phone && (
        <Phone className="cf-pf-os-phone">
          <Still name={c.phone.still} alt={c.phone.alt} />
        </Phone>
      )}
    </div>
  );
}

export function Surfaces() {
  const reduce = useReducedMotion();
  const desktop = useSyncExternalStore(subscribeDesktop, isDesktop, () => true);
  const mode: Mode = reduce ? "grid" : desktop ? "stage" : "flow";

  const [idx, setIdx] = useState(0);
  const last = useRef(0);
  const sec = useRef<HTMLElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);

  const setActive = useCallback((i: number) => {
    if (i !== last.current) {
      last.current = i;
      setIdx(i);
    }
  }, []);

  // Stage: scroll progress through the pinned section → --p, and the active index.
  useEffect(() => {
    const s = sec.current;
    if (!s || mode !== "stage") return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const r = s.getBoundingClientRect();
      const span = Math.max(1, r.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / span));
      // Rest, then move: each card holds still for most of its segment and the
      // deck slides to the next one in the middle third (smoothstep), so two
      // cards never sit half-way over each other while the reader scrolls.
      const x = p * (N - 1);
      const i = Math.min(N - 2, Math.floor(x));
      const a = Math.min(1, Math.max(0, (x - i - 0.32) / 0.36));
      const pos = i + a * a * (3 - 2 * a);
      s.style.setProperty("--p", (pos / (N - 1)).toFixed(4));
      setActive(Math.round(pos));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      if (frame) cancelAnimationFrame(frame);
      s.style.removeProperty("--p");
    };
  }, [mode, setActive]);

  // Phone: the carousel's scroll position drives the active chip.
  useEffect(() => {
    const d = deck.current;
    if (!d || mode !== "flow") return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const kids = Array.from(d.children) as HTMLElement[];
      if (d.scrollLeft >= d.scrollWidth - d.clientWidth - 2) return setActive(N - 1);
      let best = 0;
      let bestDist = Infinity;
      kids.forEach((k, i) => {
        const dist = Math.abs(k.offsetLeft - 20 - d.scrollLeft);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      setActive(best);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    d.addEventListener("scroll", queue, { passive: true });
    return () => {
      d.removeEventListener("scroll", queue);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [mode, setActive]);

  // Phone: keep the active chip in view in its own row (never moves the page).
  useEffect(() => {
    const r = rail.current;
    if (!r || mode !== "flow") return;
    const b = r.children[idx + 1] as HTMLElement | undefined;
    if (b) r.scrollTo({ left: b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
  }, [idx, mode]);

  const go = (i: number) => {
    if (mode === "stage") {
      const s = sec.current;
      if (!s) return;
      const top = s.getBoundingClientRect().top + window.scrollY;
      const span = s.offsetHeight - window.innerHeight;
      scrollToTarget(top + (i / (N - 1)) * span);
    } else if (mode === "flow") {
      const d = deck.current;
      const card = d?.children[i] as HTMLElement | undefined;
      if (d && card) d.scrollTo({ left: card.offsetLeft - 20, behavior: "smooth" });
    }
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
    go(next);
  };

  return (
    <section ref={sec} id="product" aria-label="The platform" className="cf-pf">
      <div className="cf-pf-stage">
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

        {mode !== "grid" && (
          <Container className="cf-pf-railwrap">
            <div ref={rail} role="tablist" aria-label="Surfaces" className="cf-pf-rail" style={{ ["--i" as string]: idx }} onKeyDown={onKeys}>
              <span aria-hidden className="cf-pf-pill" />
              {CARDS.map((c, i) => (
                <button key={c.kicker} type="button" role="tab" id={`cf-pf-tab-${i}`} aria-selected={idx === i} aria-controls={`cf-pf-panel-${i}`} tabIndex={idx === i ? 0 : -1} className="cf-pf-tab" onClick={() => go(i)}>
                  {c.kicker}
                </button>
              ))}
            </div>
          </Container>
        )}

        <div ref={deck} className="cf-pf-deck">
          {CARDS.map((c, i) => {
            const active = idx === i;
            const tabbed = mode !== "grid";
            return (
              <article
                key={c.title}
                id={`cf-pf-panel-${i}`}
                role={tabbed ? "tabpanel" : undefined}
                aria-labelledby={tabbed ? `cf-pf-tab-${i}` : `cf-pf-title-${i}`}
                className="cf-pf-card"
                data-active={(tabbed && active) || undefined}
                inert={mode === "stage" && !active}
                style={{ ["--k" as string]: i, zIndex: 10 - Math.abs(i - idx) }}
              >
                <span aria-hidden className="cf-pf-glow" />
                {/* The big container holds only the product. The words sit under it. */}
                <Spotlight className={`cf-pf-face ${mode === "stage" && active ? "cf-beam" : ""}`}>
                  <div className="cf-pf-body">
                    <Media c={c} active={active && mode !== "grid"} mode={mode} />
                  </div>
                </Spotlight>
                <div className="cf-pf-text">
                  <div className="cf-pf-cap-l">
                    <div className="cf-pf-kicker">
                      <span className="cf-pf-num">{pad(i + 1)}</span>
                      <span className="cf-caption">{c.kicker}</span>
                    </div>
                    <h3 id={`cf-pf-title-${i}`} className="cf-h3 cf-pf-title">
                      {c.title}
                    </h3>
                  </div>
                  <div className="cf-pf-cap-r">
                    <p className="cf-body cf-pf-copy">{c.body}</p>
                    <Link href={c.href} className="cf-pf-link">
                      Try it in the live demo <span aria-hidden>→</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
