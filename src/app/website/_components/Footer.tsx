"use client";

import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { Container, LinkButton, delay } from "./ui";
import { bookDemo, goTo, onThisPage } from "./Nav";
import { FOOTER, LEGAL, PAYMENT_METHODS, SOCIAL } from "./siteMap";
import { AvailabilityText, BangladeshText, IpText, OtherMarksText, TrademarkText } from "./notices";
import "../_styles/footer.css";

/* v15 footer. Spec: docs/website-v15.md "Footer (A)". Everything it lists comes
   from siteMap.ts. */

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

/** `band`: the closing line and buttons above the links. A page that already ends on them turns it off. */
export function Footer({ band = true }: { band?: boolean } = {}) {
  return (
    <footer className="relative overflow-hidden border-t border-[var(--cf-line)]">
      <Container>
        {/* top band */}
        {band ? (
        <div className="flex flex-col gap-8 border-b border-[var(--cf-line)] py-14 md:flex-row md:items-end md:justify-between md:py-20">
          <p className="max-w-[640px] text-[clamp(30px,4.4vw,52px)] font-medium leading-[1.06] tracking-[-0.035em] text-[var(--cf-fg)]">The system for the places that sell time.</p>
          <div className="flex flex-wrap items-center gap-3">
            <LinkButton href="/sign-up">Start free</LinkButton>
            <button type="button" onClick={bookDemo} className="cf-btn cf-btn-ghost">
              Book a demo
            </button>
          </div>
        </div>
        ) : null}

        {/* link columns */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-12 md:grid-cols-3 lg:grid-cols-5">
          {FOOTER.map((col, i) => (
            <nav key={col.title} aria-label={col.title} data-reveal style={delay(i * 70)}>
              <p className="text-[14px] font-medium text-[var(--cf-fg)]">{col.title}</p>
              <ul className="mt-3 flex flex-col">
                {col.links.map((l) => (
                  <li key={l.title}>
                    {!l.href ? (
                      <span className="cf-ft-link" data-soon>
                        {l.title}
                        <span className="cf-ft-pill" data-tone="soon">
                          Upcoming
                        </span>
                      </span>
                    ) : (
                      <FooterLink href={l.href} title={l.title} status={l.status} />
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* payments */}
        <div data-reveal style={delay(360)} className="flex flex-col gap-3 border-t border-[var(--cf-line)] py-7 md:flex-row md:items-center md:gap-6">
          <p className="text-[14px] text-[var(--cf-faint)]">Pay with</p>
          <ul className="flex flex-wrap gap-2">
            {PAYMENT_METHODS.map((m) => (
              <li key={m} className="cf-ft-pay">
                {m}
              </li>
            ))}
          </ul>
        </div>

        {/* legal and socials */}
        <div className="flex flex-col gap-4 border-t border-[var(--cf-line)] py-5 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-1 md:flex-row md:flex-wrap md:items-center md:gap-x-6">
            <p className="text-[13.5px] text-[var(--cf-faint)]">© 2026 Counterfoil, Inc. All Rights Reserved.</p>
            <ul className="flex flex-wrap gap-x-5">
              {LEGAL.map((l) => (
                <li key={l.title}>
                  <a href={l.href} className="inline-flex min-h-11 items-center text-[13.5px] text-[var(--cf-body)] transition-colors hover:text-[var(--cf-fg)] md:min-h-8">
                    {l.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <ul className="-mx-2.5 flex md:mx-0 md:-mr-2.5">
            {SOCIAL.map((s) => (
              <li key={s.name}>
                <a href={s.href} aria-label={s.name} target="_blank" rel="noopener noreferrer" className="cf-ft-social">
                  {SOCIAL_ICON[s.name]}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <LegalNotices />
      </Container>

      {/* The wordmark fills from outline to solid as the page runs out. */}
      <div className="cf-wordmark-wrap overflow-hidden">
        <p aria-hidden className="cf-wordmark">
          counterfoil
        </p>
      </div>
    </footer>
  );
}

/* The small print. Closed, it is one quiet line that says who runs the service here;
   "See more" opens the full notices. The wording lives in ./notices.tsx. */
export function LegalNotices() {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <section aria-label="Legal notices" className="border-t border-[var(--cf-line)] py-3 md:py-2">
      <div className="flex items-center gap-4 text-[12.5px] leading-6 text-[var(--cf-faint)]">
        <p className="min-w-0 flex-1 truncate">
          {open ? "Legal notices" : "Operated in Bangladesh by Ternary Limited (RJSC C-199910/2025, BIN 006988321-0102). All trademarks belong to their owners. Availability varies by country."}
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
              <TrademarkText />
            </p>
            <p>
              <OtherMarksText />
            </p>
            <p>
              <AvailabilityText />
            </p>
            <p>
              <BangladeshText />
            </p>
            <p>
              <IpText />
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FooterLink({ href, title, status }: { href: string; title: string; status?: "beta" | "upcoming" }) {
  const body = (
    <>
      {title}
      {status === "beta" && <span className="cf-ft-pill">Beta</span>}
    </>
  );
  if (href.startsWith("#")) {
    return (
      <a
        href={href}
        className="cf-ft-link"
        onClick={(e) => {
          e.preventDefault();
          goTo(href);
        }}
      >
        {body}
      </a>
    );
  }
  if (href.startsWith("/")) {
    return (
      <Link
        href={href}
        className="cf-ft-link"
        onClick={(e) => {
          const here = onThisPage(href);
          if (!here) return;
          e.preventDefault();
          goTo(here);
        }}
      >
        {body}
      </Link>
    );
  }
  return (
    <a href={href} className="cf-ft-link">
      {body}
    </a>
  );
}
