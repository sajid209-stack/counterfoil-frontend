"use client";

import { useEffect, useRef, useState } from "react";

/** Contents for a policy: a sticky column on desktop, a collapsed list on phones. The section being read is marked. */
export function Toc({ items }: { items: { id: string; title: string }[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const det = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    // The panel is open on desktop (always visible), collapsed on phones.
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      if (det.current) det.current.open = mq.matches;
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    // The section being read is the last one whose heading has passed the top third of the screen.
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      let at = items[0]?.id ?? "";
      for (const { id } of items) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) at = id;
      }
      setActive(at);
    };
    const ask = () => {
      frame ||= requestAnimationFrame(read);
    };
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [items]);

  return (
    <details ref={det} className="cf-in-toc">
      <summary>On this page</summary>
      <nav aria-label="Contents">
        <ul>
          {items.map((i) => (
            <li key={i.id}>
              <a
                href={`#${i.id}`}
                aria-current={active === i.id ? "true" : undefined}
                onClick={() => {
                  setActive(i.id);
                  if (window.matchMedia("(max-width: 1023px)").matches && det.current) det.current.open = false;
                }}
              >
                {i.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </details>
  );
}
