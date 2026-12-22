"use client";

import { useRef } from "react";
import { Container, LinkButton, delay } from "../../_components/ui";
import { Clip, Phone, Still } from "../../_components/media";
import { Magnetic } from "../../_components/motion";
import { reduced, useScrollRaf } from "./useScrollRaf";

/** The office and the gate, side by side: OS leaning back behind a phone that has just let a guest in.
 *  The light passes behind both. Scrolling stands the window up; the pointer leans it a little. */
export function Hero() {
  const scene = useRef<HTMLDivElement>(null);
  useScrollRaf(() => {
    const p = reduced() ? 0 : Math.min(1, scrollY / (innerHeight * 0.9));
    scene.current?.style.setProperty("--p", p.toFixed(4));
  });
  return (
    <section
      id="top"
      aria-label="Counterfoil"
      className="cf-v2-hero"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || reduced()) return;
        scene.current?.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
        scene.current?.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
      }}
    >
      <Container className="cf-v2-hero-in">
        <div className="cf-v2-hero-copy">
          <h1 data-reveal className="cf-display">
            Run the places that sell time.
          </h1>
          <p data-reveal style={delay(140)} className="cf-lead">
            Sell tickets, sessions, courts and tours at the counter and online. Check guests in at the gate. Close the books by night.
          </p>
          <div data-reveal style={delay(240)} className="cf-v2-hero-cta">
            <Magnetic>
              <LinkButton href="/sign-up">Start free</LinkButton>
            </Magnetic>
            <LinkButton href="/" variant="ghost" arrow>
              See the live demo
            </LinkButton>
          </div>
          <p data-reveal style={delay(320)} className="cf-v2-hero-note">
            Free to start. No cut of your tickets on a monthly plan.
          </p>
        </div>
        <div ref={scene} data-reveal style={delay(300)} className="cf-v2-scene">
          <div className="cf-v2-window">
            <div className="cf-v2-window-in">
              <Clip name="os-hero" label="Counterfoil OS running: the dashboard with today's bookings, revenue and arrivals" className="object-left-top" />
            </div>
          </div>
          <div className="cf-v2-scene-phone">
            <Phone>
              <Still name="go-scan" eager alt="Counterfoil Go at the gate: a scanned General Admission ticket and the words Let in" />
            </Phone>
          </div>
        </div>
      </Container>
    </section>
  );
}
