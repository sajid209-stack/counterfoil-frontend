"use client";

import { useCallback, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { Container, Heading } from "../_components/ui";
import { Browser, Clip, Phone, Still } from "../_components/media";
import { RollingNumber, scrollToTarget, useScrollProgress } from "../_components/motion";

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
    <Phone className="w-[calc(min(500px,58vh)*0.4613)] min-w-[190px]">
      <Still name={p.name} alt={p.alt} />
    </Phone>
  );
}

function Step({ i, title, body, active, onClick }: { i: number; title: string; body: string; active: boolean; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "step" : undefined}
      className={cn("flex w-full items-start gap-4 py-3.5 pl-6 text-left transition-opacity duration-500", active ? "opacity-100" : "opacity-40 hover:opacity-70")}
    >
      <span
        className={cn(
          "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[13px] font-medium transition-colors duration-500",
          active ? "border-[var(--cf-accent)] bg-[var(--cf-accent)] text-[#0a0a09]" : "border-[var(--cf-line-strong)] text-[var(--cf-fg)]",
        )}
      >
        {i + 1}
      </span>
      <span className="block">
        <span className="cf-h3 block">{title}</span>
        <span className="cf-body mt-1 block text-[15px] leading-[1.5]">{body}</span>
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
      {/* Phones: no sticky. Each step, then its media. */}
      <Container className="md:hidden">
        <Heading title="From booking to the gate" lead="Every sale follows the same four steps, whoever makes it." />
        <ol className="mt-12 flex flex-col gap-14">
          {STEPS.map((s, i) => (
            <li key={s.title} data-reveal>
              <div className="flex items-start gap-4">
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[var(--cf-accent)] bg-[var(--cf-accent)] text-[13px] font-medium text-[#0a0a09]">{i + 1}</span>
                <div>
                  <h3 className="cf-h3">{s.title}</h3>
                  <p className="cf-body mt-1">{s.body}</p>
                </div>
              </div>
              <div className="mt-6 flex justify-center">
                {i === 0 ? (
                  <Browser className="w-full">
                    <Clip name="os-calendar" label="Dragging across the Counterfoil calendar to open a new booking panel" />
                  </Browser>
                ) : (
                  <Phone className="w-[220px]">
                    <Still name={PHONES[i - 1].name} alt={PHONES[i - 1].alt} />
                  </Phone>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Container>

      {/* md+: a tall track with one sticky stage. */}
      <div ref={ref} className="relative hidden h-[400vh] md:block">
        <div className="sticky top-[12vh]">
          <Container>
            <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
              <div>
                <Heading title="From booking to the gate" lead="Every sale follows the same four steps, whoever makes it." />
                <div className="relative mt-10">
                  <div aria-hidden className="absolute bottom-0 left-0 top-0 w-0.5 rounded-full bg-[var(--cf-line)]">
                    <div className="h-full w-full origin-top rounded-full bg-[var(--cf-accent)]" style={{ transform: "scaleY(var(--cf-p, 0))" }} />
                  </div>
                  <ol>
                    {STEPS.map((s, i) => (
                      <li key={s.title}>
                        <Step i={i} title={s.title} body={s.body} active={active === i} onClick={() => goTo(i)} />
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
              <div className="relative h-[min(500px,58vh)] w-full" style={{ ["--cf-step" as string]: active }}>
                <div aria-hidden className="cf-story-glow" />
                <div aria-hidden className="cf-story-num">
                  <RollingNumber value={String(active + 1).padStart(2, "0")} />
                </div>
                {STEPS.map((s, i) => (
                  <div
                    key={s.title}
                    aria-hidden={active !== i}
                    data-state={active === i ? "active" : i < active ? "past" : "next"}
                    className="cf-stage-item absolute inset-0 flex items-center justify-center"
                  >
                    <StepMedia i={i} active={active === i} />
                  </div>
                ))}
              </div>
            </div>
          </Container>
        </div>
      </div>
    </section>
  );
}
