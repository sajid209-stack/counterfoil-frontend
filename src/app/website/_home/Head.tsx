"use client";

import type { ReactNode } from "react";
import { useSay } from "../_market/client";
import { delay } from "../_components/ui";

/** How a v2 section opens: a title and one sentence. No label above it, no effect on it. */
export function Head({ title, lead, id }: { title: string; lead: ReactNode; id?: string }) {
  const say = useSay();
  return (
    <div className="cf-v2-headline">
      <h2 id={id} data-reveal className="cf-h2">
        {say(title)}
      </h2>
      <p data-reveal style={delay(90)} className="cf-lead">
        {typeof lead === "string" ? say(lead) : lead}
      </p>
    </div>
  );
}
