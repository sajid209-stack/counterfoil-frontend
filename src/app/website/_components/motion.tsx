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

/** A number that counts up to `value` the first time it is seen. */
export function CountUp({
  value,
  format = (n) => Math.round(n).toLocaleString("en-US"),
  duration = 1400,
  className,
}: {
  value: number;
  format?: (n: number) => string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref);
  const reduce = useReducedMotion();
  // The server renders the final figure (readable without JS). Once mounted and
  // still off screen, it is wound back to zero to count up from. Written to the
  // DOM rather than to state: React's text never changes, so it never fights it.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) {
      el.textContent = format(value);
      return;
    }
    if (!seen) {
      el.textContent = format(0);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - k, 4);
      el.textContent = format(value * eased);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // `format` is a render-time function; the value and visibility drive this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, value, duration, reduce]);
  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  );
}

/** Steps through `0 … count-1` every `ms` while `active`, for looping demos. */
export function useTicker(count: number, ms: number, active: boolean) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!active || count < 2) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % count), ms);
    return () => window.clearInterval(id);
  }, [count, ms, active]);
  return i;
}

/**
 * A looping timeline for the product demos — the thing that makes the UI act by
 * itself. `durations[i]` is how long step i holds before the next. It advances
 * only while `active` (pass `useInView(ref, { once: false })`), and returns the
 * last step, still, under reduced motion, so a demo always has a sensible
 * resting frame. `loop: false` stops on the last step.
 */
export function useSequence(durations: readonly number[], active: boolean, { loop = true }: { loop?: boolean } = {}) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  // Where the timeline was when it last paused, so scrolling away and back
  // resumes rather than jumping to a step the screen is not showing.
  const at = useRef(0);
  const key = durations.join(",");
  useEffect(() => {
    if (!active || reduce) return;
    const ds = key.split(",").map(Number);
    let i = at.current;
    let id = 0;
    const next = () => {
      id = window.setTimeout(() => {
        if (i >= ds.length - 1 && !loop) return;
        i = (i + 1) % ds.length;
        at.current = i;
        setStep(i);
        next();
      }, ds[i]);
    };
    next();
    return () => window.clearTimeout(id);
  }, [active, reduce, key, loop]);
  return reduce ? durations.length - 1 : step;
}

/* ── v8 additions ─────────────────────────────────────────────────────────── */

/**
 * A light that follows the pointer inside the element (`.cf-spot` in the CSS).
 * Writes `--cf-mx` / `--cf-my` on the element — no state, no re-render.
 */
export function Spotlight({
  as: Tag = "div",
  className,
  children,
  style,
}: {
  as?: "div" | "li" | "article";
  className?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--cf-mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--cf-my", `${e.clientY - r.top}px`);
  };
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} onPointerMove={onMove} className={`cf-spot ${className ?? ""}`} style={style}>
      {children}
    </Tag>
  );
}

/**
 * A wrapper whose scroll progress through the viewport is written to `--cf-p`
 * (see `useScrollProgress`), so CSS can drive tilt, parallax or a progress rail.
 */
export function ScrollVar({
  className,
  children,
  from = "bottom",
  style,
}: {
  className?: string;
  children: React.ReactNode;
  from?: "bottom" | "top";
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref, { from });
  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}

/**
 * The hero frame's tilt: progress runs 0 → 1 over the first `span` of a screen
 * scrolled, measured from the page top (not from the element), so the frame is
 * already lying back at load and stands up as the reader starts to scroll.
 */
export function TiltOnScroll({ children, className, span = 0.7 }: { children: React.ReactNode; className?: string; span?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * span)));
      el.style.setProperty("--cf-p", p.toFixed(4));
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
  }, [span]);
  return (
    <div ref={ref} className={`cf-tilt ${className ?? ""}`} style={{ ["--cf-p" as string]: 0 }}>
      <div className="cf-tilt-inner">{children}</div>
    </div>
  );
}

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
  const y =
    typeof target === "number"
      ? target
      : ((typeof target === "string" ? document.querySelector(target) : target)?.getBoundingClientRect().top ?? 0) + window.scrollY + offset;
  window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
}

/**
 * Inertial page scrolling (Lenis) plus two page-wide variables on `#rootId`:
 *   --cf-v   scroll velocity, smoothed, roughly -1 … 1 (marquee skew, speed)
 *   --cf-page page progress 0 … 1 (the nav's progress hairline)
 * Off under reduced motion; touch keeps native scrolling (Lenis default).
 * In-page `#anchor` links glide too.
 */
export function SmoothScroll({ rootId }: { rootId: string }) {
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
        lenis = new Lenis({ duration: 1.15, easing: (x: number) => Math.min(1, 1.001 - Math.pow(2, -10 * x)), anchors: { offset: -72 }, autoRaf: false }) as unknown as LenisLike;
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
 * Leans its child in 3D toward the pointer (`max` degrees), writing
 * --cf-rx / --cf-ry (and --cf-mx / --cf-my in %, for a glare). `.cf-ptilt`.
 */
export function PointerTilt({ children, max = 5, className }: { children: React.ReactNode; max?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--cf-ry", `${((px - 0.5) * 2 * max).toFixed(2)}deg`);
    el.style.setProperty("--cf-rx", `${((0.5 - py) * 2 * max).toFixed(2)}deg`);
    el.style.setProperty("--cf-gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--cf-gy", `${(py * 100).toFixed(1)}%`);
  };
  const reset = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--cf-rx", "0deg");
    el.style.setProperty("--cf-ry", "0deg");
  };
  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={reset} className={`cf-ptilt ${className ?? ""}`}>
      <div className="cf-ptilt-inner">{children}</div>
    </div>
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
 * A pinned horizontal track: the section is as tall as the track is wide, its
 * stage sticks, and vertical scrolling slides the track sideways. Writes
 * --cf-p (0→1) and --cf-dist (px the track must travel) on the section;
 * `.cf-htrack` moves by them. Below `md` it is a normal swipeable row (CSS).
 * `onProgress` gets p for a counter or a dot rail (setState on change only).
 */
export function PinnedTrack({
  children,
  className,
  stageClassName,
  header,
  onProgress,
  "aria-label": ariaLabel,
  id,
}: {
  children: React.ReactNode;
  className?: string;
  stageClassName?: string;
  /** Rendered inside the sticky stage, above the track. */
  header?: React.ReactNode;
  onProgress?: (p: number) => void;
  "aria-label"?: string;
  id?: string;
}) {
  const sec = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const cb = useRef(onProgress);
  useEffect(() => {
    cb.current = onProgress;
  });
  useEffect(() => {
    const s = sec.current;
    const t = track.current;
    if (!s || !t) return;
    let frame = 0;
    const size = () => {
      const desktop = window.matchMedia("(min-width: 768px)").matches && !window.matchMedia(REDUCE).matches;
      const dist = desktop ? Math.max(0, t.scrollWidth - t.clientWidth) : 0;
      s.style.setProperty("--cf-dist", `${dist}px`);
      s.style.height = desktop ? `calc(100vh + ${dist}px)` : "";
      measure();
    };
    const measure = () => {
      frame = 0;
      const r = s.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      s.style.setProperty("--cf-p", p.toFixed(4));
      cb.current?.(p);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(t);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", size);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", size);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <section ref={sec} id={id} aria-label={ariaLabel} className={`cf-pinned relative ${className ?? ""}`}>
      <div className={`cf-pinned-stage ${stageClassName ?? ""}`}>
        {header}
        <div ref={track} className="cf-htrack-viewport">
          <div className="cf-htrack">{children}</div>
        </div>
      </div>
    </section>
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

/**
 * Media that opens out as it scrolls in: starts inset with rounded corners and
 * grows to its full width (`.cf-expand`, driven by --cf-p from the bottom edge).
 */
export function ExpandOnScroll({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref);
  return (
    <div ref={ref} className={`cf-expand ${className ?? ""}`}>
      {children}
    </div>
  );
}

/* ── v10 additions ─────────────────────────────────────────────────────────── */

/**
 * The brand's own line: the perforation a counterfoil is torn along. Two
 * punched holes and a dashed rule that draws itself across as it scrolls
 * through the screen (`.cf-perf`, driven by --cf-p). Decoration only.
 */
export function Perforation({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref);
  return (
    <div ref={ref} aria-hidden className={`cf-perf ${className ?? ""}`}>
      <span className="cf-perf-hole" />
      <span className="cf-perf-line">
        <span className="cf-perf-glint" />
      </span>
      <span className="cf-perf-hole" />
    </div>
  );
}

/**
 * A soft ring that trails a mouse pointer and swells over anything clickable.
 * Fine pointers only, never under reduced motion; the native cursor stays, so
 * nothing about pointing changes — the ring is only light following the hand.
 */
export function CursorRing() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia(REDUCE).matches) return;
    let x = -100;
    let y = -100;
    let cx = -100;
    let cy = -100;
    let raf = 0;
    const loop = () => {
      cx += (x - cx) * 0.2;
      cy += (y - cy) * 0.2;
      el.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.2 ? requestAnimationFrame(loop) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (cx < -50) {
        cx = x;
        cy = y;
      }
      el.dataset.on = "";
      const hot = (e.target as Element | null)?.closest?.("a, button, [role=tab], [role=radio], summary");
      if (hot) el.dataset.hot = "";
      else delete el.dataset.hot;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const leave = () => delete el.dataset.on;
    const down = () => (el.dataset.down = "");
    const up = () => delete el.dataset.down;
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, []);
  return (
    <div ref={ref} aria-hidden className="cf-cursor">
      <span />
    </div>
  );
}

/**
 * Stacked chapters: the wrapped section stays put (sticky, its bottom edge
 * pinned once it is taller than the screen) while the next sibling slides up
 * over it; as it is covered it steps back and dims (--cf-cover 0 → 1).
 * md+ and full motion only — otherwise it is an ordinary block.
 */
export function StackUnder({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on = () => window.matchMedia("(min-width: 768px)").matches && !window.matchMedia(REDUCE).matches;
    let frame = 0;
    const size = () => {
      el.style.top = on() ? `${Math.min(0, window.innerHeight - el.offsetHeight)}px` : "";
      measure();
    };
    const measure = () => {
      frame = 0;
      const next = el.nextElementSibling as HTMLElement | null;
      if (!next || !on()) {
        el.style.setProperty("--cf-cover", "0");
        return;
      }
      const vh = window.innerHeight;
      const cover = Math.min(1, Math.max(0, (vh - next.getBoundingClientRect().top) / vh));
      el.style.setProperty("--cf-cover", cover.toFixed(4));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", size);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", size);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div ref={ref} className="cf-stack-under">
      <div className="cf-stack-under-inner">{children}</div>
    </div>
  );
}
