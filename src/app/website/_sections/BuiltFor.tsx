"use client";

import "../_styles/marquee.css";
import { useState } from "react";
import { Clapperboard, Flower2, Frame, Landmark, Map, Pause, Play, Trophy, Waves, Disc3, type LucideIcon } from "lucide-react";
import { Wrap } from "../_components/quiet";

/* v14: the kinds of place Counterfoil runs, as one slow row. Honest (no invented
   customers). It moves for more than 5 s, so it has a visible pause button;
   hover pauses it too; reduced motion gets a static wrapped row. */
const VENUES: [LucideIcon, string][] = [
  [Landmark, "Museums"],
  [Trophy, "Turf and courts"],
  [Disc3, "Bowling"],
  [Flower2, "Spas"],
  [Clapperboard, "Cinemas"],
  [Map, "Guided tours"],
  [Waves, "Pools"],
  [Frame, "Exhibitions"],
];

function Group({ hidden }: { hidden?: boolean }) {
  return (
    <ul className="cf-mq-group" aria-hidden={hidden || undefined}>
      {VENUES.map(([Icon, name]) => (
        <li key={name} className="cf-mq-item">
          <Icon aria-hidden size={20} strokeWidth={1.5} className="shrink-0" />
          {name}
        </li>
      ))}
    </ul>
  );
}

export function BuiltFor() {
  const [paused, setPaused] = useState(false);
  return (
    <section aria-label="Built for" className="pt-24 md:pt-36">
      <Wrap>
        <div className="cf-mq-head md:px-8">
          <p data-reveal className="text-[13px] text-[var(--cf-faint)]">
            Built for places that sell by the hour, the session and the day
          </p>
          <button type="button" className="cf-mq-btn" aria-pressed={paused} aria-label="Pause the list of places" onClick={() => setPaused((v) => !v)}>
            {paused ? <Play aria-hidden size={14} strokeWidth={1.75} /> : <Pause aria-hidden size={14} strokeWidth={1.75} />}
          </button>
        </div>
      </Wrap>
      <div data-reveal className="cf-mq" data-paused={paused ? "" : undefined}>
        <div className="cf-mq-track">
          <Group />
          <Group hidden />
        </div>
      </div>
    </section>
  );
}
