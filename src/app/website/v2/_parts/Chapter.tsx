import type { ReactNode } from "react";

/** A section's place on the stream: a node on the line and its number. */
export function Chapter({ n, children }: { n: string; children: ReactNode }) {
  return (
    <div className="cf-v2-ch">
      <span aria-hidden data-reveal className="cf-v2-node">
        <i />
        {n}
      </span>
      {children}
    </div>
  );
}
