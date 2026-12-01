"use client";

import { useEffect, useRef, useState } from "react";
import type { SystemEmailKind } from "../_lib/catalog";
import { renderKind } from "../_lib/catalog";

const W = 600;
const H = 780;

/**
 * A live picture of the e-mail: the real HTML in a sandboxed frame, drawn at
 * desktop width and scaled to the card. Rendered only once it nears the
 * viewport, so 23 of them cost what the visible few do.
 */
export function Thumb({ kind, title }: { kind: SystemEmailKind; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [scale, setScale] = useState(0.4);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / W));
    ro.observe(el);
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div ref={box} aria-hidden className="relative aspect-[4/3] w-full overflow-hidden bg-muted-wash" data-thumb={near ? "on" : "off"}>
      {near && (
        <iframe
          title={title}
          srcDoc={renderKind(kind).html}
          sandbox=""
          tabIndex={-1}
          loading="lazy"
          className="pointer-events-none absolute left-0 top-0 block origin-top-left border-0 bg-card"
          style={{ width: W, height: H, transform: `scale(${scale})` }}
        />
      )}
      {/* The e-mail runs on below the card: fade it out rather than cut it, so
          it reads as a preview and not as a broken crop. */}
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card to-transparent" />
    </div>
  );
}
