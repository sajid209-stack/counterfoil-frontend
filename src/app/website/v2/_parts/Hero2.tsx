"use client";

import Link from "next/link";
import { Fragment, useRef, type PointerEvent } from "react";
import { Container, LinkButton, Arrow, delay } from "../../_components/ui";
import { Clip, Phone, Still } from "../../_components/media";
import { Magnetic } from "../../_components/motion";
import { Backdrop } from "./Backdrop";

const HEADLINE = "Run the places that sell time.";
const SHINE_FROM = 4;

/** A glass window that leans toward the pointer. The screen inside is the real app, recorded. */
function TiltGlass() {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty("--ry", (x * 9).toFixed(2) + "deg");
      el.style.setProperty("--rx", (y * -7).toFixed(2) + "deg");
      el.style.setProperty("--mx", (x + 0.5) * 100 + "%");
      el.style.setProperty("--my", (y + 0.5) * 100 + "%");
    });
  };
  const leave = () => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--rx", "0deg");
  };
  return (
    <div className="cf-v2-stage" onPointerMove={move} onPointerLeave={leave}>
      <div ref={ref} className="cf-v2-glass">
        <div className="cf-v2-glass-in">
          <Clip name="os-hero" label="Counterfoil OS running: the dashboard with today's bookings, revenue and arrivals" className="h-full w-full object-cover object-left-top" />
        </div>
        <span aria-hidden className="cf-v2-sheen" />
      </div>
    </div>
  );
}

export function Hero2() {
  const words = HEADLINE.split(" ");
  return (
    <section aria-label="Counterfoil" className="cf-v2-hero relative -mt-[72px] overflow-hidden pt-[150px] md:pt-[190px]">
      <div aria-hidden className="cf-aurora" />
      <Backdrop kind="beams" />
      <Container className="relative text-center">
        <div data-reveal className="flex justify-center">
          <Link href="/website/v2#office" className="cf-v2-pill">
            <span>New</span>
            Office write-offs and on-the-spot refunds
            <Arrow />
          </Link>
        </div>
        <h1 aria-label={HEADLINE} className="cf-words cf-display cf-hero-title mx-auto mt-8 max-w-[900px]">
          {words.map((w, i) => (
            <Fragment key={i}>
              <span aria-hidden className="cf-word">
                <span style={delay(900 + i * 70)} className={i >= SHINE_FROM ? "cf-shine" : undefined}>
                  {w}
                </span>
              </span>
              {i < words.length - 1 ? " " : ""}
            </Fragment>
          ))}
        </h1>
        <p data-reveal style={delay(1300)} className="cf-lead mx-auto mt-7 max-w-[600px]">
          One system for the office and the till: tickets, sessions, courts and tours sold at the counter and online, checked in at the gate, closed out by night.
        </p>
        <div data-reveal style={delay(1400)} className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Magnetic>
            <LinkButton href="/sign-up">Start free</LinkButton>
          </Magnetic>
          <Magnetic>
            <LinkButton href="/" variant="ghost" arrow>
              See the live demo
            </LinkButton>
          </Magnetic>
        </div>
      </Container>

      <div data-reveal style={delay(1500)} className="relative mx-auto mt-16 w-full max-w-[1200px] px-3 md:mt-20 md:px-8">
        <div className="hidden md:block">
          <TiltGlass />
        </div>
        <div className="relative z-[1] mx-auto w-[76%] max-w-[320px] md:hidden">
          <Phone>
            <Still name="os-m-orders" eager alt="Counterfoil OS on a phone: today's orders, sales and what is still owed" />
          </Phone>
        </div>
      </div>
    </section>
  );
}
