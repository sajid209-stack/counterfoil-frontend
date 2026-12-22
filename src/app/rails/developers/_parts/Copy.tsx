"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";
import { useToast } from "@/components/ui";

/** Copies text and tells the person, in one place: used by every Copy on the developer pages. */
export function useCopy() {
  const toast = useToast();
  return async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      toast.error("Could not copy. Select the text and copy it by hand.");
      return false;
    }
  };
}

/** A small icon button that flips to a check for two seconds after copying. */
export function CopyButton({ text, label, className }: { text: string; label: string; className?: string }) {
  const copy = useCopy();
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  return (
    <button
      type="button"
      aria-label={done ? `Copied ${label}` : `Copy ${label}`}
      onClick={async () => {
        if (await copy(text)) {
          setDone(true);
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => setDone(false), 2000);
        }
      }}
      className={cn(
        "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-muted transition-colors duration-quick hover:bg-muted-wash hover:text-fg md:h-7 md:w-7",
        className,
      )}
    >
      {done ? <Check size={14} strokeWidth={2} aria-hidden className="text-success" /> : <Copy size={14} strokeWidth={1.5} aria-hidden />}
    </button>
  );
}

/** An identifier in mono with its Copy beside it. */
export function IdWithCopy({ value, label, className }: { value: string; label: string; className?: string }) {
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-inline", className)}>
      <span className="min-w-0 break-all font-mono text-sm text-fg">{value}</span>
      <CopyButton text={value} label={label} />
    </span>
  );
}
