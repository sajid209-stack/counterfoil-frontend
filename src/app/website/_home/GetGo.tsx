"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { delay } from "../_components/ui";
import { STORE } from "../_components/siteMap";

/** Go's page on the App Store. There is none yet: put its address here and the badge becomes a plain link to it. */
const APP_STORE: string | null = null;

/* Both badges are the stores' own artwork, unaltered, at one height, with a quarter of it kept clear around them. */
const apple = (
  // eslint-disable-next-line @next/next/no-img-element -- the store's own vector file
  <img src="/website/app-store-badge.svg" alt="" width={132} height={44} />
);

/** Get Counterfoil Go. Android goes to Google Play; on iPhone and iPad it runs in the browser until it is on the App Store.
 *  `still` is for the menu, which brings its own motion. */
export function GetGo({ still = false }: { still?: boolean }) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    addEventListener("pointerdown", away);
    addEventListener("keydown", key);
    return () => {
      removeEventListener("pointerdown", away);
      removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div ref={box} data-reveal={still ? undefined : ""} style={delay(180)} className="cf-v2-get">
      {APP_STORE ? (
        <a href={APP_STORE} target="_blank" rel="noopener noreferrer" aria-label="Download Counterfoil Go on the App Store">
          {apple}
        </a>
      ) : (
        <button ref={button} type="button" aria-expanded={open} aria-controls={id} aria-label="Counterfoil Go for iPhone and iPad" onClick={() => setOpen(!open)}>
          {apple}
        </button>
      )}
      <a href={STORE.googlePlay} target="_blank" rel="noopener noreferrer" aria-label="Get Counterfoil Go on Google Play">
        {/* eslint-disable-next-line @next/next/no-img-element -- the store's own file, already small */}
        <img src="/website/google-play-badge.png" alt="" width={148} height={44} />
      </a>
      <div id={id} role="status" data-open={open || undefined} className="cf-v2-get-note">
        {open && (
          <>
            <p>Go is not on the App Store yet. On iPhone and iPad it runs in the browser, no install needed.</p>
            <a href="/pos">
              Open Go in the browser <ArrowRight size={16} aria-hidden />
            </a>
          </>
        )}
      </div>
    </div>
  );
}
