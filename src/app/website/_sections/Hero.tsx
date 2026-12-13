import Link from "next/link";
import { Fragment } from "react";
import { Container, LinkButton, Arrow, delay } from "../_components/ui";
import { Browser, Phone, Still } from "../_components/media";
import { LiveApp } from "../_components/LiveApp";
import { Magnetic, ScrollVar, TiltOnScroll } from "../_components/motion";

const HEADLINE = "Run the places that sell time.";
/** The last two words carry the slow ember shine. */
const SHINE_FROM = 4;

export function Hero() {
  const words = HEADLINE.split(" ");
  return (
    <section aria-label="Counterfoil" className="relative -mt-[72px] overflow-hidden pt-[150px] md:pt-[200px]">
      {/* Light and ground: two drifting ember lights and a grid plane running toward you. */}
      <div aria-hidden className="cf-aurora" />
      <div aria-hidden className="cf-hero-floor-wrap">
        <div className="cf-floor" />
      </div>

      <Container className="relative text-center">
        <div data-reveal className="flex justify-center">
          <Link
            href="/website#product"
            className="cf-beam cf-link inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--cf-raise)] px-4 text-[14px] text-[var(--cf-body)] shadow-[inset_0_0_0_1px_var(--cf-line-strong)] transition-colors hover:text-[var(--cf-fg)]"
          >
            <span className="cf-pulse-dot" aria-hidden />
            New: office write-offs and on-the-spot refunds
            <Arrow />
          </Link>
        </div>

        <h1 aria-label={HEADLINE} className="cf-words cf-display cf-hero-title mx-auto mt-8 max-w-[900px]">
          {words.map((w, i) => (
            <Fragment key={i}>
              <span aria-hidden className="cf-word">
                <span style={delay(120 + i * 55)} className={i >= SHINE_FROM ? "cf-shine" : undefined}>
                  {w}
                </span>
              </span>
              {i < words.length - 1 ? " " : ""}
            </Fragment>
          ))}
        </h1>

        <p data-reveal style={delay(520)} className="cf-lead mx-auto mt-7 max-w-[640px]">
          Counterfoil sells tickets, sessions, courts and tours at the counter and online, checks guests in at the gate, and closes the books by night. One system for the office and the till.
        </p>
        <div data-reveal style={delay(600)} className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Magnetic>
            <LinkButton href="/sign-up">Start free</LinkButton>
          </Magnetic>
          <Magnetic>
            <LinkButton href="/" variant="ghost" arrow>
              See the live demo
            </LinkButton>
          </Magnetic>
        </div>
        <p data-reveal style={delay(680)} className="cf-caption mt-5">
          Free to start. No cut of your tickets on a monthly plan.
        </p>
      </Container>

      <ScrollVar className="cf-hero-leave relative">
        <div data-reveal style={delay(760)}>
        <div className="cf-hero-out relative mx-auto mt-16 w-full max-w-[1200px] px-3 md:mt-20 md:px-8">
          <div aria-hidden className="cf-horizon" style={{ top: -500 }} />
          <div aria-hidden className="cf-horizon-line" style={{ top: 0, zIndex: 2 }} />
          {/* One screen, and it is the real app: Counterfoil OS running live on demo data. */}
          <TiltOnScroll className="hidden md:block">
            <div className="cf-beam rounded-[14px]">
              <Browser>
                <LiveApp />
              </Browser>
            </div>
          </TiltOnScroll>
          {/* On a phone, the OS as it is on a phone. */}
          <div className="relative z-[1] mx-auto w-[76%] max-w-[320px] md:hidden">
            <Phone>
              <Still name="os-m-orders" eager alt="Counterfoil OS on a phone: today's orders, sales and what is still owed" />
            </Phone>
          </div>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-[14%] bg-gradient-to-b from-transparent to-[var(--cf-bg)]" />
        </div>
        <p className="cf-caption relative mt-6 hidden text-center lg:block">
          This is the real Counterfoil OS, running on demo data. Click around.
        </p>
        </div>
      </ScrollVar>
    </section>
  );
}
