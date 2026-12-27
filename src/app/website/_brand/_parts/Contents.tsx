"use client";

import { useEffect, useState } from "react";
import { goTo } from "../../_components/Nav";
import { SECTIONS } from "./sections";
import { useLocal } from "../../_market/client";

/** What is on the page. It stays beside the guide on wide screens and shows where you are. */
export function Contents() {
  const [on, setOn] = useState("");
  useEffect(() => {
    const seen = new Set<string>();
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)));
        setOn(SECTIONS.find((s) => seen.has(s.id))?.id ?? "");
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return (
    <nav aria-label="On this page" className="cf-bk-index">
      <ul>
        {useLocal(SECTIONS).map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              aria-current={on === s.id ? "true" : undefined}
              onClick={(e) => {
                e.preventDefault();
                history.replaceState(null, "", `#${s.id}`);
                goTo(`#${s.id}`);
              }}
            >
              {s.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
