"use client";

import React, { Fragment, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { drop, moved, next, READ, SCROLL, view, watchScroll, WRITE } from "./frame";

/* The website's motion kit. Three rules hold everywhere:
   1. Nothing is hidden unless JS is running — `.cf-ready` gates every hidden
      state, so a page that never hydrates still reads top to bottom.
   2. Reduced motion means the end state, at once — never a slower version.
   3. Scroll work writes CSS variables on the element instead of React state,
      so a scroll frame never re-renders a section. */

const REDUCE = "(prefers-reduced-motion: reduce)";

function subscribeReduce(cb: () => void) {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** True when the visitor has asked for less motion. False on the server. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduce,
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );
}

const PHONE = "(max-width: 767px)";
function subscribePhone(cb: () => void) {
  const mq = window.matchMedia(PHONE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
/** True on a phone's width, where phone.css applies. False on the server, so let CSS do the looks and use this for behaviour. */
export function usePhone(): boolean {
  return useSyncExternalStore(subscribePhone, () => window.matchMedia(PHONE).matches, () => false);
}

/** Whether a page of the website has opened in this tab. */
let opened = false;

/**
 * Mounted once at the top of the page. Marks the root ready and reveals every
 * `[data-reveal]` element the first time it scrolls into view. A section opts in
 * with nothing more than the attribute (and `--cf-delay` for a stagger), so
 * server components can use it too.
 */
export function RevealRoot({ rootId }: { rootId: string }) {
  // Before the browser paints, so a page reached from another one never shows its hidden parts for a frame.
  useLayoutEffect(() => {
    const root = document.getElementById(rootId);
    if (!root) return;
    const still = window.matchMedia(REDUCE).matches;
    // What can be seen at once is shown at once: on the first page it was on screen before any script ran, and hiding it to
    // bring it in again is a blink. On every later page it all comes up together, out of the dark the last one left (Passage).
    root.querySelectorAll("[data-reveal]").forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) el.setAttribute("data-shown", ""); });
    if (opened && !still) root.querySelector("main")?.animate([{ opacity: 0, transform: "translate3d(0, 14px, 0)" }, { transform: "none" }], { duration: 620, easing: "cubic-bezier(0.19, 1, 0.22, 1)" });
    opened = true;
    root.classList.add("cf-ready");
    // A picture comes up out of the dark instead of popping in. `load` does not bubble, so it is caught on the way down.
    const bright = (e: Event) => {
      const img = e.target;
      if (!still && img instanceof HTMLImageElement && img.width > 80 && !img.closest(".cf-nv-bar")) img.animate([{ opacity: 0 }, {}], { duration: 520, easing: "ease-out" });
    };
    root.addEventListener("load", bright, true);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-shown", "");
            io.unobserve(e.target);
          }
        }
      },
      // A flick on a phone outruns a reveal, so there it starts before the screen gets to it and nothing arrives blank.
      { rootMargin: window.matchMedia(PHONE).matches ? "0px 0px 12% 0px" : "0px 0px -4% 0px", threshold: 0 },
    );
    const watch = () => root.querySelectorAll("[data-reveal]:not([data-shown])").forEach((el) => io.observe(el));
    watch();
    // Sections that render more content later (tabs, toggles) still reveal.
    const mo = new MutationObserver(() => next(READ, watch));
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      root.removeEventListener("load", bright, true);
      io.disconnect();
      mo.disconnect();
      drop(READ, watch);
    };
  }, [rootId]);
  return null;
}

/** Whether `ref` has come into view. With `once` (the default) it stays true. */
export function useInView<T extends Element>(ref: RefObject<T | null>, { once = true, margin = "0px 0px -15% 0px", threshold = 0.2 } = {}) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          if (once) io.disconnect();
        } else if (!once) setSeen(false);
      },
      { rootMargin: margin, threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, once, margin, threshold]);
  return seen;
}

/* ── v9 additions: the smooth, scroll-driven kit ──────────────────────────────
   Same three rules as above. Everything here writes CSS variables; the look of
   each effect lives in website.css under the matching class. */

type LenisLike = { scrollTo: (target: number | string | HTMLElement, opts?: { offset?: number; immediate?: boolean; duration?: number }) => void; raf: (t: number) => void; destroy: () => void; on: (e: "scroll", cb: () => void) => void };
let lenisRef: LenisLike | null = null;

/** Scroll to a y position or element, through the smooth scroller when present. */
export function scrollToTarget(target: number | string | HTMLElement, offset = 0) {
  const reduce = window.matchMedia(REDUCE).matches;
  if (lenisRef && !reduce) {
    lenisRef.scrollTo(target, { offset, duration: 1.2 });
    return;
  }
  const el = typeof target === "string" ? document.querySelector(target) : target;
  const y = typeof el === "number" ? el : el ? el.getBoundingClientRect().top - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0) + window.scrollY + offset : window.scrollY;
  window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
}

/**
 * Smooth page scrolling. The wheel and the keyboard ease towards their target; fingers keep the phone's own scrolling, which
 * nothing drawn by a page can match. Off under reduced motion. In-page `#anchor` links glide too.
 * Also draws the menu's progress line (`.cf-nv-prog > span`), and only that: a page-wide variable would restyle every
 * element on the page in every frame.
 */
export function SmoothScroll({ rootId }: { rootId: string }) {
  useEffect(() => {
    const root = document.getElementById(rootId);
    if (!root) return;
    const line = root.querySelector<HTMLElement>(".cf-nv-prog > span");
    let far = 1, lenis: LenisLike | null = null, gone = false;
    const draw = () => { if (line) line.style.transform = `scaleX(${Math.min(1, view.y / far).toFixed(4)})`; };
    const off = watchScroll(() => next(WRITE, draw));
    // The page's height changes rarely, so it is measured when it does and not while scrolling.
    const tall = new ResizeObserver(([e]) => { far = Math.max(1, e.contentRect.height - innerHeight); next(WRITE, draw); });
    tall.observe(document.body);

    const step = (now: number) => {
      lenis?.raf(now);
      next(SCROLL, step);
    };
    if (!window.matchMedia(REDUCE).matches) {
      import("lenis").then(({ default: Lenis }) => {
        if (gone) return;
        lenis = new Lenis({ lerp: 0.11, smoothKeyboard: true, allowNestedScroll: true, stopInertiaOnNavigate: true, anchors: { offset: -72 }, autoRaf: false }) as unknown as LenisLike;
        lenis.on("scroll", moved);
        lenisRef = lenis;
        document.documentElement.classList.add("cf-lenis");
        next(SCROLL, step);
      });
    }
    return () => {
      gone = true;
      off();
      tall.disconnect();
      drop(SCROLL, step);
      drop(WRITE, draw);
      lenis?.destroy();
      lenisRef = null;
      document.documentElement.classList.remove("cf-lenis");
    };
  }, [rootId]);
  return null;
}

/**
 * A button-sized thing that leans toward the pointer and springs back
 * (`strength` px at the edge). Fine pointers only; nothing on touch.
 */
export function Magnetic({ children, strength = 10, className }: { children: React.ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const onMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 2 * strength;
    const y = ((e.clientY - r.top) / r.height - 0.5) * 2 * strength;
    el.style.setProperty("--cf-mgx", `${x.toFixed(2)}px`);
    el.style.setProperty("--cf-mgy", `${y.toFixed(2)}px`);
  };
  const reset = () => {
    ref.current?.style.setProperty("--cf-mgx", "0px");
    ref.current?.style.setProperty("--cf-mgy", "0px");
  };
  return (
    <span ref={ref} onPointerMove={onMove} onPointerLeave={reset} className={`cf-magnetic ${className ?? ""}`}>
      {children}
    </span>
  );
}

/**
 * A paragraph whose words light up, faint → full, as it scrolls through the
 * middle of the screen (`.cf-scrub`). Server-readable text; the per-word spans
 * are presentation only, the element keeps the plain text as its label.
 * Wrap a phrase in *asterisks* to give it the accent colour once lit.
 */
export function ScrubText({ text, className, as: Tag = "p" }: { text: string; className?: string; as?: "p" | "h2" }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let p = -1;
    const write = () => el.style.setProperty("--cf-p", p.toFixed(4));
    const off = watchScroll(() => {
      const r = el.getBoundingClientRect();
      // 0 when the top reaches 85% of the screen, 1 when the bottom reaches 40%.
      const to = Math.min(1, Math.max(0, (view.h * 0.85 - r.top) / Math.max(1, view.h * 0.45 + r.height)));
      if (to !== p) { p = to; next(WRITE, write); }
    });
    return () => {
      off();
      drop(WRITE, write);
    };
  }, []);
  const plain = text.replace(/\*/g, "");
  const words: { w: string; accent: boolean }[] = [];
  let accent = false;
  for (const raw of text.split(" ")) {
    const opens = raw.startsWith("*");
    const closes = raw.endsWith("*");
    if (opens) accent = true;
    words.push({ w: raw.replace(/\*/g, ""), accent });
    if (closes) accent = false;
  }
  const n = words.length;
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} aria-label={plain} className={`cf-scrub ${className ?? ""}`} style={{ ["--n" as string]: n }}>
      {words.map((x, i) => (
        <Fragment key={i}>
          <span aria-hidden className={x.accent ? "cf-scrub-w cf-scrub-accent" : "cf-scrub-w"} style={{ ["--i" as string]: i }}>
            {x.w}
          </span>
          {i < n - 1 ? " " : ""}
        </Fragment>
      ))}
    </Tag>
  );
}

/**
 * A number whose digits roll into place like an odometer the first time it is
 * seen (`.cf-odo`). `value` is the final text, e.g. "14" or "৳0" — only digits
 * roll; other characters sit still. Re-rolls when `value` changes (pricing).
 */
export function RollingNumber({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { threshold: 0.4 });
  const chars = value.split("");
  // The reels and symbols are drawn with CSS `content`, so the page's text
  // (copy, search, innerText) is just the value, once, from the sr-only span.
  return (
    <span ref={ref} className={`cf-odo ${seen ? "cf-odo-in" : ""} ${className ?? ""}`}>
      <span className="sr-only">{value}</span>
      {chars.map((c, i) =>
        /\d/.test(c) ? (
          <span key={`d${chars.length - i}`} aria-hidden className="cf-odo-col">
            <span className="cf-odo-reel" style={{ ["--d" as string]: Number(c), ["--cf-delay" as string]: `${(chars.length - i) * 50}ms` }} />
          </span>
        ) : (
          <span key={`c${chars.length - i}`} aria-hidden className="cf-odo-ch" data-c={c} />
        ),
      )}
    </span>
  );
}
