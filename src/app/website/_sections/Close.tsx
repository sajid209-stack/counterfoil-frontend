import { Heading, LinkButton, Section } from "../_components/ui";

export function Close() {
  return (
    <Section id="close" className="overflow-hidden border-t border-[var(--cf-line)] text-center" label="Start selling">
      <div aria-hidden className="cf-grid-bg" />
      <div aria-hidden className="cf-horizon" style={{ bottom: -90 }} />
      <div className="relative">
        <Heading align="center" title="Start selling with Counterfoil today." lead="Set up a venue in an afternoon. Free until you're ready.">
          <LinkButton href="/sign-up">Start free</LinkButton>
          <LinkButton href="mailto:hello@counterfoil.app" variant="ghost">
            Talk to us
          </LinkButton>
        </Heading>
      </div>
    </Section>
  );
}
