"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { READ, next, view, watchScroll } from "./frame";
import { scrollToTarget } from "./motion";

type Stop = { el: Element; name: string };
const MIN = 3;

/** A phone's way round one long page: its headings on one line under the clock. It comes in once the title has gone, keeps the
 *  part you are reading marked and in view, and a tap goes there. The names are the page's own headings, so they cannot drift.
 *  Pages with a contents list of their own (articles, policies) do without. */
export function Here() {
  const path = usePathname();
  const [stops, setStops] = useState<Stop[]>([]);
  const [on, setOn] = useState(-1);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!matchMedia("(max-width: 767px)").matches) return;
    let list: Stop[] = [];
    // After the page has drawn: this only reads what is there.
    const find = () => {
      if (document.querySelector("#body .cf-in-toc")) return;
      const seen = new Set<string>();
      list = [...document.querySelectorAll("#body h2:not(.cf-in-big)")].flatMap((h) => {
        const name = h.textContent!.trim().replace(/\.$/, "");
        if (!name || name.length > 34 || seen.has(name) || h.closest("a, .cf-in-prose, [class^='cf-end-']") || !h.getClientRects().length) return [];
        seen.add(name);
        return [{ el: h.closest("figure") ?? h, name }];
      });
      setStops(list.length < MIN ? [] : list);
    };
    next(READ, find);
    return watchScroll(() => {
      const body = document.getElementById("body");
      if (!body || !list.length) return;
      const b = body.getBoundingClientRect();
      if (b.top > 0 || b.bottom < view.h * 0.6) return setOn(-1);
      let at = 0;
      list.forEach((s, i) => { if (s.el.getBoundingClientRect().top < view.h * 0.42) at = i; });
      setOn(at);
    });
  }, [path]);

  useEffect(() => {
    const row = bar.current?.firstElementChild, a = row?.children[on] as HTMLElement | undefined;
    if (row && a) row.scrollTo({ left: a.offsetLeft - (row.clientWidth - a.offsetWidth) / 2, behavior: "smooth" });
  }, [on]);

  if (!stops.length) return null;
  return (
    <nav ref={bar} aria-label="On this page" className="cf-here" data-on={on >= 0 || undefined} inert={on < 0}>
      <ul>
        {stops.map((s, i) => (
          <li key={s.name}>
            <button type="button" aria-current={on === i ? "location" : undefined} onClick={() => scrollToTarget(scrollY + s.el.getBoundingClientRect().top - 84)}>
              {s.name}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
