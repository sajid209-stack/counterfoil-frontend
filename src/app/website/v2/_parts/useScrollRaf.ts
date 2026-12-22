"use client";

import { useEffect, useRef } from "react";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 below `a`, 1 above `b`, eased between. */
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Runs `cb` once per frame while the page scrolls or resizes (and once on mount). */
export function useScrollRaf(cb: () => void) {
  const latest = useRef(cb);
  useEffect(() => {
    latest.current = cb;
  });
  useEffect(() => {
    let frame = 0;
    const run = () => {
      frame = 0;
      latest.current();
    };
    const on = () => {
      if (!frame) frame = requestAnimationFrame(run);
    };
    run();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => {
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
}

/** Moves `v` towards `to` at the same speed on any screen: `rate` is how eagerly, per second. */
export const damp = (v: number, to: number, rate: number, dt: number) => to + (v - to) * Math.exp(-rate * dt);

/** Like useScrollRaf, but `write` gets a value that glides to where `read` says it should be, so a scene tied to the
 *  scroll never jumps with the wheel. Runs only while it is still settling. */
export function useGlide(read: () => number, write: (v: number) => void, rate = 8) {
  const latest = useRef({ read, write });
  useEffect(() => {
    latest.current = { read, write };
  });
  useEffect(() => {
    const jump = reduced();
    let frame = 0, last = 0;
    let v = latest.current.read();
    latest.current.write(v);
    const run = (now: number) => {
      const to = latest.current.read();
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
      last = now;
      v = jump ? to : damp(v, to, rate, dt);
      const done = Math.abs(to - v) < 0.0002;
      if (done) v = to;
      latest.current.write(v);
      frame = done ? 0 : requestAnimationFrame(run);
      if (done) last = 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(run);
    };
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    return () => {
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [rate]);
}

/** Progress 0..1 through a tall wrapper that holds a sticky stage. */
export function stickyProgress(el: HTMLElement | null) {
  if (!el) return 0;
  const r = el.getBoundingClientRect();
  const span = r.height - innerHeight;
  return span > 0 ? clamp(-r.top / span) : 0;
}
