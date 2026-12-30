"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Crowd, type Shape } from "../_home/Crowd";
import { Foot } from "../_home/Foot";
import { MarketLink, useSay } from "../_market/client";
import { Browser, Phone, Still } from "./media";
import { RevealRoot, SmoothScroll } from "./motion";
import { Here } from "./Here";
import { Nav } from "./Nav";
import { Arrow, Container, delay } from "./ui";
import "../_styles/v2.css";
import "../_styles/v2-pages.css";
import "../_styles/v2-more.css";
import "../_styles/v2-try.css";
import "../_styles/phone.css";

/* What every inner page is built from: the home page's crowd, menu, grid and footer, a title beside one shape of the crowd,
   and a few ways to lay out what follows. Words that come in as text are said in the visitor's country. Spec: docs/website-v20.md. */

/** The shell. `form` is the shape the crowd takes beside the title. Each kind of page brings its own ending (Endings.tsx). */
export function SitePage({ form = "rush", hero, children }: { form?: Shape; hero: ReactNode; children?: ReactNode }) {
  return (
    <div id="cf-root" className="cf-root cf-v2 cf-in">
      <RevealRoot rootId="cf-root" />
      <SmoothScroll rootId="cf-root" />
      <Crowd page={form} />
      <Nav />
      <Here />
      <main>
        {hero}
        {children && <div id="body">{children}</div>}
      </main>
      <Foot />
    </div>
  );
}

export type Crumb = { label: string; href: string };

/** The page's one title. With `media` it fills a screen like the home page; without, the crowd has the right half to itself. */
export function PageHero({ crumb, title, lead, actions, note, media, small = false }: { crumb?: Crumb; title: string; lead?: string; actions?: ReactNode; note?: ReactNode; media?: ReactNode; small?: boolean }) {
  const say = useSay();
  return (
    <header id="top" className="cf-in-hero" data-media={media ? "" : undefined} data-small={small || undefined}>
      <Container>
        <div className="cf-in-hero-in">
          <div className="cf-in-copy">
            {crumb && (
              <p data-reveal className="cf-in-crumb">
                <MarketLink href={crumb.href}>
                  <Arrow />
                  {say(crumb.label)}
                </MarketLink>
              </p>
            )}
            <h1 data-reveal className="cf-display">
              {say(title)}
            </h1>
            {lead && (
              <p data-reveal style={delay(90)} className="cf-lead">
                {say(lead)}
              </p>
            )}
            {actions && (
              <div data-reveal style={delay(170)} className="cf-v2-hero-cta">
                {actions}
              </div>
            )}
            {note && (
              <p data-reveal style={delay(230)} className="cf-v2-hero-note">
                {note}
              </p>
            )}
          </div>
          {media && (
            <div data-reveal style={delay(200)} className="cf-in-hero-media">
              {media}
            </div>
          )}
        </div>
      </Container>
    </header>
  );
}

/** A stretch of the page. With a `title` it sits in the words' columns and stays in view beside what it introduces;
 *  `over` puts it on top instead, for things that need the whole width. */
export function Part({ id, title, lead, over = false, className, children }: { id?: string; title?: string; lead?: ReactNode; over?: boolean; className?: string; children: ReactNode }) {
  const say = useSay();
  return (
    <section id={id} aria-label={title && say(title)} className={cn("cf-in-part", className)}>
      <Container>
        <div className={title && !over ? "cf-in-split" : undefined}>
          {title && (
            <div className="cf-in-say">
              <h2 data-reveal className="cf-h2">
                {say(title)}
              </h2>
              {lead && (
                <div data-reveal style={delay(80)} className="cf-lead">
                  {typeof lead === "string" ? say(lead) : lead}
                </div>
              )}
            </div>
          )}
          <div className="min-w-0">{children}</div>
        </div>
      </Container>
    </section>
  );
}

export type Row = { title: string; body?: string; tag?: string; href?: string; end?: ReactNode };

/** Large lines, one under another. A line with an `href` is one link. */
export function Rows({ items }: { items: Row[] }) {
  const say = useSay();
  return (
    <ul className="cf-in-rows">
      {items.map((r, i) => {
        const inner = (
          <>
            <span className="cf-in-row-title">
              {say(r.title)}
              {r.tag && <small>{say(r.tag)}</small>}
            </span>
            {r.body && <span className="cf-in-row-body">{say(r.body)}</span>}
            {r.end ?? (r.href && <Arrow />)}
          </>
        );
        return (
          <li key={r.title} data-reveal style={delay(Math.min(i, 5) * 60)}>
            {r.href ? (
              <SiteLink href={r.href} className="cf-in-row">
                {inner}
              </SiteLink>
            ) : (
              <div className="cf-in-row">{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Short facts in three columns, set as plain text. */
export function Facts({ items }: { items: { title: string; body: string }[] }) {
  const say = useSay();
  return (
    <ul className="cf-in-facts">
      {items.map((p, i) => (
        <li key={p.title} data-reveal style={delay((i % 3) * 80)}>
          <h3>{say(p.title)}</h3>
          <p>{say(p.body)}</p>
        </li>
      ))}
    </ul>
  );
}

/** A link inside the site keeps the visitor's country; one outside it opens in a new tab. */
export function SiteLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return href.startsWith("/") ? (
    <MarketLink href={href} className={className}>
      {children}
    </MarketLink>
  ) : (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export type ShotSpec = { kind: "browser" | "phone" | "paper"; name: string; alt: string };

/** A real capture: a desktop screen in a window, a phone in its case, a receipt as it prints. */
export function Shot({ shot, eager = false, sizes }: { shot: ShotSpec; eager?: boolean; sizes?: string }) {
  const img = <Still name={shot.name} alt={shot.alt} eager={eager} sizes={sizes} />;
  if (shot.kind === "phone") return <Phone className="cf-in-phone">{img}</Phone>;
  if (shot.kind === "paper") return <div className="cf-in-paper">{img}</div>;
  return <Browser>{img}</Browser>;
}
