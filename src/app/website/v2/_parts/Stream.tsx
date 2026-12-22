"use client";

import { useEffect, useRef } from "react";

/** One stream of ember light down the whole page: fills with scroll, its head glows at the reading position. */
export function Stream() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const set = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      el.style.setProperty("--p", p.toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(set);
    };
    set();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div ref={ref} aria-hidden className="cf-v2-stream">
      <span className="cf-v2-glow" />
      <span className="cf-v2-line">
        <i className="cf-v2-fill" />
        <b className="cf-v2-head" />
      </span>
    </div>
  );
}
