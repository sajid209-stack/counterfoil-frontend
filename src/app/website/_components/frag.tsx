"use client";

import "../_styles/frag.css";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useInView, useReducedMotion } from "./motion";

/* v11: live product fragments.

   The website no longer frames screenshots. It renders small, real pieces of
   Counterfoil — built from the app's own components in src/components/ui, in
   the app's own dark theme — and lets them move as if someone were using them.
   They match OS and Go because they ARE OS and Go.

   Rules for every fragment:
   - Wrap it in <Frag>. It switches the island to the app's dark tokens
     (`.dark`), gives it the app surface, and fades its edges into the page.
   - Data comes from the demo the captures show (Lalbagh Heritage Attractions,
     Ahsan Manzil Museum, General Admission ৳500 / Child ৳300, Badminton Court
     ৳1,400, Bowling Lane ৳2,250, codes like CF-2026-867839, Farhana Yasmin…).
     Never invent customers, logos or figures beyond that demo.
   - Animate only while on screen (useLoop), and show the finished state at once
     under reduced motion. Fragments are presentation: aria-hidden, with one
     plain-language label on the wrapper. */

export type FragFade = "none" | "bottom" | "right" | "left" | "top" | "x" | "y" | "edges";

/**
 * A dark island of the real app. `fade` dissolves the named edges into the
 * page; `bare` drops the surface (for a fragment that brings its own card).
 */
export function Frag({
  children,
  label,
  fade = "none",
  bare = false,
  className,
  style,
}: {
  children: ReactNode;
  /** What the fragment shows, read once by assistive tech. */
  label: string;
  fade?: FragFade;
  bare?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div role="img" aria-label={label} className={cn("dark cf-frag", !bare && "cf-frag-surface", fade !== "none" && `cf-fade-${fade}`, className)} style={style}>
      <div aria-hidden className="cf-frag-inner">
        {children}
      </div>
    </div>
  );
}

/**
 * A step counter for a fragment's little story: 0 → steps-1 every `ms`, only
 * while `ref` is on screen. Reduced motion pins it to `rest` (default: the
 * last step, the finished state). `ms` may be an array of per-step durations.
 */
export function useLoop<T extends Element>(ref: React.RefObject<T | null>, steps: number, ms: number | readonly number[], { rest, loop = true }: { rest?: number; loop?: boolean } = {}) {
  const reduce = useReducedMotion();
  const visible = useInView(ref, { once: false, margin: "0px", threshold: 0.35 });
  const [i, setI] = useState(0);
  const msRef = useRef(ms);
  useEffect(() => {
    msRef.current = ms;
  });
  useEffect(() => {
    if (reduce || !visible) return;
    const d = msRef.current;
    const wait = Array.isArray(d) ? (d[i] ?? 1500) : (d as number);
    const t = window.setTimeout(() => {
      setI((n) => (n + 1 >= steps ? (loop ? 0 : n) : n + 1));
    }, wait);
    return () => window.clearTimeout(t);
  }, [i, visible, reduce, steps, loop]);
  return reduce ? (rest ?? steps - 1) : i;
}

/**
 * A pointer that glides to (x, y) — percentages of its positioned parent — and
 * "clicks" when `press` flips true. Pure presentation for fragment stories.
 */
export function Pointer({ x, y, press = false, className }: { x: number; y: number; press?: boolean; className?: string }) {
  return (
    <span aria-hidden className={cn("cf-pointer", press && "cf-pointer-press", className)} style={{ left: `${x}%`, top: `${y}%` }}>
      <svg width="18" height="20" viewBox="0 0 18 20" fill="none">
        <path d="M2 1.5 15.5 11l-6.2 1.1L6 18.2 2 1.5Z" fill="#fff" stroke="#0a0a09" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
