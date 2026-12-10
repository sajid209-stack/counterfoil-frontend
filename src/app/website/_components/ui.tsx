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
  return <div className={cn("mx-auto w-full max-w-[1264px] px-5 md:px-8", className)}>{children}</div>;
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
      className={cn("relative scroll-mt-20 py-24 md:py-36", tone === "raise" && "cf-band", className)}
    >
      {bare ? children : <Container>{children}</Container>}
    </section>
  );
}

/** Eyebrow, heading, lead: how every section opens. */
export function Heading({
  eyebrow,
  title,
  tail,
  lead,
  align = "left",
  as: H = "h2",
  className,
  children,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  /** A grey second sentence after the title, in the same line of type. */
  tail?: string;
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
      {typeof title === "string" ? (
        <H data-reveal aria-label={tail ? `${title} ${tail}` : title} className={cn("cf-maskh", H === "h1" ? "cf-display" : "cf-h2")}>
          {title.split(" ").map((w, i, all) => (
            <Fragment key={i}>
              <span aria-hidden className="cf-mw">
                <span style={{ ["--i" as string]: i }}>{w}</span>
              </span>
              {i < all.length - 1 ? " " : ""}
            </Fragment>
          ))}
          {tail && (
            <span aria-hidden className="cf-tail">
              {" "}
              {tail.split(" ").map((w, i, all) => (
                <Fragment key={i}>
                  <span className="cf-mw">
                    <span style={{ ["--i" as string]: title.split(" ").length + i }}>{w}</span>
                  </span>
                  {i < all.length - 1 ? " " : ""}
                </Fragment>
              ))}
            </span>
          )}
        </H>
      ) : (
        <H data-reveal style={delay(70)} className={H === "h1" ? "cf-display" : "cf-h2"}>
          {title}
        </H>
      )}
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
