"use client";

import { useId, useState } from "react";
import { usePhone } from "../_components/motion";
import { Part } from "../_components/page";
import { delay } from "../_components/ui";

/** Questions with every answer open, so the page can be scanned and searched. On a phone they fold to a line each: phone.css does
 *  the folding, so the first paint is already right, and the buttons exist only there. Items arrive in this country's words. */
export function Answers({ items, title }: { items: { q: string; a: string }[]; title: string }) {
  const phone = usePhone(), id = useId();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Part title={title} over className="cf-answers">
      <dl>
        {items.map(({ q, a }, i) => (
          <div key={q} data-reveal style={delay((i % 2) * 80)} data-open={open === i || undefined}>
            <dt>
              {phone ? (
                <button type="button" aria-expanded={open === i} aria-controls={`${id}-${i}`} onClick={() => setOpen(open === i ? null : i)}>
                  {q}
                  <i aria-hidden />
                </button>
              ) : (
                q
              )}
            </dt>
            <dd id={`${id}-${i}`}>
              <span>{a}</span>
            </dd>
          </div>
        ))}
      </dl>
    </Part>
  );
}
