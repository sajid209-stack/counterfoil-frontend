"use client";

import { useRef } from "react";
import { Section, SectionHead } from "../../_components/ui";
import { Clip, Phone, Still } from "../../_components/media";
import { Backdrop } from "./Backdrop";
import { clamp, reduced, stickyProgress, useScrollRaf } from "./useScrollRaf";

const STEPS = [
  { title: "Sell", body: "Sessions, lanes, seats and passes from one screen. Sell in three taps.", shot: "go-sell", label: "Selling on the Counterfoil Go till: choosing a session and adding it to the cart" },
  { title: "Book any length", body: "Drag on the lanes to book any length, hold a slot and take part payments.", shot: "go-schedule-select", label: "Dragging a new booking across Lane 3 on the Counterfoil Go schedule" },
  { title: "Ticket", body: "Print or text the ticket, with your logo and a QR code.", shot: "go-ticket", label: "A ticket on Counterfoil Go" },
  { title: "Admit", body: "Scan and admit at the gate. Groups and partial check-ins handled.", shot: "go-scan", label: "A scanned ticket on Counterfoil Go showing Let in" },
] as const;

/** Pinned: scroll slides four phones past a fixed reading position; the step in front lights up. */
export function GoRail() {
  const wrap = useRef<HTMLDivElement>(null);
  const phones = useRef<(HTMLDivElement | null)[]>([]);
  const steps = useRef<(HTMLLIElement | null)[]>([]);
  const fill = useRef<HTMLSpanElement>(null);

  useScrollRaf(() => {
    const p = reduced() ? 0 : stickyProgress(wrap.current);
    const f = p * (STEPS.length - 1);
    const gap = Math.min(340, innerWidth * 0.34);
    phones.current.forEach((el, i) => {
      if (!el) return;
      const d = i - f;
      const near = clamp(1 - Math.abs(d), 0, 1);
      el.style.transform = `translate3d(${d * gap}px, ${(1 - near) * 26}px, 0) scale(${0.78 + near * 0.22})`;
      el.style.opacity = String(d < 0 ? clamp(1 + d * 1.4) : 0.35 + near * 0.65);
      el.style.zIndex = String(Math.round(near * 10));
    });
    const active = Math.round(f);
    steps.current.forEach((el, i) => {
      if (!el) return;
      if (i === active) el.dataset.active = "";
      else el.removeAttribute("data-active");
    });
    if (fill.current) fill.current.style.transform = `scaleY(${p})`;
  });

  return (
    <Section id="till" className="!pb-0">
      <SectionHead eyebrow="Counterfoil Go" title="A till that moves at the speed of the queue." shine="the queue." lead="Sell, book any length, print or text the ticket and scan at the gate. Free with every plan." />

      {/* desktop and tablet: pinned */}
      <div ref={wrap} className="cf-v2-go-wrap hidden md:block">
        <div className="cf-v2-go-stick">
          <Backdrop kind="beams" />
          <div className="cf-v2-go-text">
            <span aria-hidden className="cf-v2-go-bar">
              <span ref={fill} />
            </span>
            <ol>
              {STEPS.map((s, i) => (
                <li key={s.title} ref={(el) => void (steps.current[i] = el)}>
                  <small>{String(i + 1).padStart(2, "0")}</small>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="cf-v2-go-phones">
            {STEPS.map((s, i) => (
              <div key={s.title} ref={(el) => void (phones.current[i] = el)} className="cf-v2-go-phone">
                <Phone>{i === 0 ? <Clip name={s.shot} label={s.label} /> : <Still name={s.shot} alt={s.label} />}</Phone>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* phone: a plain stack */}
      <ol className="mt-12 grid gap-10 md:hidden">
        {STEPS.map((s, i) => (
          <li key={s.title} className="grid gap-5">
            <div className="mx-auto w-[62%] max-w-[260px]">
              <Phone>{i === 0 ? <Clip name={s.shot} label={s.label} /> : <Still name={s.shot} alt={s.label} />}</Phone>
            </div>
            <div>
              <p className="cf-eyebrow mb-2">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="cf-h3">{s.title}</h3>
              <p className="cf-body mt-2 text-[15px]">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
