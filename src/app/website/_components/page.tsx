import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { RevealRoot, SmoothScroll } from "./motion";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import { Arrow, Container, delay } from "./ui";
import { Demo } from "../_sections/Demo";
import "../_styles/page.css";

/* v18: the kit every inner page of the website is built from. Spec: docs/website-v18.md.
   One shell (nav, smooth scroll, reveals, footer), one hero, and a handful of
   blocks: rows of real product beside plain copy, hairline point lists, related
   links and long-form prose. Inner pages close on the same Book a demo section
   as the home page, so the nav's "Book a demo" always has somewhere to land. */

/** The shell of an inner page. `demo` adds the Book a demo section before the footer. */
export function SitePage({ children, demo = true }: { children: ReactNode; demo?: boolean }) {
  return (
    <div id="cf-root" className="cf-root">
      <RevealRoot rootId="cf-root" />
      <SmoothScroll rootId="cf-root" />
      <div aria-hidden className="cf-grain" />
      <Nav />
      <main>
        {children}
        {demo && <Demo />}
      </main>
      <Footer />
    </div>
  );
}

export type Crumb = { label: string; href?: string };

/** Where this page sits. The last crumb is the page itself and is not a link. */
export function Crumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="cf-pg-crumbs" data-reveal>
      <ol>
        <li>
          <Link href="/website">Home</Link>
        </li>
        {items.map((c, i) => (
          <li key={i}>
            <span aria-hidden className="cf-pg-crumb-sep">
              /
            </span>
            {i === items.length - 1 ? (
              <span aria-current="page">{c.label}</span>
            ) : c.href ? (
              <Link href={c.href}>{c.label}</Link>
            ) : (
              <span>{c.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * How every inner page opens: crumbs, eyebrow, the page's one h1, a lead and
 * actions. `media` sits beside the copy on wide screens and under it on phones;
 * `wide` puts it full-width under the copy instead (big product shots).
 */
export function PageHero({
  crumbs,
  eyebrow,
  title,
  lead,
  actions,
  media,
  wide = false,
  className,
}: {
  crumbs?: Crumb[];
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
  media?: ReactNode;
  wide?: boolean;
  className?: string;
}) {
  const side = Boolean(media) && !wide;
  return (
    <header className={cn("cf-pg-hero", className)}>
      <Container>
        {crumbs && <Crumbs items={crumbs} />}
        <div className={cn(side && "cf-pg-hero-split")}>
          <div className="cf-pg-hero-copy">
            {eyebrow && (
              <p data-reveal className="cf-eyebrow mb-5">
                {eyebrow}
              </p>
            )}
            <h1 data-reveal style={delay(70)} className="cf-display cf-pg-title">
              {title}
            </h1>
            {lead && (
              <p data-reveal style={delay(140)} className="cf-lead mt-6 max-w-[620px]">
                {lead}
              </p>
            )}
            {actions && (
              <div data-reveal style={delay(210)} className="mt-9 flex flex-wrap items-center gap-3">
                {actions}
              </div>
            )}
          </div>
          {media && (
            <div data-reveal style={delay(240)} className={cn("cf-pg-hero-media", wide && "cf-pg-hero-media-wide")}>
              {media}
            </div>
          )}
        </div>
      </Container>
    </header>
  );
}

/**
 * Real product beside plain copy. Rows alternate with `flip`. `points` are short
 * hairline-separated lines under the body, not cards.
 */
export function FeatureRow({
  eyebrow,
  title,
  body,
  points,
  media,
  flip = false,
  id,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  body: ReactNode;
  points?: { title: string; body?: string }[];
  media: ReactNode;
  flip?: boolean;
  id?: string;
}) {
  return (
    <div id={id} className={cn("cf-pg-row", flip && "cf-pg-row-flip")}>
      <div className="cf-pg-row-copy">
        {eyebrow && (
          <p data-reveal className="cf-eyebrow mb-4">
            {eyebrow}
          </p>
        )}
        <h2 data-reveal style={delay(60)} className="cf-pg-h">
          {title}
        </h2>
        <div data-reveal style={delay(120)} className="cf-body mt-4">
          {body}
        </div>
        {points && points.length > 0 && (
          <ul data-reveal style={delay(180)} className="cf-pg-points mt-7">
            {points.map((p) => (
              <li key={p.title}>
                <span className="cf-pg-point-title">{p.title}</span>
                {p.body && <span className="cf-pg-point-body">{p.body}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div data-reveal style={delay(160)} className="cf-pg-row-media">
        {media}
      </div>
    </div>
  );
}

/** A grid of short facts divided by hairlines (never boxed cards). */
export function Points({ items, cols = 3 }: { items: { title: string; body: string; icon?: ReactNode }[]; cols?: 2 | 3 | 4 }) {
  return (
    <ul className={cn("cf-pg-grid", cols === 2 && "cf-pg-grid-2", cols === 4 && "cf-pg-grid-4")}>
      {items.map((p, i) => (
        <li key={p.title} data-reveal style={delay((i % cols) * 70)}>
          {p.icon && <span className="cf-pg-grid-icon">{p.icon}</span>}
          <h3 className="cf-pg-grid-title">{p.title}</h3>
          <p className="cf-pg-grid-body">{p.body}</p>
        </li>
      ))}
    </ul>
  );
}

/** Links to neighbouring pages. Each row is one link with an arrow. */
export function Related({ title = "Keep exploring", items }: { title?: string; items: { title: string; desc?: string; href: string }[] }) {
  return (
    <div className="cf-pg-related">
      <h2 data-reveal className="cf-pg-h">
        {title}
      </h2>
      <ul className="mt-8">
        {items.map((it, i) => (
          <li key={it.href} data-reveal style={delay(i * 60)}>
            <SiteLink href={it.href} className="cf-pg-related-link">
              <span className="cf-pg-related-title">{it.title}</span>
              {it.desc && <span className="cf-pg-related-desc">{it.desc}</span>}
              <Arrow />
            </SiteLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A link that is a Next Link inside the site and a plain anchor (new tab) outside it. */
export function SiteLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

/** Long-form text (legal, about). Styles plain h2/h3/p/ul/ol children. */
export function Prose({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("cf-prose", className)}>{children}</div>;
}

/** A band inside an inner page: same rhythm as the home page's sections. */
export function Band({ children, tone = "bg", id, className, label }: { children: ReactNode; tone?: "bg" | "raise"; id?: string; className?: string; label?: string }) {
  return (
    <section id={id} aria-label={label} className={cn("cf-pg-band", tone === "raise" && "bg-[var(--cf-raise)]", className)}>
      <Container>{children}</Container>
    </section>
  );
}
