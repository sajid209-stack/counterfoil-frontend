"use client";

import { useEffect, useRef } from "react";
import { drop, next, READ, view, watchScroll, WRITE } from "../_components/frame";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 below `a`, 1 above `b`, eased between. */
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Moves `v` towards `to` at the same speed on any screen: `rate` is how eagerly, per second. */
export const damp = (v: number, to: number, rate: number, dt: number) => to + (v - to) * Math.exp(-rate * dt);

/** Ties a scene to the scroll. `read` measures where it should be, `write` gets a value that glides there, so nothing jumps
 *  with a finger or a notch of the wheel. Nothing is written while nothing changes, so sections out of sight cost nothing. */
export function useGlide(read: () => number, write: (v: number) => void, rate = 12) {
  const latest = useRef({ read, write });
  useEffect(() => {
    latest.current = { read, write };
  });
  useEffect(() => {
    const jump = reduced();
    let to = 0, v = NaN, w = 0, h = 0;
    const look = () => {
      to = latest.current.read();
      if (to !== v || view.w !== w || view.h !== h) next(WRITE, move);
    };
    const move = (_: number, dt: number) => {
      v = jump || Number.isNaN(v) ? to : damp(v, to, rate, dt);
      if (Math.abs(to - v) < 0.0002) v = to;
      w = view.w; h = view.h;
      latest.current.write(v);
      if (v !== to) next(READ, look);
    };
    const off = watchScroll(look);
    return () => {
      off();
      drop(WRITE, move);
    };
  }, [rate]);
}

/** Progress 0..1 through a tall wrapper that holds a sticky stage. */
export function stickyProgress(el: HTMLElement | null) {
  if (!el) return 0;
  const r = el.getBoundingClientRect();
  const span = r.height - view.h;
  return span > 0 ? clamp(-r.top / span) : 0;
}
