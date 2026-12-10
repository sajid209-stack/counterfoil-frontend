import { Heading, Section, delay } from "../_components/ui";
import { Clip, Phone, Still } from "../_components/media";
import { PointerTilt, ScrollVar } from "../_components/motion";

const FACTS = ["Sell in three taps", "Scan and admit at the gate", "Works on any phone or tablet", "Refunds and write-offs with a manager's say-so"];

/** The till: the selling phone leans to the pointer, and the ticket it just
 *  printed slides out from behind it as you scroll past. */
export function Till() {
  return (
    <Section id="till">
      <div className="grid items-center gap-16 lg:grid-cols-[1fr_1fr] lg:gap-24">
        <div>
          <Heading
            eyebrow="Counterfoil Go"
            title="A till that knows your calendar."
            lead="Sessions, lanes, seats and passes sell from one screen. Drag to book any length, hold a slot, take part payments, print or text the ticket."
          />
          <ul className="mt-10 max-w-[520px]">
            {FACTS.map((f, i) => (
              <li
                key={f}
                data-reveal
                style={delay(200 + i * 90)}
                className="cf-hairline-top flex items-center gap-4 py-4 text-[17px] text-[var(--cf-fg)] last:border-b last:border-[var(--cf-line)]"
              >
                <svg aria-hidden width="22" height="22" viewBox="0 0 22 22" fill="none" className="shrink-0">
                  <circle cx="11" cy="11" r="10" stroke="rgb(255 138 76 / 0.35)" />
                  <path className="cf-draw" pathLength={1} d="M6.5 11.3l3 3 6-6.6" stroke="var(--cf-accent-text)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={delay(420 + i * 90)} />
                </svg>
                {f}
              </li>
            ))}
          </ul>
        </div>
        <ScrollVar className="cf-till-stage relative flex justify-center py-6">
          <div aria-hidden className="cf-horizon" style={{ width: 620, height: 460, top: "18%", opacity: 0.8 }} />
          <div aria-hidden className="cf-till-ticket">
            <Phone className="w-full">
              <Still name="go-ticket" alt="" />
            </Phone>
          </div>
          <div data-reveal className="relative z-10">
            <PointerTilt max={6}>
              <Phone className="w-[min(320px,72vw)]">
                <Clip name="go-sell" label="Selling on the Counterfoil Go till: choosing a session and adding it to the cart" />
              </Phone>
            </PointerTilt>
          </div>
        </ScrollVar>
      </div>
    </Section>
  );
}
