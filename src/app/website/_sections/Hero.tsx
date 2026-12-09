import Link from "next/link";
import { Container, LinkButton, RisingWords, Arrow, delay } from "../_components/ui";
import { Browser, Clip } from "../_components/media";
import { TiltOnScroll } from "../_components/motion";

export function Hero() {
  return (
    <section aria-label="Counterfoil" className="relative overflow-hidden pt-24 md:pt-[140px]">
      <Container className="text-center">
        <div data-reveal className="flex justify-center">
          <Link
            href="/website#product"
            className="cf-link inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--cf-line-strong)] bg-[var(--cf-raise)] px-4 text-[14px] text-[var(--cf-body)] transition-colors hover:text-[var(--cf-fg)]"
          >
            New: office write-offs and on-the-spot refunds
            <Arrow />
          </Link>
        </div>
        <RisingWords text="Run the places that sell time." className="cf-display mx-auto mt-8 max-w-[860px]" start={120} />
        <p data-reveal style={delay(500)} className="cf-lead mx-auto mt-7 max-w-[640px]">
          Counterfoil sells tickets, sessions, courts and tours at the counter and online, checks guests in at the gate, and closes the books by night. One system for the office and the till.
        </p>
        <div data-reveal style={delay(580)} className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <LinkButton href="/sign-up">Start free</LinkButton>
          <LinkButton href="/" variant="ghost" arrow>
            See the live demo
          </LinkButton>
        </div>
        <p data-reveal style={delay(650)} className="cf-caption mt-5">
          Free to start. No cut of your tickets on a monthly plan.
        </p>
      </Container>

      <div data-reveal style={delay(720)} className="relative mx-auto mt-16 w-full max-w-[1200px] px-3 md:mt-20 md:px-8">
        <div aria-hidden className="cf-horizon" style={{ top: -500 }} />
        <div aria-hidden className="cf-horizon-line" style={{ top: 0, zIndex: 2 }} />
        <TiltOnScroll>
          <Browser>
            <Clip name="os-hero" label="The Counterfoil OS dashboard: today's bookings, revenue and arrivals" />
          </Browser>
        </TiltOnScroll>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-2/5 bg-gradient-to-b from-transparent to-[var(--cf-bg)]" />
      </div>
    </section>
  );
}
