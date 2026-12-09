import { LinkButton, Section, delay } from "../_components/ui";
import { Magnetic, ScrollVar } from "../_components/motion";

const LINES = ["Start selling with", "Counterfoil today."];

/** The close: an ember sunrise climbs and brightens as you arrive. */
export function Close() {
  return (
    <ScrollVar className="cf-close-wrap relative">
      <Section id="close" className="overflow-hidden border-t border-[var(--cf-line)] text-center" label="Start selling">
        <div aria-hidden className="cf-grid-bg" />
        <div aria-hidden className="cf-close-floor">
          <div className="cf-floor" />
        </div>
        <div aria-hidden className="cf-sunrise" />
        <div className="relative py-10 md:py-20">
          <h2 data-reveal className="cf-cliplines cf-display mx-auto max-w-[900px]">
            {LINES.map((l, i) => (
              <span key={l} className="cf-clipline" style={{ ["--cf-line" as string]: i }}>
                <span>{i === 1 ? <span className="cf-shine">{l}</span> : l}</span>
              </span>
            ))}
          </h2>
          <p data-reveal style={delay(200)} className="cf-lead mx-auto mt-7 max-w-[560px]">
            Set up a venue in an afternoon. Free until you&apos;re ready.
          </p>
          <div data-reveal style={delay(280)} className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Magnetic>
              <LinkButton href="/sign-up">Start free</LinkButton>
            </Magnetic>
            <Magnetic>
              <LinkButton href="mailto:hello@counterfoil.app" variant="ghost">
                Talk to us
              </LinkButton>
            </Magnetic>
          </div>
        </div>
      </Section>
    </ScrollVar>
  );
}
