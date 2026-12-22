import { Container, LinkButton, delay } from "../../_components/ui";
import { Magnetic } from "../../_components/motion";

/** The stubs take their seats (drawn by Tickets, around #start) and the page ends on one decision to a full house. */
export function Close() {
  return (
    <section id="start" aria-labelledby="v2-start" className="cf-v2-close">
      <Container>
        <h2 id="v2-start" data-reveal className="cf-display">
          Open your first counter today.
        </h2>
        <p data-reveal style={delay(100)} className="cf-lead">
          Set up a venue in an afternoon. Free until you&apos;re ready.
        </p>
        <div data-reveal style={delay(180)}>
          <Magnetic>
            <LinkButton href="/sign-up">Start free</LinkButton>
          </Magnetic>
          <LinkButton href="#demo" variant="ghost">
            Book a demo
          </LinkButton>
        </div>
      </Container>
    </section>
  );
}
