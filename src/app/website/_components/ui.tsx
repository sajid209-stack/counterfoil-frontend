import Link from "next/link";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/* The website's primitives, v8 (dark). One type scale, one 1200px column,
   generous section rhythm, hairlines instead of boxes. Sections compose these;
   nothing decorates. Spec: docs/website-v8.md. */

/** Stagger helper for `data-reveal`: `style={delay(120)}`. */
export const delay = (ms: number) => ({ "--cf-delay": `${ms}ms` }) as CSSProperties;

/** The one column: 1200px with a 20px gutter on phones, 32px from md. */
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("cf-box mx-auto w-full max-w-[1264px] px-5 md:px-8", className)}>{children}</div>;
}

/** A band of the page. `raise` is the one slightly lifted band. */
export function Section({
  id,
  tone = "bg",
  children,
  className,
  label,
  bare = false,
}: {
  id?: string;
  tone?: "bg" | "raise";
  children: ReactNode;
  className?: string;
  label?: string;
  /** No Container: the section lays out its own width. */
  bare?: boolean;
}) {
  return (
    <section
      id={id}
      aria-label={label}
      className={cn("relative scroll-mt-20 py-24 md:py-36", tone === "raise" && "bg-[var(--cf-raise)]", className)}
    >
      {bare ? children : <Container>{children}</Container>}
    </section>
  );
}

/** Eyebrow, heading, lead: how every section opens. */
export function Heading({
  eyebrow,
  title,
  lead,
  align = "left",
  as: H = "h2",
  className,
  children,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2";
  className?: string;
  /** Buttons under the lead. */
  children?: ReactNode;
}) {
  const center = align === "center";
  return (
    <div className={cn("max-w-[760px]", center && "mx-auto text-center", className)}>
      {eyebrow && (
        <p data-reveal className="cf-eyebrow mb-5">
          {eyebrow}
        </p>
      )}
      <H data-reveal style={delay(70)} className={H === "h1" ? "cf-display" : "cf-h2"}>
        {title}
      </H>
      {lead && (
        <p data-reveal style={delay(140)} className={cn("cf-lead mt-6", center && "mx-auto max-w-[620px]")}>
          {lead}
        </p>
      )}
      {children && (
        <div data-reveal style={delay(210)} className={cn("mt-9 flex flex-wrap items-center gap-3", center && "justify-center")}>
          {children}
        </div>
      )}
    </div>
  );
}

/** A heading whose words rise one after another on load (hero only). */
export function RisingWords({ text, className, as: H = "h1", start = 0, step = 45 }: { text: string; className?: string; as?: "h1" | "h2"; start?: number; step?: number }) {
  const words = text.split(" ");
  return (
    <H className={cn("cf-words", className)} aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span aria-hidden className="cf-word">
            <span style={delay(start + i * step)}>{w}</span>
          </span>
          {i < words.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </H>
  );
}

/** The site's own buttons: light primary, hairline ghost. Links, always. */
export function LinkButton({
  href,
  children,
  variant = "primary",
  size = "md",
  arrow = false,
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
  size?: "sm" | "md";
  arrow?: boolean;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("cf-btn", variant === "primary" ? "cf-btn-primary" : "cf-btn-ghost", size === "sm" && "cf-btn-sm", className)}>
      {children}
      {arrow && <Arrow />}
    </Link>
  );
}

/** The arrow that nudges on hover. */
export function Arrow() {
  return (
    <svg aria-hidden className="cf-arrow" width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M2.5 7h9M8 3.5 11.5 7 8 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** How every section opens: eyebrow and title on the left, one-sentence lead on the right.
 *  `shine` is the closing phrase of the title; it carries the slow ember shine. */
export function SectionHead({ eyebrow, title, shine, lead, className }: { eyebrow: ReactNode; title: string; shine: string; lead?: ReactNode; className?: string }) {
  const i = title.lastIndexOf(shine);
  return (
    <div className={cn("grid gap-x-8 gap-y-6 lg:grid-cols-12 lg:items-end", className)}>
      <div className="lg:col-span-7">
        <p data-reveal className="cf-eyebrow mb-5">
          {eyebrow}
        </p>
        <h2 data-reveal style={delay(70)} className="cf-h2">
          {i < 0 ? title : title.slice(0, i)}
          {i >= 0 && <span className="cf-shine">{shine}</span>}
        </h2>
      </div>
      {lead && (
        <p data-reveal style={delay(140)} className="cf-lead lg:col-span-5 lg:pb-1">
          {lead}
        </p>
      )}
    </div>
  );
}
