"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useSay } from "../_market/client";
import { scrollToTarget } from "./motion";
import { Shot, type ShotSpec } from "./page";
import { Container } from "./ui";

export type Step = { title: string; body: string; points?: { title: string; body?: string }[]; shot: ShotSpec };

function Words({ step }: { step: Step }) {
  const say = useSay();
  return (
    <>
      <p>{say(step.body)}</p>
      {!!step.points?.length && (
        <ul>
          {step.points.map((p) => (
            <li key={p.title}>
              <b>{say(p.title)}</b>
              {p.body && <span>{say(p.body)}</span>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** Screens scroll past while the words stay beside them and open on the one being shown. Below 1024px each screen simply
 *  has its words above it. */
export function Walk({ steps, label }: { steps: Step[]; label: string }) {
  const say = useSay();
  const shots = useRef<(HTMLElement | null)[]>([]);
  const [on, setOn] = useState(0);

  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      const mid = window.innerHeight * 0.52;
      let best = 0, near = Infinity;
      shots.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect(), d = Math.max(r.top - mid, mid - r.bottom, 0);
        if (d < near) { near = d; best = i; }
      });
      setOn(best);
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

  const go = (i: number) => {
    const el = shots.current[i];
    if (el) scrollToTarget(window.scrollY + el.getBoundingClientRect().top - Math.max(96, (window.innerHeight - el.offsetHeight) / 2));
  };

  return (
    <section aria-label={say(label)} className="cf-in-part">
      <Container>
        <div className="cf-in-walk">
          <ol className="cf-in-walk-say">
            {steps.map((s, i) => (
              <li key={s.title} data-on={on === i || undefined}>
                <h2>
                  <button type="button" aria-current={on === i || undefined} onClick={() => go(i)}>
                    {say(s.title)}
                  </button>
                </h2>
                <div className="cf-in-walk-open">
                  <div>
                    <Words step={s} />
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <div className="cf-in-walk-shots">
            {steps.map((s, i) => (
              <figure
                key={s.title}
                ref={(el) => {
                  shots.current[i] = el;
                }}
                className={cn(s.shot.kind !== "browser" && "cf-in-tall")}
              >
                <figcaption className="cf-in-walk-near">
                  <h2>{say(s.title)}</h2>
                  <Words step={s} />
                </figcaption>
                <div data-reveal>
                  <Shot shot={s.shot} />
                </div>
              </figure>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
