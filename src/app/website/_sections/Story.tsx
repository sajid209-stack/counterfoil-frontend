"use client";

import { useCallback, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { Container, Heading } from "../_components/ui";
import { Browser, Clip, Phone, Still } from "../_components/media";
import { scrollToTarget, useScrollProgress } from "../_components/motion";
import "../_styles/story.css";

/* "From booking to the gate". Four steps on the left, the matching screen on the
   right. Every step title stays readable; only the open step shows its sentence,
   so the list reads like a list instead of a row of faded text. The screen
   changes with a short crossfade, no blur, no scaling, no giant numerals. */
const STEPS = [
  { title: "Book", body: "A guest picks a time online or at the desk. The calendar shows only what fits." },
  { title: "Pay", body: "Cash, card, bKash or Bangla QR. Part payments and balances are tracked to the taka." },
  { title: "Ticket", body: "A QR ticket on their phone and a receipt with your logo, in one tap." },
  { title: "Check in", body: "Scan at the gate. Groups, re-entry and no-shows handled on the spot." },
] as const;

const PHONES = [
  { name: "go-cart", alt: "The Counterfoil Go cart: items, totals and payment methods" },
  { name: "go-ticket", alt: "The Counterfoil Go ticket screen with a QR code" },
  { name: "go-scan", alt: "Counterfoil Go at the gate: a scanned ticket showing Let in, General Admission, Adult" },
] as const;

function StepMedia({ i, active }: { i: number; active: boolean }) {
  if (i === 0) {
    return (
      <Browser className="w-full">
        <Clip name="os-calendar" playing={active} label="Dragging across the Counterfoil calendar to open a new booking panel" />
      </Browser>
    );
  }
  const p = PHONES[i - 1];
  return (
    <Phone className="cf-st-phone">
      <Still name={p.name} alt={p.alt} />
    </Phone>
  );
}

function Step({ i, title, body, active, onClick }: { i: number; title: string; body: string; active: boolean; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-current={active ? "step" : undefined} aria-expanded={active} data-active={active || undefined} className="cf-st-step">
      <span className="cf-st-n">{i + 1}</span>
      <span className="block min-w-0">
        <span className={cn("cf-h3 block transition-colors duration-300", active ? "text-[var(--cf-fg)]" : "text-[var(--cf-body)]")}>{title}</span>
        <span className="cf-st-body">
          <span>
            <span className="cf-body block pt-1.5 text-[15px] leading-[1.55]">{body}</span>
          </span>
        </span>
      </span>
    </button>
  );
}

export function Story() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const last = useRef(0);

  const onChange = useCallback((p: number) => {
    const idx = Math.min(STEPS.length - 1, Math.floor(p * STEPS.length));
    if (idx !== last.current) {
      last.current = idx;
      setActive(idx);
    }
  }, []);
  useScrollProgress(ref, { from: "top", onChange });

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const y = top + ((i + 0.5) / STEPS.length) * (el.offsetHeight - window.innerHeight);
    scrollToTarget(y);
  };

  return (
    <section id="story" aria-label="From booking to the gate" className="relative pt-24 md:pt-36">
      {/* Phones: no sticky. Each step, then its screen. */}
      <Container className="md:hidden">
        <Heading title="From booking to the gate" lead="Every sale follows the same four steps, whoever makes it." />
        <ol className="mt-12 flex flex-col gap-14">
          {STEPS.map((s, i) => (
            <li key={s.title} data-reveal>
              <div className="flex items-start gap-4">
                <span className="cf-st-n" data-on>
                  {i + 1}
                </span>
                <div>
                  <h3 className="cf-h3">{s.title}</h3>
                  <p className="cf-body mt-1">{s.body}</p>
                </div>
              </div>
              <div className="cf-st-stage cf-st-stage-flow mt-6">
                {i === 0 ? (
                  <Browser className="w-full">
                    <Clip name="os-calendar" label="Dragging across the Counterfoil calendar to open a new booking panel" />
                  </Browser>
                ) : (
                  <Phone className="w-[210px]">
                    <Still name={PHONES[i - 1].name} alt={PHONES[i - 1].alt} />
                  </Phone>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Container>

      {/* md+: a tall track with one sticky stage. */}
      <div ref={ref} className="relative hidden h-[320vh] md:block">
        <div className="sticky top-[11vh]">
          <Container>
            <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
              <div>
                <Heading title="From booking to the gate" lead="Every sale follows the same four steps, whoever makes it." />
                <div className="relative mt-10">
                  <div aria-hidden className="absolute bottom-2 left-[13px] top-2 w-px bg-[var(--cf-line)]">
                    <div className="h-full w-full origin-top bg-[var(--cf-accent)]" style={{ transform: "scaleY(var(--cf-p, 0))" }} />
                  </div>
                  <ol className="relative flex flex-col gap-1">
                    {STEPS.map((s, i) => (
                      <li key={s.title}>
                        <Step i={i} title={s.title} body={s.body} active={active === i} onClick={() => goTo(i)} />
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="cf-st-stage">
                <div aria-hidden className="cf-st-glow" />
                {STEPS.map((s, i) => (
                  <div key={s.title} aria-hidden={active !== i} data-state={active === i ? "active" : "idle"} className="cf-st-item">
                    <StepMedia i={i} active={active === i} />
                  </div>
                ))}
                <p aria-hidden className="cf-st-cap">
                  <span>Step {active + 1} of {STEPS.length}</span>
                  <span>{STEPS[active].title}</span>
                </p>
              </div>
            </div>
          </Container>
        </div>
      </div>
    </section>
  );
}
