import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * The Rails kit (docs/rails.md): the handful of shapes every Rails page is
 * built from, so sixteen pages read as one product.
 *
 *  - Every box is the OS card (`.card-surface`). A dashboard block is a `Card`
 *    (the OS dashboard's anatomy: title and one aside inside, the body, an
 *    optional footer link); a list page titles its table with `Section` and
 *    puts the table in a `Panel`. Never a card inside a card.
 *  - Figures are one card each, with a gap and no divider lines.
 *  - Status is a dot and a word in its tone. The normal state is quiet.
 */

export type Tone = "success" | "warning" | "danger" | "info" | "neutral";

/* ------------------------------------------------------------------ Section */

/** A titled region of a page. `aside` is its one right-hand affordance: a
 *  count, a scope, or a link ("View all"). */
export function Section({
  title,
  aside,
  description,
  id,
  className,
  children,
}: {
  title: React.ReactNode;
  aside?: React.ReactNode;
  description?: React.ReactNode;
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id ? `${id}-title` : undefined} className={cn("flex min-w-0 flex-col gap-comfortable", className)}>
      <div className="flex min-h-8 flex-wrap items-end justify-between gap-x-section gap-y-inline">
        <div className="min-w-0">
          <h2 id={id ? `${id}-title` : undefined} className="text-md font-semibold tracking-title text-fg">
            {title}
          </h2>
          {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
        </div>
        {aside && <div className="flex shrink-0 items-center gap-tight text-sm text-muted">{aside}</div>}
      </div>
      {children}
    </section>
  );
}

/** "View all sales →": a section's link to the page that holds the rest. */
export function SectionLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex min-h-11 items-center gap-inline rounded-control text-sm font-medium text-fg transition-colors duration-quick hover:text-brand-foreground md:min-h-0"
    >
      {children}
      <ChevronRight size={14} strokeWidth={1.75} aria-hidden className="transition-transform duration-quick group-hover:translate-x-0.5" />
    </Link>
  );
}

/* --------------------------------------------------------------------- Card */

/**
 * A dashboard card, drawn the way the OS dashboard draws one: the title and
 * its one aside (a count, a scope, a link) inside the card, then the body,
 * then an optional quiet footer link to the page that holds the rest.
 * `padded` insets the body for prose or a chart; leave it off for rows,
 * which carry their own inset and run edge to edge for the hover wash.
 */
export function Card({
  id,
  title,
  aside,
  padded = false,
  footer,
  className,
  children,
}: {
  id: string;
  title: React.ReactNode;
  aside?: React.ReactNode;
  padded?: boolean;
  footer?: { label: string; href: string };
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-title`} className={cn("card-surface flex min-w-0 flex-col overflow-hidden", className)}>
      <div className={cn("flex min-h-8 items-baseline justify-between gap-section px-card pt-card", padded ? "pb-section" : "pb-tight")}>
        <h2 id={`${id}-title`} className="min-w-0 truncate text-md font-semibold tracking-title text-fg">
          {title}
        </h2>
        {aside && <div className="flex shrink-0 items-center gap-tight whitespace-nowrap text-sm text-muted">{aside}</div>}
      </div>
      <div className={cn("min-w-0", padded ? "px-card pb-card" : footer ? "" : "pb-tight")}>{children}</div>
      {footer && (
        <Link
          href={footer.href}
          className="group flex min-h-11 w-full items-center gap-inline px-card text-sm font-medium text-muted transition-colors duration-quick hover:text-fg focus-visible:text-fg"
        >
          <span className="min-w-0 flex-1 truncate">{footer.label}</span>
          <ChevronRight size={14} strokeWidth={1.75} aria-hidden className="shrink-0 transition-transform duration-quick group-hover:translate-x-0.5" />
        </Link>
      )}
    </section>
  );
}

/* -------------------------------------------------------------------- Panel */

/** The one container: the OS card (the same surface DataTable uses), for a
 *  list, a chart or a block of figures. Rows inside are hairline-divided;
 *  nothing inside it gets its own border or card. */
export function Panel({ className, children, as: As = "div" }: { className?: string; children: React.ReactNode; as?: "div" | "ul" | "ol" }) {
  return <As className={cn("card-surface min-w-0 overflow-hidden", className)}>{children}</As>;
}

/* ------------------------------------------------------------------ Figures */

export interface Figure {
  key: string;
  label: React.ReactNode;
  value: React.ReactNode;
  /** One quiet line under the value. */
  note?: React.ReactNode;
  /** Colours the note, never the value: a figure is read before it is judged. */
  tone?: Tone;
}

/**
 * Headline figures as a row of cards: label over value, one card each, a gap
 * between them and no divider lines. Two across on a phone (an odd last card
 * takes the full row), up to four from `lg`. The gap matches the content
 * grid below (`gap-comfortable`, `lg:gap-wide`), so a three-card band lines
 * up with a two-plus-one body.
 */
export function Figures({ items, className }: { items: Figure[]; className?: string }) {
  const cols = items.length >= 4 ? "lg:grid-cols-4" : items.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2";
  return (
    <dl className={cn("grid min-w-0 grid-cols-2 gap-comfortable lg:gap-wide", cols, className)}>
      {items.map((f, i) => (
        <div
          key={f.key}
          className={cn(
            "card-surface flex min-w-0 flex-col gap-inline p-card",
            items.length % 2 === 1 && i === items.length - 1 && "max-lg:col-span-2",
          )}
        >
          <dt className="truncate text-sm text-muted">{f.label}</dt>
          <dd className="break-words text-2xl font-semibold tracking-figure text-fg sm:text-3xl">{f.value}</dd>
          {f.note && <dd className={cn("text-sm", f.tone && f.tone !== "neutral" ? TONE_TEXT[f.tone] : "text-muted")}>{f.note}</dd>}
        </div>
      ))}
    </dl>
  );
}

/* --------------------------------------------------------------- StatusDot */

const TONE_TEXT: Record<Tone, string> = {
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  info: "text-info",
  neutral: "text-muted",
};
const TONE_DOT: Record<Tone, string> = {
  success: "bg-success-solid",
  warning: "bg-warning",
  danger: "bg-danger-solid",
  info: "bg-info",
  neutral: "bg-strong",
};
const TONE_TILE: Record<Tone, string> = {
  success: "bg-success-wash text-success",
  warning: "bg-warning-wash text-warning",
  danger: "bg-danger-wash text-danger",
  info: "bg-info-wash text-info",
  neutral: "bg-subtle text-fg-secondary",
};

/** A status: a 6px dot and the word, in its tone. No fill, no border. */
export function StatusDot({ tone, children, className }: { tone: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-tight text-sm font-medium", TONE_TEXT[tone], className)}>
      <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", TONE_DOT[tone])} />
      <span className="truncate">{children}</span>
    </span>
  );
}

/* --------------------------------------------------------------------- Rows */

/** A list of rows inside a Panel (or on its own), hairline-divided. */
export function Rows({ children, className, label }: { children: React.ReactNode; className?: string; label?: string }) {
  return (
    <ul aria-label={label} className={cn("flex flex-col divide-y divide-hairline", className)}>
      {children}
    </ul>
  );
}

const ROW = "flex min-h-14 w-full min-w-0 items-center gap-section px-card py-comfortable text-left";
const ROW_HOVER = "transition-colors duration-quick hover:bg-subtle focus-visible:bg-subtle";

/**
 * One row: an optional leading tile, a title over a meta line, and a trailing
 * block (money, status) on the right. Give it `href` or `onClick` and the whole
 * row is the target, with a hover wash and a chevron.
 */
export function Row({
  leading,
  title,
  meta,
  trailing,
  href,
  onClick,
  chevron,
  className,
  label,
}: {
  leading?: React.ReactNode;
  title: React.ReactNode;
  meta?: React.ReactNode;
  trailing?: React.ReactNode;
  href?: string;
  onClick?: () => void;
  /** Defaults to on for a row that goes somewhere. */
  chevron?: boolean;
  className?: string;
  /** Accessible name, when the title alone is not enough. */
  label?: string;
}) {
  const interactive = !!(href || onClick);
  const body = (
    <>
      {leading && <span className="shrink-0">{leading}</span>}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-base font-medium text-fg">{title}</span>
        {meta && <span className="line-clamp-2 break-words text-sm text-muted sm:line-clamp-1">{meta}</span>}
      </span>
      {trailing && <span className="flex shrink-0 flex-col items-end gap-0.5 text-right">{trailing}</span>}
      {interactive && (chevron ?? true) && <ChevronRight size={16} strokeWidth={1.75} aria-hidden className="shrink-0 text-muted" />}
    </>
  );
  return (
    <li className={cn("min-w-0", className)}>
      {href ? (
        <Link href={href} aria-label={label} className={cn(ROW, ROW_HOVER)}>
          {body}
        </Link>
      ) : onClick ? (
        <button type="button" onClick={onClick} aria-label={label} className={cn(ROW, ROW_HOVER)}>
          {body}
        </button>
      ) : (
        <div className={ROW}>{body}</div>
      )}
    </li>
  );
}

/** A quiet line in place of rows that are not there. */
export function EmptyRow({ children }: { children: React.ReactNode }) {
  return <li className="px-card py-major text-center text-base text-muted">{children}</li>;
}

/* -------------------------------------------------------------------- Tiles */

/** A 36px rounded tile carrying initials: a venue, a person, the marketplace. */
export function Initials({ name, size = "md", solid = false }: { name: string; size?: "sm" | "md"; solid?: boolean }) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-control font-semibold",
        size === "sm" ? "size-7 text-xs" : "size-9 text-sm",
        solid ? "bg-inverse text-inverse-fg" : "bg-subtle text-fg-secondary",
      )}
    >
      {letters}
    </span>
  );
}

/** A 36px tile with a glyph in a tone's wash: what kind of thing a row is. */
export function IconTile({ icon: Icon, tone = "neutral" }: { icon: LucideIcon; tone?: Tone }) {
  return (
    <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-control", TONE_TILE[tone])}>
      <Icon size={18} strokeWidth={1.75} />
    </span>
  );
}

/* ---------------------------------------------------------------- Attention */

/**
 * The rows of a "Needs attention" card. No boxes and no lines between them:
 * each item is set apart by its round toned icon and its own space, the way
 * the OS dashboard lists its activity. Put it in a `Card`.
 */
export function AttentionList({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <ul aria-label={label} className="flex min-w-0 flex-col">
      {children}
    </ul>
  );
}

/**
 * Something that needs a person: a round icon in its tone's wash, the title,
 * a line or two of why, and the action that fixes it. The whole row is the
 * link, with a hover wash. The icon carries the severity; the row stays calm,
 * in light and in dark. `toneLabel` says the severity in words for a screen
 * reader, so colour is never the only carrier.
 */
export function AttentionRow({
  icon: Icon,
  tone,
  toneLabel,
  title,
  body,
  action,
}: {
  icon: LucideIcon;
  tone: Tone;
  toneLabel?: string;
  title: React.ReactNode;
  body: React.ReactNode;
  action: { label: string; href: string };
}) {
  return (
    <li className="min-w-0">
      <Link href={action.href} className={cn("flex w-full min-w-0 items-start gap-section px-card py-comfortable text-left", ROW_HOVER)}>
        <span className={cn("mt-0.5 grid size-8 shrink-0 place-items-center rounded-full", TONE_TILE[tone])}>
          <Icon size={15} strokeWidth={1.75} aria-hidden />
          {toneLabel && <span className="sr-only">{toneLabel}</span>}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-base font-medium text-fg">{title}</span>
          <span className="break-words text-sm text-muted">{body}</span>
          <span className="mt-0.5 inline-flex items-center gap-inline text-sm font-medium text-fg-secondary">
            {action.label}
            <ChevronRight size={14} strokeWidth={1.75} aria-hidden />
          </span>
        </span>
      </Link>
    </li>
  );
}

/* ---------------------------------------------------------------------- Bar */

/**
 * A measured bar that grows in from its start edge (320ms). Segments stack
 * left to right; the rest of the track is the unused part.
 */
export function Meter({
  segments,
  label,
  className,
}: {
  segments: { value: number; className: string }[];
  /** Read in place of the drawing. */
  label: string;
  className?: string;
}) {
  return (
    <div role="img" aria-label={label} className={cn("h-2 w-full overflow-hidden rounded-full bg-subtle", className)}>
      <div className="rails-grow flex h-full w-full">
        {segments.map((s, i) => (
          <div key={i} className={cn("h-full", s.className)} style={{ width: `${Math.max(0, Math.min(1, s.value)) * 100}%` }} />
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- KeyValues */

/** Label / value pairs in two columns on a wide screen, stacked on a phone. */
export function KeyValues({ items, className }: { items: { key: string; label: React.ReactNode; value: React.ReactNode }[]; className?: string }) {
  return (
    <dl className={cn("flex flex-col divide-y divide-hairline", className)}>
      {items.map((it) => (
        <div key={it.key} className="flex min-w-0 flex-col gap-0.5 py-comfortable sm:flex-row sm:items-baseline sm:gap-section">
          <dt className="shrink-0 text-sm text-muted sm:w-44">{it.label}</dt>
          <dd className="min-w-0 break-words text-base text-fg">{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}
