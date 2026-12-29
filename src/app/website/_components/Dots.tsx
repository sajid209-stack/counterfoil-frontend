"use client";

import { useEffect, useRef } from "react";

/** Where you are in the swipe row just before it, on a phone. The row itself is the control; this only shows the way. */
export function Dots({ n }: { n: number }) {
  const el = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const dots = el.current, row = dots?.previousElementSibling as HTMLElement | null;
    if (!dots || !row) return;
    let frame = 0, on = -1;
    const read = () => {
      frame = 0;
      const [a, b] = row.children as unknown as HTMLElement[];
      const step = a && b ? b.offsetLeft - a.offsetLeft : 0;
      const end = row.scrollLeft >= row.scrollWidth - row.clientWidth - 4;
      const at = step > 0 ? (end && row.scrollLeft > 0 ? n - 1 : Math.min(n - 1, Math.round(row.scrollLeft / step))) : 0;
      if (at === on) return;
      dots.children[on]?.removeAttribute("data-on");
      dots.children[at]?.setAttribute("data-on", "");
      on = at;
    };
    const wake = () => { frame ||= requestAnimationFrame(read); };
    wake();
    row.addEventListener("scroll", wake, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      row.removeEventListener("scroll", wake);
    };
  }, [n]);
  return (
    <p ref={el} aria-hidden className="cf-dots">
      {Array.from({ length: n }, (_, i) => <i key={i} />)}
    </p>
  );
}
