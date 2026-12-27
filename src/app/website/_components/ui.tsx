import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { MarketLink } from "../_market/client";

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
    <MarketLink href={href} className={cn("cf-btn", variant === "primary" ? "cf-btn-primary" : "cf-btn-ghost", size === "sm" && "cf-btn-sm", className)}>
      {children}
      {arrow && <Arrow />}
    </MarketLink>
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
