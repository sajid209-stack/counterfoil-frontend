"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Menu, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Logo, LogoMark, SegmentedControl, Sheet } from "@/components/ui";
import { NAV_IDLE, NAV_PARENT_OF_SELECTED, NAV_SELECTED, NAV_SELECTED_ICON } from "@/components/ui/navStyles";
import { BarTitleContext } from "@/lib/barTitle";
import { MD, useMediaQuery } from "@/lib/useMedia";
import { cn } from "@/lib/cn";
import { MARKETPLACE } from "../_lib/data";
import { RAILS_NAV, RAILS_SETTINGS, railsGroupOf, railsIsAt, railsPageName, type RailsDestination } from "../_lib/nav";

const noop = () => () => {};

/**
 * Counterfoil Rails' frame: the OS shell's anatomy, for a different product.
 *
 * Same chrome ground, same 240px rail, same glass bar with the page title
 * portalled into it (#os-page-header, so every page uses the OS `PageShell`
 * unchanged), same rounded paper frame that scrolls. What makes it Rails and
 * not OS: the product name beside the wordmark, the marketplace this panel
 * belongs to at the top of the rail, and a way back to Counterfoil at its foot.
 * A marketplace's staff sign in to Rails, not to OS, so nothing of OS's venue
 * switcher or account menu belongs here.
 */
export function RailsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const pageName = railsPageName(pathname);
  const wide = useMediaQuery(MD);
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
          {/* Phone: one bar, the product and the page, and the menu. */}
          <div className="sticky top-0 z-30 flex h-14 items-center gap-comfortable border-b border-hairline bg-chrome px-gutter md:hidden">
            <Link href="/rails" aria-label="Counterfoil Rails, overview" className="flex min-h-11 items-center gap-tight rounded-control">
              <LogoMark size={24} />
              <span className="text-md font-semibold tracking-title text-fg">Rails</span>
            </Link>
            <span aria-hidden className="h-5 w-px bg-line" />
            <span className="min-w-0 flex-1 truncate text-base font-medium text-muted">{pageName}</span>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open the Rails menu"
              aria-haspopup="dialog"
              className="flex h-11 w-11 items-center justify-center rounded-control text-fg transition-colors duration-quick hover:bg-muted-wash"
            >
              <Menu size={20} strokeWidth={1.5} aria-hidden />
            </button>
          </div>

          {/* Desktop: the page's title on the left (portalled in by PageShell),
              where this panel is pointed and who is signed in on the right. */}
          <div className="glass-navbar hidden min-h-14 shrink-0 items-center justify-between gap-major bg-chrome px-gutter py-1.5 md:flex">
            <div className="min-w-0 flex-1">
              <div id="os-page-header" />
            </div>
            <div className="flex shrink-0 items-center gap-comfortable">
              {wide && <ThemeSwitch />}
              <span className="inline-flex items-center gap-inline rounded-full border border-line bg-card px-comfortable py-1 text-sm font-medium text-fg">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-success" />
                Production
              </span>
              <span
                aria-label={`Signed in to ${MARKETPLACE.name}`}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-inverse text-sm font-semibold text-inverse-fg"
              >
                {MARKETPLACE.name.slice(0, 1)}
              </span>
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
              {children}
            </div>
            <div aria-hidden data-under={under} className="os-frame-edge" />
          </div>
        </main>

        <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Counterfoil Rails" closeLabel="Close the menu">
          <div className="flex flex-col gap-wide pb-comfortable" onClick={(e) => (e.target as HTMLElement).closest("a") && setMenuOpen(false)}>
            <MarketplaceCard />
            <NavList pathname={pathname} />
            <div className="flex items-center justify-between gap-comfortable">
              <ThemeSwitch />
              <BackLink />
            </div>
          </div>
        </Sheet>
      </div>
    </BarTitleContext>
  );
}

function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  if (!mounted) return <span className="h-9 w-[88px]" aria-hidden />;
  return (
    <SegmentedControl
      tone="neutral"
      aria-label="Theme"
      value={resolvedTheme === "dark" ? "dark" : "light"}
      onChange={(v) => setTheme(v)}
      options={[
        { value: "light", label: <span className="sr-only">Light</span>, icon: <Sun size={14} strokeWidth={1.5} aria-hidden /> },
        { value: "dark", label: <span className="sr-only">Dark</span>, icon: <Moon size={14} strokeWidth={1.5} aria-hidden /> },
      ]}
    />
  );
}

/** Which marketplace this panel is. One marketplace per sign-in, so it is a fact, not a switcher. */
function MarketplaceCard() {
  return (
    <div className="flex items-center gap-comfortable rounded-card border border-line bg-card px-comfortable py-tight">
      <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-inverse text-base font-semibold text-inverse-fg">
        {MARKETPLACE.name.slice(0, 1)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-base font-semibold text-fg">{MARKETPLACE.name}</span>
        <span className="flex items-center gap-inline text-sm text-muted">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-success" />
          Marketplace · Active
        </span>
      </span>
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
      <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-comfortable overflow-y-auto px-comfortable pt-1">
        <MarketplaceCard />
        <NavList pathname={pathname} />
      </div>
      <div className="shrink-0 px-comfortable pb-comfortable pt-tight">
        <BackLink />
      </div>
    </div>
  );
}
