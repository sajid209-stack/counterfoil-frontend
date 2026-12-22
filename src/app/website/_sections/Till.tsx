"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import { Section, delay } from "../_components/ui";
import { Clip, Phone, Still } from "../_components/media";
import { useInView, useReducedMotion } from "../_components/motion";
import { STORE } from "../_components/siteMap";
import { Qr } from "@/components/ui/Qr";
import "../_styles/go.css";
import "../_styles/getgo.css";

const STEPS = [
  { title: "Sell", body: "Sessions, lanes, seats and passes from one screen. Sell in three taps.", shot: "go-sell", label: "Selling on the Counterfoil Go till: choosing a session and adding it to the cart" },
  { title: "Book any length", body: "Drag on the lanes to book any length, hold a slot and take part payments.", shot: "go-schedule-select", label: "Dragging a new booking across Lane 3 on the Counterfoil Go schedule" },
  { title: "Ticket", body: "Print or text the ticket.", shot: "go-ticket", label: "A ticket on Counterfoil Go" },
  { title: "Admit", body: "Scan and admit at the gate.", shot: "go-scan", label: "A scanned ticket on Counterfoil Go showing Let in" },
] as const;

const FACTS = [
  ["Android", "From Google Play"],
  ["iPhone and iPad", "Open Go in Safari, then Add to Home Screen"],
  ["Any counter", "Phone, tablet or desktop browser"],
] as const;

function PlayMark() {
  return (
    <svg aria-hidden width="26" height="26" viewBox="0 0 24 24">
      <path d="M3.6 1.8 13.4 11.6 3.6 21.4C3.2 21.2 3 20.8 3 20.3V2.9c0-.5.2-.9.6-1.1Z" fill="#00a0ff" />
      <path d="M3.6 1.8c.3-.2.6-.2.9 0l11.7 7-2.8 2.8Z" fill="#32d27a" />
      <path d="m3.6 21.4 9.8-9.8 2.8 2.8-11.7 6.9c-.3.2-.6.2-.9.1Z" fill="#ff3a44" />
      <path d="m16.2 8.8 4 2.3c.7.4.7 1.4 0 1.8l-4 2.3-2.8-2.8Z" fill="#ffd400" />
    </svg>
  );
}

/** The sale as a filmstrip: four real Go screens side by side, a progress
 *  line under them that walks the steps, hover or focus to hold one. */
export function Till() {
  const stripRef = useRef<HTMLOListElement>(null);
  const inView = useInView(stripRef, { once: false, margin: "0px", threshold: 0.35 });
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);

  const live = inView && !reduce;
  const advance = (e: React.AnimationEvent) => {
    if (e.animationName === "cf-go-fill") setActive((a) => (a + 1) % STEPS.length);
  };
  const pick = (i: number) => {
    setActive(i);
    setHeld(true);
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const btns = stripRef.current?.querySelectorAll<HTMLButtonElement>("button");
    btns?.[(next + STEPS.length) % STEPS.length]?.focus();
  };

  return (
    <Section id="till">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-10">
        <div className="lg:col-span-7">
          <p data-reveal className="cf-eyebrow mb-5">Counterfoil Go</p>
          <h2 data-reveal style={delay(70)} className="cf-h2">A till that knows your calendar.</h2>
        </div>
        <p data-reveal style={delay(140)} className="cf-lead lg:col-span-5">
          Sell, book any length, print or text the ticket and scan at the gate, all from one screen. Free with every plan.
        </p>
      </div>

      <div className="cf-go mt-14 md:mt-20" data-live={live} data-reveal style={delay(200)}>
        <div className="cf-go-scroller" onPointerLeave={() => setHeld(false)}>
          <ol ref={stripRef} className="cf-go-strip">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <button
                  type="button"
                  className="cf-go-step"
                  aria-current={active === i ? "step" : undefined}
                  onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)}
                  onFocus={() => pick(i)}
                  onBlur={() => setHeld(false)}
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => onKey(e, i)}
                >
                  <Phone className="cf-go-phone w-full">
                    {i === 0 ? <Clip name={s.shot} label={s.label} /> : <Still name={s.shot} alt={s.label} />}
                  </Phone>
                  <span className="cf-go-text">
                    <span className="cf-go-num">{String(i + 1).padStart(2, "0")}</span>
                    <span className="cf-go-title">{s.title}</span>
                    <span className="cf-go-body">{s.body}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div aria-hidden className="cf-go-track">
          {STEPS.map((s, i) => (
            <span
              key={s.title}
              className="cf-go-seg"
              data-state={i < active ? "done" : i === active ? (live ? "live" : "still") : "idle"}
              data-paused={held}
            >
              <i key={i === active ? `a${active}` : `i${i}`} onAnimationEnd={i === active ? advance : undefined} />
            </span>
          ))}
        </div>

        <div className="cf-go-get">
          <div className="cf-gg-get !mt-0">
            {/* Apple's own artwork, unaltered (App Store Marketing Guidelines). No iOS listing exists yet: the link is the bare App Store, as on counterfoil.app. */}
            <a className="cf-gg-apple" href={STORE.appStore} target="_blank" rel="noopener" aria-label="Download Counterfoil Go on the App Store">
              <Image src="/website/app-store-badge.svg" alt="" width={120} height={40} unoptimized />
            </a>
            <a className="cf-gg-badge" href={STORE.googlePlay} target="_blank" rel="noopener" aria-label="Get Counterfoil Go on Google Play">
              <PlayMark />
              <span>
                <small>GET IT ON</small>
                <b>Google Play</b>
              </span>
            </a>
            <div className="cf-gg-qr">
              <Qr value={STORE.googlePlay} size={96} className="cf-gg-qr-tile" />
              <p>Scan to get it on Android</p>
            </div>
          </div>
          <ul className="cf-go-ways">
            {FACTS.map(([a, b]) => (
              <li key={a}>
                <span>{a}</span>
                {b}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
