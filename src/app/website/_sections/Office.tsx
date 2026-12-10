"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { Container, Heading, Section, delay } from "../_components/ui";
import { Browser, Clip, Still } from "../_components/media";
import { ExpandOnScroll, useInView, useReducedMotion } from "../_components/motion";

const TABS = [
  { id: "calendar", label: "Calendar", caption: "Drag across the calendar to book any length. Capacity and prices follow.", kind: "clip", name: "os-calendar", alt: "Dragging across the Counterfoil calendar to open the new booking panel" },
  { id: "orders", label: "Orders", caption: "Every order, filtered by status, channel or date, in one list.", kind: "clip", name: "os-orders", alt: "Filtering the Counterfoil orders list" },
  { id: "analytics", label: "Analytics", caption: "Revenue, attendance and busy hours for every venue.", kind: "still", name: "os-analytics", alt: "The Counterfoil analytics page with revenue and attendance charts" },
  { id: "customers", label: "Customers", caption: "Visits, spend and notes in one record per guest.", kind: "still", name: "os-customer", alt: "A customer record in Counterfoil with visits, spend and notes" },
] as const;

export function Office() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touched, setTouched] = useState(false);
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const glide = useRef<HTMLSpanElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const inView = useInView(wrap, { once: false, margin: "0px", threshold: 0.35 });

  const place = useCallback(() => {
    const t = tabs.current[active];
    const g = glide.current;
    if (!t || !g) return;
    g.style.transform = `translateX(${t.offsetLeft}px)`;
    g.style.width = `${t.offsetWidth}px`;
  }, [active]);
  useEffect(() => {
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [place]);

  // Autoplay is driven by the active tab's fill: when its 6 s animation ends,
  // the next tab takes over. Pausing the animation pauses the tour exactly.
  const autoplay = !touched && !reduce;
  const running = autoplay && inView && !paused;
  const advance = () => setActive((a) => (a + 1) % TABS.length);

  const pick = (i: number, focus = false) => {
    setTouched(true);
    setActive(i);
    if (focus) tabs.current[i]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const n = TABS.length;
    if (e.key === "ArrowRight") pick((active + 1) % n, true);
    else if (e.key === "ArrowLeft") pick((active + n - 1) % n, true);
    else if (e.key === "Home") pick(0, true);
    else if (e.key === "End") pick(n - 1, true);
    else return;
    e.preventDefault();
  };

  return (
    <Section id="office" tone="raise" bare>
      <Container>
        <Heading align="center" eyebrow="Counterfoil OS" title="See the whole day from one place." lead="Bookings, money, people and stock, live, for every venue you run." />
        <div data-reveal style={delay(200)} className="mt-12 flex justify-center">
          <div role="tablist" aria-label="Office views" onKeyDown={onKey} className="relative inline-flex max-w-full overflow-x-auto rounded-full bg-[var(--cf-raise-2)] p-1 shadow-[inset_0_0_0_1px_var(--cf-line)]">
            <span
              ref={glide}
              aria-hidden
              className="absolute bottom-1 left-0 top-1 rounded-full bg-[rgb(255_255_255/0.1)] shadow-[inset_0_0_0_1px_var(--cf-line-strong)] transition-[transform,width] duration-[450ms] ease-[var(--cf-ease)]"
            />
            {TABS.map((t, i) => (
              <button
                key={t.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                id={`office-tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={active === i}
                aria-controls="office-panel"
                tabIndex={active === i ? 0 : -1}
                onClick={() => pick(i)}
                className={cn("relative z-10 h-11 rounded-full px-2.5 text-[13px] font-medium transition-colors duration-200 min-[400px]:px-3.5 min-[400px]:text-[14px] sm:px-5 sm:text-[15px]", active === i ? "text-[var(--cf-fg)]" : "text-[var(--cf-body)] hover:text-[var(--cf-fg)]")}
              >
                {autoplay && active === i && (
                  <span aria-hidden className="cf-tab-fill" data-running={running || undefined} onAnimationEnd={(e) => e.animationName.includes("cf-tab-run") && advance()} />
                )}
                <span className="relative">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div
          ref={wrap}
          data-reveal
          style={delay(260)}
          className="mx-auto mt-10 max-w-[1200px]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <ExpandOnScroll>
          <Browser>
            <div id="office-panel" role="tabpanel" aria-labelledby={`office-tab-${TABS[active].id}`} className="relative h-full w-full">
              {TABS.map((t, i) => (
                <div key={t.id} aria-hidden={active !== i} className={cn("absolute inset-0 transition-[opacity,transform,filter] duration-[800ms] ease-[var(--cf-ease)]", active === i ? "scale-100 opacity-100 blur-0" : "scale-[1.02] opacity-0 blur-sm")}>
                  {t.kind === "clip" ? <Clip name={t.name} playing={active === i} label={t.alt} /> : <Still name={t.name} alt={t.alt} />}
                </div>
              ))}
            </div>
          </Browser>
          </ExpandOnScroll>
          <p aria-live="polite" className="cf-body mt-6 text-center">
            {TABS[active].caption}
          </p>
        </div>
      </Container>
    </Section>
  );
}
