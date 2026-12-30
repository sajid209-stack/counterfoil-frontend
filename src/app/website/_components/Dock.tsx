"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { BookOpen, Building2, Check, ChevronDown, Globe, House, Layers, Scale, Store, Tag, type LucideIcon } from "lucide-react";
import { GetGo } from "../_home/GetGo";
import { MarketLink, useLocal, useMarket, useSay } from "../_market/client";
import { MARKETS, MARKET_COOKIE, MARKET_NAME, swap, type Market } from "../_market/market";
import { view, watchScroll } from "./frame";
import { scrollToTarget } from "./motion";
import { MenuLink, bookDemo } from "./Nav";
import { COMPANY, COMPARE, PLATFORM, RESOURCES, railsFor, solutionHref, useCases, type LinkItem } from "./siteMap";
import "../_styles/dock.css";
import { picture } from "./picture";

/* The way round the website below 1024px, after Counterfoil OS's own phone menu (docs/mobile.md section 8): a floating capsule
   at the thumb, and a sheet that rises behind it. The capsule is one object that changes shape. On the first screen it names
   its tabs; further down the names fold away and it draws in to five circles, and scrolling back up opens it out; with the menu open it parts into the sheet's foot, a
   pill and a round close, so the button that opened the menu is the button that closes it. It lives in the market's layout,
   so it stays put while pages change and the ember mark glides to the new tab. Spec: docs/website-v24.md */

/* The tab you are on wears its icon filled in. The icon set has outlines only, so these four are filled on its own shapes and
   grid; `cut` is drawn in the mark's ember, as the hole in the fill. */
const TABS: { label: string; path: string; icon: LucideIcon; solid: ReactNode }[] = [
  {
    label: "Home", path: "", icon: House,
    solid: (
      <>
        <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <path className="cut" d="M10 20.4V15a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5.4z" />
      </>
    ),
  },
  {
    label: "Platform", path: "/platform", icon: Layers,
    solid: (
      <>
        <path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" />
        <path fill="none" d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" />
        <path fill="none" d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />
      </>
    ),
  },
  {
    label: "Solutions", path: "/solutions", icon: Store,
    solid: (
      <>
        <path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05z" />
        <path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244" />
        <path className="cut" fill="none" d="M20.2 12.4a4 4 0 0 1-3.2-.6 4.4 4.4 0 0 1-5 0 4.4 4.4 0 0 1-5 0 4 4 0 0 1-3.2.6" />
        <path className="cut" d="M10 20.6v-3.4a.8.8 0 0 1 .8-.8h2.4a.8.8 0 0 1 .8.8v3.4z" />
      </>
    ),
  },
  {
    label: "Pricing", path: "/pricing", icon: Tag,
    solid: (
      <>
        <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
        <circle className="cut" cx="7.6" cy="7.6" r=".9" />
      </>
    ),
  },
];
const MORE = TABS.length;
const MOVE = 440;

export function Dock() {
  const market = useMarket();
  const path = usePathname();
  const at = path.replace(`/website/${market}`, "");
  const here = at === "" || at === "/" ? 0 : TABS.findIndex((t) => t.path && (at === t.path || at.startsWith(`${t.path}/`)));
  // The mark moves as soon as a tab is pressed; the address catches up when the page has loaded.
  const [press, setPress] = useState<{ from: string; tab: number } | null>(null);
  const tab = press?.from === path ? press.tab : here < 0 ? MORE : here;

  const [deep, setDeep] = useState(false);
  const [body, setBody] = useState(false);
  const [open, setOpen] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const free = useRef<ReturnType<typeof setTimeout>>(undefined);

  /* Down folds it, up opens it, and only after a deliberate move: `turn` is where the present direction began. */
  useEffect(() => {
    let last = view.y, turn = view.y, down = false;
    return watchScroll(() => {
      const y = view.y;
      if (y !== last && y > last !== down) { down = y > last; turn = last; }
      last = y;
      if (y < 120) setDeep(false);
      else if (Math.abs(y - turn) > (down ? 24 : 56)) setDeep(down);
    });
  }, []);

  const show = useCallback(() => {
    setBody(true);
    // Two frames: one to lay the closed sheet out, one to move it.
    requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
  }, []);
  const close = useCallback((focus = false) => {
    const el = sheet.current;
    if (el) el.style.transform = "";
    root.current?.removeAttribute("data-drag");
    setOpen(false);
    if (focus) button.current?.focus({ preventScroll: true });
  }, []);

  /* Escape, the phone's Back where the browser offers it, and a window grown to a desktop all close it. */
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const esc = (e: globalThis.KeyboardEvent) => e.key === "Escape" && close(true);
    const wide = matchMedia("(min-width: 1024px)");
    const grow = () => wide.matches && close();
    const Watcher = (window as unknown as { CloseWatcher?: new () => { onclose: (() => void) | null; destroy: () => void } }).CloseWatcher;
    const back = Watcher ? new Watcher() : null;
    if (back) back.onclose = () => close(true);
    addEventListener("keydown", esc);
    wide.addEventListener("change", grow);
    sheet.current?.focus({ preventScroll: true });
    // Locking the page and resting the crowd behind it both cost a frame, so they wait until the sheet has arrived. Until then
    // the sheet and its backdrop already keep every touch to themselves.
    clearTimeout(free.current);
    const rest = setTimeout(() => { html.dataset.menu = ""; html.style.overflow = "hidden"; }, MOVE);
    return () => {
      back?.destroy();
      removeEventListener("keydown", esc);
      wide.removeEventListener("change", grow);
      clearTimeout(rest);
      delete html.dataset.menu;
      free.current = setTimeout(() => { html.style.overflow = ""; }, 320);
    };
  }, [open, close]);

  /* The sheet follows the finger down: from its head at any time, from the list once the list is at its top. */
  useEffect(() => {
    const el = sheet.current;
    if (!el || !open) return;
    let x0 = 0, y0 = 0, y = 0, t = 0, v = 0, mode: "" | "drag" | "leave" = "";
    const down = (e: TouchEvent) => {
      const p = e.touches[0];
      x0 = p.clientX; y0 = y = p.clientY; t = e.timeStamp; v = 0;
      mode = e.touches.length > 1 ? "leave" : "";
    };
    const move = (e: TouchEvent) => {
      if (mode === "leave") return;
      const p = e.touches[0], dy = p.clientY - y0, dx = p.clientX - x0;
      if (!mode) {
        if (Math.abs(dy) < 5 && Math.abs(dx) < 5) return;
        const list = (e.target as Element).closest<HTMLElement>(".cf-mn-list");
        mode = Math.abs(dy) > Math.abs(dx) && dy > 0 && (!list || list.scrollTop <= 0) ? "drag" : "leave";
        if (mode === "leave") return;
        y0 = p.clientY;
        root.current?.setAttribute("data-drag", "");
      }
      e.preventDefault();
      const dt = Math.max(1, e.timeStamp - t);
      v = v * 0.6 + ((p.clientY - y) / dt) * 0.4;
      y = p.clientY; t = e.timeStamp;
      const d = Math.max(0, p.clientY - y0);
      el.style.transform = `translate3d(0, ${d}px, 0)`;
      root.current?.style.setProperty("--gone", String(Math.min(1, d / el.offsetHeight)));
    };
    const up = () => {
      if (mode !== "drag") return;
      mode = "";
      root.current?.removeAttribute("data-drag");
      root.current?.style.removeProperty("--gone");
      if (v > 0.45 || y - y0 > el.offsetHeight * 0.28) close();
      else el.style.transform = "";
    };
    el.addEventListener("touchstart", down, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", up);
    el.addEventListener("touchcancel", up);
    return () => {
      el.removeEventListener("touchstart", down);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", up);
      el.removeEventListener("touchcancel", up);
    };
  }, [open, close]);

  /* While it is open, Tab goes round the sheet and its two buttons. */
  const onKey = (e: KeyboardEvent) => {
    if (!open || e.key !== "Tab" || !root.current) return;
    const stops = [...root.current.querySelectorAll<HTMLElement>("a[href], button")].filter((n) => n.checkVisibility?.({ visibilityProperty: true }) ?? true);
    const first = stops[0], last = stops[stops.length - 1], on = document.activeElement;
    if (e.shiftKey ? on === first || on === sheet.current : on === last) {
      e.preventDefault();
      (e.shiftKey ? last : first)?.focus();
    }
  };

  return (
    <div className="cf-root cf-v2 cf-dock-host">
      <div ref={root} className="cf-dock-root" data-open={open || undefined} data-deep={deep || undefined} onKeyDown={onKey}>
        <div aria-hidden className="cf-mn-scrim" onClick={() => close()} />
        <div ref={sheet} id="cf-menu" role="dialog" aria-modal="true" aria-label="Menu" tabIndex={-1} className="cf-mn">
          {body && <Menu market={market} path={path} at={at} open={open} onGo={() => close()} />}
        </div>
        <nav aria-label="Main" className="cf-dock">
          <div className="cf-dock-tabs" inert={open}>
            <span aria-hidden className="cf-dock-on" data-off={tab === MORE || undefined} style={{ "--i": Math.min(tab, MORE - 1) } as CSSProperties}>
              <i key={tab} />
            </span>
            {TABS.map((t, i) => (
              <Link
                key={t.label}
                href={`/website/${market}${t.path}`}
                aria-current={here === i ? "page" : undefined}
                data-on={tab === i || undefined}
                onClick={(e) => {
                  // The tab you are on takes you back to its top, as in any app.
                  if (at === t.path) {
                    e.preventDefault();
                    scrollToTarget(0);
                  } else setPress({ from: path, tab: i });
                }}
              >
                <i aria-hidden>
                  <t.icon size={22} strokeWidth={1.8} />
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    {t.solid}
                  </svg>
                </i>
                <span>{t.label}</span>
              </Link>
            ))}
          </div>
          <Link href="/sign-up" className="cf-dock-go" inert={!open}>
            Start free
          </Link>
          <button
            ref={button}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls="cf-menu"
            aria-label={open ? "Close menu" : "Menu"}
            data-on={(tab === MORE && !open) || undefined}
            className="cf-dock-more"
            onPointerDown={() => setBody(true)}
            onClick={() => (open ? close() : show())}
          >
            {/* Three lines, which the open menu turns into the close cross. */}
            <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M4 5h16" />
              <path d="M4 12h16" />
              <path d="M4 19h16" />
            </svg>
            <span aria-hidden>Menu</span>
          </button>
        </nav>
      </div>
    </div>
  );
}

/* ── what the sheet holds ── */

type Fold = "country" | "platform" | "solutions" | "resources" | "compare" | "company";

function Menu({ market, path, at, open, onGo }: { market: Market; path: string; at: string; open: boolean; onGo: () => void }) {
  const [fold, setFold] = useState<Fold | null>(null);
  const say = useSay();
  const cases = useCases(market);
  const groups = useLocal(PLATFORM);
  const lists = useLocal({ RESOURCES, COMPARE, COMPANY });
  const rails = railsFor(market);
  // The menu starts folded every time it is opened.
  const [was, setWas] = useState(open);
  if (was !== open) {
    setWas(open);
    if (open) setFold(null);
  }
  const fp = (id: Fold) => ({ id, open: fold === id, onToggle: () => setFold(fold === id ? null : id) });
  const inside = (items: LinkItem[]) => items.some((i) => i.href?.startsWith("/website/") && at.startsWith(i.href.replace("/website", "")));

  return (
    <>
      <div className="cf-mn-head">
        <i aria-hidden />
        <span aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element -- the mark, black on paper */}
          <img src="/brand/mark/counterfoil-mark-black.svg" alt="" />
        </span>
        <p>
          <b>Counterfoil</b>
          <small>For venues that sell time</small>
        </p>
      </div>

      <div className="cf-mn-list">
        <ul className="cf-mn-set">
          <Item n={0} icon={Globe} label="Country" value={MARKET_NAME[market]} {...fp("country")}>
            <ul className="cf-mn-pick">
              {MARKETS.map((m) => {
                const next = swap(path, m);
                return (
                  <li key={m}>
                    <Link
                      href={next.startsWith(`/website/${m}`) ? next : `/website/${m}`}
                      aria-current={m === market ? "true" : undefined}
                      onClick={() => {
                        document.cookie = `${MARKET_COOKIE}=${m}; path=/; max-age=31536000; samesite=lax`;
                        onGo();
                      }}
                    >
                      <span aria-hidden>{m.toUpperCase()}</span>
                      {MARKET_NAME[m]}
                      {m === market && <Check aria-hidden size={18} strokeWidth={2.25} />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Item>
        </ul>

        <ul className="cf-mn-set">
          <Item n={1} icon={Layers} label="Platform" href="/website/platform" on={at === "/platform"} within={at.startsWith("/platform/")} onGo={onGo} {...fp("platform")}>
            <ul className="cf-mn-tiles">
              {[...groups, rails].flatMap((g) => g.items.filter((i) => i.href)).map((i) => (
                <li key={i.title}>
                  <MenuLink href={i.href!} onGo={onGo}>
                    <i.icon aria-hidden size={19} strokeWidth={1.7} />
                    <span>{i.title}</span>
                  </MenuLink>
                </li>
              ))}
            </ul>
          </Item>
          <Item n={2} icon={Store} label="Solutions" href="/website/solutions" on={at === "/solutions"} within={at.startsWith("/solutions/")} onGo={onGo} {...fp("solutions")}>
            <ul className="cf-mn-venues">
              {cases.map((u) => (
                <li key={u.id}>
                  <MarketLink href={solutionHref(u.id)} onClick={onGo}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- licensed photograph, credited on the page it opens */}
                    <img {...picture(u.photo, "(min-width: 768px) 260px, 50vw")} alt="" loading="lazy" decoding="async" />
                    <span>{u.name}</span>
                  </MarketLink>
                </li>
              ))}
            </ul>
          </Item>
          <Item n={3} icon={Tag} label="Pricing" href="/website/pricing" on={at === "/pricing"} onGo={onGo} />
          <Item n={4} icon={BookOpen} label="Resources" within={inside(lists.RESOURCES)} {...fp("resources")}>
            <Names items={lists.RESOURCES} at={at} onGo={onGo} />
          </Item>
          <Item n={5} icon={Scale} label="Compare" href="/website/compare" on={at === "/compare"} within={at.startsWith("/compare/")} onGo={onGo} {...fp("compare")}>
            <Names items={lists.COMPARE} at={at} onGo={onGo} />
          </Item>
          <Item n={6} icon={Building2} label="Company" within={inside(lists.COMPANY)} {...fp("company")}>
            <Names items={lists.COMPANY} at={at} onGo={onGo} />
          </Item>
        </ul>

        {/* The app, then the two ways to a person or an account. */}
        <ul className="cf-mn-set">
          <li style={{ "--n": 7 } as CSSProperties} className="cf-mn-app">
            <p>
              {/* eslint-disable-next-line @next/next/no-img-element -- the app's own icon */}
              <img src="/brand/icon/counterfoil-go-app-icon.svg" alt="" width={44} height={44} />
              <span>
                <b>Counterfoil Go</b>
                <small>{say("Your till, on any device")}</small>
              </span>
            </p>
            <GetGo still />
          </li>
          <li style={{ "--n": 8 } as CSSProperties} className="cf-mn-two">
            <button type="button" onClick={() => { onGo(); setTimeout(bookDemo, 60); }}>
              Book a demo
            </button>
            <Link href="/sign-in" onClick={onGo}>
              Sign in
            </Link>
          </li>
        </ul>
      </div>
    </>
  );
}

/** One destination. With pages of its own it has a separate chevron, as in Counterfoil OS; without a page of its own the whole row opens it. */
function Item({ n, icon: Icon, label, value, href, on = false, within = false, open = false, id, onToggle, onGo, children }: {
  n: number; icon: LucideIcon; label: string; value?: string; href?: string; on?: boolean; within?: boolean;
  open?: boolean; id?: Fold; onToggle?: () => void; onGo?: () => void; children?: ReactNode;
}) {
  const li = useRef<HTMLLIElement>(null);
  const body = (
    <>
      <Icon aria-hidden size={21} strokeWidth={1.7} />
      <span>{label}</span>
      {value && <em>{value}</em>}
    </>
  );
  const chev = <ChevronDown aria-hidden size={18} strokeWidth={1.8} className="cf-mn-chev" />;
  const toggle = () => {
    onToggle?.();
    // Opened near the foot, it comes up to where it can be read.
    if (!open) setTimeout(() => li.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 260);
  };
  return (
    <li ref={li} style={{ "--n": n } as CSSProperties} data-open={open || undefined}>
      {href ? (
        <div className="cf-mn-line">
          <MarketLink href={href} aria-current={on ? "page" : undefined} className="cf-mn-row" data-within={within || undefined} onClick={onGo}>
            {body}
          </MarketLink>
          {children && (
            <button type="button" aria-expanded={open} aria-controls={`cf-mn-${id}`} aria-label={`Show ${label}`} onClick={toggle}>
              {chev}
            </button>
          )}
        </div>
      ) : (
        <button type="button" aria-expanded={open} aria-controls={`cf-mn-${id}`} className="cf-mn-row" data-within={within || undefined} onClick={toggle}>
          {body}
          {chev}
        </button>
      )}
      {children && (
        <div id={`cf-mn-${id}`} className="cf-mn-fold" inert={!open}>
          <div>{children}</div>
        </div>
      )}
    </li>
  );
}

function Names({ items, at, onGo }: { items: LinkItem[]; at: string; onGo: () => void }) {
  return (
    <ul className="cf-mn-names">
      {items.filter((i) => i.href).map((i) => (
        <li key={i.title}>
          <MenuLink href={i.href!} current={`/website${at}` === i.href} onGo={onGo}>
            {i.icon && <i.icon aria-hidden size={19} strokeWidth={1.7} />}
            {i.title}
          </MenuLink>
        </li>
      ))}
    </ul>
  );
}
