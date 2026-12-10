import { Container } from "../_components/ui";
import { ScrubText } from "../_components/motion";

/** v9: one paragraph that lights up word by word as it is read. */
export function Statement() {
  return (
    <section aria-label="Why Counterfoil" className="relative py-28 md:py-44">
      <div aria-hidden className="cf-statement-glow" />
      <Container className="relative">
        <p data-reveal className="cf-eyebrow mb-8">
          Why Counterfoil
        </p>
        <ScrubText
          className="cf-statement max-w-[1040px]"
          text="Tickets in one app, bookings in another, cash in a drawer and the totals in a spreadsheet at midnight. *Counterfoil puts the whole day in one place* — the counter, the gate, the office and your booking page."
        />
      </Container>
    </section>
  );
}
