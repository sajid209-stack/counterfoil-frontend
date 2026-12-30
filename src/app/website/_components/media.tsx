"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMarket } from "../_market/client";
import { US_ALT } from "../_market/alt";
import { useInView, useReducedMotion } from "./motion";
import { picture } from "./picture";

/* Recordings of the REAL product — Counterfoil Go at phone size and Counterfoil
   OS on a desktop — filmed from the running app (public/website/<name>.webm,
   poster <name>.jpg). The website shows the product itself, not a drawing of it. */

/* Captures live in public/website/dark (Bangladesh) and dark-us (United States). Recordings exist for Bangladesh only. */
const clip = (name: string) => ({ src: `/website/dark/${name}.webm`, poster: picture(`/website/dark/${name}.jpg`, "").src });

/** A recording, or in the United States the same screen as a still. */
export function Clip(props: ComponentProps<typeof Recording>) {
  return useMarket() === "us" ? <Still name={props.name} alt={props.label} className={props.className} /> : <Recording {...props} />;
}

/**
 * A recording that plays only while on screen: muted, looping, inline, and not
 * downloaded until it is near the viewport. Reduced motion shows the poster.
 * `onTime` reports the playhead (seconds) for captions synced to the footage.
 */
function Recording({
  name,
  className,
  onTime,
  label,
  playing = true,
}: {
  name: string;
  className?: string;
  onTime?: (t: number) => void;
  /** What the recording shows, for assistive tech. */
  label: string;
  /** Lets a parent pause a clip that is in view but not the active one. */
  playing?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const near = useInView(ref, { once: true, margin: "600px 0px 600px 0px", threshold: 0 });
  const seen = useInView(ref, { once: false, margin: "0px", threshold: 0.25 });
  const reduce = useReducedMotion();
  const { src, poster } = clip(name);
  const cb = useRef(onTime);
  useEffect(() => {
    cb.current = onTime;
  });

  useEffect(() => {
    const v = ref.current;
    if (!v || reduce) return;
    if (seen && playing) v.play().catch(() => {});
    else v.pause();
  }, [seen, playing, reduce, near]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    let raf = 0;
    const tick = () => {
      cb.current?.(v.currentTime);
      raf = requestAnimationFrame(tick);
    };
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };
    const off = () => cancelAnimationFrame(raf);
    v.addEventListener("play", on);
    v.addEventListener("pause", off);
    return () => {
      off();
      v.removeEventListener("play", on);
      v.removeEventListener("pause", off);
    };
  }, []);

  return (
    <video
      ref={ref}
      className={cn("block h-full w-full object-cover", className)}
      poster={poster}
      src={near && !reduce ? src : undefined}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
      role="img"
    />
  );
}

/** Which caption is live at playhead `t`: the last cue whose `at` has passed. */
export function useCue<T extends { at: number }>(cues: readonly T[]) {
  const [i, setI] = useState(-1);
  const last = useRef(-1);
  const onTime = (t: number) => {
    let k = -1;
    for (let j = 0; j < cues.length; j++) if (t >= cues[j].at) k = j;
    if (k !== last.current) {
      last.current = k;
      setI(k);
    }
  };
  return [i, onTime] as const;
}

/**
 * A slim phone around a Go recording: a thin bezel and nothing else. The app
 * draws its own header, so no fake status bar or notch sits on top of it, and
 * the frame is never overlapped or cropped by a layout. Width is the caller's.
 */
export function Phone({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-[2.6rem] bg-[#1a1a19] p-[7px] shadow-[0_0_0_1px_rgb(255_255_255/0.12),0_40px_100px_-30px_rgb(0_0_0/0.9)]", className)}>
      {/* 393×906 = the iOS status bar (54pt) above a full 393×852 capture, so neither the app
          header nor the tab bar is covered or cropped. */}
      <div className="flex aspect-[393/906] flex-col overflow-hidden rounded-[2.2rem] bg-[#141412] [container-type:inline-size]">
        <StatusBar />
        <div className="relative min-h-0 flex-1">
          <div className="absolute inset-0">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** iOS status bar at iPhone 16 proportions; every size is in cqw so it scales with the phone. */
function StatusBar() {
  return (
    <div aria-hidden className="relative flex aspect-[393/54] shrink-0 items-center justify-between px-[8.4cqw] pt-[1.2cqw] text-white">
      <span className="text-[4.3cqw] font-semibold leading-none tracking-[-0.01em]">9:41</span>
      <span className="absolute left-1/2 top-[2.8cqw] h-[9.4cqw] w-[31.3cqw] -translate-x-1/2 rounded-full bg-black" />
      <span className="flex items-center gap-[1.6cqw]">
        <svg viewBox="0 0 18 12" className="h-[3cqw] w-auto" fill="currentColor">
          <rect x="0" y="8" width="3" height="4" rx="0.8" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="0.8" />
          <rect x="10" y="3" width="3" height="9" rx="0.8" />
          <rect x="15" y="0" width="3" height="12" rx="0.8" />
        </svg>
        <svg viewBox="0 0 16 12" className="h-[3cqw] w-auto" fill="currentColor">
          <path d="M8 2.6c2.4 0 4.6.9 6.3 2.5l1.2-1.2A10.4 10.4 0 0 0 8 .9 10.4 10.4 0 0 0 .5 3.9l1.2 1.2A8.8 8.8 0 0 1 8 2.6Z" />
          <path d="M8 6.1c1.4 0 2.7.5 3.7 1.4l1.2-1.2A7 7 0 0 0 8 4.4a7 7 0 0 0-4.9 1.9l1.2 1.2A5.3 5.3 0 0 1 8 6.1Z" />
          <path d="M8 9.5c.5 0 1 .2 1.3.5L8 11.4 6.7 10c.3-.3.8-.5 1.3-.5Z" />
        </svg>
        <svg viewBox="0 0 27 13" className="h-[3.2cqw] w-auto">
          <rect x="0.5" y="0.5" width="23" height="12" rx="3.6" fill="none" stroke="currentColor" strokeOpacity="0.4" />
          <rect x="2" y="2" width="20" height="9" rx="2.3" fill="currentColor" />
          <path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" fill="currentColor" fillOpacity="0.4" />
        </svg>
      </span>
    </div>
  );
}

/** A quiet dark window around an OS recording or capture, UI large enough to read. */
export function Browser({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("cf-frame", className)}>
      <div aria-hidden className="flex h-9 items-center gap-1.5 border-b border-[var(--cf-line)] bg-[#0f0f0e] px-3.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#2a2a28]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#2a2a28]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#2a2a28]" />
      </div>
      <div className="aspect-[1440/900]">{children}</div>
    </div>
  );
}

/** A capture of the real app, from this country's demo venue. */
export function Still({ name, alt, className, eager = false, sizes }: { name: string; alt: string; className?: string; eager?: boolean; sizes?: string }) {
  const us = useMarket() === "us";
  return (
    // eslint-disable-next-line @next/next/no-img-element -- sized by picture()
    <img {...picture(`/website/dark${us ? "-us" : ""}/${name}.jpg`, sizes ?? (name.startsWith("go-") ? "360px" : "(min-width: 1024px) 60vw, (min-width: 768px) 94vw, 150vw"))} alt={us && alt ? US_ALT[name] ?? "" : alt} loading={eager ? "eager" : "lazy"} decoding="async" className={cn("block h-full w-full object-cover object-top", className)} />
  );
}
