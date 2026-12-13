"use client";

import { useEffect, useRef, useState } from "react";
import { Still } from "./media";
import { useReducedMotion } from "./motion";

/*
 * v16 hero: the real Counterfoil OS, running live on demo data, inside the hero frame.
 *
 * The marketing site and the app are one Next.js app on one origin, so the frame is a
 * plain same-origin iframe of /dashboard drawn at 1440×900 and scaled to fit. The page
 * then reaches into it to:
 *   - force the dark theme on the frame's <html> (never by writing the shared `theme`
 *     key, which would change the visitor's own app setting);
 *   - hide what the brand book leaves out: the "Other apps" group and the page-state
 *     ("Live") picker, the same rules the recorder uses;
 *   - hand wheel scrolling back to the page, so the hero never traps the scroll;
 *   - keep clicks inside the office app: links to the till, sign-in, the website or
 *     another site open in a new tab instead of replacing the frame.
 * It loads only on wide screens with a fine pointer, after the hero has painted, behind
 * the dashboard still, and fades in when ready. Everyone else sees the still.
 */

const W = 1440;
const H = 900;
const START = "/dashboard";
/** Routes that open outside the frame. */
const OUTSIDE = /^\/(website|sign-|login|pos|scan|shift|reservations|check-in|my-sales|s\/|b\/|$)/;

const HIDE_CSS =
  'nextjs-portal,[data-nextjs-toast],[data-sonner-toaster]{display:none!important}' +
  '[data-nav="otherApps"],ul[role="group"][aria-label="Other apps"],div[aria-hidden]:has(+ [data-nav="otherApps"]),[aria-label="Page state"],[data-cf-hide]{display:none!important}' +
  "html{scrollbar-width:none}html::-webkit-scrollbar{display:none}";

function prepare(frame: HTMLIFrameElement): (() => void) | undefined {
  const win = frame.contentWindow;
  const doc = frame.contentDocument;
  if (!win || !doc || !doc.documentElement) return;
  const html = doc.documentElement;

  const dark = () => {
    if (!html.classList.contains("dark") || html.classList.contains("light")) {
      html.classList.remove("light");
      html.classList.add("dark");
    }
    html.style.colorScheme = "dark";
  };
  const tag = () => {
    doc.querySelectorAll('[aria-label="Page state"]').forEach((el) => {
      let w = el as HTMLElement;
      while (w.parentElement && w.parentElement.children.length === 1 && w.parentElement.tagName !== "HEADER") w = w.parentElement;
      w.setAttribute("data-cf-hide", "");
    });
  };
  if (!doc.getElementById("cf-live-hide")) {
    const s = doc.createElement("style");
    s.id = "cf-live-hide";
    s.textContent = HIDE_CSS;
    doc.head.appendChild(s);
  }
  dark();
  tag();
  const themeObs = new MutationObserver(dark);
  themeObs.observe(html, { attributes: true, attributeFilter: ["class"] });
  const treeObs = new MutationObserver(tag);
  treeObs.observe(doc.body, { childList: true, subtree: true });

  // Wheel belongs to the page: re-dispatch it on the parent so the smooth scroller takes it.
  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey) return;
    e.preventDefault();
    document.documentElement.dispatchEvent(
      new WheelEvent("wheel", { deltaX: e.deltaX, deltaY: e.deltaY, deltaMode: e.deltaMode, bubbles: true, cancelable: true }),
    );
  };
  win.addEventListener("wheel", onWheel, { passive: false });

  // Keep navigation inside the office app.
  const onClick = (e: MouseEvent) => {
    const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!a) return;
    const url = new URL(a.href, win.location.href);
    if (url.origin !== window.location.origin || OUTSIDE.test(url.pathname)) {
      e.preventDefault();
      e.stopPropagation();
      window.open(url.href, "_blank", "noopener");
    }
  };
  doc.addEventListener("click", onClick, true);

  return () => {
    themeObs.disconnect();
    treeObs.disconnect();
    win.removeEventListener("wheel", onWheel);
    doc.removeEventListener("click", onClick, true);
  };
}

export function LiveApp() {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const reduce = useReducedMotion();
  const [mount, setMount] = useState(false);
  const [ready, setReady] = useState(false);
  const [scale, setScale] = useState(1);

  // Wide screens with a fine pointer get the live app, after the hero has painted.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (pointer: fine)");
    if (!mq.matches) return;
    const start = () => setMount(true);
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const t = window.setTimeout(() => (w.requestIdleCallback ? w.requestIdleCallback(start, { timeout: 2500 }) : start()), 900);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const f = frame.current;
    if (!mount || !f) return;
    let undo: (() => void) | undefined;
    let fallback = 0;
    const onLoad = () => {
      undo?.();
      undo = prepare(f);
      // Let the app hydrate and settle on dark before it is shown.
      window.clearTimeout(fallback);
      fallback = window.setTimeout(() => setReady(true), 700);
    };
    f.addEventListener("load", onLoad);
    return () => {
      f.removeEventListener("load", onLoad);
      window.clearTimeout(fallback);
      undo?.();
    };
  }, [mount]);

  return (
    <div ref={box} className="relative aspect-[1440/900] overflow-hidden bg-[var(--cf-raise)]">
      <div
        className="absolute inset-0 transition-opacity duration-700 ease-[var(--cf-ease)]"
        style={{ opacity: ready ? 0 : 1, pointerEvents: ready ? "none" : undefined }}
        aria-hidden={ready || undefined}
      >
        <Still name="os-hero" eager alt="The Counterfoil OS dashboard: today's bookings, revenue and arrivals" />
      </div>
      {mount && (
        <iframe
          ref={frame}
          src={START}
          title="Counterfoil OS, live on demo data"
          className="absolute left-0 top-0 origin-top-left border-0"
          style={{
            width: W,
            height: H,
            transform: `scale(${scale})`,
            opacity: ready ? 1 : 0,
            transition: reduce ? "none" : "opacity 700ms var(--cf-ease)",
            colorScheme: "dark",
          }}
        />
      )}
    </div>
  );
}
