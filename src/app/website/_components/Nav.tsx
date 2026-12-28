"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { ArrowRight, ChevronDown, Menu, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { LinkButton } from "./ui";
import { Still } from "./media";
import { scrollToTarget } from "./motion";
import { COMPANY, COMPARE, PLATFORM, RESOURCES, railsFor, solutionHref, useCases, type LinkItem, type Status } from "./siteMap";
import { MarketLink, useLocal, useMarket } from "../_market/client";
import { MARKETS, MARKET_COOKIE, MARKET_NAME, isMarket, swap, to } from "../_market/market";
import "../_styles/nav.css";

/* v15 nav. Behaviour from v9 (transparent at the top, a floating glass pill once
   the page moves, an ember progress hairline, steps away on a fast scroll down)
   plus ONE shared mega-menu panel that morphs between triggers and a phone sheet.
   The panel's size and position are written straight to CSS variables from refs
   (no state per frame). Spec: docs/website-v15.md "Nav (A)". */

/** The same page for the other country. The choice is kept, so an address without a country in it opens on it next time. */
export function Country({ long = false }: { long?: boolean }) {
  const path = usePathname();
  const market = useMarket();
  return (
    <div role="group" aria-label="Country" className="cf-nv-country" data-long={long || undefined}>
      {MARKETS.map((m) => {
        const next = swap(path, m);
        return (
          <Link
            key={m}
            href={next.startsWith(`/website/${m}`) ? next : `/website/${m}`}
            scroll={false}
            prefetch={false}
            aria-current={m === market ? "true" : undefined}
            aria-label={MARKET_NAME[m]}
            title={MARKET_NAME[m]}
            onClick={() => {
              document.cookie = `${MARKET_COOKIE}=${m}; path=/; max-age=31536000; samesite=lax`;
            }}
          >
            {long ? MARKET_NAME[m] : m.toUpperCase()}
          </Link>
        );
      })}
    </div>
  );
}

/** The part of `href` after this page's own address, if that is where it points: "/website/us#rails" is "#rails" on that page. */
export function onThisPage(href: string) {
  const [path, hash] = href.split("#");
  return hash && path === window.location.pathname ? `#${hash}` : null;
}

/** This country's home page. Read from the address, because it is asked for outside React. */
const home = () => {
  const m = window.location.pathname.split("/")[2] ?? "";
  return `/website/${isMarket(m) ? m : "us"}`;
};

/** Go to a section through the smooth scroller, or to the home page if it is not on this one. */
export function goTo(hash: string) {
  if (document.querySelector(hash)) scrollToTarget(hash);
  else window.location.href = `${home()}${hash}`;
}

/** The home page and the contact page each have a place to book; from any other page it is the contact page. */
export function bookDemo() {
  const here = ["#demo", "#book"].find((id) => document.querySelector(id));
  if (here) scrollToTarget(here);
  else window.location.href = `${home()}/contact#book`;
}

type MenuId = "platform" | "solutions" | "resources" | "compare" | "company";
const WIDE = "min(1080px, calc(100vw - 32px))";
const MENUS: { id: MenuId; label: string; width: string }[] = [
  { id: "platform", label: "Platform", width: WIDE },
  { id: "solutions", label: "Solutions", width: WIDE },
  { id: "resources", label: "Resources", width: "min(600px, calc(100vw - 32px))" },
  { id: "compare", label: "Compare", width: "min(600px, calc(100vw - 32px))" },
  { id: "company", label: "Company", width: "min(600px, calc(100vw - 32px))" },
];
const LISTS: Record<"resources" | "compare" | "company", LinkItem[]> = { resources: RESOURCES, compare: COMPARE, company: COMPANY };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** One link, whatever it points at: an anchor on this page, a page in this app, or the company's site. */
function MenuLink({ href, className, onGo, children, style }: { href: string; className?: string; onGo: () => void; children: ReactNode; style?: CSSProperties }) {
  const market = useMarket();
  if (href.startsWith("#")) {
    return (
      <a
        href={href}
        className={className}
        style={style}
        onClick={(e: MouseEvent) => {
          e.preventDefault();
          onGo();
          goTo(href);
        }}
      >
        {children}
      </a>
    );
  }
  if (href.startsWith("/")) {
    const at = to(market, href);
    return (
      <Link
        href={at}
        className={className}
        style={style}
        onClick={(e) => {
          onGo();
          const here = onThisPage(href);
          if (!here) return;
          e.preventDefault();
          goTo(here);
        }}
      >
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className} style={style} onClick={onGo}>
      {children}
    </a>
  );
}

function StatusPill({ status }: { status?: Status }) {
  if (!status) return null;
  return (
    <span className="cf-nv-pill" data-tone={status === "upcoming" ? "soon" : "beta"}>
      {status === "beta" ? "Beta" : "Upcoming"}
    </span>
  );
}

/** A menu entry: a link, or (upcoming) plain muted text. */
function Entry({ item, icon: Icon, onGo, compact = false }: { item: LinkItem; icon?: LucideIcon; onGo: () => void; compact?: boolean }) {
  const inner = (
    <>
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="inline-flex items-center gap-2">
          {Icon && <Icon aria-hidden size={15} strokeWidth={1.7} className="cf-nv-ico" />}
          <span className="text-[14px] font-medium leading-tight text-[var(--cf-fg)]">{item.title}</span>
        </span>
        <StatusPill status={item.status} />
      </span>
      {item.desc && <span className={cn("mt-1 block text-[12.5px] leading-snug text-[var(--cf-body)]", compact ? "line-clamp-3" : "line-clamp-2")}>{item.desc}</span>}
    </>
  );
  if (!item.href) {
    return (
      <div className="cf-nv-row cf-nv-muted" data-upcoming>
        {inner}
      </div>
    );
  }
  return (
    <MenuLink href={item.href} className="cf-nv-row" onGo={onGo}>
      {inner}
    </MenuLink>
  );
}

function PlatformPanel({ onGo }: { onGo: () => void }) {
  const groups = useLocal(PLATFORM);
  const rails = railsFor(useMarket());
  return (
    <div className="grid grid-cols-[220px_1fr] gap-5">
      <div className="self-start">
      <MenuLink href="/website/platform" className="cf-nv-feature" onGo={onGo}>
        <span className="cf-nv-feature-img h-[132px] flex-none">
          <Still name="os-dashboard" alt="" className="absolute left-0 top-0 h-auto! w-[185%]! max-w-none" />
        </span>
        <span className="relative block p-4 pt-3">
          <span className="flex items-center justify-between text-[15px] font-medium text-[var(--cf-fg)]">
            Platform overview
            <ArrowRight aria-hidden size={16} strokeWidth={1.7} className="text-[var(--cf-accent-text)]" />
          </span>
          <span className="mt-1 block text-[12.5px] leading-snug text-[var(--cf-body)]">The four pillars of running an experience business, under one roof.</span>
        </span>
      </MenuLink>
      <section aria-labelledby="cf-nv-rails" className="cf-nv-rails">
        <p id="cf-nv-rails" className="px-4 pb-1.5 text-[15px] font-medium text-[var(--cf-fg)]">
          Counterfoil {rails.title}
          <span className="mt-1 block text-[12.5px] font-normal leading-snug text-[var(--cf-body)]">{rails.blurb}</span>
        </p>
        <ul>
          {rails.items.map((it) => (
            <li key={it.title}>
              <MenuLink href={it.href!} className="cf-nv-row flex! items-center gap-2.5 px-4!" onGo={onGo}>
                <it.icon aria-hidden size={15} strokeWidth={1.7} className="cf-nv-ico" />
                <span className="text-[14px] font-medium leading-tight text-[var(--cf-fg)]">{it.title}</span>
              </MenuLink>
            </li>
          ))}
        </ul>
      </section>
      </div>
      <div className="grid grid-cols-4 gap-x-2">
        {groups.map((g) => (
          <div key={g.title} className="min-w-0">
            <p className="px-2.5 pb-2 text-[13px] font-medium text-[var(--cf-fg)]">
              {g.title}
              <span className="mt-0.5 block text-[12px] font-normal leading-snug text-[var(--cf-faint)]">{g.blurb}</span>
            </p>
            <ul className="flex flex-col">
              {g.items.map((it) => (
                <li key={it.title}>
                  <Entry item={it} icon={it.icon} onGo={onGo} compact />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function SolutionsPanel({ onGo }: { onGo: () => void }) {
  const cases = useCases(useMarket());
  return (
    <div className="grid grid-cols-[220px_1fr] gap-5">
      <MenuLink href="/website/solutions" className="cf-nv-feature" onGo={onGo}>
        <span className="cf-nv-feature-img">
          {/* eslint-disable-next-line @next/next/no-img-element -- the repo's own demo photograph */}
          <img src={cases.find((u) => u.id === "play")!.photo} alt="" loading="lazy" decoding="async" className="block h-full w-full object-cover" />
        </span>
        <span className="relative block p-4 pt-3">
          <span className="flex items-center justify-between text-[15px] font-medium text-[var(--cf-fg)]">
            Every kind of venue
            <ArrowRight aria-hidden size={16} strokeWidth={1.7} className="text-[var(--cf-accent-text)]" />
          </span>
          <span className="mt-1 block text-[12.5px] leading-snug text-[var(--cf-body)]">Nine kinds of place that sell time.</span>
        </span>
      </MenuLink>
      <ul className="grid grid-cols-3 gap-x-2 gap-y-0.5 self-start">
        {cases.map((u) => (
          <li key={u.id}>
            <MarketLink href={solutionHref(u.id)} className="cf-nv-row" onClick={onGo}>
              <span className="flex items-center gap-2">
                <u.icon aria-hidden size={15} strokeWidth={1.7} className="cf-nv-ico" />
                <span className="text-[14px] font-medium leading-tight text-[var(--cf-fg)]">{u.name}</span>
              </span>
              <span className="mt-1 block line-clamp-2 text-[12.5px] leading-snug text-[var(--cf-body)]">{u.line}</span>
            </MarketLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ListPanel({ items, onGo }: { items: LinkItem[]; onGo: () => void }) {
  return (
    <ul className="grid grid-cols-2 gap-x-2 gap-y-0.5">
      {items.map((it) => (
        <li key={it.title}>
          <Entry item={it} onGo={onGo} />
        </li>
      ))}
    </ul>
  );
}

/** Phone sheet: one accordion per menu. */
function Accordion({ id, label, open, onToggle, index, children }: { id: string; label: string; open: boolean; onToggle: () => void; index: number; children: ReactNode }) {
  return (
    <div className="cf-nv-acc cf-nv-s-item border-b border-[var(--cf-line)]" data-open={open} style={{ ["--i" as string]: index } as CSSProperties}>
      <button type="button" aria-expanded={open} aria-controls={`cf-nv-acc-${id}`} onClick={onToggle} className="flex min-h-14 w-full items-center justify-between text-left text-[22px] font-medium tracking-[-0.025em] text-[var(--cf-fg)]">
        {label}
        <ChevronDown aria-hidden size={20} strokeWidth={1.7} className="cf-nv-chev opacity-70" />
      </button>
      <div id={`cf-nv-acc-${id}`} className="cf-nv-accbody" role="region" aria-label={label}>
        <div inert={!open}>
          <div className="pb-4">{children}</div>
        </div>
      </div>
    </div>
  );
}

const sheetRow = "cf-nv-s-link flex min-h-11 items-start gap-3 rounded-lg py-2.5";

function SheetEntry({ item, icon: Icon, j, onGo }: { item: LinkItem; icon?: LucideIcon; j: number; onGo: () => void }) {
  const style = { ["--j" as string]: j } as CSSProperties;
  const body = (
    <>
      {Icon && <Icon aria-hidden size={18} strokeWidth={1.6} className="mt-0.5 shrink-0 text-[var(--cf-body)]" />}
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2 text-[16px] font-medium text-[var(--cf-fg)]">
          {item.title}
          <StatusPill status={item.status} />
        </span>
        {item.desc && <span className="mt-0.5 block text-[14px] leading-snug text-[var(--cf-body)]">{item.desc}</span>}
      </span>
    </>
  );
  if (!item.href) {
    return (
      <div className={cn(sheetRow, "opacity-60")} style={style}>
        {body}
      </div>
    );
  }
  return (
    <MenuLink href={item.href} className={sheetRow} style={style} onGo={onGo}>
      {body}
    </MenuLink>
  );
}

export function Nav() {
  const market = useMarket();
  const cases = useCases(market);
  const platform = useLocal(PLATFORM);
  const lists = useLocal(LISTS);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [acc, setAcc] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [last, setLast] = useState(0);

  const lastY = useRef(0);
  const navRef = useRef<HTMLElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const trigRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pricingRef = useRef<HTMLAnchorElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<number | null>(null);
  const pinned = useRef(false);
  const openTimer = useRef(0);
  const closeTimer = useRef(0);

  /* scroll: discrete flips only, never per frame */
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const y = window.scrollY;
      const dy = y - lastY.current;
      setScrolled(y > 24);
      if (Math.abs(dy) > 6) {
        setHidden(dy > 0 && y > 480);
        lastY.current = y;
      }
    };
    const on = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  /* ── the shared panel ──────────────────────────────────────────────────── */
  /** Write the panel's width, height, x and nub x for menu `i` as CSS variables. */
  const layout = useCallback((i: number) => {
    const nav = navRef.current;
    const pop = popRef.current;
    const c = contentRefs.current[i];
    const t = trigRefs.current[i];
    if (!nav || !pop || !c || !t) return;
    const nr = nav.getBoundingClientRect();
    const tr = t.getBoundingClientRect();
    const w = c.offsetWidth;
    const h = Math.min(c.offsetHeight, Math.max(240, window.innerHeight - nr.bottom - 40));
    const cx = tr.left + tr.width / 2 - nr.left;
    // v2 keeps the panel on the page's grid: the open bar carries the margins as padding, the pill already ends on them.
    const pad = nav.closest(".cf-v2") && nav.dataset.pill !== "true" ? parseFloat(getComputedStyle(nav).paddingLeft) : 0;
    const inset = clamp(pad, 0, Math.max(0, (nr.width - w) / 2));
    const x = w > nr.width ? (nr.width - w) / 2 : clamp(cx - w / 2, inset, nr.width - w - inset);
    pop.style.setProperty("--nv-w", `${w}px`);
    pop.style.setProperty("--nv-h", `${h}px`);
    pop.style.setProperty("--nv-x", `${x}px`);
    pop.style.setProperty("--nv-nub", `${cx - 6}px`);
  }, []);

  const clearTimers = () => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
  };

  const show = useCallback(
    (i: number) => {
      const pop = popRef.current;
      if (pop && openRef.current === null) {
        // coming from closed: set the panel in place at once, then let it fade in
        pop.dataset.snap = "true";
        requestAnimationFrame(() => requestAnimationFrame(() => delete pop.dataset.snap));
      }
      layout(i);
      openRef.current = i;
      setLast(i);
      setOpen(i);
    },
    [layout],
  );

  const close = useCallback((returnFocus = false) => {
    clearTimers();
    const was = openRef.current;
    pinned.current = false;
    openRef.current = null;
    setOpen(null);
    if (returnFocus && was !== null) trigRefs.current[was]?.focus();
  }, []);

  const scheduleClose = useCallback(() => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
    if (pinned.current) return;
    closeTimer.current = window.setTimeout(() => close(), 180);
  }, [close]);

  useEffect(() => () => clearTimers(), []);

  /* a menu has no business staying open once the page starts moving into a pill (or away) */
  const flips = useRef({ scrolled, hidden });
  useEffect(() => {
    if (flips.current.scrolled !== scrolled || flips.current.hidden !== hidden) {
      flips.current = { scrolled, hidden };
      close();
    }
  }, [scrolled, hidden, close]);

  /* Esc, outside click, resize while open */
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const a = document.activeElement;
      const inside = !!a && (!!popRef.current?.contains(a) || trigRefs.current.includes(a as HTMLButtonElement));
      close(inside);
    };
    const onDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) close();
    };
    const onResize = () => {
      if (openRef.current !== null) layout(openRef.current);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", onResize);
    };
  }, [open, close, layout]);

  const focusFirst = (i: number) =>
    requestAnimationFrame(() => {
      contentRefs.current[i]?.querySelector<HTMLElement>("a[href]")?.focus();
    });

  const links = (i: number) => Array.from(contentRefs.current[i]?.querySelectorAll<HTMLElement>("a[href]") ?? []);
  const stops = () => [...trigRefs.current, pricingRef.current].filter(Boolean) as HTMLElement[];

  const enter = (i: number, e: { pointerType: string }) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(openTimer.current);
    if (openRef.current === i) return;
    if (openRef.current !== null) show(i);
    else openTimer.current = window.setTimeout(() => show(i), 80);
  };
  const leave = (e: { pointerType: string }) => {
    if (e.pointerType === "mouse") scheduleClose();
  };

  const onTriggerClick = (i: number) => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
    if (openRef.current === i) {
      if (pinned.current) close();
      else pinned.current = true; // opened by hover: the click keeps it open
      return;
    }
    pinned.current = true;
    show(i);
  };

  const onTriggerKey = (i: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      pinned.current = true;
      show(i);
      focusFirst(i);
    } else if (e.key === "Tab" && !e.shiftKey && openRef.current === i) {
      const first = links(i)[0];
      if (first) {
        e.preventDefault();
        first.focus();
      }
    } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      const all = stops();
      const at = all.indexOf(e.currentTarget);
      const next = all[(at + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length];
      e.preventDefault();
      next.focus();
      const ni = trigRefs.current.indexOf(next as HTMLButtonElement);
      if (openRef.current !== null) {
        if (ni >= 0) show(ni);
        else close();
      }
    }
  };

  const onPanelKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || openRef.current === null) return;
    const i = openRef.current;
    const l = links(i);
    if (!l.length) return;
    if (e.shiftKey && document.activeElement === l[0]) {
      e.preventDefault();
      trigRefs.current[i]?.focus();
    } else if (!e.shiftKey && document.activeElement === l[l.length - 1]) {
      e.preventDefault();
      const all = stops();
      const next = all[all.indexOf(trigRefs.current[i] as HTMLElement) + 1];
      close();
      next?.focus();
    }
  };

  const onNavBlur = (e: FocusEvent) => {
    const to = e.relatedTarget as Node | null;
    if (to && !navRef.current?.contains(to)) close();
  };

  /* ── phone sheet ───────────────────────────────────────────────────────── */
  const closeSheet = useCallback(() => {
    setSheet(false);
    setAcc(null);
  }, []);

  useEffect(() => {
    if (!sheet) return;
    const esc = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        closeSheet();
        burgerRef.current?.focus();
      }
    };
    const mq = window.matchMedia("(min-width: 1024px)");
    const grow = () => mq.matches && closeSheet();
    window.addEventListener("keydown", esc);
    mq.addEventListener("change", grow);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", esc);
      mq.removeEventListener("change", grow);
      document.documentElement.style.overflow = "";
    };
  }, [sheet, closeSheet]);

  const pill = scrolled && !sheet;

  return (
    <header data-site-nav className="cf-nv sticky top-0 z-50 h-[72px]" data-hidden={hidden && !sheet && open === null}>
      <div className="cf-nv-inner">
        <nav ref={navRef} aria-label="Website" onBlur={onNavBlur} data-pill={pill} data-sheet={sheet} className={cn("cf-nv-bar mx-auto flex items-center gap-6", pill && "backdrop-blur-xl backdrop-saturate-150")}>
          <Link href={`/website/${market}`} aria-label="Counterfoil home" onClick={closeSheet} className="flex min-h-11 shrink-0 items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-counterfoil-dark.png" alt="Counterfoil" className="h-5 w-auto" />
          </Link>

          <ul className="hidden items-center lg:flex" onPointerLeave={leave}>
            {MENUS.map((m, i) => (
              <li key={m.id}>
                <button
                  ref={(el) => {
                    trigRefs.current[i] = el;
                  }}
                  type="button"
                  id={`cf-nv-t-${m.id}`}
                  aria-expanded={open === i}
                  aria-controls={`cf-nv-p-${m.id}`}
                  aria-haspopup="true"
                  className="cf-nv-item"
                  onPointerEnter={(e) => enter(i, e)}
                  onClick={() => onTriggerClick(i)}
                  onKeyDown={(e) => onTriggerKey(i, e)}
                >
                  {m.label}
                  <ChevronDown aria-hidden size={14} strokeWidth={1.8} className="cf-nv-chev" />
                </button>
              </li>
            ))}
            <li>
              <Link
                ref={pricingRef}
                href={`/website/${market}/pricing`}
                className="cf-nv-item cf-nv-plain"
                onPointerEnter={(e) => e.pointerType === "mouse" && scheduleClose()}
                onClick={() => close()}
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                    const all = stops();
                    const next = all[(all.indexOf(e.currentTarget) + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length];
                    e.preventDefault();
                    next.focus();
                  }
                }}
              >
                Pricing
              </Link>
            </li>
          </ul>

          <div className="ml-auto hidden items-center gap-1.5 lg:flex">
            <Country />
            <Link href="/sign-in" className="cf-nv-signin">
              Sign in
            </Link>
            <span className="hidden xl:block">
              <button type="button" onClick={bookDemo} className="cf-btn cf-btn-ghost cf-btn-sm">
                Book a demo
              </button>
            </span>
            <LinkButton href="/sign-up" size="sm">
              Start free
            </LinkButton>
          </div>

          <button
            ref={burgerRef}
            type="button"
            aria-expanded={sheet}
            aria-controls="cf-nv-sheet"
            aria-label={sheet ? "Close menu" : "Open menu"}
            onClick={() => (sheet ? closeSheet() : setSheet(true))}
            className="ml-auto grid h-11 w-11 place-items-center rounded-lg text-[var(--cf-fg)] lg:hidden"
          >
            {sheet ? <X size={22} strokeWidth={1.8} /> : <Menu size={22} strokeWidth={1.8} />}
          </button>

          <span aria-hidden className="cf-nv-prog">
            <span />
          </span>

          {/* the one shared panel */}
          <div ref={popRef} className="cf-nv-pop hidden lg:block" data-open={open !== null} onPointerEnter={(e) => e.pointerType === "mouse" && window.clearTimeout(closeTimer.current)} onPointerLeave={leave}>
            <div className="cf-nv-shell backdrop-blur-2xl backdrop-saturate-150" onKeyDown={onPanelKey} inert={open === null}>
              {MENUS.map((m, i) => (
                <div
                  key={m.id}
                  id={`cf-nv-p-${m.id}`}
                  ref={(el) => {
                    contentRefs.current[i] = el;
                  }}
                  role="region"
                  aria-labelledby={`cf-nv-t-${m.id}`}
                  className="cf-nv-c"
                  data-state={i === last ? "active" : i < last ? "before" : "after"}
                  inert={i !== last}
                  style={{ width: m.width }}
                >
                  {m.id === "platform" ? <PlatformPanel onGo={close} /> : m.id === "solutions" ? <SolutionsPanel onGo={close} /> : <ListPanel items={lists[m.id]} onGo={close} />}
                </div>
              ))}
            </div>
            <span aria-hidden className="cf-nv-nub" />
          </div>
        </nav>
      </div>

      {/* phone sheet */}
      <div id="cf-nv-sheet" hidden={!sheet} className="cf-nv-sheet lg:hidden">
        <div className="cf-nv-sheet-scroll">
          {MENUS.map((m, i) => (
            <Accordion key={m.id} id={m.id} label={m.label} index={i} open={acc === m.id} onToggle={() => setAcc(acc === m.id ? null : m.id)}>
              {m.id === "platform" &&
                [...platform.slice(0, 3), { ...railsFor(market), title: "Counterfoil Rails" }, ...platform.slice(3)].map((g, gi) => (
                  <div key={g.title} className={cn(gi > 0 && "mt-3")}>
                    <p className="cf-nv-s-link pb-1 text-[13px] font-medium text-[var(--cf-faint)]" style={{ ["--j" as string]: gi * 3 } as CSSProperties}>
                      {g.title}
                    </p>
                    {g.items.map((it, k) => (
                      <SheetEntry key={it.title} item={it} icon={it.icon} j={gi * 3 + k + 1} onGo={closeSheet} />
                    ))}
                  </div>
                ))}
              {m.id === "solutions" &&
                cases.map((u, k) => (
                  <MarketLink
                    key={u.id}
                    href={solutionHref(u.id)}
                    className={sheetRow}
                    style={{ ["--j" as string]: k } as CSSProperties}
                    onClick={closeSheet}
                  >
                    <u.icon aria-hidden size={18} strokeWidth={1.6} className="mt-0.5 shrink-0 text-[var(--cf-body)]" />
                    <span className="min-w-0">
                      <span className="block text-[16px] font-medium text-[var(--cf-fg)]">{u.name}</span>
                      <span className="mt-0.5 block text-[14px] leading-snug text-[var(--cf-body)]">{u.line}</span>
                    </span>
                  </MarketLink>
                ))}
              {(m.id === "resources" || m.id === "compare" || m.id === "company") && lists[m.id].map((it, k) => <SheetEntry key={it.title} item={it} j={k} onGo={closeSheet} />)}
            </Accordion>
          ))}
          <div className="cf-nv-s-item border-b border-[var(--cf-line)]" style={{ ["--i" as string]: MENUS.length } as CSSProperties}>
            <Link
              href={`/website/${market}/pricing`}
              onClick={closeSheet}
              className="flex min-h-14 items-center text-[22px] font-medium tracking-[-0.025em] text-[var(--cf-fg)]"
            >
              Pricing
            </Link>
          </div>
        </div>
        <div className="cf-nv-sheet-foot cf-nv-s-item" style={{ ["--i" as string]: MENUS.length + 1 } as CSSProperties}>
          <LinkButton href="/sign-up" className="w-full">
            Start free
          </LinkButton>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              className="cf-btn cf-btn-ghost w-full"
              onClick={() => {
                closeSheet();
                bookDemo();
              }}
            >
              Book a demo
            </button>
            <LinkButton href="/sign-in" variant="ghost" className="w-full">
              Sign in
            </LinkButton>
          </div>
          <Country long />
        </div>
      </div>
    </header>
  );
}
