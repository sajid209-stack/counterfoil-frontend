"use client";

import React, { Fragment, useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";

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

/**
 * Mounted once at the top of the page. Marks the root ready and reveals every
 * `[data-reveal]` element the first time it scrolls into view. A section opts in
 * with nothing more than the attribute (and `--cf-delay` for a stagger), so
 * server components can use it too.
 */
export function RevealRoot({ rootId }: { rootId: string }) {
  useEffect(() => {
    const root = document.getElementById(rootId);
    if (!root) return;
    root.classList.add("cf-ready");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-shown", "");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0 },
    );
    const watch = () => root.querySelectorAll("[data-reveal]:not([data-shown])").forEach((el) => io.observe(el));
    watch();
    // Sections that render more content later (tabs, toggles) still reveal.
    const mo = new MutationObserver(watch);
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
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

/**
 * How far the visitor has scrolled through `ref`, 0 → 1: 0 when its top meets
 * the bottom of the viewport (or the top, with `from: "top"` — what a sticky
 * story wants), 1 when its bottom meets the top. Written to `--cf-p` on the
 * element every frame; `onChange` gets the value too, for the rare part that
 * needs to switch something discrete (call setState only when it changes).
 */
export function useScrollProgress<T extends HTMLElement>(
  ref: RefObject<T | null>,
  { from = "bottom" as "bottom" | "top", onChange }: { from?: "bottom" | "top"; onChange?: (p: number) => void } = {},
) {
  const cb = useRef(onChange);
  useEffect(() => {
    cb.current = onChange;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = from === "top" ? 0 : vh;
      const span = from === "top" ? r.height - vh : r.height + vh;
      const p = Math.min(1, Math.max(0, (start - r.top) / Math.max(1, span)));
      el.style.setProperty("--cf-p", p.toFixed(4));
      cb.current?.(p);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ref, from]);
}

/* ── v8 additions ─────────────────────────────────────────────────────────── */

/* ── v9 additions: the smooth, scroll-driven kit ──────────────────────────────
   Same three rules as above. Everything here writes CSS variables; the look of
   each effect lives in website.css under the matching class. */

type LenisLike = { scrollTo: (target: number | string | HTMLElement, opts?: { offset?: number; immediate?: boolean; duration?: number }) => void; raf: (t: number) => void; destroy: () => void; on: (e: "scroll", cb: (l: { velocity: number; progress: number }) => void) => void };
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
 * Inertial page scrolling (Lenis) plus two page-wide variables on `#rootId`:
 *   --cf-v   scroll velocity, smoothed, roughly -1 … 1 (marquee skew, speed)
 *   --cf-page page progress 0 … 1 (the nav's progress hairline)
 * Off under reduced motion; touch keeps native scrolling (Lenis default).
 * In-page `#anchor` links glide too.
 */
/** `glide`: the wheel eases continuously towards its target instead of playing a fixed 1.15s curve per notch. */
export function SmoothScroll({ rootId, glide = false }: { rootId: string; glide?: boolean }) {
  useEffect(() => {
    const root = document.getElementById(rootId);
    if (!root) return;
    const reduce = window.matchMedia(REDUCE).matches;
    let raf = 0;
    let v = 0;
    let target = 0;
    let lenis: LenisLike | null = null;
    let cancelled = false;

    const writePage = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      root.style.setProperty("--cf-page", (max > 0 ? window.scrollY / max : 0).toFixed(4));
    };
    let lastY = window.scrollY;
    let lastT = performance.now();
    const loop = (t: number) => {
      lenis?.raf(t);
      if (!lenis) {
        const dt = Math.max(1, t - lastT);
        target = Math.max(-1, Math.min(1, ((window.scrollY - lastY) / dt) * 0.35));
        lastY = window.scrollY;
        lastT = t;
      }
      v += (target - v) * 0.12;
      if (Math.abs(v) < 0.0005) v = 0;
      root.style.setProperty("--cf-v", v.toFixed(4));
      writePage();
      if (lenis) target *= 0.9;
      raf = requestAnimationFrame(loop);
    };

    if (!reduce) {
      import("lenis").then(({ default: Lenis }) => {
        if (cancelled) return;
        lenis = new Lenis({ ...(glide ? { lerp: 0.085 } : { duration: 1.15, easing: (x: number) => Math.min(1, 1.001 - Math.pow(2, -10 * x)) }), anchors: { offset: -72 }, autoRaf: false }) as unknown as LenisLike;
        lenis.on("scroll", (l) => {
          target = Math.max(-1, Math.min(1, l.velocity / 40));
        });
        lenisRef = lenis;
        document.documentElement.classList.add("cf-lenis");
      });
    }
    raf = requestAnimationFrame(loop);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      lenis?.destroy();
      lenisRef = null;
      document.documentElement.classList.remove("cf-lenis");
    };
  }, [rootId, glide]);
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
    let frame = 0;
    const measure = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the top reaches 85% of the screen, 1 when the bottom reaches 40%.
      const start = vh * 0.85;
      const end = vh * 0.4;
      const p = (start - r.top) / Math.max(1, start - end + r.height);
      el.style.setProperty("--cf-p", Math.min(1, Math.max(0, p)).toFixed(4));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      if (frame) cancelAnimationFrame(frame);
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
