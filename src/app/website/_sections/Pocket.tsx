import type { CSSProperties } from "react";
import { Section, delay } from "../_components/ui";
import { Phone, Still } from "../_components/media";
import { ScrollVar } from "../_components/motion";
import "../_styles/pocket.css";

const SCREENS = [
  { name: "os-m-calendar", title: "The week as an agenda", alt: "Counterfoil OS on a phone: the week's bookings listed as an agenda, day by day" },
  { name: "os-m-orders", title: "Every sale, and what is still owed", alt: "Counterfoil OS on a phone: the list of orders with each sale's total and what is still owed" },
  { name: "os-m-refund", title: "Refund or decline in one tap", alt: "Counterfoil OS on a phone: a refund request with buttons to refund or decline it" },
  { name: "os-m-customer", title: "Call or text a guest from their record", alt: "Counterfoil OS on a phone: a guest's record with buttons to call or text them" },
  { name: "os-m-analytics", title: "Revenue against last week", alt: "Counterfoil OS on a phone: a revenue chart comparing this week with last week" },
] as const;

/** Counterfoil OS on a phone: five real screens that fan out from a stack in
 *  the centre as the section scrolls in (scroll progress → CSS variable → calc).
 *  Below 1024px it is a plain snap-scroll row. */
export function Pocket() {
  return (
    <Section id="pocket">
      <div className="grid gap-x-8 gap-y-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p data-reveal className="cf-eyebrow mb-5">
            Counterfoil OS on your phone
          </p>
          <h2 data-reveal style={delay(70)} className="cf-h2">
            The office, on your phone.
          </h2>
        </div>
        <p data-reveal style={delay(140)} className="cf-lead lg:col-span-5 lg:pb-1">
          Approve a refund, move a booking or call a guest from wherever you are. Nothing to install.
        </p>
      </div>

      <ScrollVar className="cf-pocket mt-14 md:mt-20">
        <ul className="cf-pocket-row">
          {SCREENS.map((s, i) => (
            <li key={s.name} className="cf-pocket-item" data-centre={i === 2 ? "" : undefined} style={{ "--k": i - 2 } as CSSProperties}>
              <figure className="m-0">
                <div className="cf-pocket-phone">
                  <Phone>
                    <Still name={s.name} alt={s.alt} />
                  </Phone>
                </div>
                <figcaption className="cf-pocket-cap">{s.title}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </ScrollVar>
    </Section>
  );
}
