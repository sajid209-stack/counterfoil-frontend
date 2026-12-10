"use client";

import { Fragment, useCallback, useRef, useState } from "react";
import { Container, delay } from "../_components/ui";
import { Still } from "../_components/media";
import { PinnedTrack, Spotlight } from "../_components/motion";

/* v9: the platform as a pinned gallery. The stage holds still while the
   reader scrolls; the cards slide past sideways, each a real capture. */
type Card = { kicker: string; title: string; body: string; still: string; alt: string; fit: string; phone?: boolean };
const TITLE = "One system for the office, the till and the web.";

const CARDS: Card[] = [
  { kicker: "Office", title: "Counterfoil OS", body: "Catalog, calendar, orders, money and reports for every venue.", still: "os-dashboard", alt: "The Counterfoil OS dashboard with today's sales, places sold and arrivals", fit: "object-left-top" },
  { kicker: "Counter", title: "Counterfoil Go", body: "Sell, scan and check guests in from any phone or tablet.", still: "go-sell", alt: "The Counterfoil Go till on a phone, showing bookable items", fit: "object-top", phone: true },
  { kicker: "Online", title: "Storefront", body: "Your own booking page, selling from the same live availability.", still: "os-catalog", alt: "The Counterfoil catalog listing every bookable item", fit: "object-left-top" },
  { kicker: "Planning", title: "Calendar", body: "Drag across any span and book exactly what fits it.", still: "os-calendar-panel", alt: "The Counterfoil calendar with the new booking panel open", fit: "object-right-top" },
  { kicker: "Gate", title: "Check-in", body: "Arrivals by session, groups and partial check-ins handled.", still: "go-checkin", alt: "Counterfoil Go arrivals list for checking guests in", fit: "object-top", phone: true },
  { kicker: "Paper", title: "Receipts", body: "Your logo, VAT and BIN on every receipt and ticket.", still: "os-receipt-crop", alt: "A Counterfoil receipt with the venue's logo and VAT lines", fit: "object-top" },
];

const pad = (n: number) => String(n).padStart(2, "0");

export function Surfaces() {
  const [idx, setIdx] = useState(0);
  const last = useRef(0);
  const onProgress = useCallback((p: number) => {
    const i = Math.min(CARDS.length - 1, Math.round(p * (CARDS.length - 1)));
    if (i !== last.current) {
      last.current = i;
      setIdx(i);
    }
  }, []);

  return (
    <PinnedTrack
      id="product"
      aria-label="The platform"
      className="scroll-mt-0"
      onProgress={onProgress}
      header={
        <Container className="mb-10 md:mb-12">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div className="max-w-[720px]">
              <p data-reveal className="cf-eyebrow mb-5">
                The platform
              </p>
              <h2 data-reveal aria-label={TITLE} className="cf-maskh cf-h2">
                {TITLE.split(" ").map((w, i, all) => (
                  <Fragment key={i}>
                    <span aria-hidden className="cf-mw">
                      <span style={{ ["--i" as string]: i }}>{w}</span>
                    </span>
                    {i < all.length - 1 ? " " : ""}
                  </Fragment>
                ))}
              </h2>
              <p data-reveal style={delay(140)} className="cf-lead mt-6 max-w-[620px]">
                Set prices and capacity once. The counter, your storefront and every marketplace sell from the same calendar, so nothing is ever sold twice.
              </p>
            </div>
            <div data-reveal style={delay(200)} className="hidden items-center gap-5 md:flex" aria-hidden>
              <span className="cf-track-count">
                <span className="text-[var(--cf-fg)]">{pad(idx + 1)}</span>
                <span className="text-[var(--cf-faint)]"> / {pad(CARDS.length)}</span>
              </span>
              <span className="cf-track-bar">
                <span className="cf-track-fill" />
              </span>
            </div>
          </div>
        </Container>
      }
    >
      <div className="cf-track-lead" aria-hidden />
      {CARDS.map((c, i) => (
        <article key={c.title} data-reveal style={delay(80 + Math.min(i, 3) * 70)} className="cf-track-card" data-active={idx === i || undefined}>
          <Spotlight className="h-full rounded-[20px]">
            <div className="cf-track-inner">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="cf-h3">{c.title}</h3>
                <span className="cf-caption">{c.kicker}</span>
              </div>
              <p className="cf-body mt-2 text-[15px]">{c.body}</p>
              <div className={c.phone ? "cf-track-media cf-track-media-phone" : "cf-track-media"}>
                <div className="cf-track-zoom" style={{ ["--k" as string]: i }}>
                  <Still name={c.still} alt={c.alt} className={c.fit} />
                </div>
              </div>
            </div>
          </Spotlight>
        </article>
      ))}
      <div className="cf-track-lead" aria-hidden />
    </PinnedTrack>
  );
}
