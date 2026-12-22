"use client";

import { useState } from "react";
import { Section, SectionHead } from "../../_components/ui";
import { Still } from "../../_components/media";

const ROWS = [
  { title: "Refunds on the spot", body: "Choose who can refund without asking, booking by booking.", still: "os-refund-spot", alt: "The refund setting on a booking, with who may refund without asking" },
  { title: "The office in your pocket", body: "Approve a refund, move a booking or call a guest from anywhere.", still: "os-m-refund", alt: "Counterfoil OS on a phone: a refund request with buttons to refund or decline it", phone: true },
  { title: "Write-offs with a second check", body: "Large balances need another manager.", still: "os-writeoff", alt: "The write-off screen clearing old balances" },
  { title: "Your own online storefront", body: "A booking page in your venue's name, on the same live availability.", still: "web-storefront", alt: "A venue's public storefront with Book tickets and opening hours" },
  { title: "E-mails in your brand", body: "Confirmations and reminders that look like you.", still: "os-emails", alt: "The e-mail templates for confirmations and reminders" },
  { title: "Every booking type", body: "Tickets, sessions, lanes, seats, tours and passes.", still: "os-catalog", alt: "The catalog listing every kind of bookable item" },
] as const;

/** Six details as large type. Hover, focus or tap a line and its screen comes forward on the right. */
export function Index() {
  const [on, setOn] = useState(0);
  return (
    <Section id="details">
      <SectionHead eyebrow="The details" title="Small things, done properly." shine="done properly." lead="What a front desk feels every day." />
      <div className="cf-v2-index mt-14 md:mt-20">
        <ul>
          {ROWS.map((r, i) => (
            <li key={r.title} data-on={on === i ? "" : undefined} data-reveal style={{ ["--cf-delay" as string]: i * 60 + "ms" }}>
              <button type="button" onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)} aria-pressed={on === i}>
                <small>{String(i + 1).padStart(2, "0")}</small>
                <span>
                  <b>{r.title}</b>
                  <em>{r.body}</em>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="cf-v2-index-view" aria-live="polite">
          {ROWS.map((r, i) => (
            <div key={r.title} data-on={on === i ? "" : undefined} data-phone={"phone" in r ? "" : undefined}>
              <Still name={r.still} alt={r.alt} className={"phone" in r ? "object-contain" : "object-left-top"} />
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
