"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

/* The website's motion kit (v12: trimmed to what the page uses). Rules:
   1. Nothing is hidden unless JS is running — `.cf-ready` gates every hidden
      state, so a page that never hydrates still reads top to bottom.
   2. Reduced motion means the end state, at once — never a slower version.
   3. Scroll work writes CSS variables, never React state per frame. */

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
 * `[data-reveal]` element the first time it scrolls into view.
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
    const mo = new MutationObserver(watch);
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [rootId]);
  return null;
}

/** Whether `ref` is in view. With `once` (the default) it stays true. */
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

/** Inertial page scrolling (Lenis); in-page anchors glide. Off under reduced motion; touch stays native. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia(REDUCE).matches) return;
    let cancelled = false;
    let lenis: { destroy: () => void } | null = null;
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({ duration: 1.1, easing: (x: number) => Math.min(1, 1.001 - Math.pow(2, -10 * x)), anchors: { offset: -64 }, autoRaf: true });
      document.documentElement.classList.add("cf-lenis");
    });
    return () => {
      cancelled = true;
      lenis?.destroy();
      document.documentElement.classList.remove("cf-lenis");
    };
  }, []);
  return null;
}

/**
 * Scroll progress of a tall element through the viewport, written as `--p`
 * (0 when its top meets the viewport top, 1 when its bottom meets the viewport
 * bottom). For pinned stages: the element is tall, its child is sticky.
 * Reduced motion writes `rest` once and never listens.
 */
export function useScrollProgress<T extends HTMLElement>(ref: RefObject<T | null>, rest = 1, onProgress?: (p: number) => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia(REDUCE).matches) {
      el.style.setProperty("--p", String(rest));
      onProgress?.(rest);
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1;
      el.style.setProperty("--p", p.toFixed(4));
      onProgress?.(p);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [ref, rest, onProgress]);
}

/**
 * Depth: every cell stage on screen gets `--d` (−1 above centre … 1 below), so
 * the fragment inside drifts a few pixels against the panel as it passes.
 * Desktop pointers only; off under reduced motion. One listener for the page.
 */
export function DepthRoot({ rootId }: { rootId: string }) {
  useEffect(() => {
    if (window.matchMedia(REDUCE).matches || !window.matchMedia("(min-width: 768px) and (pointer: fine)").matches) return;
    const root = document.getElementById(rootId);
    if (!root) return;
    const live = new Set<HTMLElement>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) live.add(e.target as HTMLElement);
        else live.delete(e.target as HTMLElement);
      }
      queue();
    });
    root.querySelectorAll<HTMLElement>(".cf-q-stage").forEach((s) => io.observe(s));
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      for (const s of live) {
        const r = s.getBoundingClientRect();
        const d = (r.top + r.height / 2 - vh / 2) / vh;
        s.style.setProperty("--d", Math.max(-1, Math.min(1, d)).toFixed(3));
      }
    };
    function queue() {
      if (!raf) raf = requestAnimationFrame(update);
    }
    window.addEventListener("scroll", queue, { passive: true });
    root.classList.add("cf-depth");
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      root.classList.remove("cf-depth");
    };
  }, [rootId]);
  return null;
}
