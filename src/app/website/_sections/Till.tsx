"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Languages, ShieldCheck, Smartphone, type LucideIcon } from "lucide-react";
import { Heading, Section, delay } from "../_components/ui";
import { Clip, Phone, Still } from "../_components/media";
import { PointerTilt, useInView, useReducedMotion } from "../_components/motion";
import "../_styles/go.css";

type Step = { id: string; title: string; text: string; media: "clip" | "still"; name: string; label: string };

const STEPS: Step[] = [
  { id: "sell", title: "Sell", text: "Pick a session, lane or pass from the day's real schedule and tap it into the cart.", media: "clip", name: "go-sell", label: "Selling on the Counterfoil Go till: choosing a session and adding it to the cart" },
  { id: "pay", title: "Cart and pay", text: "Check the cart, then take cash, bKash, Bangla QR or a part payment.", media: "still", name: "go-cart", label: "The cart on Counterfoil Go, ready to take payment" },
  { id: "ticket", title: "Ticket", text: "Print the ticket or send it by SMS or e-mail. Every guest gets their own QR code.", media: "still", name: "go-ticket", label: "A completed sale with two tickets ready to print or send" },
  { id: "admit", title: "Admit", text: "Scan at the gate. The screen says Let in, or says why not.", media: "still", name: "go-scan", label: "A scanned ticket showing Let in" },
];

const FACTS: { icon: LucideIcon; text: string }[] = [
  { icon: Smartphone, text: "Works on any phone or tablet" },
  { icon: Languages, text: "Bangla and English" },
  { icon: ShieldCheck, text: "Refunds and write-offs with a manager's say-so" },
];

const TURN_MS = 5000;

/** The till as a four-step story. The active step drives the phone's screen; it
 *  advances by itself while in view (CSS progress, no timer state), until a click. */
export function Till() {
  const [active, setActive] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [held, setHeld] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { once: false, margin: "0px", threshold: 0.35 });
  const reduce = useReducedMotion();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const auto = inView && !reduce && !stopped;

  const go = (i: number, focus = false) => {
    setActive(i);
    if (focus) tabs.current[i]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const k = e.key;
    const next = k === "ArrowDown" || k === "ArrowRight" ? 1 : k === "ArrowUp" || k === "ArrowLeft" ? -1 : 0;
    if (!next && k !== "Home" && k !== "End") return;
    e.preventDefault();
    setStopped(true);
    const i = k === "Home" ? 0 : k === "End" ? STEPS.length - 1 : (active + next + STEPS.length) % STEPS.length;
    go(i, true);
  };

  return (
    <Section id="till">
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-20">
        {/* Phones: heading, then the phone, then the steps right under it, so a tapped
            step changes the screen in view. From lg the left column is a real block. */}
        <div className="contents lg:block" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
          <Heading
            eyebrow="Counterfoil Go"
            title="A till that knows your calendar."
            lead="Sessions, lanes, seats and passes sell from one screen. Drag to book any length, hold a slot, take part payments, print or text the ticket."
          />
          <div role="tablist" aria-label="From sale to gate" aria-orientation="vertical" className="cf-go-steps max-lg:order-2 lg:mt-10" onKeyDown={onKey}>
            {STEPS.map((s, i) => {
              const on = i === active;
              return (
                <button
                  key={s.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  role="tab"
                  type="button"
                  id={`go-tab-${s.id}`}
                  aria-selected={on}
                  aria-controls="go-panel"
                  tabIndex={on ? 0 : -1}
                  data-on={on || undefined}
                  data-reveal
                  style={delay(200 + i * 80)}
                  className="cf-go-step"
                  onClick={() => {
                    setStopped(true);
                    go(i);
                  }}
                >
                  <span className="cf-go-step-n" aria-hidden>
                    {i + 1}
                  </span>
                  <span className="cf-go-step-body">
                    <span className="cf-go-step-title">{s.title}</span>
                    <span className="cf-go-step-more">
                      <span>
                        <span className="cf-go-step-text">{s.text}</span>
                      </span>
                    </span>
                  </span>
                  <span aria-hidden className="cf-go-line">
                    <span
                      key={on && auto ? `run-${active}` : "still"}
                      className="cf-go-fill"
                      data-run={on && auto ? "" : undefined}
                      data-full={on && !auto ? "" : undefined}
                      data-held={held || undefined}
                      style={{ animationDuration: `${TURN_MS}ms` }}
                      onAnimationEnd={() => {
                        if (on && auto) setActive((a) => (a + 1) % STEPS.length);
                      }}
                    />
                  </span>
                </button>
              );
            })}
          </div>
          <ul className="cf-go-facts max-lg:order-3 lg:mt-8">
            {FACTS.map(({ icon: Icon, text }, i) => (
              <li key={text} data-reveal style={delay(500 + i * 80)}>
                <Icon aria-hidden size={18} strokeWidth={1.5} />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div ref={stageRef} className="cf-go-stage max-lg:order-1">
          <div aria-hidden className="cf-horizon" style={{ width: 640, height: 440, top: "16%", opacity: 0.85 }} />
          <div data-reveal className="cf-go-phone-wrap">
            <div aria-hidden className="cf-go-stub" data-on={active === 2 || undefined}>
              <span className="cf-go-stub-img" />
            </div>
            <PointerTilt max={6}>
              <Phone className="w-[min(240px,62vw)] lg:w-[min(320px,72vw)]">
                <div id="go-panel" role="tabpanel" aria-labelledby={`go-tab-${STEPS[active].id}`} className="cf-go-screens">
                  {STEPS.map((s, i) => (
                    <div key={s.id} className="cf-go-screen" data-pos={i === active ? "on" : i < active ? "past" : "next"} aria-hidden={i !== active}>
                      {s.media === "clip" ? <Clip name={s.name} label={s.label} playing={i === active} /> : <Still name={s.name} alt={s.label} />}
                    </div>
                  ))}
                </div>
              </Phone>
            </PointerTilt>
          </div>
        </div>
      </div>
    </Section>
  );
}
