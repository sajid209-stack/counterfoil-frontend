"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";
import { useCopy } from "./Copy";

/**
 * Code, as the developer pages show it: mono on the subtle fill, a hairline edge, and a
 * scroll inside the block so a long line never widens the page. Copy sits top right.
 * `{placeholders}` in a path can be muted by passing `muted` segments through `render`.
 */
export function CodeBlock({
  code,
  label,
  caption,
  className,
}: {
  code: string;
  /** What the code is, for the Copy button's name: "token request". */
  label: string;
  /** A short name drawn in the block's head, such as "Request" or "TypeScript". */
  caption?: string;
  className?: string;
}) {
  const copy = useCopy();
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  return (
    <div className={cn("min-w-0 overflow-hidden rounded-control border border-hairline bg-subtle", className)}>
      <div className="flex items-center justify-between gap-tight border-b border-hairline pl-comfortable pr-inline">
        <span className="py-inline text-xs font-medium text-muted">{caption ?? "\u00a0"}</span>
        <button
          type="button"
          aria-label={done ? `Copied ${label}` : `Copy ${label}`}
          onClick={async () => {
            if (await copy(code)) {
              setDone(true);
              if (timer.current) clearTimeout(timer.current);
              timer.current = setTimeout(() => setDone(false), 2000);
            }
          }}
          className="inline-flex h-11 items-center gap-inline rounded-control px-tight text-xs font-medium text-muted transition-colors duration-quick hover:bg-muted-wash hover:text-fg md:h-8"
        >
          {done ? <Check size={14} strokeWidth={2} aria-hidden className="text-success" /> : <Copy size={14} strokeWidth={1.5} aria-hidden />}
          <span aria-live="polite">{done ? "Copied" : "Copy"}</span>
        </button>
      </div>
      {/* tabIndex so the scroller can be reached and scrolled with the keyboard. */}
      <pre tabIndex={0} className="max-w-full overflow-x-auto px-comfortable py-comfortable font-mono text-sm leading-relaxed text-fg">
        <code>{code}</code>
      </pre>
    </div>
  );
}

/** A path with its {placeholders} drawn muted, so the fixed part reads first. */
export function ApiPath({ path, className }: { path: string; className?: string }) {
  const parts = path.split(/(\{[^}]+\})/g);
  return (
    <span className={cn("break-all font-mono text-sm text-fg", className)}>
      {parts.map((p, i) => (p.startsWith("{") ? <span key={i} className="text-muted">{p}</span> : <span key={i}>{p}</span>))}
    </span>
  );
}

/** A mono chip for a scope, an event or any other identifier. */
export function MonoChip({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex max-w-full items-center rounded-control border border-hairline bg-subtle px-tight py-inline font-mono text-xs text-fg", className)}>
      <span className="min-w-0 break-all">{children}</span>
    </span>
  );
}
