"use client";

import { BarChart3, CalendarDays, LayoutDashboard, ReceiptText, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { clip, still } from "./media";
import { PointerTilt, TiltOnScroll, useInView, useReducedMotion } from "./motion";
import "../_styles/hero-tour.css";

/* v15: the hero frame becomes a short tour of the office app. Every screen is a
   real recording of the live app (re-filmed for v15 without the "Other apps"
   group and the page-state switch, as the brand book shows it). A recording
   advances the tour when it ends; the analytics still holds for STILL_MS.
   Spec: docs/website-v15.md, "Hero tour". */

type Tab = { id: string; label: string; icon: LucideIcon; path: string; media: string; video: boolean; alt: string };

const TABS: readonly Tab[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, path: "/dashboard", media: "os-hero", video: true, alt: "The Counterfoil dashboard: sales over time, places sold, arrivals and live activity" },
  { id: "calendar", label: "Calendar", icon: CalendarDays, path: "/calendar", media: "os-calendar", video: true, alt: "The calendar: dragging across Thursday morning opens a new booking for a bowling lane" },
  { id: "orders", label: "Orders", icon: ReceiptText, path: "/orders", media: "os-orders", video: true, alt: "Orders: filtering the list down to one booking" },
  { id: "analytics", label: "Analytics", icon: BarChart3, path: "/analytics", media: "os-analytics", video: false, alt: "Analytics: sales, bookings and arrivals over time" },
];

const STILL_MS = 6000;

export function HeroTour() {
  const uid = useId();
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const vids = useRef<(HTMLVideoElement | null)[]>([]);
  const near = useInView(root, { once: true, margin: "600px 0px 600px 0px", threshold: 0 });
  const seen = useInView(root, { once: false, margin: "0px", threshold: 0.2 });
  const reduce = useReducedMotion();

  const next = useCallback(() => setActive((a) => (a + 1) % TABS.length), []);

  useEffect(() => {
    fills.current.forEach((f, i) => f?.style.setProperty("--p", i === active && reduce ? "1" : "0"));
    vids.current.forEach((v, i) => {
      if (v && i !== active) v.pause();
    });
    if (reduce || !seen) {
      vids.current[active]?.pause();
      return;
    }
    const fill = fills.current[active];
    let raf = 0;

    if (TABS[active].video) {
      const v = vids.current[active];
      if (!v) return;
      v.currentTime = 0;
      v.play().catch(() => {});
      const tick = () => {
        if (v.duration) fill?.style.setProperty("--p", String(Math.min(1, v.currentTime / v.duration)));
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      v.addEventListener("ended", next);
      return () => {
        cancelAnimationFrame(raf);
        v.removeEventListener("ended", next);
        v.pause();
      };
    }

    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / STILL_MS);
      fill?.style.setProperty("--p", String(p));
      if (p >= 1) next();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, seen, reduce, near, next]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
    let to = -1;
    if (e.key in keys) to = (active + keys[e.key] + TABS.length) % TABS.length;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = TABS.length - 1;
    if (to < 0) return;
    e.preventDefault();
    setActive(to);
    tabs.current[to]?.focus();
  };

  const tab = TABS[active];

  return (
    <div ref={root} className="relative">
      <div className="flex justify-center px-1">
        <div role="tablist" aria-label="A tour of the office app" className="cf-tour-tabs">
          {TABS.map((t, i) => {
            const Icon = t.icon;
            const on = i === active;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${uid}-tab-${t.id}`}
                aria-selected={on}
                aria-controls={`${uid}-panel`}
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={onKey}
                className="cf-tour-tab"
              >
                <span
                  aria-hidden
                  className="cf-tour-fill"
                  ref={(el) => {
                    fills.current[i] = el;
                  }}
                />
                <Icon size={15} strokeWidth={1.75} aria-hidden className="cf-tour-icon" />
                <span className="relative">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative mt-6 md:mt-8">
        <div aria-hidden className="cf-horizon" style={{ top: -500 }} />
        <div aria-hidden className="cf-horizon-line" style={{ top: 0, zIndex: 2 }} />
        <TiltOnScroll>
          <PointerTilt max={3}>
            <div className="cf-beam rounded-[14px]">
              <div className="cf-frame">
                <div aria-hidden className="relative flex h-9 items-center gap-1.5 border-b border-[var(--cf-line)] bg-[#0f0f0e] px-3.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#2a2a28]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#2a2a28]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#2a2a28]" />
                  <span className="cf-tour-path">
                    {TABS.map((t, i) => (
                      <span key={t.id} data-on={i === active ? "" : undefined}>
                        {t.path}
                      </span>
                    ))}
                  </span>
                </div>
                <div
                  id={`${uid}-panel`}
                  role="tabpanel"
                  aria-labelledby={`${uid}-tab-${tab.id}`}
                  className="relative aspect-[1440/900] overflow-hidden"
                >
                  {TABS.map((t, i) => {
                    const { src, poster } = clip(t.media);
                    const on = i === active;
                    return (
                      <div key={t.id} className="cf-tour-layer" data-on={on ? "" : undefined} aria-hidden={!on}>
                        {t.video ? (
                          <video
                            ref={(el) => {
                              vids.current[i] = el;
                            }}
                            className="block h-full w-full object-cover object-top"
                            poster={poster}
                            src={near && !reduce ? src : undefined}
                            muted
                            playsInline
                            preload={i === 0 ? "auto" : "none"}
                            role="img"
                            aria-label={t.alt}
                          />
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element -- static capture; next/image adds nothing here
                          <img src={still(t.media)} alt={t.alt} loading="lazy" decoding="async" className="block h-full w-full object-cover object-top" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </PointerTilt>
        </TiltOnScroll>
      </div>
    </div>
  );
}
