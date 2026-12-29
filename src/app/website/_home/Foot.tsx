"use client";

import { useId, useState } from "react";
import { usePhone } from "../_components/motion";
import { Container, delay } from "../_components/ui";
import { useLocal, useMarket } from "../_market/client";
import { to } from "../_market/market";
import { FooterLink, LegalNotices, SOCIAL_ICON } from "../_components/Footer";
import { FOOTER, LEGAL, SOCIAL, payWith } from "../_components/siteMap";

/** On a phone the columns fold to a line each: phone.css does the folding. The links, without lines or boxes, and under them the crowd takes its seats and spells the name (Crowd.tsx, `#name`).
 *  The plain text name only shows where the crowd cannot run. */
export function Foot() {
  const market = useMarket();
  const columns = useLocal(FOOTER);
  const pay = payWith(market);
  const phone = usePhone(), id = useId();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <footer className="cf-v2-foot">
      <Container>
        <div className="cf-v2-foot-links">
          {columns.map((col, i) => (
            <nav key={col.title} aria-label={col.title} data-reveal style={delay(i * 70)} data-open={open === i || undefined}>
              <p>
                {phone ? (
                  <button type="button" aria-expanded={open === i} aria-controls={`${id}-${i}`} onClick={() => setOpen(open === i ? null : i)}>
                    {col.title}
                    <i aria-hidden />
                  </button>
                ) : (
                  col.title
                )}
              </p>
              <ul id={`${id}-${i}`}>
                {col.links.map((l) => (
                  <li key={l.title}>
                    {l.href ? (
                      <FooterLink href={l.href} title={l.title} status={l.status} />
                    ) : (
                      <span className="cf-ft-link" data-soon>
                        {l.title}
                        <span className="cf-ft-pill" data-tone="soon">Upcoming</span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="cf-v2-foot-end">
          <div className="cf-v2-foot-row">
            <p>Pay with {pay.slice(0, -1).join(", ")} or {pay.at(-1)?.toLowerCase()}.</p>
            <ul className="cf-v2-foot-social">
              {SOCIAL.map((s) => (
                <li key={s.name}>
                  <a href={s.href} aria-label={s.name} target="_blank" rel="noopener noreferrer" className="cf-ft-social">
                    {SOCIAL_ICON[s.name]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="cf-v2-foot-row">
            <p>© 2026 Counterfoil, Inc. All Rights Reserved.</p>
            <ul className="cf-v2-foot-legal">
              {LEGAL.map((l) => (
                <li key={l.title}>
                  <a href={to(market, l.href!)}>{l.title}</a>
                </li>
              ))}
            </ul>
          </div>
          <LegalNotices />
        </div>
      </Container>
      <div id="name" aria-hidden className="cf-v2-foot-name">
        <p>counterfoil</p>
      </div>
    </footer>
  );
}
