import { Heading, Section, delay } from "../_components/ui";
import { Clip, Phone } from "../_components/media";
import { ScrollVar } from "../_components/motion";

const FACTS = ["Sell in three taps", "Scan and admit at the gate", "Works on any phone or tablet", "Refunds and write-offs with a manager's say-so"];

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
              <li key={f} data-reveal style={delay(200 + i * 70)} className="cf-hairline-top py-4 text-[17px] text-[var(--cf-fg)] last:border-b last:border-[var(--cf-line)]">
                {f}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative flex justify-center py-6">
          <div aria-hidden className="cf-horizon" style={{ width: 620, height: 460, top: "18%", opacity: 0.8 }} />
          <ScrollVar className="cf-parallax relative z-10">
            <div data-reveal>
              <Phone className="w-[min(340px,78vw)]">
                <Clip name="go-sell" label="Selling on the Counterfoil Go till: choosing a session and adding it to the cart" />
              </Phone>
            </div>
          </ScrollVar>
        </div>
      </div>
    </Section>
  );
}
