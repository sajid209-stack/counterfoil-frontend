"use client";

import { useRef } from "react";
import { scrollToTarget } from "../_components/motion";
import { useLocal } from "../_market/client";
import { Section } from "../_components/ui";
import { Dots } from "../_components/Dots";
import { Phone, Still } from "../_components/media";
import { Head } from "./Head";
import { clamp, reduced, smooth, stickyProgress, useGlide } from "./useScrollRaf";

type Row = {
  title: string;
  body: string;
  still: string;
  alt: string;
  /** Shown in a phone instead of a window. */
  phone?: true;
  /** How far the camera moves in, and the point (share of the screen) it moves in on. */
  zoom: number; x: number; y: number;
  /** The capture for small screens, when another one reads better there. */
  small?: string;
  /** Its panel is on the right, so small screens show that side. */
  right?: true;
};

const ROWS_BD: readonly Row[] = [
  { title: "Your own online storefront", body: "A booking page in your venue's name, on the same live availability.", still: "web-storefront-dark", alt: "Lalbagh Fort's public storefront in its dark style: open now, Book tickets, and eight things to book", zoom: 1.18, x: 0.5, y: 0, small: "web-m-storefront-dark" },
  { title: "Refunds on the spot", body: "Choose who can refund without asking, booking by booking.", still: "os-refund-spot", alt: "The refund setting on a booking, with who may refund without asking", zoom: 1.6, x: 0.88, y: 0.42, small: "os-refund-spot-crop" },
  { title: "The office in your pocket", body: "Approve a refund, move a booking or call a guest from anywhere.", still: "os-m-refund", alt: "Counterfoil OS on a phone: a refund request with buttons to refund or decline it", phone: true, zoom: 1, x: 0, y: 0 },
  { title: "Write-offs with a second check", body: "Large balances need another manager.", still: "os-writeoff", alt: "The write-off screen clearing old balances", zoom: 1.96, x: 1, y: 0.06, right: true },
  { title: "Emails in your brand", body: "Confirmations and reminders that look like you.", still: "os-emails", alt: "The email templates for confirmations and reminders", zoom: 1.9, x: 0.98, y: 0.24, right: true },
  { title: "Every booking type", body: "Tickets, sessions, lanes, seats, tours and passes.", still: "os-catalog", alt: "The catalog listing every kind of bookable item", zoom: 1.45, x: 0.56, y: 0.42, small: "os-m-catalog" },
];
const LAST = ROWS_BD.length - 1;

/**
 * Six details, one screen each. On a wide screen the section holds still while the screens go by like a deck of cards: the
 * front one is whole when it arrives, the camera moves in on the detail, then it tips away and the next comes up. The titles
 * turn with it. Small screens and reduced motion get the same six as cards.
 */
export function Index() {
  const ROWS = useLocal(ROWS_BD);
  const wrap = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const shots = useRef<(HTMLDivElement | null)[]>([]);
  const lines = useRef<(HTMLLIElement | null)[]>([]);
  const fill = useRef<HTMLSpanElement>(null);

  useGlide(() => (reduced() ? 0 : stickyProgress(wrap.current)), (p) => {
    // The first and last screens get as long as the rest: half a step of rest at each end.
    const at = clamp(p * (LAST + 0.7) - 0.35, 0, LAST);
    const f = at - (Math.sin(at * Math.PI * 2) / (Math.PI * 2)) * 0.9;
    // The camera follows the scroll itself, so something always moves while a screen rests.
    const raw = p * (LAST + 0.7) - 0.35;

    ROWS.forEach((r, i) => {
      const d = i - f, card = cards.current[i], shot = shots.current[i], line = lines.current[i];
      if (card) {
        const gone = clamp(-d), back = Math.max(0, d);
        card.style.transform = d < 0
          ? `translate3d(0, ${gone * gone * 60 + gone * 95}%, ${gone * 180}px) rotateX(${gone * -38}deg)`
          : `translate3d(0, ${back * -7.5}%, ${back * -150}px)`;
        card.style.opacity = String(1 - smooth(2.1, 3, back));
        card.style.visibility = d <= -1 || d >= 3 ? "hidden" : "visible";
        card.style.zIndex = String(ROWS.length - i);
        card.style.setProperty("--shade", (smooth(0, 1, back) * 0.66 + clamp(back - 1) * 0.16).toFixed(3));
      }
      if (shot && r.zoom > 1) {
        // Laid out at full zoom and scaled down, so it is sharp when it matters.
        const k = 1 + (r.zoom - 1) * smooth(-0.14, 0.4, raw - i);
        shot.style.transform = `translate(${(-(k - 1) * r.x * 100) / r.zoom}%, ${(-(k - 1) * r.y * 100) / r.zoom}%) scale(${k / r.zoom})`;
      }
      if (line) {
        const near = clamp(1 - Math.abs(d));
        line.style.transform = `translate3d(0, ${d * 100}%, 0) rotateX(${clamp(d, -2, 2) * -24}deg)`;
        line.style.opacity = String(Math.max(near, clamp(0.3 - (Math.abs(d) - 1) * 0.3, 0, 0.3)));
        line.style.setProperty("--near", smooth(0.55, 1, near).toFixed(3));
        if (Math.round(f) === i) line.dataset.active = "";
        else line.removeAttribute("data-active");
      }
    });
    if (fill.current) fill.current.style.transform = `scaleY(${clamp((f + 1) / ROWS.length)})`;
  });

  const go = (i: number) => {
    const el = wrap.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    scrollToTarget(r.top + scrollY + ((i + 0.35) / (LAST + 0.7)) * (r.height - innerHeight));
  };

  return (
    <Section id="details" className="cf-v2-details">
      <Head title="Small things, done properly." lead="The parts a front desk feels every day." />

      {/* wide screens: held while the deck goes by */}
      <div ref={wrap} className="cf-v2-deck-wrap">
        <div className="cf-v2-deck">
          <div className="cf-v2-reel">
            <span aria-hidden className="cf-v2-reel-bar">
              <span ref={fill} />
            </span>
            <ul>
              {ROWS.map((r, i) => (
                <li key={r.title} ref={(el) => { lines.current[i] = el; }}>
                  <button type="button" onClick={() => go(i)}>
                    <b>{r.title}</b>
                    <span>{r.body}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="cf-v2-deck-stage">
            {ROWS.map((r, i) => (
              <div key={r.title} ref={(el) => { cards.current[i] = el; }} className="cf-v2-deck-card" data-phone={r.phone ? "" : undefined}>
                {r.phone ? (
                  <Phone>
                    <Still sizes="(min-width: 768px) 105vw, 150vw" name={r.still} alt={r.alt} />
                  </Phone>
                ) : (
                  <div className="cf-v2-deck-window">
                    <div ref={(el) => { shots.current[i] = el; }} style={{ width: `${r.zoom * 100}%`, height: `${r.zoom * 100}%`, transform: `scale(${1 / r.zoom})` }}>
                      <Still sizes="(min-width: 768px) 105vw, 150vw" name={r.still} alt={r.alt} />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* small screens and reduced motion: cards that settle over one another */}
      <ul className="cf-v2-stack cf-swipe">
        {ROWS.map((r, i) => (
          <li key={r.title} style={{ ["--i" as string]: i }}>
            <h3>{r.title}</h3>
            <p>{r.body}</p>
            <div>
              <Still sizes="(min-width: 768px) 105vw, 150vw" name={r.small ?? r.still} alt={r.alt} className={r.right ? "origin-top-right scale-[1.24] !object-right-top" : undefined} />
            </div>
          </li>
        ))}
      </ul>
      <Dots n={ROWS.length} />
    </Section>
  );
}
