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
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        // the section nearest the top of the reading area wins
        const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (seen[0]) setActive(seen[0].target.id);
      },
      { rootMargin: "-96px 0px -65% 0px", threshold: 0 },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);

  return (
    <details ref={det} className="cf-lg-toc-wrap">
      <summary className="cf-lg-toc-sum">On this page</summary>
      <nav aria-label="Contents" className="cf-lg-toc">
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
