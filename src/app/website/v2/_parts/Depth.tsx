"use client";

import { useRef } from "react";
import { Section, SectionHead } from "../../_components/ui";
import { Still } from "../../_components/media";
import { clamp, reduced, useScrollRaf } from "./useScrollRaf";

const PANES = [
  { still: "os-analytics", title: "Revenue, charted", body: "Sales, places sold and no-shows against last week.", alt: "The Counterfoil OS analytics page with a revenue chart", depth: 0.5, cls: "cf-v2-pane-a" },
  { still: "os-calendar-panel", title: "Drag to book", body: "Drag across any span and book exactly what fits it.", alt: "The Counterfoil calendar with the new booking panel open", depth: 1.1, cls: "cf-v2-pane-b" },
  { still: "os-customer", title: "People, remembered", body: "Every visit, spend and note in one record.", alt: "A customer record with visits, spend and notes", depth: 0.8, cls: "cf-v2-pane-c" },
  { still: "os-memberships", title: "Members, renewed", body: "Plans, renewals, and who is about to lapse.", alt: "The memberships list with plan and renewal state", depth: 1.4, cls: "cf-v2-pane-d" },
] as const;

/** Four real OS screens that drift at different speeds as you scroll, so the page reads as depth. */
export function Depth() {
  const root = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLElement | null)[]>([]);
  useScrollRaf(() => {
    const r = root.current?.getBoundingClientRect();
    if (!r) return;
    const t = reduced() ? 0 : clamp((innerHeight - r.top) / (innerHeight + r.height)) - 0.5;
    els.current.forEach((el, i) => el && (el.style.transform = `translate3d(0, ${(-t * PANES[i].depth * 120).toFixed(1)}px, 0)`));
  });
  return (
    <Section id="office" className="overflow-hidden">
      <SectionHead eyebrow="Counterfoil OS" title="The whole day, in one calm view." shine="one calm view." lead="Bookings, money, people and stock, live, for every venue you run." />
      <div ref={root} className="cf-v2-panes mt-14 md:mt-20">
        {PANES.map((p, i) => (
          <figure key={p.still} ref={(el) => void (els.current[i] = el)} data-reveal className={`cf-v2-pane ${p.cls}`}>
            <div className="cf-v2-pane-frame">
              <Still name={p.still} alt={p.alt} className="object-left-top" />
            </div>
            <figcaption>
              <b>{p.title}</b>
              {p.body}
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
