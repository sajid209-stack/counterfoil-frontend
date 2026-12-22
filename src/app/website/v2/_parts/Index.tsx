"use client";

import { useState } from "react";
import { Section } from "../../_components/ui";
import { Still } from "../../_components/media";
import { Head } from "./Head";

const ROWS = [
  { title: "Your own online storefront", body: "A booking page in your venue's name, on the same live availability.", still: "web-storefront", alt: "A venue's public storefront with Book tickets and opening hours" },
  { title: "Refunds on the spot", body: "Choose who can refund without asking, booking by booking.", still: "os-refund-spot-crop", alt: "The refund setting on a booking, with who may refund without asking" },
  { title: "The office in your pocket", body: "Approve a refund, move a booking or call a guest from anywhere.", still: "os-m-refund", alt: "Counterfoil OS on a phone: a refund request with buttons to refund or decline it", phone: true },
  { title: "Write-offs with a second check", body: "Large balances need another manager.", still: "os-writeoff", alt: "The write-off screen clearing old balances" },
  { title: "E-mails in your brand", body: "Confirmations and reminders that look like you.", still: "os-emails", alt: "The e-mail templates for confirmations and reminders" },
  { title: "Every booking type", body: "Tickets, sessions, lanes, seats, tours and passes.", still: "os-catalog", alt: "The catalog listing every kind of bookable item" },
] as const;

/** Six details as large type. Choosing a line brings its screen forward. Not on hover: the lines move as they
 *  open, so the pointer would land on the next one. */
export function Index() {
  const [on, setOn] = useState(0);
  return (
    <Section id="details">
      <Head title="Small things, done properly." lead="The parts a front desk feels every day." />
      <div className="cf-v2-index mt-14 md:mt-20">
        <ul>
          {ROWS.map((r, i) => (
            <li key={r.title} data-on={on === i ? "" : undefined} data-reveal style={{ ["--cf-delay" as string]: i * 60 + "ms" }}>
              <button type="button" onClick={() => setOn(i)} aria-pressed={on === i}>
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
              <Still name={r.still} alt={r.alt} className={"phone" in r ? "!object-contain" : "object-left-top"} />
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
