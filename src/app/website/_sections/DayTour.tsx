"use client";

import { useCallback, useRef, useState } from "react";
import "../_styles/daytour.css";
import { Container, Heading } from "../_components/ui";
import { Browser, still } from "../_components/media";
import { useReducedMotion, useScrollProgress } from "../_components/motion";

const ALT = "The Counterfoil OS dashboard: sales today, places sold, arrivals, money booked ahead, a sales chart and the activity feed";

/* Camera stops: image-relative centre and zoom. Captions describe only what the
   capture shows. */
const STOPS = [
  { cx: 0.5, cy: 0.5, z: 1, text: "Today, the week and the money, on one screen." },
  { cx: 0.58, cy: 0.2, z: 1.22, text: "Sales, places sold, arrivals and money booked ahead, for today or the week." },
  { cx: 0.445, cy: 0.49, z: 1.75, text: "Sales over time, over 7, 14 or 30 days." },
  { cx: 0.85, cy: 0.61, z: 1.45, text: "Refunds asked, tickets refused and shifts opened, as they happen." },
] as const;

const N = STOPS.length;
const HOLD = 0.17; // share of the track each stop holds
const TRAVEL = (1 - HOLD * N) / (N - 1);

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Camera at progress p: interpolated centre/zoom, and the stop it is nearest. */
function camera(p: number) {
  let a = N - 1;
  let b = N - 1;
  let k = 0;
  let pos = 0;
  for (let i = 0; i < N; i++) {
    if (p <= pos + HOLD) {
      a = b = i;
      break;
    }
    pos += HOLD;
    if (i < N - 1 && p <= pos + TRAVEL) {
      a = i;
      b = i + 1;
      k = smooth((p - pos) / TRAVEL);
      break;
    }
    pos += TRAVEL;
  }
  const A = STOPS[a];
  const B = STOPS[b];
  const cx = A.cx + (B.cx - A.cx) * k;
  const cy = A.cy + (B.cy - A.cy) * k;
  const z = A.z + (B.z - A.z) * k;
  const lim = 1 - 1 / z;
  const left = clamp(cx - 0.5 / z, 0, lim);
  const top = clamp(cy - 0.5 / z, 0, lim);
  return { z, tx: left * z, ty: top * z, fx: (cx - left) * z, fy: (cy - top) * z, idx: k < 0.5 ? a : b };
}

export function DayTour() {
  const reduce = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const last = useRef(0);

  const onChange = useCallback((p: number) => {
    const c = camera(p);
    const im = img.current;
    const vw = view.current;
    if (im) {
      im.style.setProperty("--z", c.z.toFixed(4));
      im.style.setProperty("--tx", c.tx.toFixed(4));
      im.style.setProperty("--ty", c.ty.toFixed(4));
    }
    if (vw) {
      vw.style.setProperty("--fx", `${(c.fx * 100).toFixed(2)}%`);
      vw.style.setProperty("--fy", `${(c.fy * 100).toFixed(2)}%`);
      vw.style.setProperty("--vig", clamp((c.z - 1) / 0.6, 0, 1).toFixed(3));
    }
    if (c.idx !== last.current) {
      last.current = c.idx;
      setIdx(c.idx);
    }
  }, []);
  useScrollProgress(track, { from: "top", onChange });

  const picture = (ref?: React.Ref<HTMLImageElement>, cls = "") => (
    // eslint-disable-next-line @next/next/no-img-element -- static capture; the camera needs a plain element
    <img ref={ref} src={still("os-dashboard")} alt={ALT} loading="lazy" decoding="async" width={2880} height={1800} className={cls} />
  );

  return (
    <section id="tour" aria-label="Your day, at a glance" className="relative pt-24 md:pt-36">
      {/* Phones and reduced motion: the image at rest, the captions as a list. */}
      <Container className={reduce ? "" : "md:hidden"}>
        <Heading eyebrow="A closer look" title="Your day, at a glance." />
        <Browser chrome={false} className="mt-10 w-full">
          <div className="h-full w-full overflow-hidden">{picture(undefined, "block h-full w-full")}</div>
        </Browser>
        <ul className="cf-tour-list">
          {STOPS.map((s) => (
            <li key={s.text}>{s.text}</li>
          ))}
        </ul>
      </Container>

      {/* md+: a tall track with one sticky stage and a camera. */}
      {!reduce && (
        <div ref={track} className="cf-tour-track hidden md:block">
          <div className="cf-tour-stage">
            <Container className="w-full">
              <Heading align="center" eyebrow="A closer look" title="Your day, at a glance." />
              <div className="cf-tour-frame">
                <Browser chrome={false} className="w-full">
                  <div ref={view} className="cf-tour-view h-full w-full">
                    {picture(img, "cf-tour-img")}
                    <div aria-hidden className="cf-tour-vig" />
                  </div>
                </Browser>
                <div className="cf-tour-bar">
                  <p key={idx} className="cf-tour-cap" aria-live="polite">
                    {STOPS[idx].text}
                  </p>
                  <div aria-hidden className="cf-tour-segs">
                    {STOPS.map((s, i) => (
                      <span key={s.text} className="cf-tour-seg" data-on={i === idx ? "" : undefined} />
                    ))}
                  </div>
                </div>
              </div>
            </Container>
          </div>
        </div>
      )}
    </section>
  );
}
