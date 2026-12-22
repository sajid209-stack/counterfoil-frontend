"use client";

import { useRef } from "react";
import { Section } from "../../_components/ui";
import { Clip, Phone, Still } from "../../_components/media";
import { Head } from "./Head";
import { clamp, reduced, stickyProgress, useGlide } from "./useScrollRaf";

const STEPS = [
  { title: "Sell", body: "Sessions, lanes, seats and passes from one screen. Sell in three taps.", shot: "go-sell", label: "Selling on the Counterfoil Go till: choosing a session and adding it to the cart" },
  { title: "Book any length", body: "Drag on the lanes to book any length, hold a slot and take part payments.", shot: "go-schedule-select", label: "Dragging a new booking across Lane 3 on the Counterfoil Go schedule" },
  { title: "Ticket", body: "Print or text the ticket, with your logo and a QR code.", shot: "go-ticket", label: "A ticket on Counterfoil Go" },
  { title: "Admit", body: "Scan and admit at the gate. Groups and partial check-ins handled.", shot: "go-scan", label: "A scanned ticket on Counterfoil Go showing Let in" },
] as const;

const TITLE = "A till that keeps up with the queue.";
const LEAD = "Counterfoil Go runs on the phone or tablet you already have. Free with every plan.";

/** Pinned: scroll slides four phones past a fixed reading position; the step in front lights up. */
export function GoRail() {
  const wrap = useRef<HTMLDivElement>(null);
  const phones = useRef<(HTMLDivElement | null)[]>([]);
  const steps = useRef<(HTMLLIElement | null)[]>([]);
  const fill = useRef<HTMLSpanElement>(null);

  useGlide(() => (reduced() ? 0 : stickyProgress(wrap.current)), (p) => {
    // Each phone slows as it arrives and gathers speed as it leaves; it never quite stops, so nothing starts with a jerk.
    const at = p * (STEPS.length - 1);
    const f = at - Math.sin(at * Math.PI * 2) / (Math.PI * 2) * 0.85;
    const gap = Math.min(340, innerWidth * 0.34);
    phones.current.forEach((el, i) => {
      if (!el) return;
      const d = i - f;
      const near = clamp(1 - Math.abs(d), 0, 1);
      el.style.transform = `translate3d(${d * gap}px, ${(1 - near) * 26}px, 0) scale(${0.78 + near * 0.22})`;
      // Solid at rest: the ones behind are in shade, not see-through.
      el.style.opacity = String(d < 0 ? clamp(1.25 + d * 1.9) : clamp(2.4 - d));
      el.style.setProperty("--shade", (d > 0 ? (1 - near) * 0.72 : 0).toFixed(3));
      el.style.zIndex = String(Math.round(near * 10));
    });
    const active = Math.round(f);
    steps.current.forEach((el, i) => {
      if (!el) return;
      if (i === active) el.dataset.active = "";
      else el.removeAttribute("data-active");
    });
    if (fill.current) fill.current.style.transform = `scaleY(${p})`;
  }, 7);

  return (
    <Section id="till" className="cf-v2-go">
      {/* desktop and tablet: pinned */}
      <div ref={wrap} className="cf-v2-go-wrap hidden md:block">
        <div className="cf-v2-go-stick">
          <div className="cf-v2-go-left">
            <Head title={TITLE} lead={LEAD} />
            <div className="cf-v2-go-text">
            <span aria-hidden className="cf-v2-go-bar">
              <span ref={fill} />
            </span>
            <ol>
              {STEPS.map((s, i) => (
                <li key={s.title} ref={(el) => void (steps.current[i] = el)}>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </li>
              ))}
            </ol>
            </div>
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
      <div className="md:hidden">
        <Head title={TITLE} lead={LEAD} />
      </div>
      <ol className="mt-12 grid gap-14 md:hidden">
        {STEPS.map((s, i) => (
          <li key={s.title} className="grid gap-5">
            <div className="mx-auto w-[62%] max-w-[260px]">
              <Phone>{i === 0 ? <Clip name={s.shot} label={s.label} /> : <Still name={s.shot} alt={s.label} />}</Phone>
            </div>
            <div>
              <h3 className="cf-h3">{s.title}</h3>
              <p className="cf-body mt-2 text-[15px]">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
