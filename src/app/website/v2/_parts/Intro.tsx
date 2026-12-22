"use client";

import { useEffect, useRef, useState } from "react";

const KEY = "cf_v2_intro";

/** A ring counts the page in, then folds into the mark. Once per visit; skipped for reduced motion.
 *  Pure CSS timing underneath (it fades itself out), so a visitor without script is never blocked. */
export function Intro() {
  const [gone, setGone] = useState(false);
  const num = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const skip = matchMedia("(prefers-reduced-motion: reduce)").matches || sessionStorage.getItem(KEY);
    if (skip) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off decision on mount
      setGone(true);
      return;
    }
    sessionStorage.setItem(KEY, "1");
    const t0 = performance.now();
    let frame = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1500);
      if (num.current) num.current.textContent = String(Math.round(k * 100));
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const done = window.setTimeout(() => setGone(true), 2700);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(done);
    };
  }, []);

  if (gone) return null;
  return (
    <div aria-hidden className="cf-v2-intro">
      <div className="cf-v2-intro-ring">
        <svg viewBox="0 0 120 120" width="120" height="120">
          <circle cx="60" cy="60" r="52" className="cf-v2-ring-track" />
          <circle cx="60" cy="60" r="52" className="cf-v2-ring-bar" pathLength={100} />
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element -- fixed brand mark */}
        <img src="/mark-plain-dark.png" alt="" className="cf-v2-intro-mark" />
        <span ref={num} className="cf-v2-intro-n">
          0
        </span>
      </div>
    </div>
  );
}
