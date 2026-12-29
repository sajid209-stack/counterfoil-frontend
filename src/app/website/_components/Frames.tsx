"use client";

import { Dots } from "./Dots";
import { cn } from "@/lib/cn";
import { useSay } from "../_market/client";
import { Shot, type ShotSpec } from "./page";
import { delay } from "./ui";

export type Frame = { title: string; body: string; points?: { title: string; body?: string }[]; shot: ShotSpec };

/** Screens on one line, each with its words under it: a desktop takes half the width, a phone a quarter. */
export function Frames({ items }: { items: Frame[] }) {
  const say = useSay();
  return (
    <>
    <ul className="cf-frames cf-swipe" data-n={items.length}>
      {items.map((f, i) => (
        <li key={f.title} data-reveal style={delay(i * 90)} className={cn(f.shot.kind === "browser" ? "cf-frame-wide" : "cf-frame-tall")}>
          <Shot shot={f.shot} />
          <h3>{say(f.title)}</h3>
          <p>{say(f.body)}</p>
        </li>
      ))}
    </ul>
    <Dots n={items.length} />
    </>
  );
}
