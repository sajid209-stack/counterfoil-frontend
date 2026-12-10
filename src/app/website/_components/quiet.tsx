"use client";

import Link from "next/link";
import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { cn } from "@/lib/cn";

/* v12 "Quiet" — the one grammar every section uses. Spec: docs/website-v12.md.

   <Section title="Sell at every counter." tail="Tickets, sessions and lanes from one till.">
     <Panel cols={3}>
       <Cell title="The till." body="Tap, take payment, print." href="/pos">{fragment}</Cell>
       …
     </Panel>
   </Section>

   - Section: the band, its two-tone heading, generous rhythm. Nothing else.
   - Panel: hairline-ruled cells on one surface. Cells are separated by 1px rules,
     never floated as cards.
   - Cell: a stage (the live fragment, cropped, fading into the panel) over a
     caption written as one sentence — **Title.** grey continuation — and a round
     arrow into the live demo route that does that thing. A cursor spotlight
     follows the pointer; the fragment comes up from quiet to full colour on hover. */

/** The page column: 1328px panels at 1440 (Linear's measure), 20px gutters on phones. */
export function Wrap({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1440px] px-5 md:px-14", className)}>{children}</div>;
}

/** Two-tone heading: a white statement, then a grey second sentence. Lines blur in. */
export function Title({ title, tail, as: H = "h2", className }: { title: string; tail?: string; as?: "h1" | "h2"; className?: string }) {
  return (
    <H data-reveal className={cn("cf-q-title", H === "h1" ? "cf-q-h1" : "cf-q-h2", className)}>
      <span className="cf-q-line">{title}</span>
      {tail && (
        <>
          {" "}
          <span className="cf-q-line cf-q-tail">{tail}</span>
        </>
      )}
    </H>
  );
}

export function Section({
  id,
  title,
  tail,
  children,
  className,
  head,
}: {
  id?: string;
  title: string;
  tail?: string;
  children?: ReactNode;
  className?: string;
  /** Anything that sits on the heading row's right (a toggle, a link). */
  head?: ReactNode;
}) {
  return (
    <section id={id} aria-label={title} className={cn("cf-q-section relative scroll-mt-20", className)}>
      <Wrap>
        <div className="flex flex-wrap items-end justify-between gap-6 md:px-8">
          <Title title={title} tail={tail} className="max-w-[640px]" />
          {head}
        </div>
        {children && <div className="mt-12 md:mt-16">{children}</div>}
      </Wrap>
    </section>
  );
}

/** Hairline-ruled cells on one surface. `cols` is the desktop column count. */
export function Panel({ cols = 3, children, className }: { cols?: 1 | 2 | 3 | 4; children: ReactNode; className?: string }) {
  return (
    <div data-reveal className={cn("cf-q-panel", `cf-q-cols-${cols}`, className)}>
      {children}
    </div>
  );
}

/** Set the spotlight position on the hovered element (no React state, no re-render). */
function spot(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

export function Cell({
  title,
  body,
  href,
  children,
  span = 1,
  stage = "default",
  className,
  stageClassName,
}: {
  /** Bold lead-in, ending in a full stop: "The till." */
  title: string;
  /** The grey continuation: one short sentence. */
  body: string;
  /** A live demo route that does this thing (e.g. /pos, /scan, /dashboard). */
  href?: string;
  /** The fragment. */
  children?: ReactNode;
  /** Columns spanned on desktop. */
  span?: 1 | 2 | 3;
  /** Stage height: default 360/400px, tall 480/520px, short 260/300px. */
  stage?: "default" | "tall" | "short";
  className?: string;
  stageClassName?: string;
}) {
  return (
    <div onPointerMove={spot} className={cn("cf-q-cell group/cell", span > 1 && `cf-q-span-${span}`, className)}>
      <div className={cn("cf-q-stage", `cf-q-stage-${stage}`, stageClassName)}>{children}</div>
      <div className="cf-q-caption">
        <p>
          <strong>{title}</strong> {body}
        </p>
        {href && (
          <Link href={href} aria-label={`${title.replace(/\.$/, "")}: open the live demo`} className="cf-q-go">
            <ArrowGlyph />
          </Link>
        )}
      </div>
    </div>
  );
}

export function ArrowGlyph({ size = 14 }: { size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 14 14" fill="none">
      <path d="M2.5 7h9M8 3.5 11.5 7 8 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Pill buttons: light primary, quiet secondary. Links, always. */
export function Pill({ href, children, variant = "primary", size = "md", className }: { href: string; children: ReactNode; variant?: "primary" | "quiet"; size?: "sm" | "md"; className?: string }) {
  return (
    <Link href={href} className={cn("cf-q-pill", variant === "primary" ? "cf-q-pill-primary" : "cf-q-pill-quiet", size === "sm" && "cf-q-pill-sm", className)}>
      {children}
    </Link>
  );
}

/** Stagger for data-reveal children. */
export const stagger = (ms: number) => ({ "--cf-delay": `${ms}ms` }) as CSSProperties;
