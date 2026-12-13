"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Container, Heading, Section, delay } from "../_components/ui";
import { USE_CASES, USECASE_EVENT } from "../_components/siteMap";
import "../_styles/usecases.css";

/** Venue kinds as a drag-or-swipe carousel of tall photo cards. */
export function UseCases() {
  const track = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const bar = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const drag = useRef({ on: false, x: 0, left: 0, moved: 0 });

  const centre = useCallback((id: string) => {
    const el = track.current;
    const i = USE_CASES.findIndex((u) => u.id === id);
    const card = cards.current[i];
    if (!el || !card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const to = () => el.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - el.clientWidth / 2, behavior: reduce ? "auto" : "smooth" });
    to();
    // the card widens as it activates, so settle once the widths have moved
    if (!reduce) window.setTimeout(to, 700);
  }, []);

  const open = useCallback(
    (id: string) => {
      setActive(id);
      centre(id);
    },
    [centre],
  );

  useEffect(() => {
    const onEvt = (e: Event) => {
      const id = (e as CustomEvent<{ id?: string }>).detail?.id;
      if (id && USE_CASES.some((u) => u.id === id)) open(id);
    };
    window.addEventListener(USECASE_EVENT, onEvt);
    const m = /[?&]case=([\w-]+)/.exec(window.location.hash + window.location.search);
    let raf = 0;
    if (m && USE_CASES.some((u) => u.id === m[1])) raf = requestAnimationFrame(() => open(m[1]));
    return () => {
      window.removeEventListener(USECASE_EVENT, onEvt);
      cancelAnimationFrame(raf);
    };
  }, [open]);

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const p = max > 0 ? el.scrollLeft / max : 0;
    bar.current?.style.setProperty("--p", p.toFixed(4));
    const start = el.scrollLeft < 4;
    const end = el.scrollLeft > max - 4;
    setEdge((s) => (s.start === start && s.end === end ? s : { start, end }));
  };

  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const w = (cards.current[0]?.offsetWidth ?? 300) + 16;
    el.scrollBy({ left: dir * w * 2, behavior: "smooth" });
  };

  // mouse drag; touch and pen use native scrolling and snap
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = track.current!;
    drag.current = { on: true, x: e.clientX, left: el.scrollLeft, moved: 0 };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.on) return;
    const el = track.current!;
    const dx = e.clientX - d.x;
    d.moved = Math.max(d.moved, Math.abs(dx));
    if (d.moved > 5) {
      el.dataset.drag = "";
      el.scrollLeft = d.left - dx;
    }
  };
  const up = () => {
    const d = drag.current;
    if (!d.on) return;
    d.on = false;
    const el = track.current!;
    if (d.moved > 5) {
      // snap to the nearest card, then hand snapping back to the browser
      const c = el.scrollLeft + el.clientWidth / 2;
      let best = 0;
      let dist = Infinity;
      cards.current.forEach((card, i) => {
        if (!card) return;
        const k = Math.abs(card.offsetLeft + card.offsetWidth / 2 - c);
        if (k < dist) {
          dist = k;
          best = i;
        }
      });
      const card = cards.current[best];
      delete el.dataset.drag;
      if (card) el.scrollTo({ left: card.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft), behavior: "smooth" });
    }
  };

  const onCardKey = (e: KeyboardEvent<HTMLDivElement>, i: number) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open(USE_CASES[i].id);
      return;
    }
    const to = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? USE_CASES.length - 1 : -1;
    if (to < 0 || to >= USE_CASES.length) return;
    e.preventDefault();
    const card = cards.current[to];
    card?.focus({ preventScroll: true });
    if (card && track.current) track.current.scrollTo({ left: card.offsetLeft - parseFloat(getComputedStyle(track.current).paddingLeft), behavior: "smooth" });
  };

  return (
    <Section id="use-cases" bare>
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Heading
            eyebrow="Use cases"
            title="Built for the way your venue runs."
            lead="Whatever you sell by the hour, the seat or the day, Counterfoil follows the rules of your place instead of a template."
          />
          <div data-reveal style={delay(200)} className="cf-uc-nav">
            <button type="button" aria-label="Previous venues" disabled={edge.start} onClick={() => step(-1)}>
              <ArrowLeft aria-hidden size={18} strokeWidth={1.6} />
            </button>
            <button type="button" aria-label="Next venues" disabled={edge.end} onClick={() => step(1)}>
              <ArrowRight aria-hidden size={18} strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </Container>

      <div
        ref={track}
        data-reveal
        style={delay(150)}
        className="cf-uc-track"
        role="group"
        aria-roledescription="carousel"
        aria-label="Venue types"
        onScroll={onScroll}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerLeave={up}
        onPointerCancel={up}
        onClickCapture={(e) => {
          if (drag.current.moved > 5) {
            e.stopPropagation();
            e.preventDefault();
            drag.current.moved = 0;
          }
        }}
      >
        {USE_CASES.map((u, i) => (
          <div
            key={u.id}
            ref={(el) => {
              cards.current[i] = el;
            }}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${USE_CASES.length}: ${u.name}`}
            tabIndex={0}
            data-active={active === u.id || undefined}
            style={{ "--i": Math.min(i, 5) } as CSSProperties}
            className="cf-uc-card"
            onClick={() => open(u.id)}
            onKeyDown={(e) => onCardKey(e, i)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- repo photographs, lazy */}
            <img src={u.photo} alt="" loading="lazy" decoding="async" draggable={false} className="cf-uc-photo" />
            <span aria-hidden className="cf-uc-shade" />
            <div className="cf-uc-copy">
              <u.icon aria-hidden size={18} strokeWidth={1.5} className="cf-uc-icon" />
              <p className="cf-uc-kind">{u.name}</p>
              <h3 className="cf-uc-head">{u.headline}</h3>
              <ul className="cf-uc-sells">
                {u.sells.map((s, k) => (
                  <li key={s} style={{ transitionDelay: `${k * 60}ms` }}>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <p className="cf-uc-credit">Photo: {u.credit}</p>
          </div>
        ))}
      </div>

      <Container>
        <div aria-hidden className="cf-uc-progress">
          <span ref={bar} />
        </div>
      </Container>
    </Section>
  );
}
