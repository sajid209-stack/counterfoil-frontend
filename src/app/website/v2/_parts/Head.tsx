import type { ReactNode } from "react";
import { delay } from "../../_components/ui";

/** How a v2 section opens: a title and one sentence. No label above it, no effect on it. */
export function Head({ title, lead, id }: { title: string; lead: ReactNode; id?: string }) {
  return (
    <div data-quiet className="cf-v2-headline">
      <h2 id={id} data-reveal className="cf-h2">
        {title}
      </h2>
      <p data-reveal style={delay(90)} className="cf-lead">
        {lead}
      </p>
    </div>
  );
}
