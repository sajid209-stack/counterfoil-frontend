"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Moon, MoreHorizontal, Settings, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Logo, LogoMark, SegmentedControl } from "@/components/ui";
import { NAV_IDLE, NAV_PARENT_OF_SELECTED, NAV_SELECTED, NAV_SELECTED_ICON } from "@/components/ui/navStyles";
import { BarTitleContext } from "@/lib/barTitle";
import { cn } from "@/lib/cn";
import { BusinessTile, PhoneSheet, PhoneSheetHead, SHEET_EXIT_MS } from "@/app/(os)/_components/mobile/PhoneSheet";
import { MARKETPLACE } from "../_lib/data";
import { RAILS_NAV, RAILS_SETTINGS, railsGroupOf, railsIsAt, type RailsDestination } from "../_lib/nav";
import { Initials } from "./kit";

const noop = () => () => {};
const ENVIRONMENT = "Production";

/**
 * Counterfoil Rails' frame (docs/rails.md, shell).
 *
 * Desktop: the OS anatomy, made quieter. A 240px rail on the chrome ground
 * (the product, the marketplace as a plain line, the places, a way back), a
 * glass bar carrying the page's title on the left and, on the right, which
 * environment this panel points at and the account. Appearance and the way
 * back to Counterfoil live behind the account, not as a toggle in the bar.
 *
 * Phone: a slim bar with the product, the page's large title in the page, and
 * the OS's floating dock at the foot (Overview, Sales, Venues, Settlement,
 * More). More opens the whole rail as a sheet. Pages reserve the dock's height
 * at their foot (`.rails-dock-clear`).
 *
 * Every page enters with a 4px rise and a fade (`.rails-enter`), keyed on the
 * path so it plays once per destination.
 */
export function RailsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const [under, setUnder] = useState(false);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const read = () => setUnder(el.scrollTop > 0);
    el.addEventListener("scroll", read, { passive: true });
    return () => el.removeEventListener("scroll", read);
  }, []);
  useEffect(() => {
    frameRef.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <BarTitleContext value={null}>
      <div data-rails-shell className="flex min-h-screen bg-card md:h-dvh md:overflow-hidden md:bg-chrome max-md:dark:bg-surface">
        <a
          href="#rails-main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-tight focus:top-tight focus:z-50 focus:rounded-control focus:bg-card focus:px-comfortable focus:py-tight focus:text-sm focus:font-medium focus:shadow-md"
        >
          Skip to content
        </a>
        <aside className="sticky top-0 hidden h-dvh w-[240px] shrink-0 md:block">
          <RailsRail pathname={pathname} />
        </aside>

        <main className="flex min-w-0 flex-1 flex-col overflow-x-clip md:h-dvh md:overflow-hidden">
          {/* Phone: the product and where it points. The page's title is in the page. */}
          <div className="sticky top-0 z-30 flex h-14 items-center gap-comfortable border-b border-hairline bg-chrome/90 px-gutter backdrop-blur-md md:hidden">
            <Link href="/rails" aria-label="Counterfoil Rails, overview" className="flex min-h-11 items-center gap-tight rounded-control">
              <LogoMark size={24} />
              <span className="text-md font-semibold tracking-title text-fg">Rails</span>
            </Link>
            <span className="min-w-0 flex-1" />
            <EnvironmentPill />
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={`${MARKETPLACE.name}, open the menu`}
              aria-haspopup="dialog"
              className="grid size-11 place-items-center rounded-full"
            >
              <span aria-hidden className="grid size-8 place-items-center rounded-full bg-inverse text-sm font-semibold text-inverse-fg">
                {MARKETPLACE.name.slice(0, 1)}
              </span>
            </button>
          </div>

          {/* Desktop: the page's title (portalled in by PageShell) and, at the right, environment and account. */}
          <div className="glass-navbar hidden min-h-14 shrink-0 items-center justify-between gap-major bg-chrome px-gutter py-1.5 md:flex">
            <div className="min-w-0 flex-1">
              <div id="os-page-header" />
            </div>
            <div className="flex shrink-0 items-center gap-comfortable">
              <EnvironmentPill />
              <AccountMenu />
            </div>
          </div>

          <div className="os-frame relative min-w-0 flex-1 bg-card md:mb-2 md:mr-2 md:min-h-0 md:overflow-hidden md:rounded-lg md:bg-surface dark:bg-surface">
            <div
              ref={frameRef}
              id="rails-main"
              tabIndex={-1}
              data-os-scroll
              className="os-frame-scroll min-w-0 outline-none md:h-full md:overflow-y-auto md:overscroll-contain"
            >
              <div key={pathname} className="rails-enter rails-dock-clear mx-auto w-full max-w-7xl">
                {children}
              </div>
            </div>
            <div aria-hidden data-under={under} className="os-frame-edge" />
          </div>
        </main>

        <RailsDock pathname={pathname} menuOpen={menuOpen} onOpenMenu={() => setMenuOpen(true)} />
        {menuOpen && <RailsMenu pathname={pathname} onClose={() => setMenuOpen(false)} />}
      </div>
    </BarTitleContext>
  );
}

/* ---------------------------------------------------------------- bar bits */

/** Which API this panel is pointed at. Quiet: a dot and the word. */
function EnvironmentPill() {
  return (
    <span
      title="This panel shows your live marketplace"
      className="inline-flex items-center gap-tight rounded-full bg-subtle px-comfortable py-1 text-sm font-medium text-fg-secondary"
    >
      <span aria-hidden className="size-1.5 rounded-full bg-success-solid" />
      {ENVIRONMENT}
    </span>
  );
}

function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  if (!mounted) return <span className="h-9 w-[88px]" aria-hidden />;
  return (
    <SegmentedControl
      tone="neutral"
      aria-label="Appearance"
      value={resolvedTheme === "dark" ? "dark" : "light"}
      onChange={(v) => setTheme(v)}
      options={[
        { value: "light", label: <span className="sr-only">Light</span>, icon: <Sun size={14} strokeWidth={1.5} aria-hidden /> },
        { value: "dark", label: <span className="sr-only">Dark</span>, icon: <Moon size={14} strokeWidth={1.5} aria-hidden /> },
      ]}
    />
  );
}

/**
 * The account, behind its avatar: who is signed in, appearance, settings and
 * the way back to Counterfoil. A small dialog rather than a menu, because it
 * holds a control (the appearance switch) and not only commands.
 */
function AccountMenu() {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div ref={wrap} className="relative">
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="rails-account"
        aria-label={`${MARKETPLACE.name} account`}
        className="grid size-9 place-items-center rounded-full bg-inverse text-sm font-semibold text-inverse-fg ring-offset-2 ring-offset-chrome transition-shadow duration-quick hover:ring-2 hover:ring-line"
      >
        {MARKETPLACE.name.slice(0, 1)}
      </button>
      {open && (
        <div
          id="rails-account"
          role="dialog"
          aria-label="Account"
          className="rails-enter absolute right-0 top-full z-40 mt-tight w-72 rounded-card border border-line bg-card p-tight shadow-float dark:bg-surface"
        >
          <div className="flex items-center gap-comfortable px-tight py-tight">
            <Initials name={MARKETPLACE.name} solid />
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-fg">{MARKETPLACE.name}</p>
              <p className="truncate text-sm text-muted">Marketplace on Counterfoil Rails</p>
            </div>
          </div>
          <div aria-hidden className="my-inline border-t border-hairline" />
          <div className="flex items-center justify-between gap-comfortable px-tight py-inline">
            <span className="text-sm text-fg">Appearance</span>
            <ThemeSwitch />
          </div>
          <div aria-hidden className="my-inline border-t border-hairline" />
          <Link
            href="/rails/settings"
            onClick={() => setOpen(false)}
            className="flex h-9 items-center gap-comfortable rounded-control px-tight text-sm font-medium text-fg transition-colors duration-quick hover:bg-nav-hover"
          >
            <Settings size={16} strokeWidth={1.5} aria-hidden className="text-muted" />
            Marketplace settings
          </Link>
          <Link
            href="/dashboard"
            className="flex h-9 items-center gap-comfortable rounded-control px-tight text-sm font-medium text-fg transition-colors duration-quick hover:bg-nav-hover"
          >
            <ArrowLeft size={16} strokeWidth={1.5} aria-hidden className="text-muted" />
            Back to Counterfoil
          </Link>
        </div>
      )}
    </div>
  );
}

function BackLink() {
  return (
    <Link
      href="/dashboard"
      className="inline-flex min-h-11 items-center gap-tight rounded-control px-comfortable text-sm font-medium text-muted transition-colors duration-quick hover:bg-nav-hover hover:text-fg md:min-h-9"
    >
      <ArrowLeft size={14} strokeWidth={1.5} aria-hidden />
      Back to Counterfoil
    </Link>
  );
}

/* --------------------------------------------------------------------- nav */

const CHILD_INDENT = "calc(var(--spacing-comfortable) * 2 + 18px)";

function NavList({ pathname }: { pathname: string }) {
  const group = railsGroupOf(pathname);
  const row = (d: RailsDestination) => {
    const kids = d.children ?? [];
    const onChild = kids.some((c) => railsIsAt(c.href, pathname));
    const exact = railsIsAt(d.href, pathname) && !onChild;
    const here = group === d;
    const Icon = d.icon;
    return (
      <li key={d.href}>
        <Link
          href={d.href}
          aria-current={exact ? "page" : undefined}
          className={cn(
            "flex h-9 items-center gap-comfortable rounded-control px-comfortable text-base transition-colors duration-quick [@media(pointer:coarse)]:h-11",
            exact ? NAV_SELECTED : here && kids.length ? NAV_PARENT_OF_SELECTED : cn("font-medium", NAV_IDLE),
          )}
        >
          <Icon size={18} strokeWidth={1.5} aria-hidden className={cn("shrink-0", exact && NAV_SELECTED_ICON)} />
          <span className="min-w-0 flex-1 truncate">{d.label}</span>
        </Link>
        {here && kids.length > 0 && (
          <ul className="mt-0.5 flex flex-col gap-0.5">
            {kids.map((c) => {
              const sel = railsIsAt(c.href, pathname);
              return (
                <li key={c.href}>
                  <Link
                    href={c.href}
                    aria-current={sel ? "page" : undefined}
                    style={{ paddingLeft: CHILD_INDENT }}
                    className={cn(
                      "flex h-8 items-center rounded-control pr-comfortable text-base transition-colors duration-quick [@media(pointer:coarse)]:h-11",
                      sel ? NAV_SELECTED : cn("font-medium", NAV_IDLE),
                    )}
                  >
                    <span className="min-w-0 flex-1 truncate">{c.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </li>
    );
  };
  return (
    <nav aria-label="Rails">
      <ul className="flex flex-col gap-0.5">{RAILS_NAV.map(row)}</ul>
      <div aria-hidden className="mx-comfortable my-2 border-t border-hairline" />
      <ul className="flex flex-col gap-0.5">{row(RAILS_SETTINGS)}</ul>
    </nav>
  );
}

/** The marketplace this panel belongs to: a plain line, one per sign-in, so a fact and not a switcher. */
function MarketplaceLine() {
  return (
    <div className="flex items-center gap-comfortable px-comfortable py-tight">
      <Initials name={MARKETPLACE.name} solid />
      <div className="min-w-0">
        <p className="truncate text-base font-semibold text-fg">{MARKETPLACE.name}</p>
        <p className="truncate text-sm text-muted">Marketplace</p>
      </div>
    </div>
  );
}

function RailsRail({ pathname }: { pathname: string }) {
  return (
    <div data-rail className="flex h-full flex-col bg-chrome text-fg">
      <div className="flex h-14 shrink-0 items-center gap-comfortable pl-6 pr-comfortable">
        <Link href="/rails" aria-label="Counterfoil Rails, overview" className="flex items-center gap-comfortable rounded-control">
          <Logo size={22} />
          <span aria-hidden className="h-4 w-px bg-line" />
          <span className="text-md font-semibold tracking-title text-fg">Rails</span>
        </Link>
      </div>
      <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-section overflow-y-auto px-comfortable pt-1">
        <MarketplaceLine />
        <NavList pathname={pathname} />
      </div>
      <div className="shrink-0 px-comfortable pb-comfortable pt-tight">
        <BackLink />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------- phone */

const DOCK = ["/rails", "/rails/sales", "/rails/venues", "/rails/settlement"] as const;

/* The OS phone dock's drawing (docs/mobile.md, v8–v10): each tab IS its circle,
   the current one solid ember, and the capsule pads every side by the same 6px
   so the circle sits concentric in the bar's rounded end. */
const tabCls = "relative grid size-11 shrink-0 min-[430px]:size-12 place-items-center rounded-full transition-transform duration-quick active:scale-95 motion-reduce:transition-none";
const dotCls = (on: boolean) =>
  cn(
    "relative grid size-11 min-[430px]:size-12 place-items-center rounded-full transition-colors duration-quick",
    on ? "bg-ember-solid text-on-solid" : "text-muted",
  );

function RailsDock({ pathname, menuOpen, onOpenMenu }: { pathname: string; menuOpen: boolean; onOpenMenu: () => void }) {
  const group = railsGroupOf(pathname);
  const inDock = DOCK.some((h) => group?.href === h);
  return (
    <nav
      aria-label="Rails"
      data-phone-dock
      className="fixed inset-x-gutter bottom-[calc(12px+env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-xs items-center justify-between rounded-full border border-line bg-card/90 p-1.5 shadow-float backdrop-blur-md md:hidden dark:bg-surface/90"
    >
      {DOCK.map((href) => {
        const d = RAILS_NAV.find((n) => n.href === href)!;
        const current = !menuOpen && group === d;
        const Icon = d.icon;
        return (
          <Link key={href} href={href} aria-label={d.label} aria-current={current ? "page" : undefined} className={tabCls}>
            <span className={dotCls(current)}>
              <Icon size={22} strokeWidth={current ? 2 : 1.75} aria-hidden />
            </span>
          </Link>
        );
      })}
      <button type="button" onClick={onOpenMenu} aria-haspopup="dialog" aria-expanded={menuOpen} aria-label="More" className={tabCls}>
        <span className={dotCls(menuOpen || !inDock)}>
          <MoreHorizontal size={22} strokeWidth={menuOpen || !inDock ? 2 : 1.75} aria-hidden />
        </span>
      </button>
    </nav>
  );
}

function RailsMenu({ pathname, onClose }: { pathname: string; onClose: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const close = () => {
    if (leaving) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    setLeaving(true);
    window.setTimeout(onClose, SHEET_EXIT_MS);
  };
  return (
    <PhoneSheet
      open
      onClose={close}
      closing={leaving}
      label="Rails menu"
      className="max-h-[calc(100dvh-0.5rem)]"
      head={
        <PhoneSheetHead
          tile={<BusinessTile initials={MARKETPLACE.name.slice(0, 1)} />}
          title={MARKETPLACE.name}
          sub="Marketplace on Counterfoil Rails"
          onClose={close}
          closeLabel="Close the menu"
        />
      }
    >
      <div
        className="flex flex-col gap-section px-comfortable pb-[calc(16px+env(safe-area-inset-bottom))]"
        onClick={(e) => (e.target as HTMLElement).closest("a") && close()}
      >
        <NavList pathname={pathname} />
        <div className="flex items-center justify-between gap-comfortable border-t border-hairline px-comfortable pt-section">
          <span className="text-base text-fg">Appearance</span>
          <ThemeSwitch />
        </div>
        <BackLink />
      </div>
    </PhoneSheet>
  );
}
