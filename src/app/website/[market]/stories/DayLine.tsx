"use client";

import { useEffect, useRef, useState } from "react";
import { Shot } from "@/app/website/_components/page";
import type { Hour } from "@/app/website/_content/stories";

/** A day read down the page. The time stands large at the side and moves on with the reader. */
export function DayLine({ hours }: { hours: Hour[] }) {
  const list = useRef<HTMLOListElement>(null);
  const [on, setOn] = useState(0);
  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      const line = window.innerHeight * 0.5, items = [...(list.current?.children ?? [])];
      setOn(Math.max(0, items.findLastIndex((el) => el.getBoundingClientRect().top <= line)));
    };
    const ask = () => { frame ||= requestAnimationFrame(look); };
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);
  const [time, half] = hours[on].h.split(/ (?=AM|PM)/);
  return (
    <div className="cf-dayline">
      <div aria-hidden className="cf-dayline-clock">
        <p key={on} data-words={!half || undefined}>
          {time}
          {half && <small>{half}</small>}
        </p>
        <span>
          {hours.map((h, i) => (
            <i key={h.h} data-on={i <= on || undefined} />
          ))}
        </span>
      </div>
      <ol ref={list}>
        {hours.map((h, i) => (
          <li key={h.h} data-on={i === on || undefined}>
            <time>{h.h}</time>
            <h2>{h.title}</h2>
            <p>{h.body}</p>
            {h.shot && (
              <div data-reveal>
                <Shot shot={h.shot} />
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
