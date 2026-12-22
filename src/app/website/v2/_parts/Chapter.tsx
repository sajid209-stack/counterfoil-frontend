import type { ReactNode } from "react";
import { Backdrop } from "./Backdrop";

/** A section's place on the stream: a node on the line and its number. `bg` adds moving light behind it. */
export function Chapter({ n, bg, children }: { n: string; bg?: "beams" | "orbs" | "rings" | "dots"; children: ReactNode }) {
  return (
    <div className="cf-v2-ch" data-bg={bg ? "" : undefined}>
      {bg ? <Backdrop kind={bg} /> : null}
      <span aria-hidden data-reveal className="cf-v2-node">
        <i />
        {n}
      </span>
      {children}
    </div>
  );
}
