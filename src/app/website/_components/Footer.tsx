"use client";

import { useId, useState, type ReactNode } from "react";
import { MarketLink, useMarket, useTo } from "../_market/client";
import { goTo, onThisPage } from "./Nav";
import { AvailabilityText, BangladeshText, IpText, OtherMarksText, TrademarkText, UnitedStatesText } from "./notices";
import "../_styles/footer.css";

/* Parts of the footer (_home/Foot.tsx): the social marks, one link, and the small print. */

const ICON = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

/* lucide ships no brand marks, so these four are drawn to its 24px stroke grid. */
export const SOCIAL_ICON: Record<string, ReactNode> = {
  X: (
    <svg {...ICON}>
      <path d="M4 4h4l12 16h-4z" />
      <path d="M4.5 19.5 10.5 13.5M13.5 10.5 19.5 4.5" />
    </svg>
  ),
  LinkedIn: (
    <svg {...ICON}>
      <rect x="3" y="3" width="18" height="18" rx="3.5" />
      <path d="M8 11v5M8 8v.01M12 16v-5M12 13.5a2.5 2.5 0 0 1 5 0V16" />
    </svg>
  ),
  GitHub: (
    <svg {...ICON}>
      <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
    </svg>
  ),
  Instagram: (
    <svg {...ICON}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5v.01" />
    </svg>
  ),
};

/* The small print. Closed, it is one quiet line that says who runs the service here;
   "See more" opens the full notices. The wording lives in ./notices.tsx. */
export function LegalNotices() {
  const [open, setOpen] = useState(false);
  const id = useId();
  const us = useMarket() === "us";
  return (
    <section aria-label="Legal notices" className="border-t border-[var(--cf-line)] py-3 md:py-2">
      <div className="flex items-center gap-4 text-[12.5px] leading-6 text-[var(--cf-faint)]">
        <p className="min-w-0 flex-1 truncate">
          {open ? "Legal notices" : us ? "Counterfoil, Inc., 222 Broadway, New York, NY 10038. All trademarks belong to their owners. Availability varies by country." : "Operated in Bangladesh by Ternary Limited (RJSC C-199910/2025, BIN 006988321-0102). All trademarks belong to their owners. Availability varies by country."}
        </p>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap text-[var(--cf-body)] transition-colors hover:text-[var(--cf-fg)] md:min-h-9"
        >
          {open ? "See less" : "See more"}
          <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}>
            <path d="M2.5 4.5 6 8l3.5-3.5" />
          </svg>
        </button>
      </div>
      <div id={id} className="cf-ft-notes" data-open={open || undefined} inert={!open}>
        <div>
          <div className="pb-6 pt-3 text-[12.5px] leading-[1.7] text-[var(--cf-faint)] lg:columns-2 lg:gap-14 [&>p]:mb-4 [&>p]:break-inside-avoid-column [&>p:last-child]:mb-0">
            <p>
              <TrademarkText us={us} />
            </p>
            <p>
              <OtherMarksText />
            </p>
            <p>
              <AvailabilityText />
            </p>
            {us ? (
              <p>
                <UnitedStatesText />
              </p>
            ) : (
              <>
                <p>
                  <BangladeshText />
                </p>
                <p>
                  <IpText />
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FooterLink({ href, title, status }: { href: string; title: string; status?: "beta" | "upcoming" }) {
  const at = useTo();
  const body = (
    <>
      {title}
      {status === "beta" && <span className="cf-ft-pill">Beta</span>}
    </>
  );
  if (href.startsWith("/")) {
    return (
      <MarketLink
        href={href}
        className="cf-ft-link"
        onClick={(e) => {
          const here = onThisPage(at(href));
          if (!here) return;
          e.preventDefault();
          goTo(here);
        }}
      >
        {body}
      </MarketLink>
    );
  }
  return (
    <a href={href} className="cf-ft-link">
      {body}
    </a>
  );
}
